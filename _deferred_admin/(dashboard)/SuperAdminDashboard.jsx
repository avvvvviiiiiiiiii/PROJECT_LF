import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../constants/Colour';
import { HeaderRight } from '../../components/Shared/SharedHeaders';
import { FloatingBackground } from '../../constants/SharedComponents';
import S from '../../constants/SharedStyles';

/**
 * Super Admin Dashboard
 * --------------------
 * This panel is intended for the **super admin** who can manage
 * multiple companies/organizations within the system. It is **not**
 * accessible to regular users or company admins.
 *
 * The UI mirrors the existing AdminDashboard with a different title
 * and can be extended with company‑wide management features.
 */
export default function SuperAdminDashboard() {
  const { isLight } = useTheme();
  const theme = getTheme(isLight);

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <FloatingBackground theme={theme} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[S.container, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.headerBox, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 20 }]}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.iconBadge, { backgroundColor: theme.primary + '20' }]}>
              <Text style={{ color: theme.primary, fontWeight: 'bold' }}>SA</Text>
            </View>
            <View style={{ marginLeft: 15 }}>
              <Text style={[styles.headerTitle, { color: theme.textPrimary, fontSize: 24 }]}>Super Admin Panel</Text>
              <Text style={[styles.headerSub, { color: theme.textSecondary }]}>Organization Management</Text>
            </View>
          </View>
        </View>

        {/* Top Action Bar – placeholder for future actions */}
        <View style={[styles.tabsWrapper, { backgroundColor: theme.surface, borderColor: theme.border, marginBottom: 20 }]}>
          {/* Add super‑admin specific tabs/buttons here */}
        </View>

        {/* Content – currently empty – extend with real components */}
        <View style={{ padding: 20 }}>
          <Text style={{ color: theme.textPrimary }}>
            Welcome, Super Admin! Use this space to configure organization‑wide settings.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBox: {
    marginBottom: 20,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontWeight: '700' },
  headerSub: { marginTop: 4 },
  tabsWrapper: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 16 },
});

