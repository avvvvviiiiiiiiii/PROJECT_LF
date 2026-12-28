import { View, Text } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const ActivityRow = ({ act, theme, styles }) => (
    <View style={[styles.dataRow, { backgroundColor: theme.surface, borderColor: theme.border, paddingVertical: 10 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons 
                name={act.type === 'claim_accepted' ? 'checkmark-circle' : (act.type?.includes('rejected') ? 'close-circle' : 'notifications')} 
                size={16} 
                color={act.type === 'claim_accepted' ? theme.success : (act.type?.includes('rejected') ? theme.error : theme.primary)} 
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.dataSub, { color: theme.textPrimary, fontSize: 13 }]} numberOfLines={2}>
                    <Text style={{ fontWeight: '800' }}>{act.senderName || 'System'}</Text> → {act.itemTitle}: {act.type.replace(/_/g, ' ')}
                </Text>
                <Text style={{ fontSize: 10, color: theme.textSecondary, marginTop: 2 }}>{new Date(act.timestamp).toLocaleString()}</Text>
            </View>
        </View>
    </View>
)

export default ActivityRow;
