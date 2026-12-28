import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../constants/Colour';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

export const HeaderRight = ({ iconColor }) => {
    const { getUnreadCount } = useNotifications();
    const { currentUser: USER_PROFILE } = useAuth();
    const unreadCount = USER_PROFILE ? getUnreadCount(USER_PROFILE.uid) : 0;
    const color = iconColor || '#000';

    return (
        <View style={styles.headerRight}>
            <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => router.push('/(dashboard)/notifications')}
                activeOpacity={0.75}
            >
                <Ionicons name="notifications-outline" size={24} color={color} />
                {unreadCount > 0 && (
                    <View style={[styles.badge, { backgroundColor: '#e74c3c' }]}>
                        <Text style={styles.badgeText}>
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.iconBtn}
                onPress={() => router.push('/(dashboard)/settings')}
                activeOpacity={0.75}
            >
                <Ionicons name="settings-outline" size={24} color={color} />
            </TouchableOpacity>
        </View>
    );
};

export const HomeHeader = ({ theme }) => (
    <LinearGradient
        colors={theme.gradients.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
    >
        <View style={styles.headerInner}>
            <View>
                <Text style={[styles.headerTitle, { color: '#000', fontSize: 26 }]}>CULF</Text>
                <Text style={[styles.headerSubtitle, { color: 'rgba(252, 250, 250, 0.6)' }]}>
                    Helping reunite belongings with their owners
                </Text>
            </View>
            <HeaderRight iconColor="#000" />
        </View>
    </LinearGradient>
);

export const LostHeader = () => {
    const { isLight } = useTheme();
    const theme = getTheme(isLight);

    return (
        <LinearGradient
            colors={theme.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientHeader}
        >
            <View style={styles.headerInner}>
                <View>
                    <Text style={[styles.headerTitle, { color: '#000', fontSize: 32 }]}>Lost</Text>
                    <Text style={[styles.headerSubtitle, { color: 'rgba(0,0,0,0.6)' }]}>
                        First, check the database — then file a report
                    </Text>
                </View>
                <HeaderRight iconColor="#000" />
            </View>
        </LinearGradient>
    );
};

export const FoundHeader = () => {
    const { isLight } = useTheme();
    const theme = getTheme(isLight);

    return (
        <LinearGradient
            colors={theme.gradients.secondary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientHeader}
        >
            <View style={styles.headerInner}>
                <View>
                    <Text style={[styles.headerTitle, { color: 'rgba(255, 255, 255, 1)', fontSize: 32 }]}>Found</Text>
                    <Text style={[styles.headerSubtitle, { color: 'rgba(253, 253, 253, 1)' }]}>
                        Found something? Help reunite it with its owner
                    </Text>
                </View>
                <HeaderRight iconColor="#fff" />
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    iconBtn: {
        width: 38,
        height: 38,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badge: {
        position: 'absolute',
        top: 4,
        right: 4,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: '800',
    },
    gradientHeader: {
        paddingHorizontal: 20,
        paddingTop: 56,
        paddingBottom: 22,
    },
    headerInner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    headerTitle: {
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        fontWeight: '500',
        marginTop: 4,
        maxWidth: '85%',
    },
});
