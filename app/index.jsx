import React from 'react'
import { View, ActivityIndicator } from 'react-native'
import { Redirect, useRootNavigationState } from 'expo-router'
import { getTheme } from '../constants/Colour'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

// Entry point — checks real Firebase auth state and redirects accordingly.
const Index = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { currentUser, loading } = useAuth()
    const rootNavigationState = useRootNavigationState()

    // Critical guard: Do not redirect until the navigation tree is mounted AND auth is resolved
    if (!rootNavigationState?.key || loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        )
    }

    // No authenticated Firebase session → force login
    if (!currentUser) {
        return <Redirect href="/(auth)/login" />
    }

    // Active session → route to correct dashboard based on role
    const dest = currentUser?.role?.trim().toLowerCase() === 'admin' ? '/(dashboard)/admin' : '/(dashboard)/home'
    return <Redirect href={dest} />
}

export default Index
