import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DetailRow = ({ icon, label, value, theme, accent, style }) => (
    <View style={[styles.detailRow, style]}>
        <Ionicons name={icon} size={14} color={accent || theme.textSecondary} />
        <View style={{ flex: 1 }}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>{label}</Text>
            <Text style={[styles.detailValue, { color: accent || theme.textPrimary }]}>{value}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        paddingVertical: 10,
        borderBottomWidth: 0.5,
        borderBottomColor: 'rgba(128,128,128,0.2)',
    },
    detailLabel: {
        fontSize: 11,
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default DetailRow;
