import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import S from '../../constants/SharedStyles';

const ReportLostSection = ({ onReportPress, theme }) => {
    return (
        <View style={[S.stepCard, { backgroundColor: theme.surface, borderWidth: 2, borderColor: '#000', borderRadius: 25, padding: 20, marginTop: 20 }]}>
            <View style={styles.stepHeader}>
                <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>2</Text></View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={[styles.stepTitle, { color: theme.textPrimary }]}>Report Your Lost Item</Text>
                    <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>Enable finders to match with you</Text>
                </View>
            </View>
            <TouchableOpacity onPress={onReportPress} style={{ marginTop: 10 }}>
                <LinearGradient colors={theme.gradients.primary} style={styles.reportBtn}>
                    <Ionicons name="add-circle-outline" size={22} color="#000" />
                    <Text style={[styles.searchBtnText, { color: '#000' }]}>File Lost Report</Text>
                </LinearGradient>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    stepBadge: { backgroundColor: '#000', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    stepBadgeText: { color: '#ffb300', fontWeight: '900', fontSize: 16 },
    stepTitle: { fontSize: 18, fontWeight: '900' },
    stepSubtitle: { fontSize: 12, opacity: 0.6 },
    searchBtnText: { fontWeight: '900', fontSize: 16 },
    reportBtn: { flexDirection: 'row', height: 60, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 2.5, borderColor: '#000' },
});

export default ReportLostSection;
