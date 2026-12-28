import { db } from '../config/firebase'
import { doc, setDoc, updateDoc } from 'firebase/firestore'
import { makeEasyId } from './caseService'

/**
 * Adds a claim (link request) for a case.
 */
export const addClaim = async (claim, user, allClaims = [], allCases = []) => {
    if (!user || (claim.ownerUID !== user.uid && claim.founderUID !== user.uid)) {
        return { error: 'Security Error: Identity mismatch.' }
    }

    const isIdLocked = (id) => {
        if (!id) return false
        return allClaims.some(cl => (cl.caseId === id || cl.linkedCaseId === id) && cl.status === 'accepted')
    }

    if (isIdLocked(claim.caseId) || isIdLocked(claim.linkedCaseId)) {
        return { error: 'This report is already actively linked and in handover with another user.' }
    }

    const existingClaim = allClaims.find(cl =>
        cl.caseId === claim.caseId &&
        (cl.ownerUID === user.uid || cl.founderUID === user.uid || cl.initiatorUID === user.uid || cl.claimantUID === user.uid)
    )
    if (existingClaim) {
        return { error: 'You have already sent a link request for this item.' }
    }

    const claimPrefix = claim.type === 'lost_matched_found' ? 'LC' : 'FC'
    const newId = makeEasyId(claimPrefix)
    
    const targetCase = allCases.find(c => c.id === claim.caseId)
    let resolvedClaim = { ...claim, initiatorUID: user.uid }

    if (targetCase) {
        const caseReporterUID = targetCase.reported_by || targetCase.reporterUID || targetCase.found_by
        const caseReporterName = targetCase.reporterName
        const caseCollegeId = targetCase.collegeId

        if (claim.type === 'found_matched_lost') {
            resolvedClaim.ownerUID = caseReporterUID
            resolvedClaim.ownerName = caseReporterName
            resolvedClaim.ownerCollegeId = caseCollegeId
            resolvedClaim.founderUID = user.uid
            resolvedClaim.founderName = user.name
            resolvedClaim.founderCollegeId = user.collegeId
        } else {
            resolvedClaim.founderUID = caseReporterUID
            resolvedClaim.founderName = caseReporterName
            resolvedClaim.founderCollegeId = caseCollegeId
            resolvedClaim.ownerUID = user.uid
            resolvedClaim.ownerName = user.name
            resolvedClaim.ownerCollegeId = user.collegeId
        }
    }

    const cleanClaim = Object.fromEntries(
        Object.entries(resolvedClaim).filter(([_, v]) => v !== undefined)
    )

    const newClaimDoc = {
        ...cleanClaim,
        id: newId,
        messages: [],
        status: 'pending',
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    }

    try {
        await setDoc(doc(db, 'claims', newId), newClaimDoc)
        return newClaimDoc
    } catch (e) {
        return { error: e.message }
    }
}

export const updateClaimStatus = async (claimId, status, extra = {}) => {
    try {
        await updateDoc(doc(db, 'claims', claimId), { status, ...extra })
        return { success: true }
    } catch (e) {
        console.error('Error updating claim status:', e)
        return { error: e.message }
    }
}

export const addChatMessage = async (claimId, messages, msg) => {
    const updatedMessages = [...(messages || []), { ...msg, id: makeEasyId('MSG'), timestamp: new Date().toISOString() }]
    try {
        await updateDoc(doc(db, 'claims', claimId), { messages: updatedMessages })
        return { success: true }
    } catch (e) {
        console.error('Error adding chat message:', e)
        return { error: e.message }
    }
}
