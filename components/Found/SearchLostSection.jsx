import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import S from '../../constants/SharedStyles';
import { CategoryPicker, InputField } from '../../constants/SharedComponents';

const SearchLostSection = ({
    categoryQuery,
    setCategoryQuery,
    lostLocation,
    setLostLocation,
    specs,
    setSpecs,
    searchDate,
    formatDate,
    setShowSearchDatePicker,
    handleSearch,
    searchDone,
    clearSearch,
    theme
}) => {
    return (
        <View style={[S.stepCard, { backgroundColor: theme.surface, borderWidth: 2, borderColor: '#000', borderRadius: 25, padding: 20 }]}>
            <View style={styles.stepHeader}>
                <View style={[styles.stepBadge, { backgroundColor: theme.secondary }]}><Text style={styles.stepBadgeText}>1</Text></View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                    <Text style={[styles.stepTitle, { color: theme.textPrimary }]}>Search Lost Items</Text>
                    <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>Check if the owner already reported it</Text>
                </View>
            </View>

            <CategoryPicker value={categoryQuery} onChange={setCategoryQuery} theme={theme} accentColor={theme.secondary} />
            <InputField label="Found Location" icon="location-outline" value={lostLocation} onChange={setLostLocation} placeholder="e.g. Library, Canteen..." theme={theme} />
            <InputField label="Keywords" icon="list-outline" value={specs} onChange={setSpecs} placeholder="e.g. Bose, Wallet, Blue..." theme={theme} />

            <TouchableOpacity style={[styles.dateBtn, { borderColor: theme.border, backgroundColor: theme.surface }]} onPress={() => setShowSearchDatePicker(true)}>
                <Ionicons name="calendar-outline" size={18} color={theme.textPrimary} />
                <Text style={{ color: theme.textPrimary, marginLeft: 10 }}>{searchDate ? formatDate(searchDate) : 'Found Date...'}</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 15 }}>
                <TouchableOpacity style={{ flex: 2 }} onPress={handleSearch}>
                    <LinearGradient colors={theme.gradients.secondary} style={styles.searchBtn}>
                        <Ionicons name="search" size={20} color="#000" />
                        <Text style={[styles.searchBtnText, { color: '#000' }]}>Search</Text>
                    </LinearGradient>
                </TouchableOpacity>
                {searchDone && (
                    <TouchableOpacity style={styles.clearBtn} onPress={clearSearch}>
                        <Ionicons name="refresh" size={18} color={theme.textPrimary} />
                        <Text style={[styles.clearBtnText, { color: theme.textPrimary }]}>Clear</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    stepBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
    stepBadgeText: { color: '#000', fontWeight: '900', fontSize: 16 },
    stepTitle: { fontSize: 18, fontWeight: '900' },
    stepSubtitle: { fontSize: 12, opacity: 0.6 },
    dateBtn: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 2 },
    searchBtn: { flexDirection: 'row', height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 2, borderColor: '#000' },
    searchBtnText: { fontWeight: '900', fontSize: 16 },
    clearBtn: { flex: 1, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 2, borderColor: '#000' },
    clearBtnText: { fontWeight: '800', fontSize: 14 },
});

export default SearchLostSection;
