import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert, Modal } from 'react-native'
import { useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { getTheme } from '../../constants/Colour'
import { Ionicons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { router } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { useCases } from '../../context/CasesContext'
import { db } from '../../config/firebase'
import { doc, updateDoc } from 'firebase/firestore'

// ─── Sub-Components ────────────────────────────────────────────────────────────

const SettingsRow = ({ icon, label, sublabel, right, theme, last, iconBg, onPress }) => {
    const content = (
        <View style={[
            styles.row,
            { borderBottomColor: theme.border, borderBottomWidth: last ? 0 : 1 }
        ]}>
            <View style={[styles.iconWrap, { backgroundColor: iconBg || theme.primary + '18' }]}>
                <Ionicons name={icon} size={19} color={iconBg ? '#fff' : theme.primary} />
            </View>
            <View style={styles.rowText}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>{label}</Text>
                {sublabel ? <Text style={[styles.rowSublabel, { color: theme.textSecondary }]}>{sublabel}</Text> : null}
            </View>
            <View>{right}</View>
        </View>
    );

    if (onPress) {
        return <TouchableOpacity activeOpacity={0.7} onPress={onPress}>{content}</TouchableOpacity>;
    }
    return content;
}

const SectionCard = ({ title, children, theme }) => (
    <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>{title}</Text>
        {children}
    </View>
)

// ─── Main Screen ───────────────────────────────────────────────────────────────

const SettingsScreen = () => {
    const { isLight, toggleTheme } = useTheme()
    const theme = getTheme(isLight)

    const { currentUser: USER_PROFILE, updatePrivacySettings, updateMatchAlertsSettings, logout, deleteAccount } = useAuth()
    const { openCases } = useCases()
    const [isInternalLoading, setIsInternalLoading] = useState(false)
    const [notifMatchState, setNotifMatchState] = useState(USER_PROFILE?.matchAlerts ?? true)
    const [faqVisible, setFaqVisible] = useState(false)

    const handleToggleNotifications = async (val) => {
        setNotifMatchState(val);
        try {
            await updateMatchAlertsSettings(val);
        } catch (e) {
            console.error(e);
        }
    }

    const handleLogoutSession = async () => {
        try {
            await logout();
            await AsyncStorage.removeItem('hasLoggedIn')
            router.replace('/(auth)/login')
        } catch (e) {
            console.error(e);
            Alert.alert("Logout Error", "Could not sign out properly.");
        }
    }

    const handleTogglePrivacy = async (val) => {
        if (isInternalLoading) return;
        setIsInternalLoading(true);
        try {
            await updatePrivacySettings(val);
            const allMyOpen = openCases.filter(c => c.reporterUID === USER_PROFILE?.uid);
            const batchPromises = allMyOpen.map(c => 
                updateDoc(doc(db, c.type === 'lost' ? 'lost_items' : 'found_items', c.id), { hideUid: val })
            );
            await Promise.all(batchPromises);
            Alert.alert("Settings Updated", val ? "Your College ID will now be hidden." : "Your College ID is now public.");
        } catch (e) {
            console.error(e);
        }
        setIsInternalLoading(false);
    }

    const handleDeleteAccount = () => {
        Alert.alert(
            'Delete Account',
            'This will permanently delete your profile and sign-in account. This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (isInternalLoading) return;
                        setIsInternalLoading(true);
                        try {
                            await deleteAccount();
                            await AsyncStorage.removeItem('hasLoggedIn');
                            router.replace('/(auth)/login');
                        } catch (e) {
                            console.error('Delete account error:', e);
                            if (e.code === 'auth/requires-recent-login') {
                                Alert.alert(
                                    'Please Sign In Again',
                                    'For security, log out and sign back in, then try deleting your account again.'
                                );
                            } else {
                                Alert.alert('Delete Failed', 'Could not delete your account. Please try again.');
                            }
                        } finally {
                            setIsInternalLoading(false);
                        }
                    },
                },
            ]
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: theme.background }}>
            {/* Custom Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 60, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: theme.surface }}>
                <TouchableOpacity onPress={() => router.back()} style={{ padding: 8, marginRight: 8, backgroundColor: theme.background, borderRadius: 12, borderWidth: 1, borderColor: theme.border }}>
                    <Ionicons name="arrow-back" size={24} color={theme.textPrimary} />
                </TouchableOpacity>
                <Text style={{ fontSize: 24, fontWeight: '900', color: theme.textPrimary }}>App Configuration</Text>
            </View>

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
            {/* ── Notifications ──────────────────────────────────── */}
            <SectionCard title="NOTIFICATIONS" theme={theme}>
                <SettingsRow
                    icon="notifications-outline"
                    label="Match Alerts"
                    sublabel="Get notified when a match is found"
                    theme={theme}
                    last
                    right={
                        <Switch
                            value={notifMatchState}
                            onValueChange={handleToggleNotifications}
                            trackColor={{ false: theme.border, true: theme.primary }}
                            thumbColor="#fff"
                        />
                    }
                />
            </SectionCard>

            {/* ── Appearance ─────────────────────────────────────── */}
            <SectionCard title="APPEARANCE" theme={theme}>
                <SettingsRow
                    icon={isLight ? 'moon' : 'sunny'}
                    label="Dark Mode"
                    sublabel={isLight ? 'Currently Light' : 'Currently Dark'}
                    theme={theme}
                    last
                    right={
                        <Switch
                            value={!isLight}
                            onValueChange={toggleTheme}
                            trackColor={{ false: theme.border, true: theme.primary }}
                            thumbColor="#fff"
                        />
                    }
                />
            </SectionCard>


            {/* ── Privacy ────────────────────────────────────────── */}
            <SectionCard title="PRIVACY & ACCOUNT" theme={theme}>
                <SettingsRow
                    icon="eye-off-outline"
                    label="Hide College ID"
                    sublabel="Hide your ID from public report cards"
                    theme={theme}
                    right={
                        <Switch
                            value={USER_PROFILE?.hideUid ?? false}
                            onValueChange={handleTogglePrivacy}
                            trackColor={{ false: theme.border, true: theme.primary }}
                            thumbColor="#fff"
                        />
                    }
                />
                <SettingsRow
                    icon="trash-outline"
                    label="Delete Account"
                    sublabel="Permanently remove your profile and account"
                    iconBg={theme.error || '#e74c3c'}
                    theme={theme}
                    last
                    onPress={handleDeleteAccount}
                    right={<Ionicons name="chevron-forward" size={18} color={theme.error || '#e74c3c'} />}
                />
            </SectionCard>

            {/* ── About ──────────────────────────────────────────── */}
            <SectionCard title="ABOUT" theme={theme}>
                <SettingsRow
                    icon="book-outline"
                    label="User Guide & FAQ"
                    sublabel="Learn how to use the app"
                    theme={theme}
                    onPress={() => setFaqVisible(true)}
                    right={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
                />
                <SettingsRow
                    icon="information-circle-outline"
                    label="App Version"
                    sublabel="Campus Lost & Found v1.0.0"
                    theme={theme}
                    last
                    right={null}
                />
            </SectionCard>

            {/* ── Logout ─────────────────────────────────────────── */}
            <TouchableOpacity
                style={[styles.logoutBtn, { backgroundColor: (theme.error || '#e74c3c') + '18', borderColor: theme.error || '#e74c3c' }]}
                onPress={handleLogoutSession}
                activeOpacity={0.8}
            >
                <Ionicons name="log-out-outline" size={20} color={theme.error || '#e74c3c'} />
                <Text style={[styles.logoutText, { color: theme.error || '#e74c3c' }]}>Log Out</Text>
            </TouchableOpacity>
            </ScrollView>

            {/* ── FAQ Modal ─────────────────────────────────────────── */}
            <Modal visible={faqVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setFaqVisible(false)}>
                <View style={{ flex: 1, backgroundColor: theme.background }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: theme.surface }}>
                        <Text style={{ fontSize: 20, fontWeight: '900', color: theme.textPrimary }}>User Guide</Text>
                        <TouchableOpacity onPress={() => setFaqVisible(false)} style={{ padding: 8, backgroundColor: theme.primary + '18', borderRadius: 20 }}>
                            <Ionicons name="close" size={24} color={theme.primary} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
                        <Text style={[styles.faqSectionTitle, { color: theme.primary }]}>🧐 I LOST an Item (The Owner)</Text>
                        <Text style={[styles.faqText, { color: theme.textSecondary }]}>
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>1. File a Report: </Text>Go to the Lost tab, tap the "+" button, and upload details about what you lost. This alerts campus.{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>2. Search the Found Tab: </Text>Browse recently found items to see if someone already picked it up.{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>3. Claiming: </Text>If you spot your item, tap "Claim This Item". Write a message proving you own it!{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>4. Chat & Meet Up: </Text>When accepted, a private Chat opens. Arrange a safe meetup and bring your Student ID!
                        </Text>

                        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 20 }} />

                        <Text style={[styles.faqSectionTitle, { color: theme.secondary || '#e67e22' }]}>🔎 I FOUND an Item (The Finder)</Text>
                        <Text style={[styles.faqText, { color: theme.textSecondary }]}>
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>1. Upload It: </Text>Go to the Found tab, tap the "+" button, and take a photo. Keep a secret detail hidden so you can test whoever claims it!{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>2. Wait for Claims: </Text>The real owner will submit a Claim. Check your Dashboard regularly.{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>3. Accept the Claim: </Text>Review their proof. If it is accurate, Accept it!{"\n\n"}
                            <Text style={{ fontWeight: 'bold', color: theme.textPrimary }}>4. Verify & Complete: </Text>Chat with the owner, meet them on campus, and verify their ID. Once you hand it over, click "Mark as Handed Over" to close the case.
                        </Text>

                        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 20 }} />

                        <Text style={[styles.faqSectionTitle, { color: theme.success || '#2ecc71' }]}>⚙️ Privacy</Text>
                        <Text style={[styles.faqText, { color: theme.textSecondary }]}>
                            Don't want your College ID public? You can hide it via this very Settings page! Rest assured your data only belongs to you.
                        </Text>
                    </ScrollView>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 40,
        gap: 14,
    },
    sectionCard: {
        borderRadius: 14,
        borderWidth: 1,
        overflow: 'hidden',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 4,
    },
    sectionLabel: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1,
        marginBottom: 6,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        gap: 12,
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rowText: {
        flex: 1,
    },
    rowLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    rowSublabel: {
        fontSize: 12,
        marginTop: 1,
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 14,
        borderWidth: 1.5,
    },
    logoutText: {
        fontSize: 15,
        fontWeight: '700',
    },
    faqSectionTitle: {
        fontSize: 18,
        fontWeight: '900',
        marginBottom: 10,
    },
    faqText: {
        fontSize: 15,
        lineHeight: 24,
    },
})

export default SettingsScreen
