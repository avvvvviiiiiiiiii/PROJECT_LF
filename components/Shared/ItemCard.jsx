import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const ItemCard = ({ item, type, theme, onPress, isClaimed, currentUser, customWidth }) => {
    const isLost = type === 'lost';
    const activeClaim = isClaimed;

    const gradientColors = isLost ? theme.gradients.primary : theme.gradients.secondary;
    const badgeIcon = isLost ? 'search' : 'checkmark-circle';
    const badgeLabel = isLost ? 'LOST' : 'FOUND';

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.88}
            style={customWidth ? { width: customWidth } : null}
        >
            <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                    styles.cardBase, 
                    { 
                        borderColor: '#000', 
                        borderWidth: 1.5 
                    }
                ]}
            >
                {/* ── HEADER ── */}
                <View style={styles.headerRow}>
                    <View style={styles.leftBadges}>
                        <View style={[styles.mainBadge, { backgroundColor: '#000' }]}>
                            <Ionicons name={badgeIcon} size={10} color={isLost ? theme.primary : theme.secondary} />
                            <Text style={[styles.mainBadgeText, { color: isLost ? theme.primary : theme.secondary }]}>{badgeLabel}</Text>
                        </View>
                        {item.role === 'faculty' && (
                            <View style={styles.facultyBadge}>
                                <Ionicons name="star" size={10} color="#000" />
                                <Text style={styles.facultyText}>FACULTY</Text>
                            </View>
                        )}
                    </View>
                    
                    <View style={styles.rightBadges}>
                        <View style={styles.dateBadge}>
                            <Ionicons name="calendar-clear" size={10} color="#000" />
                            <Text style={styles.dateText}>{item.reportDate}</Text>
                        </View>
                        {activeClaim && (
                            <View style={[styles.sentBadge, { backgroundColor: '#000' }]}>
                                <Ionicons name="checkmark-done" size={10} color={isLost ? theme.primary : theme.secondary} />
                                <Text style={[styles.sentText, { color: isLost ? theme.primary : theme.secondary }]}>SENT</Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* ── CONTENT ── */}
                <View style={styles.contentWrap}>
                    <Text style={styles.title} numberOfLines={2}>{item.item_name}</Text>
                    
                    <View style={styles.detailsBlock}>
                        {item.itemDate && (
                            <View style={styles.detailRow}>
                                <Ionicons name="time" size={14} color="#000" style={styles.detailIcon} />
                                <Text style={styles.detailLabel}>{isLost ? 'Lost on:' : 'Found on:'}</Text>
                                <Text style={styles.detailValue}>{item.itemDate}</Text>
                            </View>
                        )}

                        <View style={styles.detailRow}>
                            <Ionicons name="location" size={14} color="#000" style={styles.detailIcon} />
                            <Text style={styles.detailValue} numberOfLines={1}>{item.location}</Text>
                        </View>

                        {item.description && (
                            <View style={styles.detailRow}>
                                <Ionicons name="information-circle" size={14} color="#000" style={styles.detailIcon} />
                                <Text style={styles.detailText} numberOfLines={2}>
                                    {item.description}
                                </Text>
                            </View>
                        )}

                        {item.itemImages?.length > 0 && (
                            <View style={styles.detailRow}>
                                <Ionicons name="image" size={14} color="#000" style={styles.detailIcon} />
                                <Text style={styles.detailValue}>
                                    {item.itemImages.length} Photo{item.itemImages.length !== 1 ? 's' : ''} Attached
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                {/* ── FOOTER ── */}
                <View style={styles.footerWrap}>
                    <View style={styles.reporterBox}>
                        <View style={styles.reporterTop}>
                            <Ionicons name="person-circle" size={18} color="#000" />
                            <Text style={styles.reporterName} numberOfLines={1}>
                                {(item.reporterUID === currentUser?.uid) 
                                    ? 'You' 
                                    : (isLost 
                                        ? (item.reporterName || 'Unknown User') 
                                        : (item.role === 'faculty' ? 'Found by Faculty' : 'Found by Student'))}
                            </Text>
                        </View>
                        
                        <View style={styles.reporterBottom}>
                            <Ionicons 
                                name={(item.reporterUID === currentUser?.uid) ? "document-text" : "chatbubble-ellipses"} 
                                size={12} 
                                color="#000" 
                                style={{ opacity: 0.8 }}
                            />
                            <Text style={styles.actionText}>
                                {((isLost ? (item.reporterUID || item.reported_by) : (item.reporterUID || item.found_by)) === currentUser?.uid) 
                                    ? 'Your Report — Active' 
                                    : (isLost ? 'Chat with the owner' : 'Chat with the founder')}
                            </Text>
                            <Ionicons name="chevron-forward" size={14} color="#000" style={styles.chevron} />
                        </View>
                    </View>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    cardBase: {
        borderRadius: 16,
        padding: 14,
        overflow: 'hidden',
        marginBottom: 10,
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 },
            android: { elevation: 2 },
        })
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    leftBadges: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    rightBadges: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    mainBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    mainBadgeText: {
        fontSize: 9,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    facultyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: 'rgba(0,0,0,0.08)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 10,
    },
    facultyText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#000',
        letterSpacing: 0.5,
    },
    dateBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.05)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    dateText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#000',
    },
    sentBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
    },
    sentText: {
        fontSize: 9,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    contentWrap: {
        marginBottom: 12,
    },
    title: {
        fontSize: 18,
        fontWeight: '900',
        color: '#000',
        lineHeight: 22,
        letterSpacing: -0.2,
        marginBottom: 8,
    },
    detailsBlock: {
        gap: 5,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 6,
    },
    detailIcon: {
        opacity: 0.7,
        width: 14, 
        textAlign: 'center',
        top: 2,
    },
    detailLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#000',
        opacity: 0.8,
    },
    detailValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#000',
        flex: 1,
    },
    detailText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#000',
        opacity: 0.8,
        flex: 1,
        lineHeight: 16,
    },
    footerWrap: {
        marginTop: 2,
    },
    reporterBox: {
        backgroundColor: 'rgba(255,255,255,0.45)', 
        borderRadius: 12,
        padding: 10,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.08)',
    },
    reporterTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.06)',
        paddingBottom: 8,
    },
    reporterName: {
        fontSize: 13,
        fontWeight: '800',
        color: '#000',
        flex: 1,
        letterSpacing: -0.1,
    },
    uidPill: {
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 8,
    },
    uidText: {
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    reporterBottom: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    actionText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#000',
        opacity: 0.85,
        flex: 1,
    },
    chevron: {
        opacity: 0.5,
    }
});

export default ItemCard;
