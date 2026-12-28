import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const ChatModal = ({
    visible,
    onClose,
    selectedClaim,
    theme,
    USER_PROFILE,
    claims,
    openCases,
    msgText,
    setMsgText,
    onSendMessage,
    onHandoverPress,
    onReportUserPress,
    chatScrollViewRef
}) => {
    if (!selectedClaim) return null;

    const currentClaim = claims.find(c => c.id === selectedClaim.id) || selectedClaim;
    const isMeFounder = (currentClaim?.founderUID === USER_PROFILE.uid);
    const target = openCases.find(o => o.id === currentClaim?.caseId);

    let otherName = '';
    if (isMeFounder) {
        otherName = currentClaim?.ownerName || (target?.type === 'lost' ? target?.reporterName : null) || 'Owner';
    } else {
        otherName = currentClaim?.founderName || (target?.type === 'found' ? target?.reporterName : null) || 'Founder';
    }

    const isMeInitiator = (currentClaim?.initiatorUID === USER_PROFILE.uid || currentClaim?.claimantUID === USER_PROFILE.uid);
    // Determine if I am the founder based on the case type and who initiated the claim
    const amIFounder = target ? (isMeInitiator ? (target.type === 'lost') : (target.type === 'found')) : false;

    return (
        <Modal visible={visible} animationType="slide">
            <View style={{ flex: 1, backgroundColor: theme.background }}>
                <View style={[styles.chatHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[styles.chatUser, { color: theme.textPrimary }]}>
                            {isMeFounder ? 'Chat with the owner' : 'Chat with the founder'}
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.success }}>Coordination for Handover</Text>
                    </View>

                    {/* Report & Block Button */}
                    <TouchableOpacity style={{ padding: 6, marginRight: 8 }} onPress={onReportUserPress}>
                        <Ionicons name="flag" size={20} color={theme.error} />
                    </TouchableOpacity>

                    {/* CONTEXT-AWARE HANDOVER BUTTON */}
                    {!currentClaim?.isBlocked && (
                        <TouchableOpacity
                            style={[styles.receivedBtn, { backgroundColor: amIFounder ? theme.primary : theme.success }]}
                            onPress={onHandoverPress}
                        >
                            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11 }}>
                                {amIFounder ? 'HANDED OVER' : 'RECEIVED'}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Chat Messages Section */}
                <ScrollView
                    ref={chatScrollViewRef}
                    style={{ flex: 1, padding: 16 }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                >
                    <View style={[styles.chatPrompt, { backgroundColor: theme.primary + '11' }]}>
                        <InfoTooltip
                            text={`Use this chat to coordinate a safe meeting place and time with the other party.\n\nOnce you physically exchange the item, click the 'Received' or 'Handed Over' button to finalise the case.\n\nDo NOT share sensitive personal info like home address here.`}
                            color={theme.primary}
                        />
                        <Text style={{ fontSize: 12, color: theme.textSecondary, flex: 1 }}>
                            Coordinate a safe meeting place. Ask for the "Received" button to be clicked once handed over.
                        </Text>
                    </View>

                    {/* Safety Warning Banner (Chat) */}
                    <View style={[styles.safetyBanner, { backgroundColor: theme.error + '11', borderColor: theme.error + '44', marginTop: 12 }]}>
                        <View style={styles.safetyHeader}>
                            <Ionicons name="shield-half" size={16} color={theme.error} />
                            <Text style={[styles.safetyTitle, { color: theme.error }]}>SAFETY GUIDELINES</Text>
                        </View>
                        <Text style={[styles.safetyText, { color: theme.textSecondary }]}>
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>No Advance Payments:</Text> Never pay anything before physical handover.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Public Meeting:</Text> Meet only in safe, crowded campus areas.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Don't Share sensitive ID:</Text> Proof is for visual verification only.
                        </Text>
                    </View>

                    {currentClaim?.messages.map((m, i) => (
                        <View key={i} style={[styles.msgBox, m.senderUID === USER_PROFILE.uid ? styles.msgRight : styles.msgLeft, {
                            backgroundColor: m.senderUID === USER_PROFILE.uid ? theme.primary : theme.surface,
                            borderColor: theme.border
                        }]}>
                            <Text style={{ color: m.senderUID === USER_PROFILE.uid ? '#fff' : theme.textPrimary }}>{m.text}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* Chat Input Section */}
                {currentClaim?.isBlocked ? (
                    <View style={{ padding: 20, backgroundColor: theme.surface, borderTopColor: theme.border, borderTopWidth: 1 }}>
                        <Text style={{ color: theme.error, textAlign: 'center', fontWeight: 'bold', marginBottom: 6 }}>
                            {currentClaim.blockedBy === USER_PROFILE.uid ? 'You blocked this user.' : 'You have been reported and blocked by the other party.'}
                        </Text>
                        <Text style={{ color: theme.textSecondary, textAlign: 'center', fontSize: 12 }}>
                            Reason: {currentClaim.reportReason}
                        </Text>
                    </View>
                ) : (
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                        <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
                            <TextInput
                                style={[styles.chatInput, { color: theme.textPrimary, backgroundColor: theme.background, borderColor: theme.border }]}
                                placeholder="Type a message..."
                                placeholderTextColor={theme.textSecondary}
                                value={msgText}
                                onChangeText={setMsgText}
                            />
                            <TouchableOpacity style={[styles.sendBtn, { backgroundColor: theme.primary }]} onPress={onSendMessage}>
                                <Ionicons name="send" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    chatHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingTop: Platform.OS === 'ios' ? 60 : 20,
        borderBottomWidth: 1,
    },
    chatUser: {
        fontSize: 16,
        fontWeight: '800',
    },
    receivedBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    chatPrompt: {
        flexDirection: 'row',
        gap: 10,
        padding: 12,
        borderRadius: 10,
        marginBottom: 16,
    },
    safetyBanner: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 16,
        gap: 6,
    },
    safetyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    safetyTitle: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1,
    },
    safetyText: {
        fontSize: 11,
        lineHeight: 16,
    },
    msgBox: {
        padding: 12,
        borderRadius: 16,
        marginBottom: 10,
        maxWidth: '80%',
        borderWidth: 1,
    },
    msgLeft: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    msgRight: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 12,
        paddingBottom: Platform.OS === 'ios' ? 34 : 12,
        gap: 10,
        alignItems: 'center',
        borderTopWidth: 1,
    },
    chatInput: {
        flex: 1,
        height: 48,
        borderRadius: 24,
        paddingHorizontal: 18,
        borderWidth: 1,
        fontSize: 15,
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ChatModal;
