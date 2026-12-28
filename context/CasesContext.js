import { createContext, useContext, useState, useEffect } from 'react'
import { db } from '../config/firebase'
import { collection, onSnapshot } from 'firebase/firestore'
import * as caseService from '../services/caseService'
import * as claimService from '../services/claimService'
import * as linkService from '../services/linkService'

const CasesContext = createContext()

export const CasesProvider = ({ children }) => {
    const [openLost, setOpenLost] = useState([])
    const [closedLost, setClosedLost] = useState([])
    const [openFound, setOpenFound] = useState([])
    const [closedFound, setClosedFound] = useState([])
    const [linkedPairs, setLinkedPairs] = useState([])
    const [claims, setClaims] = useState([])

    const { currentUser } = require('./AuthContext').useAuth()

    useEffect(() => {
        if (!currentUser) return;

        const unsubLost = onSnapshot(collection(db, 'lost_items'), (snapshot) => {
            const items = snapshot.docs.map(d => ({ id: d.id, ...d.data(), type: 'lost' }))
            setOpenLost(items.filter(c => c.status === 'open' || c.status === 'awaiting_closure'))
            setClosedLost(items.filter(c => c.status === 'closed'))
        }, (err) => console.error("Lost items listener error:", err))

        const unsubFound = onSnapshot(collection(db, 'found_items'), (snapshot) => {
            const items = snapshot.docs.map(d => ({ id: d.id, ...d.data(), type: 'found' }))
            setOpenFound(items.filter(c => c.status === 'open' || c.status === 'awaiting_closure'))
            setClosedFound(items.filter(c => c.status === 'closed'))
        }, (err) => console.error("Found items listener error:", err))

        const unsubClaims = onSnapshot(collection(db, 'claims'), (snapshot) => {
            setClaims(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
        }, (err) => console.error("Claims listener error:", err))

        const unsubPairs = onSnapshot(collection(db, 'linkedPairs'), (snapshot) => {
            setLinkedPairs(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
        }, (err) => console.error("Pairs listener error:", err))

        return () => { unsubLost(); unsubFound(); unsubClaims(); unsubPairs(); }
    }, [currentUser])

    const allCases = [...openLost, ...openFound, ...closedLost, ...closedFound]

    // Service Wrappers
    const getVisibleCases = (cases, user) => 
        (cases || []).map(c => caseService.maskCaseForUser(c, user, claims, linkedPairs, allCases)).filter(Boolean)

    const addCase = (item) => caseService.addCase(item)

    const addClaim = (claim, user) => claimService.addClaim(claim, user, claims, allCases)

    const updateClaimStatus = (claimId, status, extra) => 
        claimService.updateClaimStatus(claimId, status, extra)

    const addChatMessage = (claimId, msg) => {
        const claim = claims.find(c => c.id === claimId)
        if (claim) return claimService.addChatMessage(claimId, claim.messages, msg)
    }

    const linkCases = (lostId, foundId) => linkService.linkCases(lostId, foundId, linkedPairs)

    const initiateClose = (caseId, data, forcedType) => 
        linkService.initiateClose(caseId, data, allCases, linkedPairs, claims)

    const cancelClosure = (caseId) => 
        linkService.cancelClosure(caseId, allCases, linkedPairs, claims)

    const closeCase = (caseId, closedWith, finalHandoverProof) => 
        linkService.finalizeClose(caseId, closedWith, allCases, linkedPairs, claims, finalHandoverProof)

    return (
        <CasesContext.Provider value={{
            openLost, closedLost, openFound, closedFound,
            openCases: [...openLost, ...openFound],
            closedCases: [...closedLost, ...closedFound],
            addCase, closeCase, linkCases, linkedPairs,
            claims, addClaim, updateClaimStatus, addChatMessage,
            initiateClose, cancelClosure, getVisibleCases
        }}>
            {children}
        </CasesContext.Provider>
    )
}

export const useCases = () => useContext(CasesContext)
