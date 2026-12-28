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
import SearchLostSection from '../../components/Found/SearchLostSection'
import ReportFoundSection from '../../components/Found/ReportFoundSection'
import CollapsibleScreen from '../../components/Shared/CollapsibleScreen'
import { FoundHeader } from '../../components/Shared/SharedHeaders'

const FoundScreen = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { currentUser: USER_PROFILE } = useAuth()
    const { addCase, openCases: RAW_OPEN, addClaim, getVisibleCases, claims, linkedPairs } = useCases()
    const { addNotification } = useNotifications()
    const router = useRouter()
    const { autoReport } = useLocalSearchParams()

    // Privacy Logic: Mask data at the entry point
    const openCases = useMemo(() => getVisibleCases(RAW_OPEN, USER_PROFILE), [RAW_OPEN, USER_PROFILE, claims])

    // Searching filters
    const [categoryQuery, setCategoryQuery] = useState('')
    const [foundLocation, setFoundLocation] = useState('')
    const [specs, setSpecs] = useState('')
    const [searchDate, setSearchDate] = useState(null)
    const [showSearchDatePicker, setShowSearchDatePicker] = useState(false)
    const [searchDone, setSearchDone] = useState(false)
    const [filteredResults, setFilteredResults] = useState([])

    // Modals visibility
    const [showReportModal, setShowReportModal] = useState(false)
    const [showClaimModal, setShowClaimModal] = useState(false)
    const [selectedItem, setSelectedItem] = useState(null)

    const claimedIds = useMemo(() => new Set(
        claims
            .filter(cl => cl.initiatorUID === USER_PROFILE?.uid || cl.claimantUID === USER_PROFILE?.uid)
            .map(cl => cl.caseId)
    ), [claims, USER_PROFILE?.uid])

    useEffect(() => {
        if (autoReport === 'true') {
            setShowReportModal(true)
        }
    }, [autoReport])

    const formatDate = (d) => d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

    const handleSearch = () => {
        if (!categoryQuery.trim() && !foundLocation.trim() && !specs.trim() && !searchDate) {
            Alert.alert('Search error', 'Please provide at least one search criteria.')
            return
        }
        const searchDateStr = formatDate(searchDate)
        
        // Sanitize inputs
        const safeQuery = categoryQuery.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()
        const safeLoc = foundLocation.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()
        const safeSpecs = specs.replace(/[^a-zA-Z0-9 ]/g, "").toLowerCase()

        const lostReports = openCases.filter(c => c.type === 'lost')
        
        const results = lostReports.filter(item => {
            const catMatch = !safeQuery.trim() || item.category?.toLowerCase().includes(safeQuery)
            const locMatch = !safeLoc.trim() || item.location?.toLowerCase().includes(safeLoc)
            const specMatch = !safeSpecs.trim() || (item.description || '').toLowerCase().includes(safeSpecs) || (item.item_name || '').toLowerCase().includes(safeSpecs)
            const dateMatch = !searchDateStr || (item.lostOn || item.itemDate || '').includes(searchDateStr)
            return catMatch && locMatch && specMatch && dateMatch
        })
        
        setFilteredResults(results)
        setSearchDone(true)
    }

    const clearSearch = () => {
        setCategoryQuery('')
        setFoundLocation('')
        setSpecs('')
        setSearchDate(null)
        setSearchDone(false)
        setFilteredResults([])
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
                            // Already on found screen, just trigger modal
                            setShowReportModal(true);
                        } else {
                            router.push(`/(dashboard)/lost?autoReport=true`);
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

        if (res.error) {
            Alert.alert('Report Error', res.error)
            return false
        }

        // Auto-notify matching lost reports
        const nameWords = reportData.item_name.toLowerCase().split(' ').filter(w => w.length > 2)
        RAW_OPEN.filter(c => c.type === 'lost' && c.reporterUID !== USER_PROFILE.uid).forEach(oc => {
            if (nameWords.some(word => oc.item_name?.toLowerCase().includes(word))) {
                addNotification({
                    type: 'finder_match',
                    itemTitle: oc.item_name,
                    senderName: USER_PROFILE.name,
                    senderUID: USER_PROFILE.uid,
                    recipientUID: oc.reporterUID,
                    caseId: oc.id
                })
            }
        })

        Alert.alert('Success', 'Found report submitted successfully.')
        return true
    }

    const onClaimSubmit = async (claimData) => {
        const { selectedLinkedCaseId, claimDescription, claimImages, targetItem } = claimData;
        const newClaim = await addClaim({
            caseId: targetItem.id,
            itemTitle: targetItem.item_name,
            ownerUID: targetItem.reporterUID,
            ownerName: targetItem.reporterName || 'Hidden',
            founderUID: USER_PROFILE.uid,
            founderName: USER_PROFILE.name,
            images: claimImages,
            description: claimDescription,
            linkedCaseId: selectedLinkedCaseId,
            type: 'found_matched_lost'
        }, USER_PROFILE);

        if (newClaim.error) {
            Alert.alert('Error', newClaim.error);
            return false;
        }

        addNotification({
            type: 'finder_match',
            itemTitle: targetItem.item_name,
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            recipientUID: targetItem.reporterUID,
            caseId: targetItem.id,
            claimId: newClaim.id
        });

        Alert.alert('Sent!', 'Your proof has been sent to the owner.');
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
                header={<FoundHeader />}
                contentContainerStyle={S.container} 
                keyboardShouldPersistTaps="handled"
            >
                
                {/* ── STEP 1: Search Lost Reports ────────────────────── */}
                <View style={{ marginTop: 15 }}>
                    <SearchLostSection
                        categoryQuery={categoryQuery}
                        setCategoryQuery={setCategoryQuery}
                        lostLocation={foundLocation}
                        setLostLocation={setFoundLocation}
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

                {/* ── Search Results ─────────────────────────────────── */}
                {searchDone && (
                    <View style={{ marginTop: 20 }}>
                        <Text style={[S.resultLabel, { color: theme.textSecondary }]}>
                            {filteredResults.length} matching report{filteredResults.length !== 1 ? 's' : ''} found
                        </Text>
                        {filteredResults.map(item => (
                            <ItemCard
                                key={item.id}
                                item={item}
                                theme={theme}
                                type="lost"
                                isClaimed={claimedIds.has(item.id)}
                                currentUser={USER_PROFILE}
                                onPress={() => setSelectedItem(item)}
                            />
                        ))}
                        {filteredResults.length === 0 && (
                            <View style={S.noMatchBox}>
                                <Ionicons name="alert-circle-outline" size={40} color={theme.textSecondary} />
                                <Text style={[S.noMatchTitle, { color: theme.textPrimary }]}>No match found</Text>
                                <Text style={S.noMatchSub}>No one has reported this item lost. Submit a found report below.</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* ── STEP 2: File Report ────────────────────────────── */}
                <ReportFoundSection 
                    onReportPress={() => setShowReportModal(true)} 
                    theme={theme} 
                />
            </CollapsibleScreen>

            <DatePickerModal
                visible={showSearchDatePicker}
                onClose={() => setShowSearchDatePicker(false)}
                value={searchDate}
                onChange={setSearchDate}
                theme={theme}
                accentColor={theme.secondary}
            />

            <ReportCaseModal
                visible={showReportModal}
                onClose={() => setShowReportModal(false)}
                type="found"
                theme={theme}
                userProfile={USER_PROFILE}
                onSubmit={onReportSubmit}
            />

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
                userReports={RAW_OPEN.filter(c => c.type === 'found')}
                linkedPairs={linkedPairs}
                onClaimSubmit={onClaimSubmit}
                type="found_matched_lost"
            />
        </View>
    )
}

const styles = StyleSheet.create({})

export default FoundScreen
