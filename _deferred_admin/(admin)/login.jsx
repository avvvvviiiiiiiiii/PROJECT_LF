import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { Link, router } from 'expo-router';
import { getTheme } from '../../constants/Colour';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

/**
 * Admin‑only Login page
 * ---------------------
 * Re‑uses the same `login` function from AuthContext but validates that the signed‑in
 * user has a role of "admin" or "superadmin". If not, the user is signed out and an
 * error is shown.
 */
const AdminLogin = () => {
  const { isLight } = useTheme();
  const theme = getTheme(isLight);
  const { login, logout, currentUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Please enter your email and password');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(trimmedEmail, password);
      // After login, currentUser is populated via the AuthContext listener.
      // Give it a moment – useEffect will react to the change.
    } catch (e) {
      setError(e.message ?? 'Sign‑in failed');
    } finally {
      setLoading(false);
    }
  };

  // When currentUser changes, verify the role.
  useEffect(() => {
    if (currentUser) {
      const role = currentUser.role?.trim().toLowerCase();
      if (role === 'admin' || role === 'superadmin') {
        router.replace('/app/(dashboard)/admin'); // go to the appropriate dashboard
      } else {
        // Not an admin – sign out and show error.
        logout();
        setError('This account is not an admin. Use the regular login page.');
      }
    }
  }, [currentUser]);

  const s = makeStyles(theme);

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.headerBlock}>
          <Text style={s.title}>Admin Sign In</Text>
          <Text style={s.subtitle}>Enter your admin credentials</Text>
        </View>
        {error ? <Text style={s.errorText}>{error}</Text> : null}
        <View style={s.card}>
          <Text style={s.label}>Email *</Text>
          <TextInput
            style={s.input}
            placeholder="admin@example.com"
            placeholderTextColor={theme.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <Text style={s.label}>Password *</Text>
          <TextInput
            style={s.input}
            placeholder="Password"
            placeholderTextColor={theme.textSecondary}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Sign In</Text>}
          </TouchableOpacity>
        </View>
        <View style={s.row}>
          <Text style={s.mutedText}>Not an admin? </Text>
          <Link href="/app/(auth)/login" style={s.linkText}>User Login</Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const makeStyles = (theme) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.background },
    container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
    headerBlock: { marginBottom: 30 },
    title: { fontSize: 28, fontWeight: 'bold', color: theme.textPrimary },
    subtitle: { fontSize: 16, color: theme.textSecondary },
    errorText: { color: theme.error, marginBottom: 10 },
    card: { marginBottom: 20 },
    label: { marginTop: 12, marginBottom: 4, color: theme.textPrimary },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 6,
      padding: 10,
      color: theme.textPrimary,
    },
    btn: {
      backgroundColor: theme.primary,
      marginTop: 20,
      padding: 12,
      borderRadius: 6,
      alignItems: 'center',
    },
    btnText: { color: '#fff', fontWeight: '600' },
    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 15 },
    mutedText: { color: theme.textSecondary },
    linkText: { color: theme.primary, marginLeft: 4 },
  });

export default AdminLogin;

