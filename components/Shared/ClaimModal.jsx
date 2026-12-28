import React, { useState } from 'react';
import {
    View, Text, StyleSheet, Modal, TouchableOpacity,
    ScrollView, Image, Alert, ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import S from '../../constants/SharedStyles';
import { InputField } from '../../constants/SharedComponents';

const ClaimModal = ({
    visible,
    onClose,
    targetItem, // The item being claimed/linked (Found item if I lost something, or Lost item if I found something)
    theme,
    userProfile,
    userReports, // The user's own reports to link from
    linkedPairs, // To filter out already linked ones
    onClaimSubmit, // (claimData) => Promise
    type = 'lost_matched_found' // or 'found_matched_lost'
}) => {
    const isOwnerClaiming = type === 'lost_matched_found';
    const [claimDescription, setClaimDescription] = useState('');
    const [claimImages, setClaimImages] = useState([]);
    const [selectedLinkedCaseId, setSelectedLinkedCaseId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const pickClaimImage = async () => {
        if (claimImages.length >= 3) {
            Alert.alert('Limit Reached', 'You can upload up to 3 images.');
            return;
        }
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Allow photo access.');
            return;
        }
        const r = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: false,
            quality: 0.7
        });
        if (!r.canceled) {
            setClaimImages(prev => [...prev, r.assets[0].uri]);
        }
    };

    const handleSubmit = async () => {
        if (!selectedLinkedCaseId) {
            Alert.alert(
                'Report Required',
                `To verify your action, you MUST link an existing ${isOwnerClaiming ? 'Lost' : 'Found'} Report.`
            );
            return;
        }

        const hasValidDescription = claimDescription.trim().length >= 10;
        const hasValidPhotos = claimImages.length >= 2;

        if (!hasValidDescription && !hasValidPhotos) {
            Alert.alert(
                'Proof Required',
                'Please provide either:\n• A detailed description (min 10 chars)\n• OR upload at least 2 images (Photos/Invoices)'
            );
            return;
        }

        setIsSubmitting(true);
        try {
            const { uploadImages } = await import('../../services/imageService');
            const uploadedClaimImages = await uploadImages(claimImages, 'claims');

            const success = await onClaimSubmit({
                selectedLinkedCaseId,
                claimDescription: claimDescription.trim(), // Keep unsanitized for important details/emails
                claimImages: uploadedClaimImages,
                targetItem
            });
            if (success) {
                setClaimDescription('');
                setClaimImages([]);
                setSelectedLinkedCaseId(null);
                onClose();
            }
        } catch (error) {
            Alert.alert('Network Error', 'Upload timed out or failed. Please check your internet connection and try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredReports = userReports.filter(c => {
        const isTargetType = isOwnerClaiming ? c.type === 'lost' : c.type === 'found';
        const isMine = c.reporterUID === userProfile.uid;
        const isAlreadyLinked = linkedPairs?.some(p =>
            (p.lostId === c.id && p.foundId === targetItem?.id) ||
            (p.lostId === targetItem?.id && p.foundId === c.id)
        );
        return isTargetType && isMine && !isAlreadyLinked;
    });

    return (
        <Modal visible={visible} animationType="fade" transparent>
            <View style={S.modalOverlay}>
                <View style={[S.modalCard, { backgroundColor: theme.surface }]}>
                    <View style={S.modalHeader}>
                        <Text style={[S.modalTitle, { color: theme.textPrimary }]}>
                            {isOwnerClaiming ? '🤝 Claim This Item' : '🔍 Match with Lost Report'}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={theme.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <Text style={[S.stepDesc, { color: theme.textSecondary, marginBottom: 12 }]}>
                        {isOwnerClaiming
                            ? 'To verify you are the true owner, upload images or provide extra details.'
                            : 'Provide proof that this found item matches the user\'s lost report.'}
                    </Text>

                    {/* Safety Warning Banner */}
                    <View style={[S.safetyBanner, { backgroundColor: theme.error + '11', borderColor: theme.error + '44' }]}>
                        <View style={S.safetyHeader}>
                            <Ionicons name="shield-half" size={16} color={theme.error} />
                            <Text style={[S.safetyTitle, { color: theme.error }]}>SAFETY GUIDELINES</Text>
                        </View>
                        <Text style={[S.safetyText, { color: theme.textSecondary }]}>
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>No Advance Payments:</Text> Never pay for courier or "tips" before meeting.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Meet in Public:</Text> Coordinate handovers in busy campus areas.{'\n'}
                            • <Text style={{ fontWeight: '700', color: theme.textPrimary }}>Privacy:</Text> Don't share full ID cards or home addresses in chat.
                        </Text>
                    </View>

                    {/* Connect to existing report */}
                    <Text style={[S.fieldLabel, { color: theme.textPrimary, marginTop: 15, fontWeight: '900' }]}>
                        1. Connect to your {isOwnerClaiming ? 'Lost' : 'Found'} Report * <Text style={{ color: theme.error, fontSize: 10 }}>(Mandatory)</Text>
                    </Text>
                    <View style={{ marginBottom: 15, marginTop: 5 }}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: 'row' }}>
                            {filteredReports.length === 0 ? (
                                <View style={{ padding: 12, backgroundColor: theme.error + '11', borderRadius: 12, width: 300 }}>
                                    <Text style={{ fontSize: 12, color: theme.error, fontWeight: '700' }}>⚠️ No available {isOwnerClaiming ? 'Lost' : 'Found'} Reports found.</Text>
                                </View>
                            ) : (
                                filteredReports.map(c => (
                                    <TouchableOpacity
                                        key={c.id}
                                        onPress={() => setSelectedLinkedCaseId(selectedLinkedCaseId === c.id ? null : c.id)}
                                        style={{
                                            paddingHorizontal: 15,
                                            paddingVertical: 8,
                                            borderRadius: 15,
                                            borderWidth: 2,
                                            borderColor: selectedLinkedCaseId === c.id ? theme.success : theme.border,
                                            backgroundColor: selectedLinkedCaseId === c.id ? theme.success + '11' : theme.surface,
                                            marginRight: 10
                                        }}
                                    >
                                        <Text style={{ fontSize: 12, fontWeight: '700', color: selectedLinkedCaseId === c.id ? theme.success : theme.textPrimary }}>
                                            {c.item_name}
                                        </Text>
                                    </TouchableOpacity>
                                ))
                            )}
                        </ScrollView>
                    </View>

                    <Text style={[S.fieldLabel, { color: theme.textPrimary, marginTop: 10, fontWeight: '900' }]}>
                        2. Verification Proof <Text style={{ color: theme.textSecondary, fontSize: 10 }}>(Choose at least one)</Text>
                    </Text>

                    {/* Description Input */}
                    <View style={{ marginBottom: 15 }}>
                        <Text style={{ fontSize: 12, color: theme.textSecondary, marginBottom: 5 }}>Additional Description (min 10 chars)</Text>
                        <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, padding: 8 }}>
                            <InputField
                                placeholder="Add extra details (e.g. unique marks, serial fragments)..."
                                theme={theme}
                                value={claimDescription}
                                onChange={setClaimDescription}
                                multiline
                                numberOfLines={3}
                            />
                        </View>
                    </View>

                    {/* Image grid */}
                    <Text style={[S.fieldLabel, { color: theme.textSecondary, marginTop: 0, fontSize: 13 }]}>Upload Photos (Min 2 recommended)</Text>
                    <View style={S.claimImageGrid}>
                        {claimImages.map((uri, idx) => (
                            <View key={idx} style={S.imagePreviewWrapper}>
                                <Image source={{ uri }} style={S.smallPreview} />
                                <TouchableOpacity style={S.removeImgBtn} onPress={() => setClaimImages(prev => prev.filter((_, i) => i !== idx))}>
                                    <Ionicons name="close-circle" size={18} color="#000" />
                                </TouchableOpacity>
                            </View>
                        ))}
                        {claimImages.length < 3 && (
                            <TouchableOpacity style={[S.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={pickClaimImage}>
                                <Ionicons name="camera-outline" size={24} color={theme.primary} />
                                <Text style={{ fontSize: 10, color: theme.primary }}>Add Photo</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <TouchableOpacity
                        style={[S.closeBtn, {
                            backgroundColor: (selectedLinkedCaseId && (claimImages.length >= 2 || claimDescription.trim().length >= 10)) ? theme.primary : theme.background,
                            borderWidth: 2,
                            borderColor: (selectedLinkedCaseId && (claimImages.length >= 2 || claimDescription.trim().length >= 10)) ? '#000' : theme.border,
                            marginTop: 24,
                            opacity: isSubmitting ? 0.6 : 1
                        }]}
                        onPress={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <ActivityIndicator size="small" color="#000" />
                        ) : (
                            <>
                                <Ionicons name="paper-plane-outline" size={18} color={(selectedLinkedCaseId && (claimImages.length >= 2 || claimDescription.trim().length >= 10)) ? "#000" : theme.textSecondary} />
                                <Text style={[S.searchBtnText, { color: (selectedLinkedCaseId && (claimImages.length >= 2 || claimDescription.trim().length >= 10)) ? "#000" : theme.textSecondary, fontWeight: '900' }]}>
                                    Send Proof & Initiate Contact
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default ClaimModal;
