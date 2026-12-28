import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const ReportUserModal = ({
    visible,
    onClose,
    theme,
    reportUserText,
    setReportUserText,
    onConfirm
}) => {
    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
                    <Text style={[styles.modalTitle, { color: theme.error }]}>Report & Block User</Text>
                    <Text style={[styles.modalInstr, { color: theme.textSecondary }]}>
                        If you do not find this person genuine, report and block them. This action disables chat and alerts admins.
                    </Text>
                    
                    <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Reason for Blocking *</Text>
                        <InfoTooltip text="Describe what raised your suspicion (e.g., they asked for advance payment, their details don't match, suspicious behaviour). This report is reviewed by admins and permanently blocks the chat." color={theme.error} />
                    </View>

                    <TextInput
                        style={[styles.input, { borderColor: theme.border, color: theme.textPrimary }]}
                        placeholder="Reason for blocking..."
                        placeholderTextColor={theme.textSecondary}
                        multiline
                        value={reportUserText}
                        onChangeText={setReportUserText}
                    />

                    <TouchableOpacity style={[styles.confirmBtn, { backgroundColor: theme.error }]} onPress={onConfirm}>
                        <Ionicons name="ban" size={18} color="#fff" />
                        <Text style={styles.confirmBtnText}>Report & Block</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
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
        marginTop: 10,
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default ReportUserModal;
