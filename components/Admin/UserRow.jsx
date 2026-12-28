import { View, Text, TouchableOpacity, Alert } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
// Standard react-native components used.

const UserRow = ({ user, theme, styles }) => (
    <View style={[styles.dataRow, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.dataRowHeader}>
            <View style={[styles.avatarSmall, { backgroundColor: theme.primary + '22' }]}>
                <Ionicons name="person" size={16} color={theme.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.dataTitle, { color: theme.textPrimary }]}>{user.name || 'Anonymous'}</Text>
                <Text style={[styles.dataSub, { color: theme.textSecondary }]}>{user.collegeId} · {user.role?.toUpperCase()}</Text>
            </View>
            <TouchableOpacity style={[styles.actionBtnSmall, { backgroundColor: theme.background }]} onPress={() => Alert.alert('User Details', `Email: ${user.email}\nPhone: ${user.phone || 'N/A'}\nDept: ${user.department}`)}>
                <Ionicons name="information-circle-outline" size={18} color={theme.textPrimary} />
            </TouchableOpacity>
        </View>
    </View>
)

export default UserRow;
