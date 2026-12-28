import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const SectionCard = ({ title, icon, count, children, theme }) => (
    <View style={[styles.sectionCard, { backgroundColor: theme.surface, shadowColor: '#000' }]}>
        <View style={[styles.sectionCardHeader, { borderBottomColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ fontSize: 20 }}>{icon}</Text>
                <Text style={[styles.sectionLabel, { color: theme.textPrimary }]}>{title}</Text>
            </View>
            <View style={{ backgroundColor: theme.background, borderRadius: 20, minWidth: 28, height: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}>
                <Text style={{ color: theme.textSecondary, fontSize: 12, fontWeight: '800' }}>{count ?? 0}</Text>
            </View>
        </View>
        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
            {children}
        </View>
    </View>
);

const styles = StyleSheet.create({
    sectionCard: {
        borderRadius: 20,
        marginBottom: 14,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionCardHeader: {
        borderBottomWidth: 1,
        paddingVertical: 14,
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    sectionLabel: {
        fontWeight: '800',
        fontSize: 15,
    },
});

export default SectionCard;
