import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import S from '../../constants/SharedStyles';
import { CATEGORIES } from '../../constants/SharedComponents';

const RecentResolvedFeed = ({ cases, theme, onPress }) => {
    const [selCategory, setSelCategory] = useState('All');
    const [periodFilter, setPeriodFilter] = useState('This Month'); // Today, This Week, This Month
    const [showPeriodMenu, setShowPeriodMenu] = useState(false);
    const [showCategoryMenu, setShowCategoryMenu] = useState(false);

    const safeParseDate = (dateStr) => {
        if (!dateStr) return new Date(NaN);
        let d = new Date(dateStr);
        if (!isNaN(d.getTime())) return d;
        const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
        const parts = String(dateStr).toLowerCase().replace(/,/g, '').split(/\s+/);
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = months[parts[1].slice(0, 3)];
            const year = parseInt(parts[2], 10);
            if (!isNaN(day) && month !== undefined && !isNaN(year)) return new Date(year, month, day);
        }
        return new Date(NaN);
    };

    const resetFilters = () => {
        setSelCategory('All');
        setPeriodFilter('This Month');
    };

    if (cases.length === 0) return null;

    const ALL_CATS = ['All', ...CATEGORIES];

    const filteredCases = cases.filter(c => {
        const matchCat = selCategory === 'All' || c.category === selCategory;

        // Period filter logic
        let matchPeriod = true;
        const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
            const monthAgo = new Date(today); monthAgo.setMonth(monthAgo.getMonth() - 1);

            const parsed = safeParseDate(c.closedOn || c.date_reported);
            if (isNaN(parsed)) matchPeriod = false;
            else {
                const d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
                if (periodFilter === 'Today') matchPeriod = d.getTime() === today.getTime();
                else if (periodFilter === 'This Week') matchPeriod = d >= weekAgo;
                else if (periodFilter === 'This Month') matchPeriod = d >= monthAgo;
            }

        return matchCat && matchPeriod;
    });

    const isFiltering = selCategory !== 'All' || periodFilter !== 'This Month';
    const displayCases = isFiltering ? filteredCases : filteredCases.slice(0, 4);

    return (
        <View style={styles.resolveFeed}>
            <View style={styles.resolveFeedHeader}>
                <Ionicons name="ribbon" size={18} color={theme.success} />
                <Text style={[styles.resolveFeedTitle, { color: theme.textPrimary }]}>Recently Handed Over</Text>
            </View>

            {/* Total Results Count */}
            {isFiltering && (
                <Text style={{ fontSize: 12, color: theme.textSecondary, marginBottom: 12, fontWeight: '700' }}>
                    Showing {filteredCases.length} result{filteredCases.length !== 1 ? 's' : ''} based on your filters
                </Text>
            )}

            {/* Collapsible Filters */}
            <View style={{ gap: 10, marginBottom: 15 }}>
                {/* Period Filter */}
                <TouchableOpacity
                    onPress={() => setShowPeriodMenu(!showPeriodMenu)}
                    activeOpacity={0.8}
                    style={[styles.dropdownHeader, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 12 }]}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Ionicons name="calendar-outline" size={16} color={theme.success} />
                        <Text style={[styles.dropdownLabel, { color: theme.textPrimary, fontSize: 13 }]}>
                            Period: <Text style={{ fontWeight: '800', color: theme.success }}>{periodFilter}</Text>
                        </Text>
                    </View>
                    <Ionicons name={showPeriodMenu ? "chevron-up" : "chevron-down"} size={16} color={theme.textSecondary} />
                </TouchableOpacity>

                {showPeriodMenu && (
                    <View style={[styles.dropdownContent, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                        {['Today', 'This Week', 'This Month'].map((p) => (
                            <TouchableOpacity
                                key={p}
                                onPress={() => { setPeriodFilter(p); setShowPeriodMenu(false); }}
                                style={[styles.dropdownOption, { borderBottomColor: theme.border + '33' }]}
                            >
                                <Text style={{ color: periodFilter === p ? theme.success : theme.textPrimary, fontWeight: periodFilter === p ? '800' : '500' }}>{p}</Text>
                                {periodFilter === p && <Ionicons name="checkmark" size={16} color={theme.success} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Category Filter */}
                <TouchableOpacity
                    onPress={() => setShowCategoryMenu(!showCategoryMenu)}
                    activeOpacity={0.8}
                    style={[styles.dropdownHeader, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 12 }]}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Ionicons name="layers-outline" size={16} color={theme.primary} />
                        <Text style={[styles.dropdownLabel, { color: theme.textPrimary, fontSize: 13 }]}>
                            Category: <Text style={{ fontWeight: '800', color: theme.primary }}>{selCategory}</Text>
                        </Text>
                    </View>
                    <Ionicons name={showCategoryMenu ? "chevron-up" : "chevron-down"} size={16} color={theme.textSecondary} />
                </TouchableOpacity>

                {showCategoryMenu && (
                    <View style={[styles.dropdownContent, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                        {ALL_CATS.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                onPress={() => { setSelCategory(cat); setShowCategoryMenu(false); }}
                                style={[styles.dropdownOption, { borderBottomColor: theme.border + '33' }]}
                            >
                                <Text style={{ color: selCategory === cat ? theme.primary : theme.textPrimary, fontWeight: selCategory === cat ? '800' : '500' }}>{cat}</Text>
                                {selCategory === cat && <Ionicons name="checkmark" size={16} color={theme.primary} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>



            {displayCases.length === 0 ? (
                <View style={[styles.emptyFilter, { paddingVertical: 30, backgroundColor: theme.background, borderRadius: 12, borderStyle: 'dashed', borderWidth: 1, borderColor: theme.border }]}>
                    <Ionicons name="search-outline" size={32} color={theme.textSecondary} opacity={0.5} />
                    <Text style={[styles.emptyFilterText, { color: theme.textSecondary, marginTop: 8 }]}>
                        No closed cases match your filters.
                    </Text>
                    {(isFiltering || periodFilter !== 'This Month') && (
                        <TouchableOpacity onPress={resetFilters}>
                            <Text style={{ color: theme.primary, fontWeight: '700', marginTop: 10 }}>Reset All Filters</Text>
                        </TouchableOpacity>
                    )}
                </View>
            ) : (
                <View style={{ gap: 12 }}>
                    {displayCases.map(c => {
                        const isLost = c.type === 'lost';
                        const cardGradient = ['#f0fdf4', '#dcfce7']; // Success palette
                        const iconBg = theme.success;

                        return (
                            <TouchableOpacity
                                key={c.id}
                                activeOpacity={0.9}
                                onPress={() => onPress && onPress(c)}
                                style={[styles.resolveItem, S.shadowSm, { backgroundColor: theme.surface, borderColor: theme.border }]}
                            >
                                <LinearGradient
                                    colors={cardGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={styles.resolveGradient}
                                >
                                    <View style={[styles.resolveIconCircle, { backgroundColor: iconBg }]}>
                                        <Ionicons name="checkmark-done" size={20} color="#fff" />
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                                            <Text style={[styles.resolveItemTitle, { color: '#000' }]} numberOfLines={1}>
                                                {c.item_name}
                                            </Text>
                                            <View style={[S.badge, { backgroundColor: '#000', paddingVertical: 2 }]}>
                                                <Text style={[S.badgeText, { color: isLost ? theme.primary : theme.secondary, fontSize: 9 }]}>
                                                    {isLost ? 'LOST' : 'FOUND'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="time-outline" size={12} color="rgba(0,0,0,0.5)" />
                                            <Text style={[styles.resolveItemSub, { color: 'rgba(0,0,0,0.6)' }]}>
                                                Verified Handover on <Text style={{ fontWeight: '700', color: '#000' }}>{c.closedOn || c.date_reported}</Text>
                                            </Text>
                                        </View>
                                    </View>

                                    <Ionicons name="chevron-forward" size={18} color="rgba(0,0,0,0.2)" />
                                </LinearGradient>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            )}
            <Text style={[styles.resolveFeedNote, { color: theme.textSecondary }]}>
                Items shown here have been physically verified. If you suspect a wrong handover, file a Dispute in your Profile.
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    resolveFeed: {
        marginTop: 20,
    },
    resolveFeedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 15,
    },
    resolveFeedTitle: {
        fontSize: 18,
        fontWeight: '800',
    },
    filterTab: {
        borderWidth: 1.5,
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
        marginRight: 8,
    },
    filterTabText: {
        fontSize: 12,
        fontWeight: '700',
    },
    filterTabsRow: {
        flexDirection: 'row',
    },
    resolveItem: {
        borderRadius: 18,
        overflow: 'hidden',
        borderWidth: 1,
    },
    resolveGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        gap: 12,
    },
    resolveIconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resolveItemTitle: {
        fontSize: 15,
        fontWeight: '800',
        flex: 1,
    },
    resolveItemSub: {
        fontSize: 11,
    },
    emptyFilter: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyFilterText: {
        fontSize: 13,
    },
    resolveFeedNote: {
        fontSize: 11,
        textAlign: 'center',
        marginTop: 15,
        fontStyle: 'italic',
    },
    dropdownHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderRadius: 16,
        borderWidth: 2,
    },
    dropdownLabel: {
        fontSize: 14,
    },
    dropdownContent: {
        marginTop: 4,
        borderRadius: 16,
        borderWidth: 2,
        overflow: 'hidden',
        marginBottom: 4,
    },
    dropdownOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
    }
});

export default RecentResolvedFeed;
