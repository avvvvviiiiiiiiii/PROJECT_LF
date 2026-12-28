import { useState, useEffect, useRef } from 'react'
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
    ActivityIndicator, Animated
} from 'react-native'
import { Link, router } from 'expo-router'
import { getTheme } from '../../constants/Colour'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

// ── Password strength calculator ─────────────────────────────────────────────
const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: 'transparent' }
    let score = 0
    if (pwd.length >= 8) score++
    if (pwd.length >= 12) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++
    if (score <= 1) return { score, label: 'Weak', color: '#e53e3e' }
    if (score === 2) return { score, label: 'Fair', color: '#dd6b20' }
    if (score === 3) return { score, label: 'Good', color: '#d69e2e' }
    if (score === 4) return { score, label: 'Strong', color: '#38a169' }
    return { score, label: 'Very Strong', color: '#2b6cb0' }
}

// ── Verification waiting screen ───────────────────────────────────────────────
const VerifyScreen = ({ email, onResend, resendLoading, resendDone, theme }) => {
    const pulse = useRef(new Animated.Value(1)).current

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulse, { toValue: 1.15, duration: 900, useNativeDriver: true }),
                Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
            ])
        ).start()
    }, [])

    const s = verifyStyles(theme)

    return (
        <View style={s.container}>
            <Animated.Text style={[s.emoji, { transform: [{ scale: pulse }] }]}>📬</Animated.Text>
            <Text style={s.title}>Check your inbox/junk mails</Text>
            <Text style={s.sub}>
                A verification link was sent to{'\n'}
                <Text style={s.emailHighlight}>{email}</Text>
            </Text>
            <Text style={s.hint}>
                Click the link in your college email to verify your account.{'\n'}
                You'll be signed in automatically once verified.
            </Text>

            <View style={s.waitingRow}>
                <ActivityIndicator color={theme.primary} size="small" />
                <Text style={s.waitingText}>Waiting for verification…</Text>
            </View>

            <View style={s.divider} />

            {resendDone
                ? <Text style={s.resendSuccess}>✓ Link resent! Check your inbox.</Text>
                : (
                    <TouchableOpacity onPress={onResend} disabled={resendLoading} style={s.resendBtn}>
                        {resendLoading
                            ? <ActivityIndicator color={theme.primary} size="small" />
                            : <Text style={s.resendText}>Didn't receive it? Resend link</Text>
                        }
                    </TouchableOpacity>
                )
            }
        </View>
    )
}

// ── Main signup screen ────────────────────────────────────────────────────────
const Signup = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { signup, logout, checkEmailVerified, resendVerificationEmail } = useAuth()

    const [name, setName] = useState('')
    const [uid, setUid] = useState('')
    const [department, setDepartment] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [awaitingVerification, setAwaitingVerification] = useState(false)
    const [resendLoading, setResendLoading] = useState(false)
    const [resendDone, setResendDone] = useState(false)

    const strength = getPasswordStrength(password)
    const pollRef = useRef(null)

    // ── Poll Firebase every 3s once email is sent ─────────────────────────────
    useEffect(() => {
        if (!awaitingVerification) return

        pollRef.current = setInterval(async () => {
            try {
                const verified = await checkEmailVerified()
                if (verified) {
                    clearInterval(pollRef.current)
                    await logout()
                    router.replace('/(auth)/login')
                }
            } catch (e) {
                console.error('Polling error:', e)
            }
        }, 3000)

        return () => clearInterval(pollRef.current)
    }, [awaitingVerification])

    const handleSignup = async () => {
        if (!name.trim() || !uid.trim() || !department.trim() || !email.trim() || !password || !confirm) {
            setError('Please fill in all fields.')
            return
        }
        const trimmedEmail = email.trim().toLowerCase()
        const domain = trimmedEmail.split('@')[1]
        if (!['cuchd.in', 'cumail.in'].includes(domain)) {
            setError('Only @cuchd.in (students) or @cumail.in (faculty) emails are allowed.')
            return
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters.')
            return
        }
        if (strength.score < 2) {
            setError('Password is too weak. Add uppercase letters, numbers, or symbols.')
            return
        }
        if (password !== confirm) {
            setError('Passwords do not match.')
            return
        }

        setError('')
        setLoading(true)
        try {
            await signup(trimmedEmail, password, name.trim(), {
                collegeId: uid.trim().toUpperCase(),
                department: department.trim().toUpperCase(),
            })
            setAwaitingVerification(true) // show polling screen
        } catch (e) {
            console.error(e)
            if (e.code === 'auth/email-already-in-use') {
                setError('An account with this email already exists. Please sign in.')
            } else {
                setError(e.message || 'Something went wrong. Try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    const handleResend = async () => {
        setResendLoading(true)
        try {
            // User is still signed in at this point — just resend
            if (auth?.currentUser) {
                await resendVerificationEmail(email.trim().toLowerCase(), password)
            }
            setResendDone(true)
            setTimeout(() => setResendDone(false), 5000)
        } catch (e) {
            console.error('Resend error:', e)
        } finally {
            setResendLoading(false)
        }
    }

    const s = makeStyles(theme)

    // ── Show verification waiting screen ──────────────────────────────────────
    if (awaitingVerification) {
        return (
            <VerifyScreen
                email={email.trim().toLowerCase()}
                onResend={handleResend}
                resendLoading={resendLoading}
                resendDone={resendDone}
                theme={theme}
            />
        )
    }

    // ── Signup form ───────────────────────────────────────────────────────────
    return (
        <KeyboardAvoidingView
            style={s.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

                <View style={s.headerBlock}>
                    <Text style={s.title}>Create account ✨</Text>
                    <Text style={s.subtitle}>Join CULF — verify with your college email</Text>
                </View>

                <View style={s.card}>
                    {error ? <Text style={s.errorText}>{error}</Text> : null}

                    <Text style={s.label}>Full Name <Text style={s.required}>*</Text></Text>
                    <TextInput
                        style={s.input}
                        placeholder="Enter your full name"
                        placeholderTextColor={theme.textSecondary}
                        autoCapitalize="words"
                        value={name}
                        onChangeText={setName}
                    />

                    <Text style={s.label}>College UID <Text style={s.required}>*</Text></Text>
                    <TextInput
                        style={s.input}
                        placeholder="Enter your college UID"
                        placeholderTextColor={theme.textSecondary}
                        autoCapitalize="characters"
                        value={uid}
                        onChangeText={setUid}
                    />

                    <Text style={s.label}>Department <Text style={s.required}>*</Text></Text>
                    <TextInput
                        style={s.input}
                        placeholder="Enter your department"
                        placeholderTextColor={theme.textSecondary}
                        autoCapitalize="characters"
                        value={department}
                        onChangeText={setDepartment}
                    />

                    <Text style={s.label}>College Email <Text style={s.required}>*</Text></Text>
                    <TextInput
                        style={s.input}
                        placeholder="Enter your college email"
                        placeholderTextColor={theme.textSecondary}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <Text style={s.hintText}>Students: @cuchd.in  ·  Faculty: @cumail.in</Text>

                    <Text style={s.label}>Password <Text style={s.required}>*</Text></Text>
                    <View style={s.passwordRow}>
                        <TextInput
                            style={[s.input, s.passwordInput]}
                            placeholder="Enter your password"
                            placeholderTextColor={theme.textSecondary}
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                        />
                        <Text style={s.hintText}>Min. 8 chars, mix of letters & numbers</Text>

                        <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPassword(p => !p)}>
                            <Text style={s.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                        </TouchableOpacity>
                    </View>

                    {password.length > 0 && (
                        <View style={s.strengthContainer}>
                            <View style={s.strengthBarRow}>
                                {[1, 2, 3, 4, 5].map(i => (
                                    <View key={i} style={[s.strengthSegment, { backgroundColor: i <= strength.score ? strength.color : theme.border }]} />
                                ))}
                            </View>
                            <Text style={[s.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
                        </View>
                    )}

                    <Text style={[s.label, { marginTop: 16 }]}>Confirm Password <Text style={s.required}>*</Text></Text>
                    <View style={s.passwordRow}>
                        <TextInput
                            style={[s.input, s.passwordInput]}
                            placeholder="Re-enter your password"
                            placeholderTextColor={theme.textSecondary}
                            secureTextEntry={!showConfirm}
                            value={confirm}
                            onChangeText={setConfirm}
                        />
                        <TouchableOpacity style={s.eyeBtn} onPress={() => setShowConfirm(p => !p)}>
                            <Text style={s.eyeText}>{showConfirm ? '🙈' : '👁️'}</Text>
                        </TouchableOpacity>
                    </View>

                    {confirm.length > 0 && (
                        <Text style={[s.matchText, { color: password === confirm ? '#38a169' : '#e53e3e' }]}>
                            {password === confirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                        </Text>
                    )}

                    <TouchableOpacity style={[s.btn, { marginTop: 20 }]} onPress={handleSignup} disabled={loading}>
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={s.btnText}>Create Account & Verify Email</Text>
                        }
                    </TouchableOpacity>

                    <View style={s.divider}>
                        <View style={s.dividerLine} />
                        <Text style={s.dividerText}>already a member?</Text>
                        <View style={s.dividerLine} />
                    </View>

                    <View style={s.row}>
                        <Text style={s.mutedText}>Already have an account? </Text>
                        <Link href="/(auth)/login" style={s.linkText}>Sign in</Link>
                    </View>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default Signup

// ── Styles ────────────────────────────────────────────────────────────────────
const makeStyles = (theme) => StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.background },
    container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
    headerBlock: { marginBottom: 28, alignItems: 'center' },
    title: { fontSize: 30, fontWeight: '700', color: theme.textPrimary, marginBottom: 6 },
    subtitle: { fontSize: 15, color: theme.textSecondary, textAlign: 'center' },
    card: {
        backgroundColor: theme.surface,
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    label: { fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginBottom: 6 },
    required: { color: '#e53e3e' },
    input: {
        flex: 1,
        backgroundColor: theme.background,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 15,
        color: theme.textPrimary,
        marginBottom: 16,
    },
    hintText: { fontSize: 11, color: theme.textSecondary, opacity: 0.7, textAlign: 'center', marginBottom: 20 },
    passwordRow: { flexDirection: 'row', alignItems: 'center' },
    passwordInput: { marginBottom: 0 },
    eyeBtn: { paddingHorizontal: 12, paddingVertical: 12 },
    eyeText: { fontSize: 18 },
    strengthContainer: { marginTop: 8, marginBottom: 4 },
    strengthBarRow: { flexDirection: 'row', gap: 4, marginBottom: 4 },
    strengthSegment: { flex: 1, height: 4, borderRadius: 4 },
    strengthLabel: { fontSize: 12, fontWeight: '600', textAlign: 'right' },
    matchText: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
    errorText: { color: '#e53e3e', fontSize: 13, marginBottom: 12, textAlign: 'center' },
    btn: { backgroundColor: theme.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
    dividerLine: { flex: 1, height: 1, backgroundColor: theme.border },
    dividerText: { marginHorizontal: 12, color: theme.textSecondary, fontSize: 13 },
    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
    mutedText: { color: theme.textSecondary, fontSize: 14 },
    linkText: { color: theme.primary, fontSize: 14, fontWeight: '700' },
})

const verifyStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.background,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    emoji: { fontSize: 72, marginBottom: 24 },
    title: { fontSize: 26, fontWeight: '800', color: theme.textPrimary, marginBottom: 12, textAlign: 'center' },
    sub: { fontSize: 15, color: theme.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 12 },
    emailHighlight: { color: theme.primary, fontWeight: '700' },
    hint: { fontSize: 13, color: theme.textSecondary, textAlign: 'center', opacity: 0.8, lineHeight: 20, marginBottom: 28 },
    waitingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 32 },
    waitingText: { fontSize: 14, color: theme.textSecondary, fontStyle: 'italic' },
    divider: { width: '60%', height: 1, backgroundColor: theme.border, marginBottom: 24 },
    resendBtn: { paddingVertical: 10 },
    resendText: { color: theme.primary, fontSize: 14, fontWeight: '600' },
    resendSuccess: { fontSize: 13, color: '#38a169', fontWeight: '600' },
})
