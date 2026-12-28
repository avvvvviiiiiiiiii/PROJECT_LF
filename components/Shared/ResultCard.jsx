import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import S from '../../constants/SharedStyles';

const ResultCard = ({ item, theme, onNotifyPress, isClaimed, type }) => {
    const isFoundType = type === 'found'; // Found items being searched by someone who lost something
    const badgeText = isFoundType ? 'FOUND BY SOMEONE' : 'LOST BY SOMEONE';
    const accentColor = isFoundType ? theme.secondary : theme.warning;
    const btnText = isFoundType ? 'I am the Owner — Link My Report' : 'I Found This — Link My Report';

    return (
        <View style={[S.card, { backgroundColor: theme.lightSecondary, borderColor: accentColor, borderWidth: 2.5, marginBottom: 15 }]}>
            <View style={S.cardHeader}>
                <View style={[S.badge, { backgroundColor: '#000' }]}>
                    <Ionicons name="checkmark-circle" size={12} color={accentColor} />
                    <Text style={[S.badgeText, { color: accentColor }]}>{badgeText}</Text>
                </View>
            </View>

            <Text style={[S.cardTitle, { color: theme.textPrimary, fontSize: 18, fontWeight: '900' }]}>{item.item_name}</Text>

            {item.itemDate && (
                <View style={[styles.eventDateBadge, { backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1.5 }]}>
                    <Ionicons name="calendar-outline" size={12} color={theme.textPrimary} />
                    <Text style={[styles.eventDateText, { color: theme.textPrimary, fontWeight: '800' }]}>
                        {isFoundType ? 'Found on: ' : 'Lost on: '}{item.itemDate}
                    </Text>
                </View>
            )}

            <View style={S.infoRow}>
                <Ionicons name="location-outline" size={13} color={theme.textSecondary} />
                <Text style={[S.infoText, { color: theme.textSecondary, fontWeight: '800' }]}>{item.location}</Text>
            </View>
            <View style={S.infoRow}>
                <Ionicons name="eye-outline" size={13} color={theme.textSecondary} />
                <Text style={[S.infoText, { color: theme.textSecondary, fontWeight: '800' }]}>{item.description || 'No public description'}</Text>
            </View>

            {/* Finder/Reporter details box */}
            <View style={[S.finderBox, { backgroundColor: theme.background, borderWidth: 2, borderColor: theme.border, borderRadius: 15 }]}>
                <Text style={[S.finderLabel, { color: theme.textPrimary, fontWeight: '900' }]}>
                    {isFoundType ? 'FINDER DETAILS' : 'REPORTER DETAILS'}
                </Text>
                <View style={S.finderRow}>
                    <Ionicons name="shield-checkmark" size={14} color={theme.textPrimary} />
                    <Text style={[S.finderName, { color: theme.textPrimary, fontStyle: 'italic', fontWeight: '800' }]}>Hidden for Security</Text>
                </View>
                <View style={S.finderRow}>
                    <Ionicons name="lock-closed-outline" size={14} color={theme.textSecondary} />
                    <Text style={[S.finderDetail, { color: theme.textSecondary, fontWeight: '700' }]}>UID Confidential</Text>
                </View>
                <View style={[S.finderRow, { marginTop: 4 }]}>
                    <Ionicons name="chatbubbles-outline" size={14} color={theme.primary} />
                    <Text style={[S.finderDetail, { color: theme.primary, fontWeight: '800' }]}>Identity verified in chat</Text>
                </View>
            </View>

            {/* Date chip row */}
            <View style={[styles.cardDateRow]}>
                <View style={[styles.dateChip, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    <Ionicons name="calendar-outline" size={11} color={theme.textSecondary} />
                    <Text style={[styles.dateChipText, { color: theme.textSecondary }]}>{item.reportDate}</Text>
                </View>
                {item.itemImages && item.itemImages.length > 0 && (
                    <View style={[styles.dateChip, { backgroundColor: theme.background, borderColor: theme.border, marginLeft: 8 }]}>
                        <Ionicons name="image-outline" size={11} color={theme.textSecondary} />
                        <Text style={[styles.dateChipText, { color: theme.textSecondary }]}>{item.itemImages.length} Photo{item.itemImages.length > 1 ? 's' : ''}</Text>
                    </View>
                )}
            </View>

            {/* Action Button */}
            {isClaimed ? (
                <View style={[styles.claimBtn, { backgroundColor: theme.surface, borderWidth: 2, borderColor: '#000', opacity: 0.6 }]}>
                    <Ionicons name="checkmark-done-circle-outline" size={18} color={theme.textSecondary} />
                    <Text style={[styles.claimBtnText, { color: theme.textSecondary }]}>Link Request Sent</Text>
                </View>
            ) : (
                <TouchableOpacity
                    style={[styles.claimBtn, { backgroundColor: isFoundType ? theme.success : theme.warning, borderWidth: 2, borderColor: '#000' }]}
                    onPress={() => onNotifyPress(item)}
                    activeOpacity={0.85}
                >
                    <Ionicons name="notifications-outline" size={18} color="#000" />
                    <Text style={[styles.claimBtnText, { color: '#000' }]}>{btnText}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    eventDateBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        alignSelf: 'flex-start',
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 20,
        marginBottom: 8,
    },
    eventDateText: {
        fontSize: 11,
    },
    cardDateRow: {
        flexDirection: 'row',
        marginTop: 12,
        marginBottom: 12,
    },
    dateChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
        borderWidth: 1,
    },
    dateChipText: {
        fontSize: 10,
        fontWeight: '700',
    },
    claimBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        height: 50,
        borderRadius: 15,
    },
    claimBtnText: {
        fontWeight: '900',
        fontSize: 14,
    },
});

export default ResultCard;
