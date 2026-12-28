import React, { useState } from 'react';
import {
    View, Text, StyleSheet, Modal, TouchableOpacity,
    ScrollView, Image, Alert, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import S from '../../constants/SharedStyles';
import { CategoryPicker, InputField, DatePickerModal, InfoTooltip } from '../../constants/SharedComponents';

const ReportCaseModal = ({
    visible,
    onClose,
    type, // 'lost' or 'found'
    theme,
    userProfile,
    onSubmit, // (reportData) => Promise
}) => {
    const isLost = type === 'lost';
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [location, setLocation] = useState('');
    const [specs, setSpecs] = useState('');
    const [tip, setTip] = useState(''); // Extra info/tip
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [itemPhotos, setItemPhotos] = useState([]);
    const [proofPhotos, setProofPhotos] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formatDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const pickImage = async (target = 'item') => {
        const currentImages = target === 'proof' ? proofPhotos : itemPhotos;
        if (currentImages.length >= 2) {
            Alert.alert('Limit Reached', 'You can upload a maximum of 2 photos here.');
            return;
        }
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow photo access.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            selectionLimit: 2 - currentImages.length,
            quality: 0.7
        });
        if (!result.canceled && result.assets) {
            const newUris = result.assets.map(a => a.uri);
            if (target === 'proof') {
                setProofPhotos(prev => [...prev, ...newUris].slice(0, 2));
            } else {
                setItemPhotos(prev => [...prev, ...newUris].slice(0, 2));
            }
        }
    };

    const takePhoto = async (target = 'item') => {
        const currentImages = target === 'proof' ? proofPhotos : itemPhotos;
        if (currentImages.length >= 2) {
            Alert.alert('Limit Reached', 'You can upload a maximum of 2 photos here.');
            return;
        }
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Please allow camera access.');
            return;
        }
        const result = await ImagePicker.launchCameraAsync({ allowsEditing: false, quality: 0.7 });
        if (!result.canceled && result.assets) {
            if (target === 'proof') {
                setProofPhotos(prev => [...prev, result.assets[0].uri].slice(0, 2));
            } else {
                setItemPhotos(prev => [...prev, result.assets[0].uri].slice(0, 2));
            }
        }
    };

    const handleSubmit = async () => {
        if (!name.trim() || !category || !location.trim() || !specs.trim()) {
            Alert.alert('Missing Fields', 'Please fill in item name, category, location, and detailed specifications.');
            return;
        }
        
        if (isLost && proofPhotos.length === 0) {
            Alert.alert('Proof Required', 'Please upload at least one photo (e.g. receipt/bill) as proof of ownership.');
            return;
        }
        if (!isLost && itemPhotos.length === 0) {
            Alert.alert('Photo Required', 'Please upload at least one photo of the found item for verification.');
            return;
        }

        setIsSubmitting(true);
        try {
            // Import upload utility dynamically
            const { uploadImages } = await import('../../services/imageService');
            
            // Upload images to Firebase Storage before database insertion
            const uploadedItemImages = await uploadImages(itemPhotos, isLost ? 'lost_items' : 'found_items');
            const uploadedProofImages = isLost ? await uploadImages(proofPhotos, 'proofs') : [];

            const combinedImages = isLost ? [...uploadedProofImages, ...uploadedItemImages] : uploadedItemImages;
            
            const success = await onSubmit({
                type,
                item_name: name.replace(/[^a-zA-Z0-9 ]/g, "").trim(), // Sanitize name
                category,
                location: location.replace(/[^a-zA-Z0-9 ]/g, "").trim(), // Sanitize location
                description: specs.trim(), // Keep specs unsanitized for details like emails
                itemMeta: tip.trim() || null,
                itemDate: formatDate(date),
                itemImages: combinedImages,
                proofImages: uploadedProofImages,
            });
            
            if (success) {
                // Reset form
                setName('');
                setCategory('');
                setLocation('');
                setSpecs('');
                setTip('');
                setItemPhotos([]);
                setProofPhotos([]);
                setDate(new Date());
                onClose();
            }
        } catch (error) {
            Alert.alert('Network Error', 'Upload timed out or failed. Please check your internet connection and try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={S.modalOverlay}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%' }}>
                    <ScrollView keyboardShouldPersistTaps="handled">
                        <View style={[S.modalCard, { backgroundColor: theme.surface }]}>
                            <View style={S.modalHeader}>
                                <Text style={[S.modalTitle, { color: theme.textPrimary }]}>
                                    {isLost ? '📋 Report Lost Item' : '🎁 File Found Report'}
                                </Text>
                                <TouchableOpacity onPress={onClose}>
                                    <Ionicons name="close" size={24} color={theme.textSecondary} />
                                </TouchableOpacity>
                            </View>

                            <Text style={[S.stepDesc, { color: theme.textSecondary, marginBottom: 12 }]}>
                                {isLost 
                                    ? 'All details will be visible on the Home feed so finders can match your item.'
                                    : 'Please provide accurate details to help the owner identify their item.'}
                            </Text>

                            <InputField 
                                label="Item Name *" 
                                icon="cube-outline" 
                                value={name} 
                                onChange={setName} 
                                placeholder="Enter item name"
                                tooltip={isLost ? "Enter the exact name of the item you lost. Example: Black Leather Wallet" : "Enter the name of the item you found. Example: Blue Umbrella"}
                                tooltipColor={isLost ? theme.warning : theme.secondary}
                                theme={theme} 
                            />

                            <CategoryPicker
                                value={category}
                                onChange={setCategory}
                                theme={theme}
                                accentColor={isLost ? theme.warning : theme.secondary}
                                tooltip="Select the category that best fits the item. Example: Electronics, Clothing, etc."
                                tooltipColor={isLost ? theme.warning : theme.secondary}
                            />

                            <InputField 
                                label={isLost ? "Where you lost it *" : "Where you found it *"} 
                                icon="location-outline" 
                                value={location} 
                                onChange={setLocation} 
                                placeholder="Enter location"
                                tooltip={isLost ? "Provide the last known location of the item. Example: Main Library, 2nd Floor" : "Provide the exact location where you found the item. Example: Outside Canteen"}
                                tooltipColor={isLost ? theme.warning : theme.secondary}
                                theme={theme} 
                            />

                            <InputField 
                                label="Public Details/Specs *" 
                                icon="list-outline" 
                                value={specs} 
                                onChange={setSpecs} 
                                placeholder="Brief description of the item" 
                                theme={theme} 
                                multiline 
                                tooltip={isLost 
                                    ? "Describe the item in detail to help identify it uniquely. Include any special marks, brand names, or specific identifiers." 
                                    : "Describe the item generally. Do NOT include secret identifiers or special marks here. This helps ensure only the true owner can identify it."}
                                tooltipColor={isLost ? theme.warning : theme.secondary}
                            />

                            {/* Date Section */}
                            <View style={{ marginBottom: 15 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                    <Text style={[S.fieldLabel, { color: theme.textSecondary, marginBottom: 0 }]}>
                                        {isLost ? 'When did you lose it? *' : 'When did you find it? *'}
                                    </Text>
                                    <InfoTooltip text={isLost ? "The date you notice the item went missing." : "The date you found the item."} color={isLost ? theme.warning : theme.secondary} />
                                </View>
                                <TouchableOpacity
                                    style={[styles.datePickerBtn, { borderColor: theme.border, borderWidth: 2, backgroundColor: theme.surface }]}
                                    onPress={() => setShowDatePicker(true)}
                                    activeOpacity={0.8}
                                >
                                    <Ionicons name="calendar" size={18} color={theme.textPrimary} />
                                    <Text style={{ color: theme.textPrimary, marginLeft: 10 }}>{formatDate(date)}</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Photos Section (Item specifically for both Lost and Found) */}
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                <Text style={[S.fieldLabel, { color: theme.textSecondary, marginBottom: 0 }]}>
                                    {isLost ? 'Photos of the Item' : 'Photos of the Item *'}
                                </Text>
                                <InfoTooltip text={isLost ? "Upload photos of the item if you have them. This helps finders identify it." : "Upload clear photos for the owner to identify. Example: Front and back of the item."} color={isLost ? theme.warning : theme.secondary} />
                            </View>
                            <View style={S.claimImageGrid}>
                                {itemPhotos.map((uri, idx) => (
                                    <View key={idx} style={S.imagePreviewWrapper}>
                                        <Image source={{ uri }} style={S.smallPreview} />
                                        <TouchableOpacity style={S.removeImgBtn} onPress={() => setItemPhotos(prev => prev.filter((_, i) => i !== idx))}>
                                            <Ionicons name="close-circle" size={20} color="#000" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                                {itemPhotos.length < 2 && (
                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TouchableOpacity style={[S.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => pickImage('item')}>
                                            <Ionicons name="images-outline" size={24} color={theme.primary} />
                                            <Text style={{ fontSize: 10, color: theme.primary }}>Gallery</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[S.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => takePhoto('item')}>
                                            <Ionicons name="camera-outline" size={24} color={theme.primary} />
                                            <Text style={{ fontSize: 10, color: theme.primary }}>Camera</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>

                            {/* Additional Proof Section only for Lost Reports */}
                            {isLost && (
                                <View style={{ marginTop: 15 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                        <Text style={[S.fieldLabel, { color: theme.textSecondary, marginBottom: 0 }]}>
                                            Proof of Ownership *
                                        </Text>
                                        <InfoTooltip text="Upload a receipt, bill, or previous photo of you with the item to prove it belongs to you." color={theme.warning} />
                                    </View>
                                    <View style={S.claimImageGrid}>
                                        {proofPhotos.map((uri, idx) => (
                                            <View key={idx} style={S.imagePreviewWrapper}>
                                                <Image source={{ uri }} style={S.smallPreview} />
                                                <TouchableOpacity style={S.removeImgBtn} onPress={() => setProofPhotos(prev => prev.filter((_, i) => i !== idx))}>
                                                    <Ionicons name="close-circle" size={20} color="#000" />
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                        {proofPhotos.length < 2 && (
                                            <View style={{ flexDirection: 'row', gap: 10 }}>
                                                <TouchableOpacity style={[S.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => pickImage('proof')}>
                                                    <Ionicons name="images-outline" size={24} color={theme.warning} />
                                                    <Text style={{ fontSize: 10, color: theme.warning }}>Gallery</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity style={[S.uploadSmallBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => takePhoto('proof')}>
                                                    <Ionicons name="camera-outline" size={24} color={theme.warning} />
                                                    <Text style={{ fontSize: 10, color: theme.warning }}>Camera</Text>
                                                </TouchableOpacity>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            )}

                            <TouchableOpacity
                                style={{ width: '100%', marginTop: 25 }}
                                onPress={handleSubmit}
                                activeOpacity={0.85}
                                disabled={isSubmitting}
                            >
                                <LinearGradient
                                    colors={isLost ? theme.gradients.primary : theme.gradients.secondary}
                                    style={[S.searchBtn, { borderRadius: 15, opacity: isSubmitting ? 0.7 : 1 }]}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator color="#000" />
                                    ) : (
                                        <>
                                            <Ionicons name="cloud-upload-outline" size={20} color="#000" />
                                            <Text style={[S.searchBtnText, { color: '#000', fontWeight: '900' }]}>
                                                Submit {isLost ? 'Lost' : 'Found'} Report
                                            </Text>
                                        </>
                                    )}
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>

            <DatePickerModal
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                value={date}
                onChange={setDate}
                accentColor={isLost ? theme.warning : theme.secondary}
                theme={theme}
            />
        </Modal>
    );
};

const styles = StyleSheet.create({
    datePickerBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 10,
    }
});

export default ReportCaseModal;
