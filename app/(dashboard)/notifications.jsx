import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { Ionicons } from '@expo/vector-icons'
import { useNotifications } from '../../context/NotificationContext'
import { useCases } from '../../context/CasesContext'
import React, { useEffect, useMemo } from 'react'
import { useRouter } from 'expo-router'

import { useAuth } from '../../context/AuthContext'
import NotificationCard from '../../components/Notifications/NotificationCard'

const NotificationsScreen = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { notifications, markAllRead, clearAll, addNotification } = useNotifications()
    const { currentUser: USER_PROFILE } = useAuth()
    const { claims, updateClaimStatus, openCases, closedCases, linkCases } = useCases()
    const allCases = useMemo(() => [...openCases, ...closedCases], [openCases, closedCases])
    const router = useRouter()

    const userNotifications = useMemo(() => {
        return notifications.filter(n => n.recipientUID === USER_PROFILE?.uid)
    }, [notifications, USER_PROFILE?.uid])

    const claimsMap = useMemo(() => {
        const map = {}
        for (const c of claims) {
            map[c.id] = c
        }
        return map
    }, [claims])

    useEffect(() => {
        if (USER_PROFILE?.uid) {
            markAllRead(USER_PROFILE.uid)
        }
    }, [USER_PROFILE?.uid])

    if (!USER_PROFILE) {
        return (
            <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Custom Navigation Header for Sub-screens */}
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 60, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: theme.surface }}>
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, marginRight: 8, backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}>
                    <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <Text style={{ fontSize: 24, fontWeight: '900', color: theme.textPrimary }}>Notifications</Text>
            </View>

            <View style={[styles.container]}>
                {/* Toolbar */}
            {userNotifications.length > 0 && (
                <View style={[styles.toolbar, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.toolbarCount, { color: theme.textSecondary }]}>
                        {userNotifications.length} notification{userNotifications.length !== 1 ? 's' : ''}
                    </Text>
                    <TouchableOpacity onPress={() => clearAll(USER_PROFILE.uid)}>
                        <Text style={[styles.clearBtn, { color: theme.primary }]}>Clear All</Text>
                    </TouchableOpacity>
                </View>
            )}

            {userNotifications.length === 0 ? (
                <View style={styles.emptyState}>
                    <Ionicons name="notifications-off-outline" size={64} color={theme.textSecondary} />
                    <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Notifications</Text>
                    <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                        When someone finds your lost item or claims a found item, you'll see it here.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={userNotifications}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={5}
                    renderItem={({ item }) => (
                        <NotificationCard
                            notif={item}
                            theme={theme}
                            claim={claimsMap[item.claimId]}
                            updateClaimStatus={updateClaimStatus}
                            addNotification={addNotification}
                            USER_PROFILE={USER_PROFILE}
                            router={router}
                            allCases={allCases}
                            linkCases={linkCases}
                        />
                    )}
                />
            )}
        </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    toolbar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
    },
    toolbarCount: {
        fontSize: 13,
    },
    clearBtn: {
        fontSize: 13,
        fontWeight: '700',
    },
    list: {
        padding: 12,
        gap: 8,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
        gap: 12,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '800',
    },
    emptySub: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 20,
    }
})

export default NotificationsScreen
