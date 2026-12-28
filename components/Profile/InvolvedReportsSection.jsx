import React, { useMemo } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import SectionCard from './SectionCard'
import OpenCaseCard from './OpenCaseCard'
import CaseActionButton from './CaseActionButton'

const InvolvedReportsSection = ({
    allMyOpen,
    linkedPairs,
    openCases,
    USER_PROFILE,
    claims,
    myAcceptedClaimCaseIds,
    RAW_OPEN,
    theme,
    onInitiateHandover,
    onMarkRetrieved,
    onCancelClosure,
    styles // Pass in common styles
}) => {
    // Unique "Transactions" Grouping Logic
    const involvedGroups = useMemo(() => {
        const groupedIds = new Set()
        const uniqueGroups = []

        allMyOpen.forEach(c => {
            if (groupedIds.has(c.id)) return

            // Check if this case is part of a linked pair
            const link = linkedPairs.find(p => p.lostId === c.id || p.foundId === c.id)
            if (link) {
                // If linked, gather both IDs and mark as grouped
                groupedIds.add(link.lostId)
                groupedIds.add(link.foundId)
                
                const lostMember = openCases.find(oc => oc.id === link.lostId)
                const foundMember = openCases.find(oc => oc.id === link.foundId)
                
                // MERGE Handover State: If EITHER part of the pair is "Awaiting Confirmation", 
                // the whole transaction should be visually moved to "Pending Handover"
                const combinedAwaiting = lostMember?.awaitingConfirmation || foundMember?.awaitingConfirmation || null

                // Prefer the 'found' case as the primary visual for the transaction
                const primaryCase = foundMember || lostMember || c
                uniqueGroups.push({
                    ...primaryCase,
                    awaitingConfirmation: combinedAwaiting
                })
            } else {
                // Independent report
                groupedIds.add(c.id)
                uniqueGroups.push(c)
            }
        })

        // Active cases: No handover yet OR other party initiated (I need to confirm)
        // Cases that "Vanished" (waiting for other party) are shown here but handled visually
        const active = uniqueGroups.filter(c => !c.awaitingConfirmation || c.awaitingConfirmation.initiatorUID !== USER_PROFILE.uid)
        const pending = uniqueGroups.filter(c => c.awaitingConfirmation && c.awaitingConfirmation.initiatorUID === USER_PROFILE.uid)

        return { active, pending }
    }, [allMyOpen, linkedPairs, openCases, USER_PROFILE.uid])

    return (
        <>
            <SectionCard 
                title="Active Involved Reports" 
                icon="📋" 
                count={involvedGroups.active.length}
                theme={theme}
            >
                {involvedGroups.active.length === 0 ? (
                    <Text style={[styles.emptyText, { color: theme.textSecondary, fontSize: 11 }]}>
                        No open reports — submit from the Lost/Found tabs.
                    </Text>
                ) : (
                    involvedGroups.active.map(item => (
                        <View key={item.id}>
                            <OpenCaseCard
                                item={item}
                                theme={theme}
                                onPress={null} // Non-interactive card, as per parent's instruction
                            />
                            <CaseActionButton
                                item={item}
                                theme={theme}
                                USER_PROFILE={USER_PROFILE}
                                claims={claims}
                                myAcceptedClaimCaseIds={myAcceptedClaimCaseIds}
                                RAW_OPEN={RAW_OPEN}
                                onInitiateHandover={onInitiateHandover}
                                onMarkRetrieved={onMarkRetrieved}
                                onCancelClosure={onCancelClosure}
                                styles={styles}
                            />
                        </View>
                    ))
                )}
            </SectionCard>

            {involvedGroups.pending.length > 0 && (
                <SectionCard 
                    title="Pending Confirmation" 
                    icon="⏳" 
                    count={involvedGroups.pending.length}
                    theme={theme}
                >
                    {involvedGroups.pending.map(item => (
                        <View key={item.id}>
                            <OpenCaseCard item={item} theme={theme} onPress={null} />
                            <CaseActionButton
                                item={item}
                                theme={theme}
                                USER_PROFILE={USER_PROFILE}
                                claims={claims}
                                myAcceptedClaimCaseIds={myAcceptedClaimCaseIds}
                                RAW_OPEN={RAW_OPEN}
                                onInitiateHandover={onInitiateHandover}
                                onMarkRetrieved={onMarkRetrieved}
                                onCancelClosure={onCancelClosure}
                                styles={styles}
                            />
                        </View>
                    ))}
                </SectionCard>
            )}
        </>
    )
}

export default InvolvedReportsSection
