import { db } from '../config/firebase'
import { doc, setDoc, writeBatch, deleteField } from 'firebase/firestore'
import { makeEasyId } from './caseService'

/**
 * Links two cases together (Lost ID + Found ID)
 */
export const linkCases = async (lostId, foundId, linkedPairs = []) => {
    const alreadyLinked = linkedPairs.some(p => 
        p.lostId === lostId || p.foundId === lostId || 
        p.lostId === foundId || p.foundId === foundId
    )
    
    if (!alreadyLinked) {
        const pairId = makeEasyId('LNK')
        try {
            await setDoc(doc(db, 'linkedPairs', pairId), { lostId, foundId })
            return { success: true, id: pairId }
        } catch (e) {
            console.error('Error linking cases:', e)
            return { error: e.message }
        }
    }
    return { error: 'One or both cases are already linked.' }
}

/**
 * Initiates the closure process for a case and its linked partner.
 */
export const initiateClose = async (caseId, data, allCases, linkedPairs, claims) => {
    const target = allCases.find(c => c.id === caseId)
    if (!target) return { error: 'Case not found' }

    const type = data.type || target.type
    const coll = type === 'lost' ? 'lost_items' : 'found_items'
    
    const cleanData = Object.fromEntries(
        Object.entries({ ...data }).filter(([_, v]) => v !== undefined)
    )

    const batch = writeBatch(db)
    batch.update(doc(db, coll, caseId), { awaitingConfirmation: cleanData })

    // Find partner
    let partnerId = null
    const pair = linkedPairs.find(p => p.lostId === caseId || p.foundId === caseId)
    if (pair) {
        partnerId = pair.lostId === caseId ? pair.foundId : pair.lostId
    } else {
        const relatedClaim = claims.find(cl => (cl.caseId === caseId || cl.linkedCaseId === caseId) && cl.status === 'accepted' && cl.linkedCaseId)
        if (relatedClaim) {
            partnerId = relatedClaim.caseId === caseId ? relatedClaim.linkedCaseId : relatedClaim.caseId
        }
    }

    if (partnerId) {
        const partner = allCases.find(c => c.id === partnerId)
        if (partner) {
            const partnerColl = partner.type === 'lost' ? 'lost_items' : 'found_items'
            batch.update(doc(db, partnerColl, partnerId), { awaitingConfirmation: cleanData })
        }
    }

    try {
        await batch.commit()
        return { success: true }
    } catch (e) {
        console.error('Error initiating close:', e)
        return { error: e.message }
    }
}

/**
 * Cancels a pending closure request.
 */
export const cancelClosure = async (caseId, allCases, linkedPairs, claims) => {
    const target = allCases.find(c => c.id === caseId)
    if (!target) return { error: 'Case not found' }

    const coll = target.type === 'lost' ? 'lost_items' : 'found_items'
    const batch = writeBatch(db)
    batch.update(doc(db, coll, caseId), { awaitingConfirmation: null })

    // Sync cancel to linked partner if exists
    let partnerId = null
    const pair = linkedPairs.find(p => p.lostId === caseId || p.foundId === caseId)
    if (pair) {
        partnerId = pair.lostId === caseId ? pair.foundId : pair.lostId
    } else {
        const relatedClaim = claims.find(cl => (cl.caseId === caseId || cl.linkedCaseId === caseId) && cl.status === 'accepted' && cl.linkedCaseId)
        if (relatedClaim) {
            partnerId = relatedClaim.caseId === caseId ? relatedClaim.linkedCaseId : relatedClaim.caseId
        }
    }

    if (partnerId) {
        const partner = allCases.find(c => c.id === partnerId)
        if (partner) {
            const partnerColl = partner.type === 'lost' ? 'lost_items' : 'found_items'
            batch.update(doc(db, partnerColl, partnerId), { awaitingConfirmation: null })
        }
    }

    try {
        await batch.commit()
        return { success: true }
    } catch (e) {
        console.error('Error cancelling closure:', e)
        return { error: e.message }
    }
}

/**
 * Finalizes the closure, updates statuses, and cleans up legacy fields atomically.
 */
export const finalizeClose = async (caseId, closedWith, allCases, linkedPairs, claims, finalHandoverProof) => {
    const timestamp = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    const batch = writeBatch(db)
    
    const target = allCases.find(c => c.id === caseId)
    if (!target) return { error: 'Target case not found' }

    // Resolve Partner ID
    const pair = linkedPairs.find(p => p.lostId === caseId || p.foundId === caseId)
    let partnerId = pair ? (pair.lostId === caseId ? pair.foundId : pair.lostId) : null
    
    if (!partnerId) {
        const acceptedClaim = claims.find(cl => (cl.caseId === caseId || cl.linkedCaseId === caseId) && cl.status === 'accepted' && cl.linkedCaseId)
        if (acceptedClaim) {
            partnerId = acceptedClaim.caseId === caseId ? acceptedClaim.linkedCaseId : acceptedClaim.caseId
        }
    }

    const partner = partnerId ? allCases.find(c => c.id === partnerId) : null
    const winningClaimId = target.awaitingConfirmation?.claimId
    const winningClaim = claims.find(cl => cl.id === winningClaimId)
    const claimCounterpart = winningClaim ? (winningClaim.ownerUID || winningClaim.founderUID || winningClaim.initiatorUID || winningClaim.claimantUID) : null

    // Determine Owner and Finder UIDs
    const ownerUID = 
        (target.type === 'lost' ? (target.reporterUID || target.reported_by) : null) ||
        (partner?.type === 'lost' ? (partner.reporterUID || partner.reported_by) : null) ||
        (target.type === 'found' ? claimCounterpart : null)

    const finderUID = 
        (target.type === 'found' ? (target.reporterUID || target.reported_by || target.found_by) : null) ||
        (partner?.type === 'found' ? (partner.reporterUID || partner.reported_by || partner.found_by) : null) ||
        (target.type === 'lost' ? claimCounterpart : null)

    const firstHandoverProof = target.awaitingConfirmation?.proofImage
    const handoverProofs = []
    if (firstHandoverProof) handoverProofs.push(firstHandoverProof)
    if (finalHandoverProof) handoverProofs.push(finalHandoverProof)

    const updateData = {
        status: 'closed',
        closedOn: timestamp,
        closedWith,
        finderUID,
        ownerUID,
        partnerCaseId: partnerId || null,
        awaitingConfirmation: deleteField(),
        handoverProofs: handoverProofs.length > 0 ? handoverProofs : deleteField(),
        // Cleanup legacy
        reported_by: deleteField(),
        found_by: deleteField(),
        lostOn: deleteField(),
        foundOn: deleteField(),
        date_reported: deleteField(),
        proofImages: deleteField(),
        foundPhotos: deleteField()
    }

    batch.update(doc(db, target.type === 'lost' ? 'lost_items' : 'found_items', caseId), updateData)
    if (partner) {
        batch.update(doc(db, partner.type === 'lost' ? 'lost_items' : 'found_items', partnerId), updateData)
    }

    // Update related claims
    claims.forEach(cl => {
        if (cl.caseId === caseId || (partnerId && cl.caseId === partnerId) || cl.linkedCaseId === caseId || (partnerId && cl.linkedCaseId === partnerId)) {
            const claimRef = doc(db, 'claims', cl.id)
            if (cl.id === winningClaimId) {
                batch.update(claimRef, { status: 'handed_over' })
            } else if (cl.status === 'pending' || cl.status === 'accepted') {
                batch.update(claimRef, { status: 'closed_elsewhere' })
            }
        }
    })

    if (pair) {
        batch.delete(doc(db, 'linkedPairs', pair.id))
    }

    try {
        await batch.commit()
        return { success: true }
    } catch (e) {
        console.error('Error finalizing close:', e)
        return { error: e.message }
    }
}
