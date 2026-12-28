import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Modal, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import S from '../../constants/SharedStyles';
import DetailRow from '../Shared/DetailRow';

const UserCaseDetailModal = ({
    visible,
    onClose,
    selectedItem,
    theme,
    userProfile,
    isClaimed,
    onLinkPress, // (type) => void
}) => {
    if (!selectedItem) return null;

    const isLost = selectedItem.type === 'lost';
    const isOwner = selectedItem.reporterUID === userProfile?.uid;
    const accentColor = isLost ? theme.warning : theme.success;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <TouchableOpacity style={S.modalOverlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity
                    activeOpacity={1}
                    style={[styles.modalSheet, { backgroundColor: theme.surface }]}
                >
                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Handle */}
                        <View style={[styles.handleBar, { backgroundColor: theme.border }]} />

                        {/* Badges */}
                        <View style={styles.modalBadgeRow}>
                            <View style={[S.badge, { backgroundColor: accentColor + '22' }]}>
                                <Ionicons name={isLost ? 'search' : 'checkmark-circle'} size={12} color={accentColor} />
                                <Text style={[S.badgeText, { color: accentColor }]}>{isLost ? 'LOST' : 'FOUND'}</Text>
                            </View>
                            {selectedItem.role === 'faculty' && (
                                <View style={[S.badge, { backgroundColor: theme.primary + '22' }]}>
                                    <Ionicons name="star" size={11} color={theme.primary} />
                                    <Text style={[S.badgeText, { color: theme.primary }]}>FACULTY</Text>
                                </View>
                            )}
                            <Text style={[S.cardDate, { color: theme.textSecondary, marginLeft: 'auto' }]}>
                                {selectedItem.reportDate || selectedItem.itemDate}
                            </Text>
                        </View>

                        {/* Title */}
                        <Text style={[S.modalTitle, { color: theme.textPrimary }]}>{selectedItem.item_name}</Text>

                        {/* Item Details */}
                        <Text style={[styles.modalSectionLabel, { color: theme.textSecondary }]}>ITEM DETAILS</Text>
                        <View style={[styles.detailGrid, { backgroundColor: theme.background, borderColor: theme.border }]}>
                            <DetailRow icon="location-outline" label="Location" value={selectedItem.location} theme={theme} />
                            <DetailRow icon="layers-outline" label="Category" value={selectedItem.category} theme={theme} />
                            <DetailRow icon="document-text-outline" label="Specifications" value={selectedItem.description || "No public details"} theme={theme} />
                            {isLost && selectedItem.tip && (
                                <DetailRow icon="gift-outline" label="Tip Offered" value={selectedItem.tip} theme={theme} accent={theme.success} />
                            )}
                        </View>

                        {/* Proof / Photo */}
                        {(() => {
                            const images = selectedItem.itemImages || [];
                            if (images.length === 0) return null;

                            return (
                                <>
                                    <Text style={[styles.modalSectionLabel, { color: theme.textSecondary }]}>
                                        {isLost ? 'OWNERSHIP PROOF & ITEM PHOTOS' : 'ITEM PHOTOS'}
                                    </Text>
                                    <ScrollView 
                                        horizontal 
                                        showsHorizontalScrollIndicator={false} 
                                        contentContainerStyle={{ gap: 12, paddingRight: 20, marginBottom: 14 }}
                                    >
                                        {images.map((uri, idx) => (
                                            <View key={idx} style={{ width: 280, height: 200, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: accentColor + '44' }}>
                                                <Image
                                                    source={{ uri }}
                                                    style={{ width: '100%', height: '100%' }}
                                                    resizeMode="cover"
                                                />
                                            </View>
                                        ))}
                                    </ScrollView>
                                </>
                            );
                        })()}

                        {/* Reporter Details */}
                        <Text style={[styles.modalSectionLabel, { color: theme.textSecondary }]}>
                            {isLost ? 'REPORTED BY (OWNER)' : 'REPORTED BY (FINDER)'}
                        </Text>
                        <View style={[styles.detailGrid, { backgroundColor: theme.background, borderColor: theme.border }]}>
                            <DetailRow 
                                icon="person-outline" 
                                label="Name" 
                                value={isOwner ? userProfile.name : (isLost ? (selectedItem.reporterName || 'Unknown User') : (selectedItem.role === 'faculty' ? 'Found by Faculty' : 'Found by Student'))} 
                                theme={theme} 
                                accent={accentColor} 
                            />
                            {!isOwner && selectedItem.status !== 'closed' && (
                                <DetailRow icon="chatbubbles-outline" label="Connect" value={isLost ? "Chat with the owner" : "Chat with the founder"} theme={theme} accent={theme.primary} />
                            )}
                        </View>

                        {/* CTA Section */}
                        {selectedItem.status !== 'closed' && (
                            isOwner ? (
                                <View style={[styles.notifSentBox, { backgroundColor: theme.primary + '12', borderColor: theme.primary + '44' }]}>
                                    <Ionicons name="person-circle-outline" size={28} color={theme.primary} />
                                    <Text style={[styles.notifSentTitle, { color: theme.primary }]}>This is Your Report</Text>
                                    <Text style={[styles.notifSentSub, { color: theme.textSecondary }]}>
                                        You can manage this item from your Profile tab or wait for matches.
                                    </Text>
                                </View>
                            ) : (
                                <View style={{ marginTop: 10 }}>
                                    {isClaimed ? (
                                        <View style={[styles.notifSentBox, { backgroundColor: theme.success + '18', borderColor: theme.success }]}>
                                            <Ionicons name="checkmark-done-circle" size={28} color={theme.success} />
                                            <Text style={[styles.notifSentTitle, { color: theme.success }]}>Link Request Sent</Text>
                                            <Text style={[styles.notifSentSub, { color: theme.textSecondary }]}>
                                                You've sent a match request. You can track its progress in Profile &gt; My Claims.
                                            </Text>
                                        </View>
                                    ) : (
                                        <TouchableOpacity
                                            style={[
                                                styles.modalActionBtn,
                                                {
                                                    backgroundColor: isLost ? theme.primary : theme.secondary,
                                                    borderWidth: 2,
                                                    borderColor: '#000'
                                                }
                                            ]}
                                            onPress={() => onLinkPress(selectedItem.type)}
                                            activeOpacity={0.85}
                                        >
                                            <Ionicons name={isLost ? "hand-right" : "search"} size={18} color="#000" />
                                            <Text style={[styles.modalActionText, { color: '#000', fontWeight: '900' }]}>
                                                {isLost ? "I Found This — Link My Report" : "I am the Owner — Link My Report"}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            )
                        )}

                        {/* End of CTA Section */}
                    </ScrollView>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalSheet: {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        maxHeight: '90%',
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        width: '100%',
    },
    handleBar: {
        width: 40,
        height: 4,
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    modalBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 10,
    },
    modalSectionLabel: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 6,
        marginTop: 4,
    },
    detailGrid: {
        borderRadius: 20,
        borderWidth: 1,
        paddingHorizontal: 16,
        paddingVertical: 4,
        marginBottom: 16,
    },
    privacyBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 16,
    },
    privacyText: {
        fontSize: 12,
        flex: 1,
        fontStyle: 'italic',
    },
    notifSentBox: {
        borderRadius: 16,
        borderWidth: 1.5,
        padding: 16,
        alignItems: 'center',
        gap: 6,
        marginBottom: 10,
    },
    notifSentTitle: {
        fontSize: 17,
        fontWeight: '800',
        marginTop: 2,
    },
    notifSentSub: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 18,
    },
    modalActionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 14,
        marginTop: 4,
        marginBottom: 10,
    },
    modalActionText: {
        fontSize: 15,
        fontWeight: '700',
    },
    modalCloseBtn: {
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 14,
        borderWidth: 1.5,
        marginBottom: 8,
    },
    modalCloseTxt: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default UserCaseDetailModal;
