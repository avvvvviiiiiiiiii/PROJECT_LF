import { View, Text, ScrollView, Image } from 'react-native'
import S from '../../constants/SharedStyles'
import DetailRow from '../Shared/DetailRow'

const CaseDetailModal = ({ selectedCase, theme, usersDict, claims, allCases = [], styles }) => {
    if (!selectedCase) return null

    const reporterUID = selectedCase.reported_by || selectedCase.found_by
    const reporterUser = usersDict[reporterUID]

    // Find claims for this case or its partner
    const caseClaims = claims.filter(c =>
        c.caseId === selectedCase.id ||
        c.linkedCaseId === selectedCase.id ||
        (selectedCase.partnerCaseId && (c.caseId === selectedCase.partnerCaseId || c.linkedCaseId === selectedCase.partnerCaseId))
    )

    const partnerCase = selectedCase.partnerCaseId ? allCases.find(c => c.id === selectedCase.partnerCaseId) : null;

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            <View style={[styles.handleBar, { backgroundColor: theme.border }]} />

            <View style={styles.modalBadgeRow}>
                <View style={[S.badge, { backgroundColor: selectedCase.type === 'lost' ? theme.primary + '22' : theme.secondary + '22' }]}>
                    <Text style={[S.badgeText, { color: selectedCase.type === 'lost' ? theme.warning : theme.success }]}>
                        {selectedCase.type?.toUpperCase() || 'UNKNOWN'}
                    </Text>
                </View>
                <View style={[S.badge, { backgroundColor: selectedCase.status === 'open' ? theme.primary + '22' : theme.textSecondary + '22' }]}>
                    <Text style={[S.badgeText, { color: selectedCase.status === 'open' ? theme.primary : theme.textSecondary }]}>
                        STATUS: {selectedCase.status?.toUpperCase() || 'UNKNOWN'}
                    </Text>
                </View>
                <Text style={[S.cardDate, { color: theme.textSecondary, marginLeft: 'auto' }]}>{selectedCase.date_reported || selectedCase.date_found}</Text>
            </View>

            <Text style={[S.modalTitle, { color: theme.textPrimary }]}>{selectedCase.item_name}</Text>
            <Text style={[styles.caseIdText, { color: theme.textSecondary }]}>ID: {selectedCase.id}</Text>

            <Text style={[styles.modalSectionLabel, { color: theme.textSecondary, marginTop: 15 }]}>CASE DETAILS</Text>
            <View style={[styles.detailGrid, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <DetailRow icon="location-outline" label="Location" value={selectedCase.location} theme={theme} styles={styles} />
                <DetailRow icon="layers-outline" label="Category" value={selectedCase.category} theme={theme} styles={styles} />
                <DetailRow icon="document-text-outline" label="Specifications" value={selectedCase.description || "None"} theme={theme} styles={styles} />
                {selectedCase.type === 'lost' && selectedCase.tip && (
                    <DetailRow icon="gift-outline" label="Tip Offered" value={selectedCase.tip} theme={theme} accent={theme.success} styles={styles} />
                )}
                <DetailRow icon="calendar-outline" label={selectedCase.type === 'lost' ? "Lost On" : "Found On"} value={selectedCase.lostOn || selectedCase.foundOn || "Unknown"} theme={theme} styles={styles} />
                {selectedCase.status === 'closed' && (
                    <>
                        <DetailRow icon="checkmark-done-circle-outline" label="Closed On" value={selectedCase.closedOn} theme={theme} styles={styles} />
                        <DetailRow icon="people-circle-outline" label="Closed With" value={selectedCase.closedWith} theme={theme} styles={styles} />
                        {selectedCase.partnerCaseId && (
                            <DetailRow icon="link-outline" label="Linked Partner" value={`${partnerCase ? (partnerCase.type.toUpperCase() + ' - ' + partnerCase.item_name) : selectedCase.partnerCaseId}`} theme={theme} accent={theme.primary} styles={styles} />
                        )}
                    </>
                )}
            </View>

            {selectedCase.status === 'closed' && selectedCase.ownerUID && usersDict[selectedCase.ownerUID] && (
                <>
                    <Text style={[styles.modalSectionLabel, { color: theme.success, marginTop: 15 }]}>
                        {selectedCase.type === 'lost' ? 'OWNER (REPORTER DETAILS)' : 'OWNER (CLAIMANT DETAILS)'}
                    </Text>
                    <View style={[styles.detailGrid, { backgroundColor: theme.success + '11', borderColor: theme.success + '44' }]}>
                        {(() => {
                            const ownerUser = usersDict[selectedCase.ownerUID]
                            return (
                                <>
                                    <DetailRow icon="person-outline" label="Name" value={ownerUser.name} theme={theme} accent={theme.success} styles={styles} />
                                    <DetailRow icon="id-card-outline" label="College ID" value={ownerUser.collegeId} theme={theme} accent={theme.success} styles={styles} />
                                    <DetailRow icon="call-outline" label="Phone" value={ownerUser.phone || "No phone provided"} theme={theme} accent={theme.success} styles={styles} />
                                    <DetailRow icon="school-outline" label="Role" value={ownerUser.role?.toUpperCase() || "STUDENT"} theme={theme} accent={theme.success} styles={styles} />
                                    <DetailRow icon="mail-outline" label="Email" value={ownerUser.email || "No email"} theme={theme} accent={theme.success} styles={styles} />
                                </>
                            )
                        })()}
                    </View>
                </>
            )}

            {selectedCase.status === 'closed' && selectedCase.handoverProofs && selectedCase.handoverProofs.length > 0 && (
                <>
                    <Text style={[styles.modalSectionLabel, { color: theme.success, marginTop: 15 }]}>HANDOVER PROOFS (CASE CLOSED)</Text>
                    <View style={[styles.imageScroll, { borderColor: theme.success, borderWidth: 2, marginBottom: 5, backgroundColor: theme.success + '11' }]}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 10 }}>
                            {selectedCase.handoverProofs.map((uri, idx) => (
                                <Image key={idx} source={{ uri }} style={{ width: 280, height: 230, marginRight: 15, borderRadius: 12 }} resizeMode="cover" />
                            ))}
                        </ScrollView>
                    </View>
                </>
            )}

            {/* Status-specific Participant Section */}
            {(() => {
                const acceptedClaim = caseClaims.find(cl => cl.status === 'accepted')
                if (!acceptedClaim) return null
                const claimant = usersDict[acceptedClaim.initiatorUID || acceptedClaim.claimantUID]
                const sectionColor = theme.primary
                
                return (
                    <>
                        <Text style={[styles.modalSectionLabel, { color: sectionColor, marginTop: 15 }]}>
                            {selectedCase.type === 'found' ? 'MATCHED CLAIMANT' : 'MATCHED FOUNDER'}
                        </Text>
                        <View style={[styles.detailGrid, { backgroundColor: sectionColor + '11', borderColor: sectionColor + '44' }]}>
                            {claimant ? (
                                <>
                                    <DetailRow icon="person-outline" label="Name" value={claimant.name} theme={theme} accent={sectionColor} styles={styles} />
                                    <DetailRow icon="id-card-outline" label="College ID" value={claimant.collegeId} theme={theme} accent={sectionColor} styles={styles} />
                                </>
                            ) : (
                                <Text style={{ color: theme.textSecondary, padding: 10, fontStyle: 'italic' }}>Details for UID {acceptedClaim.initiatorUID || acceptedClaim.claimantUID} load pending...</Text>
                            )}
                        </View>
                    </>
                )
            })()}

            <Text style={[styles.modalSectionLabel, { color: theme.textSecondary, marginTop: 15 }]}>
                {selectedCase.type === 'lost' ? 'LOST BY (REPORTER DETAILS)' : 'FOUND BY (REPORTER DETAILS)'}
            </Text>
            <View style={[styles.detailGrid, { backgroundColor: theme.background, borderColor: theme.border }]}>
                {reporterUser ? (
                    <>
                        <DetailRow icon="person-outline" label="Name" value={reporterUser.name} theme={theme} styles={styles} />
                        <DetailRow icon="id-card-outline" label="College ID" value={reporterUser.collegeId} theme={theme} styles={styles} />
                        <DetailRow icon="call-outline" label="Phone" value={reporterUser.phone || "No phone provided"} theme={theme} styles={styles} />
                        <DetailRow icon="school-outline" label="Role" value={reporterUser.role?.toUpperCase() || "STUDENT"} theme={theme} styles={styles} />
                        <DetailRow icon="mail-outline" label="Email" value={reporterUser.email || "No email"} theme={theme} styles={styles} />
                    </>
                ) : (
                    <>
                        <DetailRow icon="person-outline" label="Name" value={selectedCase.reporterName || "Unknown"} theme={theme} styles={styles} />
                        <DetailRow icon="id-card-outline" label="College ID" value={selectedCase.collegeId || "Unknown"} theme={theme} styles={styles} />
                        <Text style={{ color: theme.textSecondary, marginTop: 10, fontSize: 11, fontStyle: 'italic', paddingHorizontal: 10, marginBottom: 5 }}>
                            Reporter UID: {reporterUID || 'N/A'} (Not found in users dictionary)
                        </Text>
                    </>
                )}
            </View>

            {(selectedCase.proofImages?.length > 0 || selectedCase.proofImage) && (
                <>
                    <Text style={[styles.modalSectionLabel, { color: theme.textSecondary, marginTop: 15 }]}>ORIGINAL PROOFS</Text>
                    <View style={styles.imageScroll}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {selectedCase.proofImages?.length > 0 ? (
                                selectedCase.proofImages.map((uri, idx) => (
                                    <Image key={idx} source={{ uri }} style={styles.fullscreenImage} resizeMode="contain" />
                                ))
                            ) : (
                                <Image source={{ uri: selectedCase.proofImage }} style={styles.fullscreenImage} resizeMode="contain" />
                            )}
                        </ScrollView>
                    </View>
                </>
            )}

            {selectedCase.image_url && (
                <>
                    <Text style={[styles.modalSectionLabel, { color: theme.textSecondary, marginTop: 15 }]}>ITEM IMAGE</Text>
                    <View style={styles.imageScroll}>
                        <Image source={{ uri: selectedCase.image_url }} style={styles.fullscreenImage} resizeMode="contain" />
                    </View>
                </>
            )}

            {caseClaims.length > 0 && (
                <>
                    <Text style={[styles.modalSectionLabel, { color: theme.primary, marginTop: 15 }]}>CLAIMS ON THIS CASE ({caseClaims.length})</Text>
                    {caseClaims.map((c, i) => {
                        const initiator = usersDict[c.initiatorUID || c.claimantUID]
                        return (
                            <View key={c.id} style={{ marginBottom: 15, padding: 15, backgroundColor: theme.surface, borderRadius: 15, borderWidth: 1, borderColor: theme.border }}>
                                <View style={{ marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: theme.border + '66' }}>
                                    <DetailRow icon="finger-print-outline" label="Claim ID" value={c.id} theme={theme} accent={theme.primary} styles={styles} />
                                    <DetailRow icon="person-circle-outline" label="Initiator" value={initiator ? initiator.name : (c.initiatorUID || c.claimantUID)} theme={theme} styles={styles} />
                                    {initiator && (
                                        <>
                                            {initiator.collegeId && <DetailRow icon="id-card-outline" label="College ID" value={initiator.collegeId} theme={theme} styles={styles} />}
                                            {initiator.email && <DetailRow icon="mail-outline" label="Email" value={initiator.email} theme={theme} styles={styles} />}
                                            {initiator.phone && <DetailRow icon="call-outline" label="Phone" value={initiator.phone} theme={theme} styles={styles} />}
                                        </>
                                    )}
                                </View>

                                <DetailRow icon="information-circle-outline" label="Status" value={c.status?.toUpperCase() || 'UNKNOWN'} theme={theme} accent={theme.primary} styles={styles} />
                                {c.description && (
                                    <DetailRow icon="chatbox-ellipses-outline" label="Description / Links" value={c.description} theme={theme} styles={styles} />
                                )}
                                {c.images?.length > 0 && (
                                    <View style={{ marginTop: 8 }}>
                                        <Text style={styles.detailLabel}>Claim Images ({c.images.length})</Text>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
                                            {c.images.map((img, idx) => (
                                                <Image key={idx} source={{ uri: img }} style={styles.smallClaimImage} resizeMode="cover" />
                                            ))}
                                        </ScrollView>
                                    </View>
                                )}

                                {c.status === 'accepted' && c.messages && c.messages.length > 0 && (
                                    <View style={{ marginTop: 15 }}>
                                        <Text style={[styles.detailLabel, { color: theme.primary }]}>Chat History ({c.messages.length} messages)</Text>
                                        <View style={{ backgroundColor: theme.background, borderRadius: 10, padding: 12, borderWidth: 1, borderColor: theme.border, marginTop: 8, gap: 10 }}>
                                            {c.messages.map((m, idx) => {
                                                const isInitiator = m.senderUID === c.initiatorUID || m.senderUID === c.claimantUID;
                                                const sender = usersDict[m.senderUID];
                                                const senderName = sender ? sender.name : (isInitiator ? 'Claimer' : 'Reporter');
                                                return (
                                                    <View key={idx}>
                                                        <Text style={{ fontSize: 11, fontWeight: '800', color: isInitiator ? theme.warning : theme.success, marginBottom: 2 }}>{senderName}</Text>
                                                        <Text style={{ fontSize: 13, color: theme.textPrimary }}>{m.text}</Text>
                                                    </View>
                                                )
                                            })}
                                        </View>
                                    </View>
                                )}
                            </View>
                        )
                    })}
                </>
            )}
        </ScrollView>
    )
}

export default CaseDetailModal;
