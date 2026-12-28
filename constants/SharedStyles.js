/**
 * SharedStyles.js
 * ───────────────
 * Common StyleSheet definitions reused across home.jsx, found.jsx and lost.jsx.
 * All values here are layout-only (no theme colours).
 * Colour-dependent properties are still applied inline at the call site:
 *   style={[S.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
 */
import { StyleSheet, Platform } from 'react-native'

const S = StyleSheet.create({

    // ── Shadows & Depth ────────────────────────────────────────────────────────
    shadowSm: {
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 3 },
            android: { elevation: 2 },
        })
    },
    shadowMd: {
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8 },
            android: { elevation: 5 },
        })
    },
    shadowLg: {
        ...Platform.select({
            ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 20 },
            android: { elevation: 10 },
        })
    },

    // ── Scroll container ───────────────────────────────────────────────────────
    container: {
        padding: 16,
        paddingBottom: 40,
        gap: 16,
    },

    // ── Card ───────────────────────────────────────────────────────────────────
    card: {
        borderRadius: 25,
        borderWidth: 2,
        padding: 16,
        marginBottom: 12,
    },
    glassCard: {
        borderRadius: 25,
        borderWidth: 2.5,
        padding: 16,
        marginBottom: 12,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 6,
    },
    cardDate: {
        fontSize: 11,
        marginLeft: 'auto',
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 6,
    },

    // ── Badge ──────────────────────────────────────────────────────────────────
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 20,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.4,
    },

    // ── Info rows (location / specs inside cards) ──────────────────────────────
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 4,
    },
    infoText: {
        fontSize: 12,
        flex: 1,
    },

    // ── Step card (search screens) ────────────────────────────────────────────
    stepCard: {
        borderRadius: 16,
        borderWidth: 2,
        padding: 16,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
    },
    stepNum: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepNumText: {
        color: '#000',
        fontWeight: '800',
        fontSize: 14,
    },
    stepTitle: {
        fontSize: 15,
        fontWeight: '700',
        flex: 1,
    },
    stepDesc: {
        fontSize: 13,
        lineHeight: 18,
        marginBottom: 14,
    },

    // ── Form ──────────────────────────────────────────────────────────────────
    fieldLabel: {
        fontSize: 13,
        fontWeight: '800',
        marginBottom: 8,
        letterSpacing: 0.3,
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 20,
        borderWidth: 2.5,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    input: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 8,
    },
    resultLabel: {
        fontSize: 13,
        fontWeight: '500',
        marginBottom: 8,
    },

    // ── Search / action buttons ───────────────────────────────────────────────
    searchBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 15,
        borderRadius: 16,
        marginTop: 4,
    },
    searchBtnText: {
        color: '#000',
        fontWeight: '700',
        fontSize: 14,
    },
    reportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 13,
        borderRadius: 12,
    },
    closeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 8,
    },
    cancelBtn: {
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#000',
        marginTop: 10,
    },
    cancelText: {
        fontSize: 14,
        fontWeight: '600',
    },

    // ── No-match / empty state ────────────────────────────────────────────────
    noMatchBox: {
        borderRadius: 14,
        borderWidth: 1,
        padding: 24,
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    noMatchTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    noMatchSub: {
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 18,
    },

    // ── Modal base ─────────────────────────────────────────────────────────────
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'flex-end',
    },
    modalCard: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: 40,
        borderWidth: 2,
        borderColor: '#000',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 16,
    },
    modalInstr: {
        fontSize: 13,
        lineHeight: 20,
        marginBottom: 16,
    },

    // ── Safety warning banner ─────────────────────────────────────────────────
    safetyBanner: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 16,
        gap: 6,
    },
    safetyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    safetyTitle: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1,
    },
    safetyText: {
        fontSize: 11,
        lineHeight: 16,
    },

    // ── Claim / proof image grid ──────────────────────────────────────────────
    claimImageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 10,
    },
    imagePreviewWrapper: {
        width: 80,
        height: 80,
        borderRadius: 10,
        position: 'relative',
    },
    smallPreview: {
        width: '100%',
        height: '100%',
        borderRadius: 10,
    },
    removeImgBtn: {
        position: 'absolute',
        top: -4,
        right: -4,
        zIndex: 10,
    },
    uploadSmallBtn: {
        width: 80,
        height: 80,
        borderRadius: 10,
        borderWidth: 2,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // ── Gallery / Camera upload row ───────────────────────────────────────────
    uploadRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 10,
    },
    uploadPickBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#000',
    },
    uploadPickText: {
        fontSize: 13,
        fontWeight: '800',
    },

    // ── Full-width image preview ──────────────────────────────────────────────
    previewImage: {
        width: '100%',
        height: 160,
        borderRadius: 10,
        marginBottom: 6,
    },
    removeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 6,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 10,
        marginBottom: 10,
    },

    // ── Fraud hint box ────────────────────────────────────────────────────────
    fraudHintBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 8,
    },
    fraudHintText: {
        fontSize: 12,
        flex: 1,
        lineHeight: 16,
    },

    // ── Category picker dropdown ──────────────────────────────────────────────
    catChip: {
        borderRadius: 20,
        borderWidth: 1,
        paddingHorizontal: 14,
        paddingVertical: 7,
        marginRight: 8,
    },
    catChipText: {
        fontSize: 13,
        fontWeight: '600',
    },

    // ── Finder / reporter info box inside result cards ────────────────────────
    finderBox: {
        borderRadius: 10,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 8,
        gap: 5,
        marginTop: 8,
    },
    finderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    finderLabel: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginBottom: 2,
    },
    finderName: {
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    finderDetail: {
        fontSize: 12,
        flex: 1,
    },
})

export default S
