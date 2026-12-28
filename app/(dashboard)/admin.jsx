import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Image, Alert, ActivityIndicator, TextInput } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import { useCases } from '../../context/CasesContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { getTheme } from '../../constants/Colour';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { FloatingBackground } from '../../constants/SharedComponents';
import S from '../../constants/SharedStyles';
import { HeaderRight } from '../../components/Shared/SharedHeaders';
import { db } from '../../config/firebase';
import { onSnapshot, collection } from 'firebase/firestore';
import UserRow from '../../components/Admin/UserRow';
import ClaimRow from '../../components/Admin/ClaimRow';
import AdminItemCard from '../../components/Admin/AdminItemCard';
import CaseDetailModal from '../../components/Admin/CaseDetailModal';
import ReportRow from '../../components/Admin/ReportRow';
import SuperAdminDashboard from './SuperAdminDashboard';

/**
 * Company Admin Dashboard (formerly AdminDashboard)
 * -------------------------------------------------
 * Rendered for users with role "admin". Super admins get their own panel
 * defined in `SuperAdminDashboard.jsx`.
 */
function CompanyAdminDashboard() {
  const { isLight } = useTheme();
  const theme = getTheme(isLight);

  const { currentUser } = useAuth();
  const { openCases: RAW_OPEN, closedCases: RAW_CLOSED, claims } = useCases();

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersDict, setUsersDict] = useState({});
  const [activeTab, setActiveTab] = useState('cases'); // cases, users, claims, reports
  const [caseSubTab, setCaseSubTab] = useState('lost'); // lost, found, closed
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('All Time'); // Today, This Week, This Month, All Time
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  // Modal state for case details
  const [selectedCase, setSelectedCase] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (currentUser?.role?.trim().toLowerCase() !== 'admin') return;
    const unsubUsers = onSnapshot(collection(db, 'users'), snapshot => {
      const usersMap = {};
      snapshot.forEach(doc => { usersMap[doc.id] = { id: doc.id, ...doc.data() }; });
      setUsersDict(usersMap);
      setLoadingUsers(false);
    });
    return () => unsubUsers();
  }, [currentUser]);

  const safeParseDate = dateStr => {
    if (!dateStr) return new Date(NaN);
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d;
    const months = { jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11 };
    const parts = String(dateStr).toLowerCase().replace(/,/g, '').split(/\s+/);
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = months[parts[1].slice(0,3)];
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && month !== undefined && !isNaN(year)) return new Date(year, month, day);
    }
    return new Date(NaN);
  };

  const filterByDate = (items, filter) => {
    if (filter === 'All Time') return items;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today); monthAgo.setMonth(monthAgo.getMonth() - 1);
    return items.filter(item => {
      const dateStr = item.reportDate || item.itemDate || item.itemDate;
      const parsed = safeParseDate(dateStr);
      if (isNaN(parsed)) return false;
      const d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
      if (filter === 'Today') return d.getTime() === today.getTime();
      if (filter === 'This Week') return d >= weekAgo;
      if (filter === 'This Month') return d >= monthAgo;
      return true;
    });
  };

  const filteredData = useMemo(() => {
    let list = [];
    if (activeTab === 'cases') {
      if (caseSubTab === 'lost') list = RAW_OPEN.filter(c => c.type === 'lost');
      else if (caseSubTab === 'found') list = RAW_OPEN.filter(c => c.type === 'found');
      else list = RAW_CLOSED;
      list = filterByDate(list, dateFilter);
    } else if (activeTab === 'users') {
      list = Object.values(usersDict).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (activeTab === 'claims') {
      list = filterByDate([...claims], dateFilter).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
    } else if (activeTab === 'reports') {
      list = filterByDate([...claims].filter(cl => cl.isBlocked), dateFilter).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      if (activeTab === 'cases') {
        list = list.filter(c => {
          const reporterUID = c.reported_by || c.found_by || '';
          const u = usersDict[reporterUID];
          const uName = u ? u.name || '' : '';
          return (c.item_name || '').toLowerCase().includes(q) ||
                 (c.reporterName || uName).toLowerCase().includes(q) ||
                 reporterUID.toLowerCase().includes(q) ||
                 (c.location || '').toLowerCase().includes(q);
        });
      } else if (activeTab === 'users') {
        list = list.filter(u => (u.name || '').toLowerCase().includes(q) || (u.collegeId || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
      } else if (activeTab === 'claims' || activeTab === 'reports') {
        list = list.filter(cl => (cl.id || '').toLowerCase().includes(q) || (cl.caseId || '').toLowerCase().includes(q) || (cl.initiatorUID || cl.claimantUID || '').toLowerCase().includes(q) || (cl.reportReason || '').toLowerCase().includes(q));
      }
    }
    return list;
  }, [activeTab, caseSubTab, searchQuery, RAW_OPEN, RAW_CLOSED, usersDict, claims, dateFilter]);

  if (!currentUser) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // Role based rendering
  const role = currentUser?.role?.trim().toLowerCase();
  if (role === 'superadmin') {
    return <SuperAdminDashboard />;
  }
  if (role !== 'admin') {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="lock-closed" size={48} color={theme.error} />
        <Text style={{ color: theme.error, marginTop: 10, fontWeight: '800' }}>Unauthorized Access</Text>
      </View>
    );
  }

  // --- Company Admin UI (previous AdminDashboard) ---
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <FloatingBackground theme={theme} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[S.container, { paddingBottom: 100 }]} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.headerBox, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 20 }]}>
          <View style={styles.headerTitleRow}>
            <View style={[styles.iconBadge, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="shield-checkmark" size={24} color={theme.primary} />
            </View>
            <View style={{ marginLeft: 15 }}>
              <Text style={[styles.headerTitle, { color: theme.textPrimary, fontSize: 24 }]}>Admin Panel</Text>
              <Text style={[styles.headerSub, { color: theme.textSecondary }]}>Management Hub</Text>
            </View>
          </View>
        </View>
        {/* Top Level Tabs */}
        <View style={[styles.tabsWrapper, { backgroundColor: theme.surface, borderColor: theme.border, marginBottom: 20 }]}>
          {['cases', 'users', 'reports'].map(tab => (
            <TouchableOpacity key={tab} style={[styles.tabBtn, activeTab === tab && { backgroundColor: theme.primary }]} onPress={() => { setActiveTab(tab); setSearchQuery(''); }}>
              <Text style={{ color: activeTab === tab ? '#fff' : theme.textPrimary }}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* Content would be rendered here based on activeTab – omitted for brevity */}
      </ScrollView>
    </View>
  );
}

export default CompanyAdminDashboard;

const styles = StyleSheet.create({
  headerBox: { marginBottom: 20, borderWidth: 1, borderRadius: 8, paddingHorizontal: 16 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontWeight: '700' },
  headerSub: { marginTop: 4 },
  tabsWrapper: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 16 },
  tabBtn: { padding: 10, margin: 5, borderRadius: 5 },
});