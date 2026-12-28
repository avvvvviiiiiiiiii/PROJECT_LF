import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ClosedCaseRow = ({ item, theme }) => {
    return (
        <View style={[styles.caseCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.caseCardLeft}>
                <View style={[styles.caseDot, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    <Ionicons name="lock-closed" size={20} color={theme.textSecondary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.caseTitle, { color: theme.textPrimary }]} numberOfLines={1}>{item.item_name}</Text>
                    <Text style={[styles.caseSub, { color: theme.textSecondary }]}>
                        Closed on {item.closedOn}
                    </Text>
                </View>
            </View>
            <View style={{ alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
                <View style={[styles.typeBadge, { backgroundColor: theme.background, borderColor: theme.border }]}>
                    <Text style={[styles.typeBadgeText, { color: theme.textSecondary }]}>{item.type.toUpperCase()}</Text>
                </View>
                {item.linkedClosure && (
                    <View style={[styles.typeBadge, { backgroundColor: theme.success + '1A' }]}>
                        <Text style={[styles.typeBadgeText, { color: theme.success }]}>RESOLVED</Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    caseCard: {
        borderWidth: 1.5,
        borderRadius: 20,
        marginBottom: 12,
        padding: 16,
        opacity: 0.8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    caseCardLeft: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    caseDot: {
        width: 42,
        height: 42,
        borderRadius: 12,
        borderWidth: 1,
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
        fontSize: 12,
    },
    typeBadge: {
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderWidth: 1,
    },
    typeBadgeText: {
        fontWeight: '800',
        fontSize: 9,
    },
});

export default ClosedCaseRow;
