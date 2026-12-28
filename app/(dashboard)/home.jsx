import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    ActivityIndicator, Alert
} from 'react-native'
import { useState, useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { Ionicons } from '@expo/vector-icons'
import { useRouter, Redirect } from 'expo-router'
import { useNotifications } from '../../context/NotificationContext'
import { useAuth } from '../../context/AuthContext'
import { useCases } from '../../context/CasesContext'
import S from '../../constants/SharedStyles'
import { FloatingBackground } from '../../constants/SharedComponents'

// Modular Components
import LiveCounter from '../../components/Home/LiveCounter'
import RecentResolvedFeed from '../../components/Home/RecentResolvedFeed'
import ItemCard from '../../components/Shared/ItemCard'
import SectionHeader from '../../components/Shared/SectionHeader'
import ClaimModal from '../../components/Shared/ClaimModal'
import UserCaseDetailModal from '../../components/Home/UserCaseDetailModal'
import CollapsibleScreen from '../../components/Shared/CollapsibleScreen'
import { HomeHeader } from '../../components/Shared/SharedHeaders'

const FilterRow = ({ current, onSelect, theme, accent }) => {
    const options = ['Today', 'This Week', 'This Month']
    return (
        <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 4, gap: 8, marginBottom: 15 }}
        >
            {options.map(opt => {
                const isActive = current === opt
                return (
                    <TouchableOpacity
                        key={opt}
                        onPress={() => onSelect(opt)}
                        activeOpacity={0.7}
                        style={[
                            styles.filterChip,
                            { 
                                backgroundColor: isActive ? accent : theme.surface,
                                borderColor: isActive ? '#000' : theme.border,
                                borderWidth: isActive ? 2 : 1.5
                            }
                        ]}
                    >
                        <Text style={[
                            styles.filterText, 
                            { color: isActive ? '#000' : theme.textSecondary, fontWeight: isActive ? '900' : '700' }
                        ]}>
                            {opt}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </ScrollView>
    )
}

const HomeScreen = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { addNotification } = useNotifications()
    const { currentUser: USER_PROFILE } = useAuth()
    const {
        openLost, openFound, closedLost, closedFound,
        addClaim, getVisibleCases, claims, linkedPairs
    } = useCases()

    const router = useRouter()

    const claimedIds = useMemo(() => {
        const set = new Set()
        if (USER_PROFILE?.uid) {
            claims.forEach(c => {
                if (c.initiatorUID === USER_PROFILE.uid || c.claimantUID === USER_PROFILE.uid || c.senderUID === USER_PROFILE.uid) set.add(c.caseId)
            })
        }
        return set
    }, [claims, USER_PROFILE])

    const openCases = getVisibleCases([...openLost, ...openFound], USER_PROFILE)
    const closedCases = getVisibleCases([...closedLost, ...closedFound], USER_PROFILE)

    const [showClaimModal, setShowClaimModal] = useState(false)
    const [selectedItem, setSelectedItem] = useState(null)
    const [lostDateFilter, setLostDateFilter] = useState('This Month')
    const [foundDateFilter, setFoundDateFilter] = useState('This Month')

    if (!USER_PROFILE) {
        return (
            <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    if (USER_PROFILE?.role?.trim().toLowerCase() === 'admin') {
        return <Redirect href="/(dashboard)/admin" />
    }

    const safeParseDate = (dateStr) => {
        if (!dateStr) return new Date(NaN);
        let d = new Date(dateStr);
        if (!isNaN(d.getTime())) return d;
        const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
        const parts = String(dateStr).toLowerCase().replace(/,/g, '').split(/\s+/);
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = months[parts[1].slice(0, 3)];
            const year = parseInt(parts[2], 10);
            if (!isNaN(day) && month !== undefined && !isNaN(year)) return new Date(year, month, day);
        }
        return new Date(NaN);
    };

    const filterByDate = (items, filter) => {
        if (filter === 'All') return items
        const now = new Date()
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
        const monthAgo = new Date(today); monthAgo.setMonth(monthAgo.getMonth() - 1);
        const sixMonthsAgo = new Date(today); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        return items.filter(item => {
            const dateStr = item.reportDate || item.itemDate
            const parsed = safeParseDate(dateStr)
            if (isNaN(parsed)) return filter === 'All'
            const d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
            if (filter === 'Today') return d.getTime() === today.getTime()
            if (filter === 'This Week') return d >= weekAgo
            if (filter === 'This Month') return d >= monthAgo
            if (filter === 'Last 6 Months') return d >= sixMonthsAgo
            return true
        })
    }

    const limitSixMonths = (items) => {
        const dLimit = new Date(); dLimit.setMonth(dLimit.getMonth() - 6);
        const startOfLimit = new Date(dLimit.getFullYear(), dLimit.getMonth(), dLimit.getDate())
        return items.filter(i => {
            const dateStr = i.reportDate || i.itemDate
            const parsed = safeParseDate(dateStr)
            return isNaN(parsed) || parsed >= startOfLimit
        })
    }

    const activeOpenCases = limitSixMonths(openCases);
    const activeClosedCases = limitSixMonths(closedCases).filter(c => c.closedWith && c.linkedClosure !== true);
    
    const allLost = activeOpenCases.filter(c => c.type === 'lost')
    const allFound = activeOpenCases.filter(c => c.type === 'found')
    const filteredLost = filterByDate(allLost, lostDateFilter)
    const filteredFound = filterByDate(allFound, foundDateFilter)

    const handleClaimSubmit = async (claimData) => {
        const { selectedLinkedCaseId, claimDescription, claimImages, targetItem } = claimData;
        const isOwnerClaimingFound = targetItem.type === 'found';

        const newClaim = await addClaim({
            caseId: targetItem.id,
            itemTitle: targetItem.item_name,
            ownerUID: isOwnerClaimingFound ? USER_PROFILE.uid : targetItem.reporterUID,
            ownerName: isOwnerClaimingFound ? USER_PROFILE.name : (targetItem.reporterName || 'Hidden'),
            founderUID: isOwnerClaimingFound ? targetItem.reporterUID : USER_PROFILE.uid,
            founderName: isOwnerClaimingFound ? (targetItem.reporterName || 'Hidden') : USER_PROFILE.name,
            images: claimImages,
            description: claimDescription,
            linkedCaseId: selectedLinkedCaseId,
            type: targetItem.type === 'lost' ? 'found_matched_lost' : 'lost_matched_found'
        }, USER_PROFILE);

        if (newClaim.error) {
            Alert.alert('Already Sent', newClaim.error);
            return false;
        }

        addNotification({
            type: targetItem.type === 'lost' ? 'finder_match' : 'owner_claim',
            itemTitle: targetItem.item_name,
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            senderCollegeId: USER_PROFILE.collegeId,
            recipientUID: targetItem.reporterUID,
            caseId: targetItem.id,
            claimId: newClaim.id,
        });

        Alert.alert(
            targetItem.type === 'lost' ? '✅ Finding Confirmed' : '✅ Proof Submitted',
            'Successfully sent! You can track this in Profile > My Claims.',
            [{ text: 'OK', onPress: () => router.push('/(dashboard)/profile') }]
        );
        return true;
    };

    const handleLinkPress = (type) => {
        const isLostType = type === 'lost';
        const myCounterReports = (isLostType ? openFound : openLost).filter(c => c.reporterUID === USER_PROFILE.uid);

        if (myCounterReports.length === 0) {
            Alert.alert(
                'No Matching Report',
                `You must first file a ${isLostType ? 'Found' : 'Lost'} Report for this item before linking.`,
                [
                    { text: 'File Report Now', onPress: () => router.push(`/(dashboard)/${isLostType ? 'found' : 'lost'}?autoReport=true`) },
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
            return;
        }
        setShowClaimModal(true);
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            <FloatingBackground theme={theme} />
            <CollapsibleScreen 
                header={<HomeHeader theme={theme} />}
                contentContainerStyle={S.container} 
                showsVerticalScrollIndicator={false}
            >
                
                {/* ─── Global Resolved Stats ─────────────────────────── */}
                <LiveCounter count={activeClosedCases.length} theme={theme} />

                {/* ─── Action Buttons ──────────────────────────────── */}
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 25 }}>
                    <TouchableOpacity
                        onPress={() => router.push('/(dashboard)/lost')}
                        activeOpacity={0.88}
                        style={[styles.mainActionBtn, { backgroundColor: theme.primary }]}
                    >
                        <View style={styles.actionIconCircle}><Ionicons name="search" size={18} color={theme.primary} /></View>
                        <Text style={styles.actionText}>I Lost Something</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => router.push('/(dashboard)/found')}
                        activeOpacity={0.88}
                        style={[styles.mainActionBtn, { backgroundColor: theme.secondary }]}
                    >
                        <View style={styles.actionIconCircle}><Ionicons name="hand-right" size={18} color={theme.secondary} /></View>
                        <Text style={styles.actionText}>I Found Something</Text>
                    </TouchableOpacity>
                </View>

                {/* ─── Live Data Sections ────────────────────────── */}
                <SectionHeader title="Active Lost Items" icon="documents-outline" color={theme.primary} />
                <View style={{ marginTop: 8 }}>
                    <FilterRow current={lostDateFilter} onSelect={setLostDateFilter} theme={theme} accent={theme.primary} />
                </View>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 12, paddingRight: 20 }}
                    style={{ marginBottom: 20 }}
                >
                    {filteredLost.slice(0, 5).map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            type="lost" 
                            theme={theme} 
                            isClaimed={claimedIds.has(item.id)} 
                            currentUser={USER_PROFILE} 
                            onPress={() => setSelectedItem(item)} 
                            customWidth={280}
                        />
                    ))}
                    {filteredLost.length > 5 && (
                        <TouchableOpacity 
                            onPress={() => router.push('/(dashboard)/lost')} 
                            style={[styles.seeMoreCard, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}
                        >
                            <Ionicons name="arrow-forward-circle" size={32} color={theme.primary} />
                            <Text style={[styles.seeMoreText, { color: theme.primary, marginTop: 8 }]}>View All</Text>
                        </TouchableOpacity>
                    )}
                    {filteredLost.length === 0 && (
                        <View style={[styles.emptyHorizontal, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No lost items reported {lostDateFilter.toLowerCase()}.</Text>
                        </View>
                    )}
                </ScrollView>

                <SectionHeader title="Recent Found Items" icon="checkbox-outline" color={theme.secondary} />
                <View style={{ marginTop: 8 }}>
                    <FilterRow current={foundDateFilter} onSelect={setFoundDateFilter} theme={theme} accent={theme.secondary} />
                </View>
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 12, paddingRight: 20 }}
                    style={{ marginBottom: 20 }}
                >
                    {filteredFound.slice(0, 5).map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            type="found" 
                            theme={theme} 
                            isClaimed={claimedIds.has(item.id)} 
                            currentUser={USER_PROFILE} 
                            onPress={() => setSelectedItem(item)} 
                            customWidth={280}
                        />
                    ))}
                    {filteredFound.length > 5 && (
                        <TouchableOpacity 
                            onPress={() => router.push('/(dashboard)/found')} 
                            style={[styles.seeMoreCard, { backgroundColor: theme.secondary + '20', borderColor: theme.secondary }]}
                        >
                            <Ionicons name="arrow-forward-circle" size={32} color={theme.secondary} />
                            <Text style={[styles.seeMoreText, { color: theme.secondary, marginTop: 8 }]}>View All</Text>
                        </TouchableOpacity>
                    )}
                    {filteredFound.length === 0 && (
                        <View style={[styles.emptyHorizontal, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No found items reported {foundDateFilter.toLowerCase()}.</Text>
                        </View>
                    )}
                </ScrollView>

                {/* ─── Recently Handed Over ─────────────────────────── */}
                <RecentResolvedFeed 
                    cases={activeClosedCases} 
                    theme={theme} 
                    onPress={(item) => setSelectedItem(item)} 
                />

            </CollapsibleScreen>

            <UserCaseDetailModal
                visible={!!selectedItem}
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
                userReports={openLost.concat(openFound)}
                onClaimSubmit={handleClaimSubmit}
                type={selectedItem?.type === 'lost' ? 'found_matched_lost' : 'lost_matched_found'}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    statsGrid: { flexDirection: 'row', gap: 12 },
    statBox: { flex: 1, padding: 16 },
    statIconBox: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    statLabel: { fontSize: 10, fontWeight: '900', marginBottom: 2 },
    statValue: { fontSize: 24, fontWeight: '900' },
    statSub: { fontSize: 10, fontWeight: '700' },
    mainActionBtn: {
        flex: 1, height: 80, borderRadius: 24, borderWidth: 2, borderColor: '#000',
        alignItems: 'center', justifyContent: 'center', gap: 6
    },
    actionIconCircle: { width: 34, height: 34, backgroundColor: '#000', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    actionText: { fontSize: 12, fontWeight: '900', color: '#000' },
    summaryList: { padding: 12, borderRadius: 24, borderWidth: 1, gap: 10, marginBottom: 15 },
    seeMore: { alignItems: 'center', paddingVertical: 8 },
    seeMoreCard: {
        width: 120,
        height: '100%',
        borderRadius: 24,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 2,
    },
    seeMoreText: { fontSize: 13, fontWeight: '800', color: '#000' },
    emptyHorizontal: {
        width: 300,
        padding: 20,
        borderRadius: 20,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: { textAlign: 'center', padding: 20, fontStyle: 'italic', opacity: 0.5 },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 70,
    },
    filterText: {
        fontSize: 11,
        letterSpacing: 0.3,
    },
})

export default HomeScreen
