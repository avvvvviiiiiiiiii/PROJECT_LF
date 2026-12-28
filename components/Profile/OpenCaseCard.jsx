import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const OpenCaseCard = ({ item, theme, onPress }) => {
    const isLost = item.type === 'lost';
    const accent = isLost ? theme.warning : theme.success;
    const icon = isLost ? 'search' : 'checkmark-circle';

    return (
        <TouchableOpacity
            style={[styles.caseCard, {
                backgroundColor: theme.surface,
                borderColor: theme.border,
            }]}
            onPress={onPress}
            disabled={!onPress}
            activeOpacity={onPress ? 0.8 : 1}
        >
            <View style={styles.caseCardLeft}>
                <LinearGradient
                    colors={isLost ? theme.gradients.primary : theme.gradients.secondary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.caseDot, { borderColor: '#000' }]}
                >
                    <Ionicons name={icon} size={22} color={isLost ? "#000" : "#fff"} />
                </LinearGradient>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.caseTitle, { color: theme.textPrimary }]} numberOfLines={1}>{item.item_name}</Text>
                    <Text style={[styles.caseSub, { color: theme.textSecondary }]} numberOfLines={1}>
                        📍 {item.location}
                    </Text>
                    <View style={styles.caseDateRow}>
                        <View style={[styles.caseDateChip, { backgroundColor: theme.background, borderColor: theme.border }]}>
                            <Ionicons name="calendar-outline" size={11} color={theme.textSecondary} />
                            <Text style={[styles.caseDateChipText, { color: theme.textSecondary }]}>
                                {isLost ? 'Lost on: ' : 'Found on: '}{item.itemDate || item.reportDate}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
            <View style={styles.caseCardRight}>
                <View style={[styles.typeBadge, { backgroundColor: accent + '22' }]}>
                    <Text style={[styles.typeBadgeText, { color: accent }]}>{item.type.toUpperCase()}</Text>
                </View>
                {onPress && (
                    <View style={{ backgroundColor: theme.background, borderRadius: 12, padding: 4 }}>
                        <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    caseCard: {
        borderWidth: 1.5,
        borderRadius: 20,
        marginBottom: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    caseCardLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    caseCardRight: {
        alignItems: 'flex-end',
    },
    caseDot: {
        width: 42,
        height: 42,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    caseTitle: {
        fontWeight: '800',
        fontSize: 16,
        marginBottom: 2,
    },
    caseSub: {
        fontWeight: '600',
        fontSize: 13,
        marginBottom: 6,
    },
    caseDateRow: {
        flexDirection: 'row',
    },
    caseDateChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
    },
    caseDateChipText: {
        fontWeight: '700',
        fontSize: 10,
    },
    typeBadge: {
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginBottom: 4,
    },
    typeBadgeText: {
        fontWeight: '900',
        fontSize: 10,
    },
});

export default OpenCaseCard;
