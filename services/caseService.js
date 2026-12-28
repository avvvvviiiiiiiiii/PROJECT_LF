import { db } from '../config/firebase'
import { doc, setDoc, updateDoc } from 'firebase/firestore'

/**
 * Human-readable ID generator
 * @param {string} prefix - LI for Lost Item, FI for Found Item
 */
export const makeEasyId = (prefix) => {
    const num = Math.floor(100000 + Math.random() * 900000)
    return `${prefix}-${num}`
}

/**
 * Adds a new lost or found case to Firestore.
 * Follows the "Strict 12" schema as defined in documentation.
 */
export const addCase = async (item) => {
    const collectionName = item.type === 'lost' ? 'lost_items' : 'found_items'
    const newId = makeEasyId(item.type === 'lost' ? 'LI' : 'FI')
    const timestamp = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

    const strictDoc = {
        reporterName: item.reporterName || 'Anonymous',
        collegeId: item.collegeId || 'anonymous',
        hideUid: item.hideUid || false,
        reporterUID: item.reported_by || item.reporterUID || 'anonymous',
        role: item.role || 'student',
        item_name: item.item_name,
        category: item.category,
        location: item.location,
        description: item.description,
        itemDate: item.lostOn || item.foundOn || item.itemDate || timestamp,
        reportDate: timestamp,
        itemImages: item.itemImages || item.proofImages || item.foundPhotos || [],
        itemMeta: item.tip || item.extra || item.itemMeta || null,
        
        // System Fields
        id: newId,
        status: 'open',
        type: item.type
    }

    try {
        await setDoc(doc(db, collectionName, newId), strictDoc)
        return { success: true, id: newId }
    } catch (e) {
        console.error('Error adding case:', e)
        return { error: e.message }
    }
}

/**
 * Privacy Masking Logic
 * Strips sensitive fields from a case based on user involvement.
 */
export const maskCaseForUser = (c, user, allClaims = [], linkedPairs = [], allCases = []) => {
    if (!c || !user) return null
    const isAdmin = user.role === 'admin'
    const isOwner = (c.reported_by === user.uid) || (c.found_by === user.uid) || (c.reporterUID === user.uid)

    const isAcceptedClaimant = allClaims.some(cl =>
        cl.caseId === c.id &&
        (cl.initiatorUID === user.uid || cl.claimantUID === user.uid) &&
        ['accepted', 'handed_over', 'disputed'].includes(cl.status)
    )
    const isClaimant = allClaims.some(cl =>
        cl.caseId === c.id &&
        (cl.initiatorUID === user.uid || cl.claimantUID === user.uid)
    )
    const isLinkedPartner = linkedPairs.some(p => {
         const partnerId = p.lostId === c.id ? p.foundId : (p.foundId === c.id ? p.lostId : null)
         if (!partnerId) return false
         const partner = allCases.find(o => o.id === partnerId)
         return partner && (partner.reported_by === user.uid || partner.found_by === user.uid || partner.reporterUID === user.uid)
    })

    const isInvolved = isOwner || isAdmin || isAcceptedClaimant || isLinkedPartner || isClaimant

    const hasAcceptedClaim = allClaims.some(cl => cl.caseId === c.id && cl.status === 'accepted')
    const isAwaiting = !!c.awaitingConfirmation

    if ((hasAcceptedClaim || isAwaiting) && !isInvolved) return null
    if (isInvolved) return c

    // Mask sensitive fields
    const masked = { ...c }

    if (masked.hideUid) {
        masked.collegeId = 'Hidden'
    }
    delete masked.awaitingConfirmation
    delete masked.reporterUID
    delete masked.finderUID
    delete masked.reported_by
    delete masked.found_by

    if (c.type === 'lost') {
        delete masked.foundPhoto
    }

    return masked
}
