import { useState } from 'react'
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
    ActivityIndicator
} from 'react-native'
import { Link, router } from 'expo-router'
import { getTheme } from '../../constants/Colour'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'

const Login = () => {
    const { isLight } = useTheme()
    const theme = getTheme(isLight)
    const { login, resendVerificationEmail, resetPassword } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [notVerified, setNotVerified] = useState(false)
    const [resendLoading, setResendLoading] = useState(false)
    const [resendDone, setResendDone] = useState(false)
    const [resetLoading, setResetLoading] = useState(false)
    const [resetSent, setResetSent] = useState(false)

    const handleLogin = async () => {
        const trimmedEmail = email.trim().toLowerCase()
        if (!trimmedEmail || !password) {
            setError('Please enter your email and password.')
            return
        }
        setError('')
        setNotVerified(false)
        setLoading(true)
        try {
            await login(trimmedEmail, password)
            router.replace('/')
        } catch (e) {
            if (e.message === 'EMAIL_NOT_VERIFIED') {
                setNotVerified(true)
                setError('Your email is not verified yet. Check your college inbox and click the verification link.')
            } else if (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
                setError('Incorrect email or password. Please try again.')
            } else if (e.code === 'auth/too-many-requests') {
                setError('Too many attempts. Please wait a moment and try again.')
            } else {
                setError('Sign-in failed. Please try again.')
                console.error(e)
            }
        } finally {
            setLoading(false)
        }
    }

    const handleResend = async () => {
        const trimmedEmail = email.trim().toLowerCase()
        if (!trimmedEmail || !password) {
            setError('Enter your email and password above to resend the link.')
            return
        }
        setResendLoading(true)
        try {
            await resendVerificationEmail(trimmedEmail, password)
            setResendDone(true)
            setError('')
        } catch (e) {
            setError('Failed to resend. Check your email and password and try again.')
        } finally {
            setResendLoading(false)
        }
    }

    const handleForgotPassword = async () => {
        const trimmedEmail = email.trim().toLowerCase()
        if (!trimmedEmail) {
            setError('Please enter your college email above to reset password.')
            return
        }
        setError('')
        setResetLoading(true)
        try {
            await resetPassword(trimmedEmail)
            setResetSent(true)
            setError('') // clear error if success
        } catch (e) {
            if (e.code === 'auth/user-not-found') {
                setError('No user found with this email.')
            } else {
                setError('Failed to send reset email. Ensure the email is spelled correctly.')
            }
        } finally {
            setResetLoading(false)
        }
    }

    const s = makeStyles(theme)

    return (
        <KeyboardAvoidingView
            style={s.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">

                <View style={s.headerBlock}>
                    <Text style={s.title}>Welcome back 👋</Text>
                    <Text style={s.subtitle}>Sign in to your CULF account</Text>
                </View>

                <View style={s.card}>
                    {error ? <Text style={s.errorText}>{error}</Text> : null}

                    {/* Email not verified — show resend option */}
                    {notVerified && (
                        <View style={s.verifyBox}>
                            <Text style={s.verifyText}>
                                📧 Didn't receive the email or it expired?
                            </Text>
                            {resendDone
                                ? <Text style={s.verifySuccess}>✓ Verification link resent! Check your inbox.</Text>
                                : (
                                    <TouchableOpacity onPress={handleResend} disabled={resendLoading}>
                                        {resendLoading
                                            ? <ActivityIndicator color={theme.primary} />
                                            : <Text style={s.resendLink}>Resend verification email</Text>
                                        }
                                    </TouchableOpacity>
                                )
                            }
                        </View>
                    )}

                    {/* Email field */}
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

                    {/* Password field */}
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
                        <TouchableOpacity style={s.eyeBtn} onPress={() => setShowPassword(p => !p)}>
                            <Text style={s.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Forgot Password */}
                    <View style={s.forgotPasswordWrapper}>
                        <TouchableOpacity onPress={handleForgotPassword} disabled={resetLoading || resetSent}>
                            {resetLoading 
                                ? <ActivityIndicator size="small" color={theme.primary} /> 
                                : <Text style={[s.forgotPasswordText, resetSent && s.forgotPasswordSuccess]}>
                                    {resetSent ? 'Reset link sent! Check inbox.' : 'Forgot Password?'}
                                  </Text>
                            }
                        </TouchableOpacity>
                    </View>

                    {/* Sign In button */}
                    <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={s.btnText}>Sign In</Text>
                        }
                    </TouchableOpacity>



                    <View style={s.divider}>
                        <View style={s.dividerLine} />
                        <Text style={s.dividerText}>new here?</Text>
                        <View style={s.dividerLine} />
                    </View>

                    <View style={s.row}>
                        <Text style={s.mutedText}>Don't have an account? </Text>
                        <Link href="/(auth)/signup" style={s.linkText}>Create one</Link>
                    </View>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    )
}

export default Login

const makeStyles = (theme) => StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.background },
    container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
    headerBlock: { marginBottom: 28, alignItems: 'center' },
    title: { fontSize: 30, fontWeight: '700', color: theme.textPrimary, marginBottom: 6 },
    subtitle: { fontSize: 15, color: theme.textSecondary },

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
    passwordRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    passwordInput: { marginBottom: 0 },
    eyeBtn: { paddingHorizontal: 12, paddingVertical: 12 },
    eyeText: { fontSize: 18 },

    forgotPasswordWrapper: { alignItems: 'flex-end', marginBottom: 20, marginTop: -6 },
    forgotPasswordText: { color: theme.primary, fontSize: 13, fontWeight: '600' },
    forgotPasswordSuccess: { color: '#38a169' },

    errorText: { color: '#e53e3e', fontSize: 13, marginBottom: 12, textAlign: 'center' },

    verifyBox: {
        backgroundColor: theme.background,
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.border,
        alignItems: 'center',
    },
    verifyText: { fontSize: 13, color: theme.textSecondary, textAlign: 'center', marginBottom: 8 },
    verifySuccess: { fontSize: 13, color: '#38a169', fontWeight: '600', textAlign: 'center' },
    resendLink: { color: theme.primary, fontSize: 14, fontWeight: '700' },

    btn: { backgroundColor: theme.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
    btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 22 },
    dividerLine: { flex: 1, height: 1, backgroundColor: theme.border },
    dividerText: { marginHorizontal: 12, color: theme.textSecondary, fontSize: 13 },

    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 4 },
    mutedText: { color: theme.textSecondary, fontSize: 14 },
    linkText: { color: theme.primary, fontSize: 14, fontWeight: '700' },
})
