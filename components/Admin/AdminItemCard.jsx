import { View, Text, TouchableOpacity, Image } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import S from '../../constants/SharedStyles'

const AdminItemCard = ({ item, theme, onPress, type, usersDict, styles }) => {
    const isLost = type === 'lost'
    const isClosed = item.status === 'closed'
    
    // Choose consistent background color
    const baseColor = isClosed ? theme.textSecondary : (isLost ? theme.primary : theme.secondary)
    
    const badgeIcon = isLost ? 'search' : 'checkmark-circle'
    const badgeLabel = isLost ? 'LOST' : 'FOUND'

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={{ marginBottom: 15, width: '100%' }}>
            <View
                style={[S.card, S.shadowMd, { 
                    backgroundColor: baseColor, 
                    borderColor: theme.border, 
                    borderWidth: 2, 
                    width: '100%',
                    alignSelf: 'stretch',
                    marginBottom: 0, 
                    overflow: 'hidden',
                    padding: 18
                }]}
            >
                <View style={S.cardHeader}>
                    <View style={[S.badge, { backgroundColor: '#000' }]}>
                        <Ionicons name={badgeIcon} size={12} color={isLost ? theme.primary : theme.secondary} />
                        <Text style={[S.badgeText, { color: isLost ? theme.primary : theme.secondary }]}>{badgeLabel}</Text>
                    </View>
                    {item.status === 'closed' && (
                        <View style={[S.badge, { backgroundColor: '#e74c3c', marginLeft: 6 }]}>
                            <Ionicons name="lock-closed" size={12} color="#fff" />
                            <Text style={[S.badgeText, { color: '#fff' }]}>CLOSED</Text>
                        </View>
                    )}
                    <View style={{ flex: 1 }} />
                    <View style={[styles.dateChip, { backgroundColor: 'rgba(255,255,255,0.4)', borderWidth: 0 }]}>
                        <Ionicons name="time" size={11} color="#000" />
                        <Text style={[styles.dateChipText, { color: '#000', fontWeight: '800' }]}>{item.date_reported || item.date_found}</Text>
                    </View>
                </View>

                <Text style={[S.cardTitle, { color: '#000', fontSize: 18, fontWeight: '900', marginTop: 8 }]}>{item.item_name}</Text>

                {(() => {
                    const firstImg = item.image_url || item.proofImage || (item.proofImages && item.proofImages.length > 0 ? item.proofImages[0] : null);
                    if (!firstImg) return null;
                    return (
                        <View style={{ marginTop: 10, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,0,0,0.15)', alignItems: 'center' }}>
                            <Image source={{ uri: firstImg }} style={{ width: '100%', height: 140 }} resizeMode="cover" />
                        </View>
                    );
                })()}

                <View style={[styles.locationRow, { marginTop: 10 }]}>
                    <Ionicons name="location" size={14} color="#000" />
                    <Text style={[styles.locationText, { color: '#000', fontWeight: '800', fontSize: 12 }]}>{item.location}</Text>
                </View>

                <View style={[styles.reporterBox, { borderTopWidth: 1.5, borderTopColor: 'rgba(0,0,0,0.1)', paddingHorizontal: 4, paddingVertical: 10, marginTop: 12 }]}>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: '#000', marginBottom: 6, opacity: 0.7, letterSpacing: 0.5 }}>
                        {item.status === 'closed' ? (isLost ? 'OWNER (REPORTER)' : 'OWNER (CLAIMANT)') : 'REPORTER'}
                    </Text>
                    <View style={styles.reporterRow}>
                        <Ionicons name="person" size={14} color="#000" />
                        <Text style={[styles.reporterName, { color: '#000', fontWeight: '800', flex: 1 }]} numberOfLines={1}>
                            {(() => {
                                if (item.status === 'closed' && usersDict) {
                                    const owner = usersDict[item.ownerUID];
                                    if (owner) return owner.name;
                                    if (item.closedWith) return item.closedWith.split(' - ')[0] || 'Unknown User'; // Fallback if raw string
                                }
                                const reporterUID = item.reporterUID || item.reported_by || item.found_by;
                                const reporterUser = usersDict ? usersDict[reporterUID] : null;
                                return reporterUser?.name || item.reporterName || 'Unknown User';
                            })()}
                        </Text>
                        <View style={[styles.uidBadge, { backgroundColor: '#000' }]}>
                            <Text style={[styles.uidText, { color: '#fff' }]}>
                                {(() => {
                                    if (item.status === 'closed' && usersDict) {
                                        const owner = usersDict[item.ownerUID];
                                        if (owner) return owner.collegeId || 'Anonymous';
                                    }
                                    const reporterUID = item.reporterUID || item.reported_by || item.found_by;
                                    const reporterUser = usersDict ? usersDict[reporterUID] : null;
                                    return reporterUser?.collegeId || item.collegeId || 'Anonymous';
                                })()}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default AdminItemCard;
