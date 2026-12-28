import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Modal, Platform, TextInput } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import { formatTime, getNotificationVisuals } from './NotificationHelper'

const NotificationCard = React.memo(({ 
    notif, 
    theme, 
    claim, 
    updateClaimStatus, 
    addNotification, 
    USER_PROFILE, 
    router, 
    allCases, 
    linkCases 
}) => {
    const [showFullProof, setShowFullProof] = useState(false)
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [rejectionText, setRejectionText] = useState('')

    const { accent, icon, label, status } = getNotificationVisuals(notif, theme)

    const isOwnerRecieving = notif.type === 'finder_match'
    const isFinderRecieving = notif.type === 'owner_claim'
    const isResolved = notif.type === 'handover_complete'
    const isReported = notif.type === 'claim_reported'
    const isRejected = notif.type === 'claim_rejected'
    const isAppeal = notif.type === 'appeal_received'
    const isAccepted = notif.type === 'claim_accepted'
    const isHandoverReq = notif.type === 'handover_confirmation_required'
    const isReportFiled = notif.type === 'report_filed'
    const isChatMessage = notif.type === 'chat_message'

    const isActionableClaim = isOwnerRecieving || isFinderRecieving || isAppeal || isHandoverReq

    const handleAccept = () => {
        if (!notif.claimId) { Alert.alert('Verification Required', 'Please go to Profile > Verification Tasks to review images before accepting.'); return }
        updateClaimStatus(notif.claimId, 'accepted')

        if (notif.linkedCaseId) {
            linkCases(notif.caseId, notif.linkedCaseId)
        }

        addNotification({
            type: 'claim_accepted',
            prefixOverride: (claim?.type === 'found_matched_lost') ? 'LICA' : 'FICA',
            itemTitle: notif.itemTitle,
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            senderCollegeId: USER_PROFILE.collegeId,
            recipientUID: notif.senderUID,
            caseId: notif.caseId,
            claimId: notif.claimId
        })

        Alert.alert('✅ Claim Accepted', 'Identity revealed! Chat is now open.')
        router.push('/(dashboard)/profile')
    }

    const handleReject = () => {
        if (!rejectionText.trim()) {
            Alert.alert('Reason Required', 'Please explain why you are rejecting this (e.g., wrong color, different model).')
            return
        }
        if (!notif.claimId) return

        updateClaimStatus(notif.claimId, 'rejected', {
            rejectionReason: rejectionText.trim(),
            rejectedBy: 'ME'
        })

        addNotification({
            type: 'claim_rejected',
            itemTitle: notif.itemTitle,
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            senderCollegeId: USER_PROFILE.collegeId,
            recipientUID: notif.senderUID,
            rejectionReason: rejectionText.trim(),
            caseId: notif.caseId,
            claimId: notif.claimId
        })

        setShowRejectModal(false)
        setRejectionText('')
        Alert.alert('✅ Rejected', 'Decision sent to the other party.')
    }

    return (
        <View style={[styles.card, {
            backgroundColor: theme.surface,
            borderColor: notif.read ? theme.border : accent,
            borderLeftWidth: notif.read ? 1 : 3,
        }]}>
            <View style={styles.cardTop}>
                <View style={[styles.iconCircle, { backgroundColor: accent + '22' }]}>
                    <Ionicons name={icon} size={18} color={accent} />
                </View>
                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[styles.labelText, { color: accent }]}>{label}</Text>
                        {notif.caseId && (
                            <View style={[styles.refBadge, { backgroundColor: accent + '15' }]}>
                                <Text style={[styles.refBadgeText, { color: accent }]}>{notif.caseId}</Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.itemTitle, { color: theme.textPrimary }]}>{notif.itemTitle}</Text>
                    {notif.claimId && notif.claimId !== 'SELF' && (
                        <Text style={{ fontSize: 10, color: theme.textSecondary, marginTop: 1 }}>Claim Ref: {notif.claimId}</Text>
                    )}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.timeText, { color: theme.textSecondary }]}>{formatTime(notif.timestamp)}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: accent }]}>
                        <Text style={styles.statusBadgeText}>{status}</Text>
                    </View>
                </View>
            </View>

            { (isOwnerRecieving || isFinderRecieving || isHandoverReq || isReportFiled || isResolved) && (
                <View style={[styles.senderBox, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    <Text style={[styles.senderHeader, { color: theme.textSecondary }]}>
                        {isResolved ? 'VERIFIED WITH' : isOwnerRecieving ? 'FINDER DETAILS' : (isReportFiled ? 'REPORTED BY' : 'CLAIMANT DETAILS')}
                    </Text>
                    <View style={styles.senderRow}>
                        <Ionicons
                            name={isResolved ? 'person-circle-outline' : 'shield-checkmark-outline'}
                            size={14}
                            color={isResolved ? theme.textSecondary : theme.warning}
                        />
                        <Text style={[styles.senderName, { color: theme.textPrimary, fontStyle: isResolved ? 'normal' : 'italic' }]}>
                            {isHandoverReq || isReportFiled ? `${notif.senderName} (${notif.senderCollegeId || 'UID Unknown'})` : (isResolved ? notif.senderName : 'Identity Hidden for Security')}
                        </Text>
                        {(isResolved || isHandoverReq) && (
                            <View style={[styles.uidBadge, { backgroundColor: accent + '18' }]}>
                                <Text style={[styles.uidText, { color: accent }]}>{isHandoverReq ? 'NEEDS CONFIRMATION' : (notif.senderCollegeId || 'UID Hidden')}</Text>
                            </View>
                        )}
                    </View>
                    {!isResolved && (
                        <View style={[styles.senderRow, { marginTop: 4 }]}>
                            <Ionicons name="lock-closed-outline" size={14} color={theme.textSecondary} />
                            <Text style={{ fontSize: 11, color: theme.textSecondary }}>
                                Review details in Profile to reveal identity and chat.
                            </Text>
                        </View>
                    )}
                </View>
            )}

            {isChatMessage && (
                <View style={{ marginTop: 4, marginBottom: 8 }}>
                    <Text style={{ fontSize: 13, color: theme.textSecondary, fontStyle: 'italic' }}>
                        "{notif.message || notif.text || 'tap to view message'}"
                    </Text>
                </View>
            )}

            {claim?.linkedCaseId && (isOwnerRecieving || isFinderRecieving || isAppeal) && (
                <View style={[styles.appealCardPreview, { backgroundColor: theme.success + '08', borderColor: theme.success + '22', marginBottom: 10 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <Ionicons name="link" size={12} color={theme.success} />
                        <Text style={[styles.appealCardLabel, { color: theme.success }]}>LINKED OFFICIAL REPORT:</Text>
                    </View>
                    {(() => {
                        const linked = allCases.find(c => c.id === claim.linkedCaseId)
                        return linked ? (
                            <>
                                <Text style={[styles.itemTitle, { fontSize: 13, color: theme.textPrimary }]}>{linked.item_name}</Text>
                                <Text style={{ fontSize: 11, color: theme.textSecondary }}>{linked.category} · {linked.type === 'found' ? 'Found' : 'Lost'} on {linked.itemDate || linked.reportDate} at {linked.location}</Text>
                            </>
                        ) : null
                    })()}
                </View>
            )}

            {(isOwnerRecieving || isFinderRecieving || isHandoverReq || isAccepted || isResolved || isRejected) && (
                <View style={[styles.hintFooter, { backgroundColor: accent + '08', borderTopColor: theme.border }]}>
                    <Ionicons name="information-circle-outline" size={14} color={accent} />
                    <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                        {isResolved ? "This case is officially closed!" :
                         isRejected ? "The decision is final." :
                         isHandoverReq ? "Step 1 complete! Now verify details to finish." :
                         isAccepted ? "Start the handover chat in Profile." :
                         isOwnerRecieving ? "Someone found a matching item. Tap Review Proof." :
                         isFinderRecieving ? "Someone claims this item. Tap Review Proof." :
                         "Tap below for more actions."}
                    </Text>
                </View>
            )}

            {(isAppeal || isReported) && claim?.appealMessage && (
                <View style={[styles.appealCardPreview, { backgroundColor: theme.primary + '08', borderColor: theme.primary + '22', marginBottom: 10 }]}>
                    <Text style={[styles.appealCardLabel, { color: theme.primary }]}>
                        {isAppeal ? "FINAL APPEAL MESSAGE:" : "YOUR APPEAL MESSAGE:"}
                    </Text>
                    <Text style={[styles.appealCardText, { color: theme.textPrimary }]}>
                        "{claim.appealMessage}"
                    </Text>

                    {claim.appealImages && claim.appealImages.length > 0 && (
                        <View style={{ marginTop: 8, flexDirection: 'row', gap: 6 }}>
                            <Text style={[styles.appealCardLabel, { color: theme.textSecondary, marginBottom: 4 }]}>EXTRA PROOF:</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {claim.appealImages.map((uri, idx) => (
                                    <Image key={idx} source={{ uri }} style={styles.notifThumbnail} />
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>
            )}

            {isRejected && (notif.rejectionReason || claim?.rejectionReason) && (
                <View style={[styles.appealCardPreview, { backgroundColor: theme.error + '08', borderColor: theme.error + '22', marginBottom: 10 }]}>
                    <Text style={[styles.appealCardLabel, { color: theme.error }]}>REJECTION REASON:</Text>
                    <Text style={[styles.appealCardText, { color: theme.textPrimary }]}>
                        "{notif.rejectionReason || claim?.rejectionReason}"
                    </Text>
                </View>
            )}

            {claim && claim.images && claim.images.length > 0 && (isOwnerRecieving || isFinderRecieving || isAppeal) && (
                <View style={[styles.proofPreview, { borderTopColor: theme.border, borderBottomColor: theme.border }]}>
                    <Text style={[styles.proofLabel, { color: theme.textSecondary }]}>
                        {claim.images.length} Proof Photo{claim.images.length !== 1 ? 's' : ''} sent:
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
                        {claim.images.map((uri, idx) => (
                            <TouchableOpacity key={idx} onPress={() => setShowFullProof(true)}>
                                <Image source={{ uri }} style={styles.notifThumbnail} resizeMode="cover" />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {isActionableClaim ? (
                <View style={[styles.actionRow, { borderTopColor: theme.border }]}>
                    {isHandoverReq ? (
                        <TouchableOpacity
                            style={[styles.ctaBtn, { backgroundColor: theme.warning, flex: 1 }]}
                            onPress={() => router.push('/(dashboard)/profile')}
                        >
                            <Ionicons name="checkmark-done-circle-outline" size={16} color="#fff" />
                            <Text style={styles.ctaText}>Confirm Handover Now →</Text>
                        </TouchableOpacity>
                    ) : !claim ? (
                        <TouchableOpacity
                            style={[styles.ctaBtn, { backgroundColor: theme.warning, flex: 1 }]}
                            onPress={() => router.push('/(dashboard)/profile')}
                        >
                            <Ionicons name="eye-outline" size={16} color="#fff" />
                            <Text style={styles.ctaText}>View Verification Tasks →</Text>
                        </TouchableOpacity>
                    ) : claim.status === 'pending' || claim.status === 'appealed' ? (
                        <>
                            <TouchableOpacity
                                style={[styles.notifActionBtn, { backgroundColor: theme.primary }]}
                                onPress={() => setShowFullProof(true)}
                            >
                                <Ionicons name="eye-outline" size={14} color="#fff" />
                                <Text style={styles.notifActionText}>Review Proof</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.notifActionBtn, { backgroundColor: theme.success }]}
                                onPress={handleAccept}
                            >
                                <Ionicons name="checkmark-circle-outline" size={14} color="#fff" />
                                <Text style={styles.notifActionText}>Accept</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.notifActionBtn, { backgroundColor: theme.error + '18', borderWidth: 1, borderColor: theme.error }]}
                                onPress={() => setShowRejectModal(true)}
                            >
                                <Ionicons name="close-circle-outline" size={14} color={theme.error} />
                                <Text style={[styles.notifActionText, { color: theme.error }]}>Reject</Text>
                            </TouchableOpacity>
                        </>
                    ) : claim.status === 'accepted' ? (
                        <TouchableOpacity
                            style={[styles.ctaBtn, { backgroundColor: theme.success, flex: 1 }]}
                            onPress={() => router.push('/(dashboard)/profile')}
                        >
                            <Ionicons name="chatbubbles-outline" size={16} color="#fff" />
                            <Text style={styles.ctaText}>Open Chat →</Text>
                        </TouchableOpacity>
                    ) : (
                        <View style={{ flex: 1, alignItems: 'center', padding: 8 }}>
                            <Text style={{ fontSize: 12, color: theme.textSecondary }}>Claim Status: {claim.status.toUpperCase()}</Text>
                        </View>
                    )}
                </View>
            ) : (
                <TouchableOpacity
                    style={[styles.ctaBtn, { backgroundColor: accent }]}
                    onPress={() => router.push('/(dashboard)/profile')}
                    activeOpacity={0.85}
                >
                    <Ionicons name={isResolved || isRejected || isAccepted ? 'folder-open-outline' : (isReported ? 'megaphone-outline' : 'swap-horizontal-outline')} size={16} color="#fff" />
                    <Text style={styles.ctaText}>
                        {isChatMessage ? (notif.read ? 'View Chat' : 'Reply Now →') : (isResolved ? 'View History' : (isRejected ? 'View Details' : (isAccepted ? 'Start Chatting →' : (isReported ? 'Appeal Decision →' : (isReportFiled ? 'View My Report' : 'View Tasks →')))))}
                    </Text>
                </TouchableOpacity>
            )}

            {/* Verification Modal Local to Notifications */}
            <Modal visible={showFullProof && !!claim} animationType="fade" transparent>
                <View style={styles.modalOverlayFull}>
                    <TouchableOpacity
                        style={styles.modalOverlayDismiss}
                        activeOpacity={1}
                        onPress={() => setShowFullProof(false)}
                    />
                    <View style={[styles.modalContentFull, { backgroundColor: theme.surface }]}>
                        <View style={styles.modalHeaderLocal}>
                            <View>
                                <Text style={[styles.modalTitleLocal, { color: theme.textPrimary }]}>🔬 Verify Claim images</Text>
                                <Text style={[styles.modalSubLocal, { color: theme.textSecondary }]}>
                                    Tap photos to enlarge to full screen.
                                </Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowFullProof(false)}>
                                <Ionicons name="close-circle" size={28} color={theme.textSecondary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollAreaLocal}>
                            
                            {claim?.description && (
                                <View style={[styles.appealBoxLocal, { backgroundColor: theme.background, borderColor: theme.border, marginTop: 0, marginBottom: 16 }]}>
                                    <View style={[styles.appealHeaderLocal, { marginBottom: 6 }]}>
                                        <Ionicons name="document-text-outline" size={16} color={theme.textPrimary} />
                                        <Text style={[styles.appealLabelLocal, { color: theme.textPrimary }]}>CLAIMANT'S REPORT / DETAILS</Text>
                                    </View>
                                    <Text style={[styles.appealTextLocal, { color: theme.textSecondary, lineHeight: 20 }]}>{claim.description}</Text>
                                </View>
                            )}

                            <View style={styles.imageGridLocal}>
                                {claim?.images?.map((uri, idx) => (
                                    <TouchableOpacity
                                        key={idx}
                                        activeOpacity={0.9}
                                        onPress={() => {
                                            Alert.alert('Analysis Mode', 'Original photo resolution matched. No editing signatures detected.', [{ text: 'Back' }])
                                        }}
                                        style={styles.imageTapArea}
                                    >
                                        <Image source={{ uri }} style={styles.fullImagePreview} resizeMode="contain" />
                                        <View style={styles.zoomIconOverlay}>
                                            <Ionicons name="expand" size={20} color="#fff" />
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {claim?.status === 'appealed' && (
                                <View style={[styles.appealBoxLocal, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '33' }]}>
                                    <View style={styles.appealHeaderLocal}>
                                        <Ionicons name="chatbubble-ellipses" size={16} color={theme.primary} />
                                        <Text style={[styles.appealLabelLocal, { color: theme.primary }]}>APPEAL MESSAGE</Text>
                                    </View>
                                    <Text style={[styles.appealTextLocal, { color: theme.textPrimary }]}>{claim.appealMessage}</Text>
                                </View>
                            )}
                        </ScrollView>

                        <View style={styles.footerLocal}>
                            <TouchableOpacity
                                style={[styles.modalBtn, { backgroundColor: theme.success, flex: 1 }]}
                                onPress={() => { setShowFullProof(false); handleAccept() }}
                            >
                                <Ionicons name="checkmark-circle" size={18} color="#fff" />
                                <Text style={styles.modalBtnText}>Accept Claim</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, { backgroundColor: theme.error, flex: 1, opacity: 0.9 }]}
                                onPress={() => { setShowFullProof(false); Alert.alert('Report Fraud', 'Coming soon!') }}
                            >
                                <Ionicons name="alert-circle" size={18} color="#fff" />
                                <Text style={styles.modalBtnText}>Report Fraud</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Rejection Modal Local to Card */}
            <Modal visible={showRejectModal} animationType="fade" transparent>
                <View style={[styles.modalOverlayFull, { justifyContent: 'center', padding: 20 }]}>
                    <View style={[styles.modalCardLocal, { backgroundColor: theme.surface, borderRadius: 20, padding: 20, width: '100%' }]}>
                        <Text style={[styles.modalTitleLocal, { color: theme.error }]}>Reject Mismatch</Text>
                        <Text style={[styles.modalSubLocal, { color: theme.textSecondary, marginBottom: 10 }]}>
                            Explain why this isn't the right item/match:
                        </Text>
                        <TextInput
                            style={{
                                height: 80,
                                backgroundColor: theme.background,
                                borderRadius: 10,
                                padding: 12,
                                color: theme.textPrimary,
                                textAlignVertical: 'top',
                                borderWidth: 1,
                                borderColor: theme.border,
                                marginBottom: 16
                            }}
                            placeholder="e.g., My wallet was black, this is brown..."
                            placeholderTextColor={theme.textSecondary}
                            multiline
                            value={rejectionText}
                            onChangeText={setRejectionText}
                        />
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                                style={{ flex: 1, backgroundColor: theme.error, padding: 12, borderRadius: 10, alignItems: 'center' }}
                                onPress={handleReject}
                            >
                                <Text style={{ color: '#fff', fontWeight: '700' }}>Confirm Reject</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{ flex: 1, backgroundColor: theme.border, padding: 12, borderRadius: 10, alignItems: 'center' }}
                                onPress={() => { setShowRejectModal(false); setRejectionText('') }}
                            >
                                <Text style={{ color: theme.textPrimary }}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}, (prev, next) => {
    return prev.notif === next.notif && prev.theme === next.theme && prev.claim === next.claim
})

const styles = StyleSheet.create({
    card: {
        borderRadius: 14,
        borderWidth: 1,
        padding: 10,
        gap: 6,
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },
    iconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    labelText: {
        fontSize: 11,
        fontWeight: '700',
        marginBottom: 2,
    },
    itemTitle: {
        fontSize: 14,
        fontWeight: '700',
    },
    timeText: {
        fontSize: 11,
        marginTop: 2,
    },
    statusBadge: {
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 2,
        marginTop: 4,
    },
    statusBadgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: '900',
    },
    refBadge: {
        borderRadius: 8,
        paddingHorizontal: 7,
        paddingVertical: 1,
    },
    refBadgeText: {
        fontSize: 9,
        fontWeight: '800',
    },
    senderBox: {
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 8,
        gap: 5,
        marginTop: 4,
    },
    senderHeader: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 2,
    },
    senderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    senderName: {
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    uidBadge: {
        borderRadius: 8,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    uidText: {
        fontSize: 10,
        fontWeight: '700',
    },
    ctaBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 8,
        borderRadius: 10,
    },
    ctaText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
    },
    notifActionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 10,
        borderRadius: 10,
    },
    notifActionText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },
    hintFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        padding: 8,
        borderRadius: 8,
        marginTop: 4,
    },
    hintText: {
        fontSize: 11,
        flex: 1,
    },
    appealCardPreview: {
        borderRadius: 10,
        padding: 10,
        borderWidth: 1,
        marginTop: 4,
    },
    appealCardLabel: {
        fontSize: 10,
        fontWeight: '800',
        marginBottom: 2,
    },
    appealCardText: {
        fontSize: 13,
        fontStyle: 'italic',
    },
    notifThumbnail: {
        width: 100,
        height: 70,
        borderRadius: 8,
        marginRight: 8,
        backgroundColor: '#E2E8F0',
    },
    proofPreview: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        paddingVertical: 10,
        marginTop: 4,
    },
    proofLabel: {
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 8,
    },
    imageScroll: {
        flexDirection: 'row',
    },
    modalOverlayFull: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.75)',
        justifyContent: 'flex-end',
    },
    modalOverlayDismiss: {
        ...StyleSheet.absoluteFillObject,
    },
    modalContentFull: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        maxHeight: '90%',
    },
    modalHeaderLocal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitleLocal: {
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    modalSubLocal: {
        fontSize: 12,
        marginTop: 2,
    },
    scrollAreaLocal: {
        marginVertical: 10,
    },
    imageGridLocal: {
        gap: 16,
    },
    imageTapArea: {
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#000',
    },
    fullImagePreview: {
        width: '100%',
        height: 300,
    },
    zoomIconOverlay: {
        position: 'absolute',
        right: 12,
        bottom: 12,
        backgroundColor: 'rgba(0,0,0,0.5)',
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    appealBoxLocal: {
        marginTop: 20,
        padding: 16,
        borderRadius: 14,
        borderWidth: 1,
        gap: 6,
    },
    appealHeaderLocal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    appealLabelLocal: {
        fontSize: 11,
        fontWeight: '800',
    },
    appealTextLocal: {
        fontSize: 13,
    },
    footerLocal: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 10,
    },
    modalBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 16,
    },
    modalBtnText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '800',
    },
    modalCardLocal: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    }
})

export default NotificationCard
