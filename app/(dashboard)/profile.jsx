import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    Modal, TextInput, KeyboardAvoidingView, Platform, Alert, Image, Switch, ActivityIndicator
} from 'react-native'
import React, { Fragment, useState, useRef, useEffect, useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { Ionicons } from '@expo/vector-icons'
import { useCases } from '../../context/CasesContext'
import { useNotifications } from '../../context/NotificationContext'
import * as ImagePicker from 'expo-image-picker'
import { useAuth } from '../../context/AuthContext'
import { LinearGradient } from 'expo-linear-gradient'
import { FloatingBackground } from '../../constants/SharedComponents'

// Modular Components
import InfoRow from '../../components/Profile/InfoRow'
import SectionCard from '../../components/Profile/SectionCard'
import OpenCaseCard from '../../components/Profile/OpenCaseCard'
import ClosedCaseRow from '../../components/Profile/ClosedCaseRow'
import VerificationModal from '../../components/Profile/VerificationModal'
import RejectReasonModal from '../../components/Profile/RejectReasonModal'
import ChatModal from '../../components/Profile/ChatModal'
import AppealModal from '../../components/Profile/AppealModal'
import HandoverModal from '../../components/Profile/HandoverModal'
import ReportUserModal from '../../components/Profile/ReportUserModal'

// NEW Modular Section
import InvolvedReportsSection from '../../components/Profile/InvolvedReportsSection'

const ProfileScreen = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)

    const { currentUser: USER_PROFILE, updatePrivacySettings } = useAuth()
    const { 
        openCases: RAW_OPEN, 
        closedCases: RAW_CLOSED, 
        closeCase, 
        linkCases, 
        linkedPairs, 
        claims, 
        updateClaimStatus, 
        addChatMessage, 
        initiateClose, 
        cancelClosure, 
        getVisibleCases 
    } = useCases()

    // Privacy Logic: Mask data at the component boundary
    const openCases = useMemo(() => getVisibleCases(RAW_OPEN, USER_PROFILE, claims), [RAW_OPEN, USER_PROFILE, claims])
    const closedCases = useMemo(() => getVisibleCases(RAW_CLOSED, USER_PROFILE, claims), [RAW_CLOSED, USER_PROFILE, claims])

    const { addNotification } = useNotifications()

    // State for Claims, Modals & Chat
    const [selectedClaim, setSelectedClaim] = useState(null)
    const [showVerifyModal, setShowVerifyModal] = useState(false)
    const [showChatModal, setShowChatModal] = useState(false)
    const [showAppealModal, setShowAppealModal] = useState(false)
    const [showRejectModal, setShowRejectModal] = useState(false)
    const [msgText, setMsgText] = useState('')
    const [appealText, setAppealText] = useState('')
    const [rejectionText, setRejectionText] = useState('')
    const [appealImages, setAppealImages] = useState([])
    const [showReportUserModal, setShowReportUserModal] = useState(false)
    const [reportUserText, setReportUserText] = useState('')
    const [isProcessing, setIsProcessing] = useState(false)
    const chatScrollViewRef = useRef(null)
    
    // Stats calculation
    const myAcceptedClaimCaseIds = useMemo(() => 
        new Set(claims.filter(cl => (cl.initiatorUID === USER_PROFILE?.uid || cl.claimantUID === USER_PROFILE?.uid) && cl.status === 'accepted').map(cl => cl.caseId)),
        [claims, USER_PROFILE?.uid]
    )

    const allMyOpen = useMemo(() => 
        openCases.filter(c => c.reporterUID === USER_PROFILE?.uid || myAcceptedClaimCaseIds.has(c.id)),
        [openCases, USER_PROFILE?.uid, myAcceptedClaimCaseIds]
    )

    const myFiledReportsCount = useMemo(() =>
        RAW_OPEN.filter(c => c.reporterUID === USER_PROFILE?.uid).length,
        [RAW_OPEN, USER_PROFILE?.uid]
    )

    // Sync chat scroll
    useEffect(() => {
        if (showChatModal && selectedClaim) {
            const currentClaim = claims.find(c => c.id === selectedClaim?.id)
            if (currentClaim?.messages?.length > 0) {
                setTimeout(() => chatScrollViewRef.current?.scrollToEnd({ animated: true }), 100)
            }
        }
    }, [claims, showChatModal, selectedClaim])

    if (!USER_PROFILE) {
        return (
            <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    // Logic for Claims Lists
    const incomingClaims = useMemo(() =>
        claims.filter(cl =>
            openCases.some(oc => oc.id === cl.caseId && (oc.reporterUID === USER_PROFILE?.uid))
        ),
        [claims, openCases, USER_PROFILE?.uid]
    )

    const mySentClaims = useMemo(() =>
        claims.filter(cl => {
            const isSender = (cl.ownerUID === USER_PROFILE?.uid && cl.type === 'lost_matched_found') ||
                             (cl.founderUID === USER_PROFILE?.uid && cl.type === 'found_matched_lost') ||
                             (cl.initiatorUID === USER_PROFILE?.uid) ||
                             (cl.senderUID === USER_PROFILE?.uid);
            
            const isHandedOver = cl.status === 'handed_over' || cl.status === 'closed_elsewhere';
            const caseIsOpen = RAW_OPEN.some(oc => oc.id === cl.caseId);
            
            return isSender && caseIsOpen && !isHandedOver;
        }),
        [claims, USER_PROFILE?.uid, RAW_OPEN]
    )

    const handleAcceptClaim = async (claimId) => {
        if (isProcessing) return
        setIsProcessing(true)

        const claim = claims.find(c => c.id === claimId)
        const caseObj = RAW_OPEN.find(c => c.id === claim?.caseId)

        const alreadyAccepted = claims.some(cl => cl.caseId === claim?.caseId && cl.status === 'accepted')
        if (alreadyAccepted) {
            Alert.alert('Consolidation Required', 'You are already coordinating with someone else for this item.')
            setIsProcessing(false)
            return
        }

        if (claim && caseObj) {
            let bestLinkTarget = claim.linkedCaseId
            if (!bestLinkTarget) {
                const oppositeType = caseObj.type === 'lost' ? 'found' : 'lost'
                const candidate = RAW_OPEN.find(c => c.type === oppositeType && (c.reporterUID === claim.initiatorUID))
                if (candidate) bestLinkTarget = candidate.id
            }

            const extraData = { linkedCaseId: bestLinkTarget || null }
            if (claim.type === 'found_matched_lost') {
                extraData.ownerUID = USER_PROFILE.uid
                extraData.ownerName = USER_PROFILE.name
            } else if (claim.type === 'lost_matched_found') {
                extraData.founderUID = USER_PROFILE.uid
                extraData.founderName = USER_PROFILE.name
            }

            await updateClaimStatus(claimId, 'accepted', extraData)
            if (bestLinkTarget) await linkCases(claim.caseId, bestLinkTarget)

            await addNotification({
                type: 'claim_accepted',
                prefixOverride: claim.type === 'found_matched_lost' ? 'LICA' : 'FICA',
                itemTitle: caseObj.item_name,
                senderName: USER_PROFILE.name,
                senderUID: USER_PROFILE.uid,
                senderCollegeId: USER_PROFILE.collegeId,
                recipientUID: (claim.founderUID === USER_PROFILE.uid ? claim.ownerUID : claim.founderUID) || claim.initiatorUID || claim.senderUID,
                caseId: caseObj.id,
                claimId: claim.id
            })
        }

        setShowVerifyModal(false)
        setIsProcessing(false)
        Alert.alert('✅ Claim Accepted', 'Chat is now open for handover coordination.')
    }

    const handleRejectClaim = () => {
        if (!rejectionText.trim()) {
            Alert.alert('Reason Required', 'Please explain why you are rejecting this claim.')
            return
        }
        if (isProcessing) return
        setIsProcessing(true)

        updateClaimStatus(selectedClaim.id, 'rejected', {
            rejectionReason: rejectionText.trim(),
            rejectedBy: USER_PROFILE.uid
        })
        setShowRejectModal(false)
        setShowVerifyModal(false)

        addNotification({
            type: 'claim_rejected',
            itemTitle: 'Your Claim',
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            senderCollegeId: USER_PROFILE.collegeId,
            recipientUID: (selectedClaim.founderUID === USER_PROFILE.uid ? selectedClaim.ownerUID : selectedClaim.founderUID) || selectedClaim.initiatorUID || selectedClaim.senderUID,
            rejectionReason: rejectionText.trim(),
            caseId: selectedClaim.caseId,
            claimId: selectedClaim.id
        })
        setRejectionText('')
        setIsProcessing(false)
    }

    const handleSendAppeal = () => {
        if (!appealText.trim()) return
        if (isProcessing) return
        setIsProcessing(true)

        updateClaimStatus(selectedClaim.id, 'appealed', {
            appealMessage: appealText.trim(),
            appealImages: appealImages,
            hasAppealed: true
        })

        const targetCase = openCases.find(oc => oc.id === selectedClaim.caseId)
        addNotification({
            type: 'appeal_received',
            itemTitle: targetCase?.item_name || 'Item',
            senderName: USER_PROFILE.name,
            senderUID: USER_PROFILE.uid,
            senderCollegeId: USER_PROFILE.collegeId,
            recipientUID: targetCase?.reporterUID,
            caseId: targetCase?.id,
            claimId: selectedClaim.id,
        })
        setShowAppealModal(false)
        setAppealText('')
        setAppealImages([])
        setIsProcessing(false)
        Alert.alert('🔔 Appeal Sent', 'Sent for final review.')
    }

    const pickAppealImage = async () => {
        if (appealImages.length >= 2) { Alert.alert('Limit Reached', 'Up to 2 extra images allowed.'); return }
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (status !== 'granted') return
        const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 })
        if (!r.canceled) setAppealImages(prev => [...prev, r.assets[0].uri])
    }

    const handleSendMessage = () => {
        if (!msgText.trim()) return
        const recipientUID = (selectedClaim.ownerUID === USER_PROFILE.uid) ? selectedClaim.founderUID : selectedClaim.ownerUID
        if (recipientUID) {
            addNotification({
                type: 'chat_message',
                itemTitle: 'New Message',
                senderName: USER_PROFILE.name,
                senderUID: USER_PROFILE.uid,
                recipientUID,
                caseId: selectedClaim.caseId,
                claimId: selectedClaim.id
            })
        }
        addChatMessage(selectedClaim.id, { text: msgText.trim(), senderUID: USER_PROFILE.uid, senderName: USER_PROFILE.name })
        setMsgText('')
    }

    const handleReportUser = () => {
        if (!reportUserText.trim()) return
        updateClaimStatus(selectedClaim.id, selectedClaim.status, { isBlocked: true, blockedBy: USER_PROFILE.uid, reportReason: reportUserText.trim() })
        setShowReportUserModal(false)
        setReportUserText('')
    }

    // Handover & Closure logic
    const [selectedCase, setSelectedCase] = useState(null)
    const [inputName, setInputName] = useState('')
    const [inputUID, setInputUID] = useState('')
    const [proofImage, setProofImage] = useState(null)

    const pickProofImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (status !== 'granted') return
        const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 })
        if (!r.canceled) setProofImage(r.assets[0].uri)
    }

    const takeProofPhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync()
        if (status !== 'granted') return
        const r = await ImagePicker.launchCameraAsync({ quality: 0.7 })
        if (!r.canceled) setProofImage(r.assets[0].uri)
    }

    const openCloseModal = (item) => {
        setSelectedCase(item)
        setInputName('')
        setInputUID('')
        setProofImage(null)
        if (item.reporterUID !== USER_PROFILE.uid) {
            const relevantClaim = claims.find(cl => cl.caseId === item.id && (cl.initiatorUID === USER_PROFILE.uid || cl.claimantUID === USER_PROFILE.uid))
            setSelectedClaim(relevantClaim || null)
        } else {
            setSelectedClaim(null)
        }
    }

    const handleMarkRetrieved = (item) => {
        Alert.alert('Close this Report?', 'This will move the report to your closed history.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Yes, I Got It Back', onPress: () => closeCase(item.id, 'Self-closed') }
        ])
    }

    const awaitReq = selectedCase?.awaitingConfirmation
    const closureMode = !awaitReq ? 'initiating' : (awaitReq.initiatorUID === USER_PROFILE.uid ? 'waiting' : 'confirming')

    const handleCloseCase = () => {
        if (!inputName.trim() || !inputUID.trim() || !proofImage) {
            Alert.alert('Required', 'Please fill all details and upload a photo.')
            return
        }
        if (isProcessing) return
        setIsProcessing(true)

        // Find the other party from the claim
        const targetClaim = selectedClaim || claims.find(cl => cl.caseId === selectedCase.id && cl.status === 'accepted');
        const otherPartyUID = targetClaim ? (targetClaim.ownerUID === USER_PROFILE.uid ? targetClaim.founderUID : targetClaim.ownerUID) : null;

        if (closureMode === 'initiating') {
            initiateClose(selectedCase.id, {
                initiatorUID: USER_PROFILE.uid,
                initiatorCollegeId: USER_PROFILE.collegeId,
                initiatorName: USER_PROFILE.name,
                counterpartName: inputName.trim(),
                counterpartUID: inputUID.trim(),
                proofImage,
                claimId: targetClaim?.id,
                type: selectedCase.type
            });

            // Send notification to the other party
            if (otherPartyUID) {
                addNotification({
                    type: 'handover_initiated',
                    itemTitle: selectedCase.item_name,
                    senderName: USER_PROFILE.name,
                    senderUID: USER_PROFILE.uid,
                    recipientUID: otherPartyUID,
                    caseId: selectedCase.id,
                    claimId: targetClaim?.id
                });
            }

            Alert.alert('✅ Step 1 Done', 'Identity verification saved. Waiting for other party.');
        } else {
            // Confirming - Step 2
            closeCase(selectedCase.id, `Closed by ${USER_PROFILE.name} & ${awaitReq.initiatorName}`, proofImage);
            
            // Notify the initiator that it's finished
            if (otherPartyUID) {
                addNotification({
                    type: 'handover_completed',
                    itemTitle: selectedCase.item_name,
                    senderName: USER_PROFILE.name,
                    senderUID: USER_PROFILE.uid,
                    recipientUID: otherPartyUID,
                    caseId: selectedCase.id,
                    claimId: targetClaim?.id
                });
            }

            Alert.alert('✅ Case Successfully Closed', 'The item has been officially returned.');
        }
        setIsProcessing(false);
    }

    const isAdmin = USER_PROFILE?.role?.trim().toLowerCase() === 'admin'
    const roleLabel = isAdmin ? 'Admin' : (USER_PROFILE?.role?.trim().toLowerCase() === 'faculty' ? 'Faculty' : 'Student')

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            <FloatingBackground theme={theme} />
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                
                {/* Header */}
                <LinearGradient
                    colors={theme.gradients.hero}
                    style={styles.header}
                >
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{(USER_PROFILE.name || 'U').split(' ').map(n => n[0]).join('')}</Text>
                    </View>
                    <Text style={styles.userName}>{USER_PROFILE.name}</Text>
                    {/* Department */}
                    {USER_PROFILE.department ? (
                        <Text style={styles.userSub}>{USER_PROFILE.department}</Text>
                    ) : null}
                    {/* College UID */}
                    {USER_PROFILE.collegeId ? (
                        <View style={styles.uidBadge}>
                            <Text style={styles.uidText}>{USER_PROFILE.collegeId}</Text>
                        </View>
                    ) : null}
                    <View style={styles.roleBadge}><Text style={styles.roleText}>{roleLabel.toUpperCase()}</Text></View>
                </LinearGradient>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statCol}>
                        <Text style={[styles.statNum, { color: theme.primary }]}>{myFiledReportsCount}</Text>
                        <Text style={styles.statLabel}>Filed Reports</Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                    <View style={styles.statCol}>
                        <Text style={[styles.statNum, { color: theme.accent }]}>{mySentClaims.length}</Text>
                        <Text style={styles.statLabel}>Claims</Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
                    <View style={styles.statCol}>
                        <Text style={[styles.statNum, { color: theme.secondary }]}>{closedCases.length}</Text>
                        <Text style={styles.statLabel}>Resolved</Text>
                    </View>
                </View>

                {/* MODULAR SECTION: Involved Reports */}
                <InvolvedReportsSection
                    allMyOpen={allMyOpen}
                    linkedPairs={linkedPairs}
                    openCases={openCases}
                    USER_PROFILE={USER_PROFILE}
                    claims={claims}
                    myAcceptedClaimCaseIds={myAcceptedClaimCaseIds}
                    RAW_OPEN={RAW_OPEN}
                    theme={theme}
                    onInitiateHandover={openCloseModal}
                    onMarkRetrieved={handleMarkRetrieved}
                    onCancelClosure={cancelClosure}
                    styles={styles}
                />

                {/* Verification Tasks (Incoming) */}
                <SectionCard title="Inbox: Verify Others" icon="📥" count={incomingClaims.length} theme={theme}>
                    {incomingClaims.length === 0 ? <Text style={styles.emptyText}>No claims to verify yet.</Text> : incomingClaims.map(claim => (
                        <TouchableOpacity key={claim.id} style={[styles.claimRow, { borderColor: theme.border }]} onPress={() => { setSelectedClaim(claim); if (claim.status === 'accepted') setShowChatModal(true); else setShowVerifyModal(true); }}>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.claimTitle, { color: theme.textPrimary }]}>{claim.itemTitle}</Text>
                                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{claim.status.toUpperCase()} · {claim.date}</Text>
                            </View>
                            {claim.status === 'accepted' ? (
                                <View style={{ backgroundColor: theme.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Ionicons name="chatbubbles" size={14} color="#fff" />
                                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Chat</Text>
                                </View>
                            ) : (
                                <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
                            )}
                        </TouchableOpacity>
                    ))}
                </SectionCard>

                {/* Sent Claims */}
                <SectionCard title="My Claims & Appeals" icon="⚖️" count={mySentClaims.length} theme={theme}>
                    {mySentClaims.length === 0 ? <Text style={styles.emptyText}>No claims sent.</Text> : mySentClaims.map(claim => (
                        <TouchableOpacity key={claim.id} style={[styles.claimRow, { borderColor: theme.border }]} onPress={() => { setSelectedClaim(claim); if (claim.status === 'accepted') setShowChatModal(true); else Alert.alert('Claim Sent', 'Waiting for review.'); }}>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.claimTitle, { color: theme.textPrimary }]}>{claim.itemTitle}</Text>
                                <Text style={{ color: theme.textSecondary, fontSize: 12 }}>{claim.status.toUpperCase()} · {claim.date}</Text>
                            </View>
                            {claim.status === 'accepted' ? (
                                <View style={{ backgroundColor: theme.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <Ionicons name="chatbubbles" size={14} color="#fff" />
                                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Chat</Text>
                                </View>
                            ) : (
                                <Ionicons name="time-outline" size={18} color={theme.textSecondary} />
                            )}
                        </TouchableOpacity>
                    ))}
                </SectionCard>

                {/* History */}
                <SectionCard title="Closed Cases" icon="📁" count={closedCases.length} theme={theme}>
                    {closedCases.length === 0 ? <Text style={styles.emptyText}>No history.</Text> : closedCases.map(item => <ClosedCaseRow key={item.id} item={item} theme={theme} />)}
                </SectionCard>

            </ScrollView>

            {/* Modals */}
            <VerificationModal visible={showVerifyModal && !!selectedClaim} onClose={() => setShowVerifyModal(false)} selectedClaim={selectedClaim} theme={theme} isProcessing={isProcessing} onAccept={handleAcceptClaim} onRejectPress={() => { setShowVerifyModal(false); setShowRejectModal(true); }} openCases={openCases} RAW_OPEN={RAW_OPEN} RAW_CLOSED={RAW_CLOSED} claims={claims} />
            <RejectReasonModal visible={showRejectModal} onClose={() => setShowRejectModal(false)} theme={theme} rejectionText={rejectionText} setRejectionText={setRejectionText} onConfirm={handleRejectClaim} isProcessing={isProcessing} />
            <ChatModal visible={showChatModal && !!selectedClaim} onClose={() => setShowChatModal(false)} selectedClaim={selectedClaim} theme={theme} USER_PROFILE={USER_PROFILE} claims={claims} openCases={openCases} msgText={msgText} setMsgText={setMsgText} onSendMessage={handleSendMessage} onHandoverPress={() => { setShowChatModal(false); openCloseModal(openCases.find(oc => oc.id === selectedClaim?.caseId)); }} onReportUserPress={() => setShowReportUserModal(true)} chatScrollViewRef={chatScrollViewRef} />
            <AppealModal visible={showAppealModal && !!selectedClaim} onClose={() => setShowAppealModal(false)} theme={theme} appealText={appealText} setAppealText={setAppealText} appealImages={appealImages} setAppealImages={setAppealImages} onPickImage={pickAppealImage} onSendAppeal={handleSendAppeal} />
            <ReportUserModal visible={showReportUserModal} onClose={() => setShowReportUserModal(false)} theme={theme} reportUserText={reportUserText} setReportUserText={setReportUserText} onConfirm={handleReportUser} />
            <HandoverModal visible={!!selectedCase} onClose={() => setSelectedCase(null)} selectedCase={selectedCase} theme={theme} closureMode={closureMode} awaitReq={awaitReq} USER_PROFILE={USER_PROFILE} inputName={inputName} setInputName={setInputName} inputUID={inputUID} setInputUID={setInputUID} proofImage={proofImage} setProofImage={setProofImage} onPickProofImage={pickProofImage} onTakeProofPhoto={takeProofPhoto} onCloseCase={handleCloseCase} isProcessing={isProcessing} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: { padding: 16, paddingBottom: 40, gap: 14 },
    header: { borderRadius: 28, paddingTop: 44, paddingBottom: 28, alignItems: 'center' },
    avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    avatarText: { fontSize: 28, fontWeight: '900', color: '#fff' },
    userName: { color: '#fff', fontWeight: '900', fontSize: 24 },
    userSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
    uidBadge: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4, marginTop: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
    uidText: { color: '#fff', fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
    roleBadge: { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 4, marginTop: 10 },
    roleText: { color: '#fff', fontWeight: '900', fontSize: 10 },
    statsRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 20, padding: 10, marginHorizontal: 4, elevation: 2 },
    statCol: { flex: 1, alignItems: 'center' },
    statNum: { fontSize: 20, fontWeight: '900' },
    statLabel: { fontSize: 11, color: '#666' },
    statDivider: { width: 1, height: '60%', alignSelf: 'center' },
    claimRow: { padding: 14, borderRadius: 16, borderWidth: 1, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
    claimTitle: { fontWeight: '700', fontSize: 14 },
    emptyText: { textAlign: 'center', fontSize: 12, padding: 10, color: '#999' },
    retrievedBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, marginTop: 4, marginBottom: 10 },
    retrievedBtnText: { fontSize: 12, fontWeight: '800' }
})

export default ProfileScreen
