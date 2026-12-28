import React from 'react'
import { TouchableOpacity, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const CaseActionButton = ({
    item,
    theme,
    USER_PROFILE,
    claims,
    myAcceptedClaimCaseIds,
    RAW_OPEN,
    onInitiateHandover,
    onMarkRetrieved,
    onCancelClosure,
    styles // Pass in the styles from parent to keep look consistent
}) => {
    const isAwaiting = !!item.awaitingConfirmation
    const iNeedToConfirm = isAwaiting && item.awaitingConfirmation.initiatorUID !== USER_PROFILE.uid
    const isReporter = item.reporterUID === USER_PROFILE.uid
    const hasAcceptedClaim = claims.some(cl => cl.caseId === item.id && cl.status === 'accepted')
    const iAmAcceptedClaimant = myAcceptedClaimCaseIds.has(item.id)

    if (isAwaiting) {
        if (iNeedToConfirm) {
            return (
                <TouchableOpacity
                    onPress={() => onInitiateHandover(item)}
                    style={[styles.retrievedBtn, { borderColor: '#000', borderWidth: 2, backgroundColor: theme.primary, marginBottom: 12 }]}
                >
                    <Ionicons name="checkmark-done-circle" size={14} color="#000" />
                    <Text style={[styles.retrievedBtnText, { color: '#000', fontWeight: '900' }]}>
                        ⚠️ CONFIRM HANDOVER (STEP 2)
                    </Text>
                </TouchableOpacity>
            )
        }
        return (
            <View style={[styles.retrievedBtn, { borderColor: theme.primary, flexDirection: 'row', gap: 6, marginBottom: 12, opacity: 0.8 }]}>
                <Ionicons name="time-outline" size={14} color={theme.primary} />
                <Text style={[styles.retrievedBtnText, { color: theme.primary }]}>
                    ⏳ Waiting for confirmation...
                </Text>
                <TouchableOpacity onPress={() => onCancelClosure(item.id)} style={{ marginLeft: 'auto' }}>
                    <Text style={{ fontSize: 11, color: theme.error, fontWeight: '700' }}>Cancel</Text>
                </TouchableOpacity>
            </View>
        )
    }

    if (isReporter && hasAcceptedClaim) {
        const label = item.type === 'found' ? "📦 INITIATE HANDOVER" : "🤝 MARK AS RECEIVED"
        return (
            <TouchableOpacity
                onPress={() => {
                    const realCase = RAW_OPEN.find(c => c.id === item.id) || item
                    onInitiateHandover(realCase)
                }}
                style={[styles.retrievedBtn, {
                    borderColor: '#000',
                    borderWidth: 2,
                    backgroundColor: item.type === 'found' ? theme.secondary : theme.primary,
                    marginBottom: 12
                }]}
            >
                <Ionicons name={item.type === 'found' ? "hand-right" : "hand-left"} size={14} color="#000" />
                <Text style={[styles.retrievedBtnText, { color: '#000', fontWeight: '900' }]}>{label}</Text>
            </TouchableOpacity>
        )
    }

    if (!isReporter && iAmAcceptedClaimant) {
        const label = item.type === 'lost' ? "📦 INITIATE HANDOVER" : "🤝 MARK AS RECEIVED"
        return (
            <TouchableOpacity
                onPress={() => {
                    const myClaim = claims.find(cl =>
                        (cl.initiatorUID === USER_PROFILE.uid || cl.claimantUID === USER_PROFILE.uid) &&
                        cl.status === 'accepted' &&
                        (cl.caseId === item.id || cl.linkedCaseId === item.id)
                    )
                    const realCaseId = myClaim?.caseId || item.id
                    const realCase = RAW_OPEN.find(c => c.id === realCaseId) || item
                    onInitiateHandover(realCase)
                }}
                style={[styles.retrievedBtn, {
                    borderColor: '#000',
                    borderWidth: 2,
                    backgroundColor: item.type === 'lost' ? theme.secondary : theme.primary,
                    marginBottom: 12
                }]}
            >
                <Ionicons name={item.type === 'lost' ? "hand-right" : "hand-left"} size={14} color="#000" />
                <Text style={[styles.retrievedBtnText, { color: '#000', fontWeight: '900' }]}>{label}</Text>
            </TouchableOpacity>
        )
    }

    if (isReporter && !hasAcceptedClaim) {
        return (
            <View style={{ marginBottom: 12 }}>
                <TouchableOpacity
                    onPress={() => onMarkRetrieved(item)}
                    style={[styles.retrievedBtn, { borderColor: theme.border, borderWidth: 1.5, backgroundColor: theme.surface }]}
                >
                    <Ionicons name="close-circle-outline" size={14} color={theme.error} />
                    <Text style={[styles.retrievedBtnText, { color: theme.textPrimary, fontWeight: '700' }]}>
                        {item.type === 'lost' ? 'Close Report (Self-found / Cancel)' : 'Close Report (Returned outside app / Cancel)'}
                    </Text>
                </TouchableOpacity>
            </View>
        )
    }

    return null
}

export default CaseActionButton
