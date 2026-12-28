import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const AppealModal = ({
    visible,
    onClose,
    theme,
    appealText,
    setAppealText,
    appealImages,
    setAppealImages,
    onPickImage,
    onSendAppeal
}) => {
    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={styles.modalOverlay}>
                <View style={[styles.modalCard, { backgroundColor: theme.surface }]}>
                    <View style={styles.headerRow}>
                        <View style={[styles.iconCircle, { backgroundColor: theme.error + '22' }]}>
                            <Ionicons name="alert-circle" size={24} color={theme.error} />
                        </View>
                        <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>Final Appeal</Text>
                    </View>

                    <Text style={[styles.modalInstr, { color: theme.textSecondary }]}>
                        This is your <Text style={{ fontWeight: '700', color: theme.error }}>last and final chance</Text> to prove ownership. No further appeals will be allowed for this item.
                    </Text>

                    {/* Additional Proof Picker */}
                    <View style={styles.labelRow}>
                        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Add More Proof (Optional)</Text>
                        <InfoTooltip text="Upload up to 2 additional images to support your appeal — e.g. a receipt, an old photo of you with the item, or an IMEI/serial number label. These images will be reviewed by the report owner." color={theme.primary} />
                    </View>
                    
                    <View style={styles.imageGrid}>
                        {appealImages.map((uri, idx) => (
                            <View key={idx} style={styles.imagePreviewWrapper}>
                                <Image source={{ uri }} style={styles.smallPreview} />
                                <TouchableOpacity style={styles.removeImgBtn} onPress={() => setAppealImages(prev => prev.filter((_, i) => i !== idx))}>
                                    <Ionicons name="close-circle" size={18} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        {appealImages.length < 2 && (
                            <TouchableOpacity style={[styles.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.background }]} onPress={onPickImage}>
                                <Ionicons name="camera-outline" size={24} color={theme.primary} />
                                <Text style={{ fontSize: 10, color: theme.primary }}>Add Photo</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <TextInput
                        style={[styles.input, { borderColor: theme.border, color: theme.textPrimary }]}
                        placeholder="Provide your final explanation here..."
                        placeholderTextColor={theme.textSecondary}
                        multiline
                        value={appealText}
                        onChangeText={setAppealText}
                    />

                    <TouchableOpacity style={[styles.submitBtn, { backgroundColor: theme.primary }]} onPress={onSendAppeal}>
                        <Ionicons name="paper-plane" size={18} color="#fff" />
                        <Text style={styles.submitBtnText}>Submit Final Appeal</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                        <Text style={[styles.cancelText, { color: theme.textSecondary }]}>Dismiss</Text>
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
        borderRadius: 24,
        padding: 24,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
    },
    iconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
    },
    modalInstr: {
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 16,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
    },
    imageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 16,
    },
    imagePreviewWrapper: {
        width: 70,
        height: 70,
        borderRadius: 10,
        overflow: 'hidden',
    },
    smallPreview: {
        width: '100%',
        height: '100%',
    },
    removeImgBtn: {
        position: 'absolute',
        top: 2,
        right: 2,
    },
    uploadSmallBtn: {
        width: 70,
        height: 70,
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    input: {
        minHeight: 120,
        textAlignVertical: 'top',
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        fontSize: 15,
    },
    submitBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 24,
    },
    submitBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    cancelBtn: {
        alignItems: 'center',
        paddingVertical: 12,
        marginTop: 12,
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default AppealModal;
