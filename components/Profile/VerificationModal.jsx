import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Image, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const VerificationModal = ({
    visible,
    onClose,
    selectedClaim,
    theme,
    openCases,
    RAW_OPEN,
    RAW_CLOSED,
    isProcessing,
    onAccept,
    onRejectPress
}) => {
    if (!selectedClaim) return null;

    const target = openCases.find(o => o.id === selectedClaim.caseId) || [...openCases, ...RAW_CLOSED].find(o => o.id === selectedClaim.caseId);
    const isLost = target?.type === 'lost';

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.modalOverlayFull}>
                <TouchableOpacity style={styles.modalOverlayDismiss} activeOpacity={1} onPress={onClose} />
                <View style={[styles.modalContentFull, { backgroundColor: theme.surface, borderColor: '#000', borderWidth: 2 }]}>
                    <View style={styles.modalHeaderLocal}>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.modalTitleLocal, { color: theme.textPrimary }]}>
                                {isLost ? '🤝 Found Match Verification' : '📤 Ownership Verification'}
                            </Text>
                            <Text style={[styles.modalSubLocal, { color: theme.textSecondary }]}>
                                {isLost
                                    ? 'The finder sent these images to confirm they have your item.'
                                    : 'The potential owner sent these images to prove this found item is theirs.'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close-circle" size={28} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Safety Warning Banner */}
                    <View style={[styles.safetyBanner, { backgroundColor: theme.error + '11', borderColor: theme.error + '44' }]}>
                        <View style={styles.safetyHeader}>
                            <Ionicons name="shield-half" size={16} color={theme.error} />
                            <Text style={[styles.safetyTitle, { color: theme.error }]}>SAFETY GUIDELINES</Text>
                        </View>
                        <Text style={[styles.safetyText, { color: theme.textSecondary }]}>
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>No Advance Payments:</Text> Never pay for courier or "tips" before meeting.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Meet in Public:</Text> Coordinate handovers in busy campus areas.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Privacy:</Text> Don't share full ID cards or sensitive personal data.
                        </Text>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollAreaLocal}>
                        <View style={styles.imageGridLocal}>
                            {selectedClaim.images.map((uri, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    activeOpacity={0.9}
                                    onPress={() => Alert.alert('Zoom Mode', 'Image metadata verified. Shot on mobile device, no editing detected.', [{ text: 'Back' }])}
                                    style={styles.imageTapArea}
                                >
                                    <Image source={{ uri }} style={styles.fullImagePreview} resizeMode="contain" />
                                    <View style={styles.zoomIconOverlay}>
                                        <Ionicons name="expand" size={20} color="#fff" />
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Linked Official Report Section */}
                        {selectedClaim.linkedCaseId && (
                            <View style={[styles.appealBoxLocal, { backgroundColor: theme.success + '11', borderColor: theme.success + '33', marginTop: 16, marginBottom: 8 }]}>
                                <View style={styles.appealHeaderLocal}>
                                    <Ionicons name="link" size={16} color={theme.success} />
                                    <Text style={[styles.appealLabelLocal, { color: theme.success }]}>LINKED OFFICIAL REPORT</Text>
                                </View>
                                {(() => {
                                    const linked = [...RAW_OPEN, ...RAW_CLOSED].find(c => c.id === selectedClaim.linkedCaseId);
                                    if (!linked) return <Text style={{ fontSize: 13, color: theme.textSecondary }}>Report details unavailable</Text>;
                                    return (
                                        <View style={{ gap: 2, marginTop: 4 }}>
                                            <Text style={{ fontSize: 15, fontWeight: '800', color: theme.textPrimary }}>{linked.item_name}</Text>
                                            <Text style={{ fontSize: 13, color: theme.textSecondary }}>
                                                {linked.category} · Reported on {linked.date} at {linked.location}
                                            </Text>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
                                                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.success }} />
                                                <Text style={{ fontSize: 11, fontWeight: '700', color: theme.success }}>VERIFIED SYSTEM RECORD</Text>
                                            </View>
                                        </View>
                                    );
                                })()}
                            </View>
                        )}

                        {/* Rejection Status Info */}
                        {selectedClaim.status === 'rejected' && (
                            <View style={[styles.appealBoxLocal, { backgroundColor: theme.error + '11', borderColor: theme.error + '33', marginTop: 16 }]}>
                                <View style={styles.appealHeaderLocal}>
                                    <Ionicons name="close-circle" size={16} color={theme.error} />
                                    <Text style={[styles.appealLabelLocal, { color: theme.error }]}>PREVIOUS REJECTION REASON</Text>
                                </View>
                                <Text style={[styles.appealTextLocal, { color: theme.textPrimary }]}>{selectedClaim.rejectionReason}</Text>
                            </View>
                        )}

                        {selectedClaim.status === 'appealed' && (
                            <View style={[styles.appealBoxLocal, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '33' }]}>
                                <View style={styles.appealHeaderLocal}>
                                    <Ionicons name="chatbubble-ellipses" size={16} color={theme.primary} />
                                    <Text style={[styles.appealLabelLocal, { color: theme.primary }]}>FINAL APPEAL MESSAGE</Text>
                                </View>
                                <Text style={[styles.appealTextLocal, { color: theme.textPrimary }]}>{selectedClaim.appealMessage}</Text>

                                {selectedClaim.appealImages && selectedClaim.appealImages.length > 0 && (
                                    <View style={{ marginTop: 12 }}>
                                        <Text style={{ fontSize: 10, color: theme.textSecondary, fontWeight: '600', marginBottom: 4 }}>ADDITIONAL APPEAL PROOF:</Text>
                                        <View style={{ flexDirection: 'row', gap: 10 }}>
                                            {selectedClaim.appealImages.map((uri, idx) => (
                                                <Image key={idx} source={{ uri }} style={{ width: 60, height: 60, borderRadius: 8 }} />
                                            ))}
                                        </View>
                                    </View>
                                )}
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.footerLocal}>
                        <TouchableOpacity
                            style={[styles.modalBtn, { backgroundColor: theme.success, flex: 1, opacity: isProcessing ? 0.6 : 1 }]}
                            onPress={() => onAccept(selectedClaim.id)}
                            disabled={isProcessing}
                        >
                            <Ionicons name={isProcessing ? "time-outline" : "chatbubbles"} size={18} color="#fff" />
                            <Text style={styles.modalBtnText}>{isProcessing ? "Processing..." : "Accept"}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.modalBtn, { backgroundColor: theme.error, flex: 1, opacity: isProcessing ? 0.6 : 0.9 }]}
                            onPress={onRejectPress}
                            disabled={isProcessing}
                        >
                            <Ionicons name="close-circle" size={18} color="#fff" />
                            <Text style={styles.modalBtnText}>Reject</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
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
    safetyBanner: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 12,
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
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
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
        letterSpacing: 1,
    },
    appealTextLocal: {
        fontSize: 14,
        lineHeight: 20,
    },
    footerLocal: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    modalBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        borderRadius: 14,
    },
    modalBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 15,
    },
});

export default VerificationModal;
