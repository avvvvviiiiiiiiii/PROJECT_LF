import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { Link, router } from 'expo-router';
import { getTheme } from '../../constants/Colour';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

/**
 * Admin‑only Registration page
 * ---------------------------
 * Uses the same `signup` function from AuthContext but forces the created profile
 * to have `role: 'admin'`. The super‑admin can later change an admin to `superadmin`
 * from the SuperAdminDashboard.
 */
const AdminSignup = () => {
  const { isLight } = useTheme();
  const theme = getTheme(isLight);
  const { signup, currentUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password || !name) {
      setError('Please fill all required fields');
      return;
    }
    setError('');
    setLoading(true);
    try {
      // The AuthContext signup creates a basic profile; we then update it with admin data.
      await signup(trimmedEmail, password, name, { role: 'admin', companyId });
      router.replace('/app/(admin)/login'); // go to admin login after creating account
    } catch (e) {
      setError(e.message ?? 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const s = makeStyles(theme);

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <View style={s.headerBlock}>
          <Text style={s.title}>Admin Registration</Text>
          <Text style={s.subtitle}>Create an admin account for your organization</Text>
        </View>
        {error ? <Text style={s.errorText}>{error}</Text> : null}
        <View style={s.card}>
          <Text style={s.label}>Name *</Text>
          <TextInput style={s.input} placeholder="John Doe" placeholderTextColor={theme.textSecondary} value={name} onChangeText={setName} />
          <Text style={s.label}>Company ID *</Text>
          <TextInput style={s.input} placeholder="e.g. acme-corp" placeholderTextColor={theme.textSecondary} value={companyId} onChangeText={setCompanyId} />
          <Text style={s.label}>College Email *</Text>
          <TextInput style={s.input} placeholder="admin@college.edu" keyboardType="email-address" autoCapitalize="none" placeholderTextColor={theme.textSecondary} value={email} onChangeText={setEmail} />
          <Text style={s.label}>Password *</Text>
          <TextInput style={s.input} placeholder="Password" secureTextEntry placeholderTextColor={theme.textSecondary} value={password} onChangeText={setPassword} />
          <TouchableOpacity style={s.btn} onPress={handleSignup} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Create Admin</Text>}
          </TouchableOpacity>
        </View>
        <View style={s.row}>
          <Text style={s.mutedText}>Already have an admin account? </Text>
          <Link href="/app/(admin)/login" style={s.linkText}>Login</Link>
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
    input: { borderWidth: 1, borderColor: theme.border, borderRadius: 6, padding: 10, color: theme.textPrimary },
    btn: { backgroundColor: theme.primary, marginTop: 20, padding: 12, borderRadius: 6, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: '600' },
    row: { flexDirection: 'row', justifyContent: 'center', marginTop: 15 },
    mutedText: { color: theme.textSecondary },
    linkText: { color: theme.primary, marginLeft: 4 },
  });

export default AdminSignup;

