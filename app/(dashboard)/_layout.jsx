import { useEffect } from 'react'
import { Tabs, router, Redirect } from 'expo-router'
import { StatusBar, TouchableOpacity, View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { Ionicons } from '@expo/vector-icons'
import { useNotifications } from '../../context/NotificationContext'
import { useAuth } from '../../context/AuthContext'
import { LinearGradient } from 'expo-linear-gradient'

import { HeaderRight } from '../../components/Shared/SharedHeaders'

// ─── Glowing Tab Icon ─────────────────────────────────────────────────────────
const TabIcon = ({ name, color, focused, theme }) => (
    <View style={focused ? [styles.tabIconActive, { shadowColor: theme.primary }] : null}>
        <Ionicons
            name={focused ? name : `${name}-outline`}
            size={focused ? 30 : 28}
            color={color}
        />
    </View>
)

// ─── Dashboard Layout ─────────────────────────────────────────────────────────
const DashboardLayout = () => {
    const { isLight } = useTheme()
    const { currentUser } = useAuth()
    const theme = getTheme(isLight)

    // 🔒 Auth guard: bounce unauthenticated users back to login
    if (!currentUser) {
        return <Redirect href="/(auth)/login" />
    }

    // 🔄 Auto-Redirect: If role changes mid-session to admin, move!
    useEffect(() => {
        if (currentUser?.role?.trim().toLowerCase() === 'admin') {
            router.replace('/(dashboard)/admin');
        }
    }, [currentUser?.role]);

    return (
        <>
            <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
            <Tabs
                screenOptions={{
                    headerShadowVisible: false,
                    tabBarStyle: {
                        backgroundColor: theme.background,
                        borderTopWidth: 0,
                        elevation: 0,
                        shadowOpacity: 0,
                        height: 80,
                        paddingTop: 6,
                        paddingBottom: 8,
                        display: currentUser?.role?.trim().toLowerCase() === 'admin' ? 'none' : 'flex' // Globally hide footer for admins
                    },
                    tabBarActiveTintColor: theme.textPrimary,
                    tabBarInactiveTintColor: theme.textSecondary,
                    tabBarLabelStyle: {
                        fontSize: 12,
                        fontWeight: '900',
                        marginTop: -4,
                    },
                }}
            >
                <Tabs.Screen
                    name="home"
                    options={{
                        title: 'Home',
                        tabBarIcon: (props) => <TabIcon name="home" theme={theme} {...props} />,
                        href: currentUser?.role?.trim().toLowerCase() === 'admin' ? null : undefined,
                        headerShown: false,
                    }}
                />
                <Tabs.Screen
                    name="lost"
                    options={{
                        title: 'Lost',
                        tabBarIcon: (props) => <TabIcon name="search" theme={theme} {...props} />,
                        href: currentUser?.role?.trim().toLowerCase() === 'admin' ? null : undefined,
                        headerShown: false,
                    }}
                />
                <Tabs.Screen
                    name="found"
                    options={{
                        title: 'Found',
                        tabBarIcon: (props) => <TabIcon name="checkmark-circle" theme={theme} {...props} />,
                        href: currentUser?.role?.trim().toLowerCase() === 'admin' ? null : undefined,
                        headerShown: false,
                    }}
                />
                <Tabs.Screen
                    name="profile"
                    options={{
                        title: 'Profile',
                        tabBarIcon: (props) => <TabIcon name="person" theme={theme} {...props} />,
                        href: currentUser?.role?.trim().toLowerCase() === 'admin' ? null : undefined,
                        headerStyle: { backgroundColor: theme.background },
                        headerTintColor: theme.textPrimary,
                        headerRight: () => <HeaderRight iconColor={theme.textPrimary} />,
                        headerTitleStyle: { fontWeight: '900', fontSize: 26, color: '#0d1b2a' },
                    }}
                />
                <Tabs.Screen
                    name="admin"
                    options={{
                        title: 'Admin Dashboard',
                        tabBarIcon: (props) => <TabIcon name="shield-checkmark" theme={theme} {...props} />,
                        href: currentUser?.role?.trim().toLowerCase() === 'admin' ? '/(dashboard)/admin' : null,
                        headerShown: false, // My custom header in admin.jsx handles this
                    }}
                />
                <Tabs.Screen
                    name="settings"
                    options={{
                        title: 'Settings',
                        href: null,
                        headerShown: false, // Use my custom header with back button
                    }}
                />
                <Tabs.Screen
                    name="notifications"
                    options={{
                        title: 'Notifications',
                        href: null,
                        headerShown: false, // Use my custom header with back button
                    }}
                />
            </Tabs>
        </>
    )
}

const styles = StyleSheet.create({
    tabIconActive: {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 15,
        elevation: 12,
    },
})

export default DashboardLayout
