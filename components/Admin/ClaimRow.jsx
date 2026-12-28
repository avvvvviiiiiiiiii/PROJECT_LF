import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const ClaimRow = ({ claim, theme, usersDict, onPress, styles }) => {
    const initiator = usersDict[claim.initiatorUID || claim.claimantUID]
    return (
        <TouchableOpacity style={[styles.dataRow, { backgroundColor: theme.surface, borderColor: theme.border }]} onPress={onPress}>
            <View style={styles.dataRowHeader}>
                 <View style={[styles.avatarSmall, { backgroundColor: theme.warning + '22' }]}>
                    <Ionicons name="document-text" size={16} color={theme.warning} />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.dataTitle, { color: theme.textPrimary }]}>Case: {claim.caseId}</Text>
                    <Text style={[styles.dataSub, { color: theme.textSecondary }]}>By: {initiator?.collegeId || initiator?.name || claim.initiatorUID || claim.claimantUID}</Text>
                </View>
                <View style={[styles.miniBadge, { backgroundColor: claim.status === 'accepted' ? theme.success : theme.warning }]}>
                    <Text style={styles.miniBadgeText}>{claim.status.toUpperCase()}</Text>
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default ClaimRow;
