import { View, Text, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

const ReportRow = ({ claim, theme, usersDict, onPress, styles }) => {
    const blockedBy = usersDict[claim.blockedBy]
    const reportedUID = (claim.ownerUID === claim.blockedBy) ? claim.founderUID : 
                        ((claim.founderUID === claim.blockedBy) ? claim.ownerUID :
                         ((claim.initiatorUID === claim.blockedBy) || (claim.claimantUID === claim.blockedBy) ? 
                           (claim.ownerUID || claim.founderUID || claim.initiatorUID) : 'Unknown')); // simplified guess if undefined
    
    // We just need to know who was reported. If that logic fails, just show raw UIDs.
    const reportedUser = usersDict[reportedUID];

    return (
        <TouchableOpacity style={[styles.dataRow, { backgroundColor: theme.surface, borderColor: theme.error, borderWidth: 2 }]} onPress={onPress}>
            <View style={styles.dataRowHeader}>
                 <View style={[styles.avatarSmall, { backgroundColor: theme.error + '22' }]}>
                    <Ionicons name="ban" size={16} color={theme.error} />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={[styles.dataTitle, { color: theme.error }]}>Reported User: {reportedUser ? reportedUser.name : 'Unknown'}</Text>
                    <Text style={[styles.dataSub, { color: theme.textSecondary, marginBottom: 4 }]}>Reported By: {blockedBy ? blockedBy.name : claim.blockedBy}</Text>
                    
                    <View style={{ backgroundColor: theme.background, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                        <Text style={{ fontSize: 11, fontWeight: '800', color: theme.textPrimary, marginBottom: 2 }}>Reason:</Text>
                        <Text style={{ fontSize: 12, color: theme.error, fontStyle: 'italic' }}>"{claim.reportReason || 'No reason provided'}"</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default ReportRow;
