import { Ionicons } from '@expo/vector-icons'

export const formatTime = (date) => {
    if (!date) return ''
    const d = new Date(date)
    const now = new Date()
    const diff = Math.floor((now - d) / 1000)
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return d.toLocaleDateString()
}

export const getNotificationVisuals = (notif, theme) => {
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

    let accent = theme.warning
    let icon = 'search'
    let label = 'Notification'
    let status = 'INFO'

    if (isResolved) {
        accent = theme.success
        icon = 'checkmark-done-circle'
        label = '✅ Handover Confirmed — Item Returned!'
        status = 'DONE'
    } else if (isRejected) {
        accent = theme.error
        icon = 'alert-circle'
        label = '❌ Claim Rejected (Decision Final)'
        status = 'CLOSED'
    } else if (isReported) {
        accent = theme.error
        icon = 'alert-circle'
        label = '⚠️ Your claim was reported/rejected'
        status = 'INFO'
    } else if (isAppeal) {
        accent = theme.primary
        icon = 'chatbubble-ellipses'
        label = '🔔 New Appeal Received (Extra Proof)'
        status = 'READY'
    } else if (isAccepted) {
        accent = theme.success
        icon = 'chatbubbles'
        label = `🎉 ${notif.id?.startsWith('LICA') ? 'Lost' : 'Found'} Item Claim Accepted ( ${notif.id} )`
        status = 'READY'
    } else if (isHandoverReq) {
        accent = theme.warning
        icon = 'swap-horizontal'
        label = '🤝 Handover Verification Needed'
        status = 'ACTION'
    } else if (isChatMessage) {
        accent = theme.primary
        icon = 'chatbubbles-outline'
        label = '💬 New Chat Message'
        status = 'READY'
    } else if (isReportFiled) {
        accent = theme.success
        icon = 'cloud-upload'
        label = '✅ Success: Your report is live!'
        status = 'INFO'
    } else if (isOwnerRecieving) {
        accent = theme.success
        icon = 'hand-right'
        label = 'New Match for your Lost Item'
        status = 'ACTION'
    } else if (isFinderRecieving) {
        accent = theme.warning
        icon = 'search'
        label = 'New Claim for your Found Item'
        status = 'ACTION'
    }

    return { accent, icon, label, status }
}
