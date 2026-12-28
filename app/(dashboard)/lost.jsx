import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, Alert, ActivityIndicator
} from 'react-native'
import { useState, useMemo, useEffect } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { useCases } from '../../context/CasesContext'
import { useNotifications } from '../../context/NotificationContext'
import S from '../../constants/SharedStyles'
import { CategoryPicker, InputField, DatePickerModal, FloatingBackground } from '../../constants/SharedComponents'

// Modular Components
import ItemCard from '../../components/Shared/ItemCard'
import UserCaseDetailModal from '../../components/Home/UserCaseDetailModal'
import ReportCaseModal from '../../components/Shared/ReportCaseModal'
import ClaimModal from '../../components/Shared/ClaimModal'
import SearchFoundSection from '../../components/Lost/SearchFoundSection'
import ReportLostSection from '../../components/Lost/ReportLostSection'
import CollapsibleScreen from '../../components/Shared/CollapsibleScreen'
import { LostHeader } from '../../components/Shared/SharedHeaders'

const LostScreen = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { currentUser: USER_PROFILE } = useAuth()
    const { addCase, openCases: RAW_OPEN, addClaim, getVisibleCases, claims, linkedPairs } = useCases()
    const { addNotification } = useNotifications()
    const router = useRouter()
    const { autoReport } = useLocalSearchParams()

    const openCases = useMemo(() => getVisibleCases(RAW_OPEN, USER_PROFILE), [RAW_OPEN, USER_PROFILE, claims])

    const [categoryQuery, setCategoryQuery] = useState('')
    const [lostLocation, setLostLocation] = useState('')
    const [specs, setSpecs] = useState('')
    const [searchDate, setSearchDate] = useState(null)
    const [showSearchDatePicker, setShowSearchDatePicker] = useState(false)
    const [searchDone, setSearchDone] = useState(false)
    const [filteredResults, setFilteredResults] = useState([])

    const [showReportModal, setShowReportModal] = useState(false)
    const [showClaimModal, setShowClaimModal] = useState(false)
    const [selectedItem, setSelectedItem] = useState(null)

    const claimedIds = useMemo(() => new Set(
        claims
            .filter(cl => cl.initiatorUID === USER_PROFILE?.uid || cl.claimantUID === USER_PROFILE?.uid)
            .map(cl => cl.caseId)
    ), [claims, USER_PROFILE?.uid])

    useEffect(() => {
        if (autoReport === 'true') setShowReportModal(true)
    }, [autoReport])

    const formatDate = (d) => d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

    const handleSearch = () => {
        if (!categoryQuery.trim() && !lostLocation.trim() && !specs.trim() && !searchDate) {
            Alert.alert('Search error', 'Provide at least one criteria.')
            return
        }
        const searchDateStr = formatDate(searchDate)

        // Sanitize inputs
        const safeQuery = categoryQuery.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()
        const safeLoc = lostLocation.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()
        const safeSpecs = specs.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()

        const foundReports = openCases.filter(c => c.type === 'found')
        
        const results = foundReports.filter(item => {
            const catMatch = !safeQuery.trim() || item.category?.toLowerCase().includes(safeQuery)
            const locMatch = !safeLoc.trim() || item.location?.toLowerCase().includes(safeLoc)
            const specMatch = !safeSpecs.trim() || (item.description || '').toLowerCase().includes(safeSpecs) || (item.item_name || '').toLowerCase().includes(safeSpecs)
            const dateMatch = !searchDateStr || (item.itemDate || item.date_found || '').includes(searchDateStr)
            return catMatch && locMatch && specMatch && dateMatch
        })
        
        setFilteredResults(results)
        setSearchDone(true)
    }

    const clearSearch = () => {
        setCategoryQuery(''); setLostLocation(''); setSpecs(''); setSearchDate(null)
        setSearchDone(false); setFilteredResults([])
    }

    const handleLinkPress = (type) => {
        const isLostType = type === 'lost';
        const myCounterReports = (isLostType ? RAW_OPEN.filter(c => c.type === 'found') : RAW_OPEN.filter(c => c.type === 'lost')).filter(c => c.reporterUID === USER_PROFILE.uid);

        if (myCounterReports.length === 0) {
            Alert.alert(
                'No Matching Report',
                `You must first file a ${isLostType ? 'Found' : 'Lost'} Report for this item before linking.`,
                [
                    { text: 'File Report Now', onPress: () => {
                        setSelectedItem(null);
                        if (isLostType) {
                            router.push(`/(dashboard)/found?autoReport=true`);
                        } else {
                            // Already on lost screen, just trigger modal
                            setShowReportModal(true);
                        }
                    }},
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
            return;
        }
        setShowClaimModal(true);
    };

    const onReportSubmit = async (reportData) => {
        const res = await addCase({
            ...reportData,
            reporterName: USER_PROFILE.name,
            collegeId: USER_PROFILE.collegeId,
            reporterUID: USER_PROFILE.uid,
            role: USER_PROFILE.role,
            hideUid: USER_PROFILE.hideUid || false,
        })
        if (res.error) { Alert.alert('Report Error', res.error); return false }

        // Notify matching found reports
        const nameWords = reportData.item_name.toLowerCase().split(' ').filter(w => w.length > 2)
        RAW_OPEN.filter(c => c.type === 'found' && c.reporterUID !== USER_PROFILE.uid).forEach(oc => {
            if (nameWords.some(word => oc.item_name?.toLowerCase().includes(word))) {
                addNotification({
                    type: 'owner_claim',
                    itemTitle: oc.item_name,
                    senderName: USER_PROFILE.name,
                    senderUID: USER_PROFILE.uid,
                    recipientUID: oc.reporterUID,
                    caseId: oc.id
                })
            }
        })

        Alert.alert('Success', 'Lost report submitted.')
        return true
    }

    const onClaimSubmit = async (claimData) => {
        const { selectedLinkedCaseId, claimDescription, claimImages, targetItem } = claimData;
        const newClaim = await addClaim({
            caseId: targetItem.id,
            itemTitle: targetItem.item_name,
            ownerUID: USER_PROFILE.uid,
            ownerName: USER_PROFILE.name,
            founderUID: targetItem.reporterUID,
            founderName: targetItem.reporterName || 'Hidden',
            images: claimImages,
            description: claimDescription,
            linkedCaseId: selectedLinkedCaseId,
            type: 'lost_matched_found'
        }, USER_PROFILE);

        if (newClaim.error) { Alert.alert('Error', newClaim.error); return false }

        addNotification({
            type: 'owner_claim',
            itemTitle: targetItem.item_name,
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            recipientUID: targetItem.reporterUID,
            caseId: targetItem.id,
            claimId: newClaim.id
        });

        Alert.alert('Sent!', 'Your claim has been sent to the finder.');
        return true
    }

    if (!USER_PROFILE) return <ActivityIndicator size="large" style={{ flex: 1 }} />

    if (USER_PROFILE?.role?.trim().toLowerCase() === 'admin') {
        return <Redirect href="/(dashboard)/admin" />
    }

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            <FloatingBackground theme={theme} />
            <CollapsibleScreen 
                header={<LostHeader />}
                contentContainerStyle={S.container} 
                keyboardShouldPersistTaps="handled"
            >
                <View style={{ marginTop: 15 }}>
                    <SearchFoundSection
                        categoryQuery={categoryQuery}
                        setCategoryQuery={setCategoryQuery}
                        lostLocation={lostLocation}
                        setLostLocation={setLostLocation}
                        specs={specs}
                        setSpecs={setSpecs}
                        searchDate={searchDate}
                        formatDate={formatDate}
                        setShowSearchDatePicker={setShowSearchDatePicker}
                        handleSearch={handleSearch}
                        searchDone={searchDone}
                        clearSearch={clearSearch}
                        theme={theme}
                    />
                </View>

                {searchDone && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={[S.resultLabel, { color: theme.textSecondary }]}>{filteredResults.length} matching found reports</Text>
                        {filteredResults.map(item => (
                            <ItemCard
                                key={item.id}
                                item={item}
                                theme={theme}
                                type="found"
                                isClaimed={claimedIds.has(item.id)}
                                currentUser={USER_PROFILE}
                                onPress={() => setSelectedItem(item)}
                            />
                        ))}
                    </View>
                )}

                <ReportLostSection 
                    onReportPress={() => setShowReportModal(true)} 
                    theme={theme} 
                />
            </CollapsibleScreen>

            <DatePickerModal visible={showSearchDatePicker} onClose={() => setShowSearchDatePicker(false)} value={searchDate} onChange={setSearchDate} theme={theme} accentColor={theme.primary} />
            <ReportCaseModal visible={showReportModal} onClose={() => setShowReportModal(false)} type="lost" theme={theme} userProfile={USER_PROFILE} onSubmit={onReportSubmit} />
            <UserCaseDetailModal
                visible={!!selectedItem && !showClaimModal}
                onClose={() => setSelectedItem(null)}
                selectedItem={selectedItem}
                theme={theme}
                userProfile={USER_PROFILE}
                isClaimed={selectedItem ? claimedIds.has(selectedItem.id) : false}
                onLinkPress={handleLinkPress}
            />

            <ClaimModal
                visible={showClaimModal}
                onClose={() => setShowClaimModal(false)}
                targetItem={selectedItem}
                theme={theme}
                userProfile={USER_PROFILE}
                userReports={RAW_OPEN.filter(c => c.type === 'lost')}
                linkedPairs={linkedPairs}
                onClaimSubmit={onClaimSubmit}
                type="lost_matched_found"
            />
        </View>
    )
}

const styles = StyleSheet.create({})

export default LostScreen
