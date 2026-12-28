import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const InfoRow = ({ icon, label, value, theme, accent }) => (
    <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
        <View style={[styles.infoIcon, { backgroundColor: (accent || theme.primary) + '15', borderColor: '#000' }]}>
            <Ionicons name={icon} size={20} color={accent || theme.primary} />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>{label}</Text>
            <Text style={[styles.infoValue, { color: theme.textPrimary }]}>{value}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
    },
    infoIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    infoLabel: {
        fontWeight: '700',
        fontSize: 12,
    },
    infoValue: {
        fontWeight: '800',
        fontSize: 15,
    },
});

export default InfoRow;
