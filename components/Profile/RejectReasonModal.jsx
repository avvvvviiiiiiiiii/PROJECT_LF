import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const RejectReasonModal = ({
    visible,
    onClose,
    theme,
    isProcessing,
    rejectionText,
    setRejectionText,
    onConfirm
}) => {
    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.modalTitle, { color: theme.error }]}>Reject Claim</Text>
                    <Text style={[styles.modalInstr, { color: theme.textSecondary }]}>
                        Please provide a reason for rejecting this claim. This will be shown to the claimant.
                    </Text>
                    
                    <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Rejection Reason *</Text>
                        <InfoTooltip text="Explain clearly why the images or description do not match your item (e.g., wrong colour, different model). The claimant will see this reason and may use it to appeal once." color={theme.error} />
                    </View>

                    <TextInput
                        style={[styles.input, { borderColor: theme.border, color: theme.textPrimary }]}
                        placeholder="e.g., This is not my item, the color doesn't match..."
                        placeholderTextColor={theme.textSecondary}
                        multiline
                        value={rejectionText}
                        onChangeText={setRejectionText}
                    />

                    <TouchableOpacity
                        style={[styles.confirmBtn, { backgroundColor: theme.error, opacity: isProcessing ? 0.6 : 1 }]}
                        onPress={onConfirm}
                        disabled={isProcessing}
                    >
                        <Ionicons name={isProcessing ? "time-outline" : "checkmark-circle"} size={18} color="#fff" />
                        <Text style={styles.confirmBtnText}>{isProcessing ? "Processing..." : "Confirm Rejection"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.cancelBtn}
                        onPress={onClose}
                        disabled={isProcessing}
                    >
                        <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        padding: 20,
    },
    modalCard: {
        borderRadius: 20,
        padding: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        marginBottom: 8,
    },
    modalInstr: {
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 4,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
        marginTop: 14,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
    },
    input: {
        height: 80,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderRadius: 10,
        padding: 12,
        marginVertical: 14,
        fontSize: 15,
    },
    confirmBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 4,
    },
    confirmBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    cancelBtn: {
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 10,
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default RejectReasonModal;
