import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Image, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfoTooltip } from '../../constants/SharedComponents';

const HandoverModal = ({
    visible,
    onClose,
    selectedCase,
    theme,
    closureMode,
    awaitReq,
    USER_PROFILE,
    inputName,
    setInputName,
    inputUID,
    setInputUID,
    proofImage,
    setProofImage,
    onPickProofImage,
    onTakeProofPhoto,
    onCloseCase,
    onCancelHandover,
    isProcessing,
    linkedLostCase,
    isLight
}) => {
    if (!selectedCase) return null;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.modalWrap}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={onClose}
                />
                <View style={[styles.modalSheet, { backgroundColor: theme.surface }]}>
                    {/* Item summary */}
                    <View style={[styles.modalItemBox, {
                        backgroundColor: theme.background,
                        borderColor: (selectedCase.type === 'lost' ? theme.warning : theme.success) + '66',
                    }]}>
                        <Text style={[styles.modalItemType, {
                            color: selectedCase.type === 'lost' ? theme.warning : theme.success
                        }]}>
                            {selectedCase.type.toUpperCase()} ITEM
                        </Text>
                        <Text style={[styles.modalItemTitle, { color: theme.textPrimary }]}>{selectedCase.item_name}</Text>
                        <Text style={[styles.modalItemSub, { color: theme.textSecondary }]}>
                            📍 {selectedCase.location} · {selectedCase.date}
                        </Text>
                    </View>

                    {/* ── WAITING MODE ── */}
                    {closureMode === 'waiting' ? (
                        <View style={{ padding: 20, alignItems: 'center', gap: 12 }}>
                            <Ionicons name="time" size={48} color={theme.primary} />
                            <Text style={[styles.modalHeading, { color: theme.textPrimary, textAlign: 'center' }]}>
                                Waiting for Confirmation
                            </Text>
                                You confirmed your side. The other party needs to open this case from their Profile and confirm their side.
                            <View style={[styles.statementBox, { backgroundColor: theme.success + '11', borderColor: theme.success + '33', width: '100%' }]}>
                                <Text style={[styles.fieldLabel, { color: theme.success, marginBottom: 4 }]}>YOUR SUBMISSION</Text>
                                <Text style={[styles.statementText, { color: theme.textSecondary }]}>
                                    Verified Person: {awaitReq?.ownerName || awaitReq?.founderName || awaitReq?.counterpartName}
                                </Text>
                            </View>
                            <TouchableOpacity
                                style={[styles.dangerBtn, { borderColor: theme.error }]}
                                onPress={onCancelHandover}
                            >
                                <Text style={{ color: theme.error, fontWeight: '600' }}>Cancel Handover Request</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Step indicator */}
                            <View style={styles.stepHeader}>
                                <View style={[styles.stepDot, { backgroundColor: closureMode === 'confirming' ? theme.success : theme.primary }]}>
                                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>
                                        {closureMode === 'confirming' ? '2' : '1'}
                                    </Text>
                                </View>
                                <Text style={[styles.modalHeading, { color: theme.textPrimary }]}>
                                    {closureMode === 'confirming' 
                                        ? `Step 2: ${selectedCase.type === 'lost' ? 'Founder' : 'Owner'} Verifies YOU` 
                                        : `Step 1: YOU Verify ${selectedCase.type === 'lost' ? 'Founder' : 'Owner'}`}
                                </Text>
                            </View>
                            <Text style={[styles.modalInstr, { color: theme.textSecondary, paddingHorizontal: 20 }]}>
                                {closureMode === 'confirming'
                                    ? `Step 2: Mutual ID Check. The other person already verified you. Now YOU must check THEIR ID Card and enter their details below to finalize the handover.`
                                    : `Step 1: Mutual ID Check. Manually verify the ID card of the person you are with and enter their details here.`}
                            </Text>

                            {/* Step 1 submission info (shown to confirmer) */}
                            {closureMode === 'confirming' && awaitReq && (
                                <View style={[styles.linkedProofBox, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '33', marginHorizontal: 20, marginBottom: 12 }]}>
                                    <Text style={[styles.fieldLabel, { color: theme.primary, marginBottom: 6 }]}>
                                        ✅ OTHER PARTY'S SUBMISSION (Step 1)
                                    </Text>
                                    <Text style={[styles.statementText, { color: theme.textSecondary }]}>
                                        {awaitReq.initiatorName || awaitReq.ownerName || awaitReq.founderName} confirmed receiving the item from you.
                                    </Text>
                                    {awaitReq.proofImage && (
                                        <Image source={{ uri: awaitReq.proofImage }} style={[styles.previewImage, { marginTop: 8 }]} resizeMode="cover" />
                                    )}
                                </View>
                            )}

                            <View style={{ paddingHorizontal: 20 }}>
                                {/* Name input */}
                                <View style={styles.labelRow}>
                                    <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                                        {closureMode === 'confirming' ? "Verify the OTHER PERSON'S name *" : "Other person's Full Name (from their ID) *"}
                                    </Text>
                                    <InfoTooltip
                                        text={closureMode === 'confirming'
                                            ? `Type the full name exactly as it appears on the other person's College ID card. This is used as a cross-check against the Step-1 submission.`
                                            : `Ask the other person to show their College ID card and type their full name exactly as printed. This creates a tamper-proof handover record.`}
                                        color={theme.primary}
                                    />
                                </View>
                                <View style={[styles.inputWrap, { backgroundColor: theme.background, borderColor: theme.border }]}>
                                    <Ionicons name="person-outline" size={16} color={theme.textSecondary} style={{ marginRight: 8 }} />
                                    <TextInput
                                        style={[styles.input, { color: theme.textPrimary }]}
                                        placeholder="Full name"
                                        placeholderTextColor={theme.textSecondary}
                                        value={inputName}
                                        onChangeText={setInputName}
                                    />
                                </View>

                                {/* UID input */}
                                <View style={styles.labelRow}>
                                    <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                                        {closureMode === 'confirming' ? "Verify the OTHER PERSON'S College ID *" : "Other person's College ID (from their ID Card) *"}
                                    </Text>
                                    <InfoTooltip
                                        text={closureMode === 'confirming'
                                            ? `Enter the College ID from the other person's physical ID card. This MUST match what they submitted in Step 1 — a mismatch will block the case from closing.`
                                            : `Enter the College ID (e.g. STU2023045) from the physical ID card of the person handing / receiving the item. Both sides must enter each other's IDs to prevent fraud.`}
                                        color={theme.primary}
                                    />
                                </View>
                                <View style={[styles.inputWrap, { backgroundColor: theme.background, borderColor: theme.border }]}>
                                    <Ionicons name="card-outline" size={16} color={theme.textSecondary} style={{ marginRight: 8 }} />
                                    <TextInput
                                        style={[styles.input, { color: theme.textPrimary }]}
                                        placeholder="e.g. STU2023045"
                                        placeholderTextColor={theme.textSecondary}
                                        value={inputUID}
                                        onChangeText={setInputUID}
                                        autoCapitalize="characters"
                                    />
                                </View>

                                {/* Statement */}
                                <View style={[styles.statementBox, { backgroundColor: theme.primary + '11', borderColor: theme.primary + '33' }]}>
                                    <Text style={[styles.statementText, { color: theme.textSecondary }]}>
                                        {`"I, ${USER_PROFILE.name}, confirm that I handed it over to/taken it from ${inputName || '____'}."`}
                                    </Text>
                                </View>

                                {/* Owner's pre-submitted proof (for finders in found tab) */}
                                {linkedLostCase?.proofImage && (
                                    <View style={[styles.linkedProofBox, { backgroundColor: theme.success + '12', borderColor: theme.success + '40' }]}>
                                        <Text style={[styles.fieldLabel, { color: theme.success, marginBottom: 6 }]}>
                                            🔍 OWNER'S PRE-SUBMITTED PROOF
                                        </Text>
                                        <Image source={{ uri: linkedLostCase.proofImage }} style={styles.previewImage} resizeMode="cover" />
                                    </View>
                                )}

                                {/* Handover photo upload */}
                                <View style={styles.labelRow}>
                                    <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                                        {closureMode === 'confirming' ? 'Your Handover Photo *' : (selectedCase.type === 'lost' ? 'Successful Return Photo *' : 'Upload Handover Proof *')}
                                    </Text>
                                    <InfoTooltip
                                        text={closureMode === 'confirming'
                                            ? `Take or upload a photo at the moment of handover — both people visible if possible. This serves as the official evidence that the item was safely transferred.`
                                            : selectedCase.type === 'lost'
                                                ? `Upload a photo showing the moment you received your item back. This is the permanent record that closes your lost report.`
                                                : `Upload a handover photo — ideally showing both you handing over the item and the recipient. This is required to officially close the found report.`}
                                        color={theme.primary}
                                    />
                                </View>
                                {proofImage ? (
                                    <View style={{ marginBottom: 10 }}>
                                        <Image source={{ uri: proofImage }} style={styles.previewImage} resizeMode="cover" />
                                        <TouchableOpacity onPress={() => setProofImage(null)} style={[styles.removeImgBtn, { borderColor: theme.border }]}>
                                            <Ionicons name="trash-outline" size={14} color={theme.textSecondary} />
                                            <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '600' }}>Remove</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <View style={styles.uploadRow}>
                                        <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: theme.background, borderColor: theme.border }]} onPress={onPickProofImage}>
                                            <Ionicons name="image-outline" size={20} color={theme.primary} />
                                            <Text style={[styles.uploadBtnText, { color: theme.primary }]}>Gallery</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.uploadBtn, { backgroundColor: theme.background, borderColor: theme.border }]} onPress={onTakeProofPhoto}>
                                            <Ionicons name="camera-outline" size={20} color={theme.primary} />
                                            <Text style={[styles.uploadBtnText, { color: theme.primary }]}>Camera</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                {/* Submit */}
                                <TouchableOpacity
                                    style={[styles.submitBtn, {
                                        backgroundColor: proofImage && inputName.trim() && inputUID.trim()
                                            ? theme.secondary
                                            : (isLight ? '#E0E0E0' : '#333'),
                                        opacity: isProcessing ? 0.6 : 1
                                    }]}
                                    onPress={onCloseCase}
                                    disabled={isProcessing || !proofImage || !inputName.trim() || !inputUID.trim()}
                                >
                                    <Ionicons
                                        name={isProcessing ? "time-outline" : (closureMode === 'confirming' ? 'checkmark-done-circle' : 'shield-checkmark')}
                                        size={18}
                                        color={proofImage && inputName.trim() && inputUID.trim() ? "#000" : theme.textSecondary}
                                    />
                                    <Text style={[styles.submitBtnText, {
                                        color: proofImage && inputName.trim() && inputUID.trim() ? "#000" : theme.textSecondary
                                    }]}>
                                        {isProcessing ? "Processing..." : (closureMode === 'confirming' ? 'Confirm & Close Case' : 'Submit My Confirmation (Step 1)')}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={[styles.cancelBtn, { borderColor: theme.border }]} onPress={onClose}>
                                    <Text style={{ color: theme.textSecondary, fontWeight: '600' }}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    )}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalWrap: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    modalSheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
    },
    modalItemBox: {
        borderRadius: 12,
        borderWidth: 1.5,
        padding: 12,
        marginBottom: 16,
    },
    modalItemType: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.8,
        marginBottom: 2,
    },
    modalItemTitle: {
        fontSize: 15,
        fontWeight: '800',
    },
    modalItemSub: {
        fontSize: 12,
        marginTop: 2,
    },
    modalHeading: {
        fontSize: 17,
        fontWeight: '800',
    },
    modalInstr: {
        fontSize: 13,
        lineHeight: 19,
        marginBottom: 12,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        marginBottom: 8,
    },
    stepDot: {
        width: 26,
        height: 26,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 14,
    },
    input: {
        flex: 1,
        fontSize: 15,
    },
    statementBox: {
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderStyle: 'dashed',
        marginBottom: 16,
    },
    statementText: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
        fontStyle: 'italic',
    },
    linkedProofBox: {
        borderRadius: 10,
        borderWidth: 1,
        padding: 12,
        marginBottom: 14,
    },
    previewImage: {
        width: '100%',
        height: 160,
        borderRadius: 10,
    },
    uploadRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
    },
    uploadBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 1,
    },
    uploadBtnText: {
        fontSize: 13,
        fontWeight: '600',
    },
    removeImgBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        marginTop: 6,
    },
    submitBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 10,
    },
    submitBtnText: {
        fontWeight: '700',
        fontSize: 14,
    },
    cancelBtn: {
        alignItems: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginTop: 10,
    },
    dangerBtn: {
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        width: '100%',
    }
});

export default HandoverModal;
