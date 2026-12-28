import { createContext, useContext, useState, useEffect } from 'react'
import { db } from '../config/firebase'
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore'
import { useAuth } from './AuthContext'

const NotificationContext = createContext()

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([])
    const { currentUser } = useAuth()

    useEffect(() => {
        if (!currentUser) {
            setNotifications([])
            return
        }

        // Listen only to notifications for the current user to minimize reads
        const q = query(collection(db, 'notifications'), where('recipientUID', '==', currentUser.uid))
        const unsub = onSnapshot(q, (snapshot) => {
            const notifs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
            // Sort locally to avoid needing immediate composite indexes
            notifs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            setNotifications(notifs)
        }, (err) => {
            console.error("Notification listener error:", err);
        })

        return () => unsub()
    }, [currentUser])

    const addNotification = async (notif) => {
        // --- Deduplication Logic ---
        // If this notification is tied to a specific case, check for existing alerts from the same sender
        if (notif.caseId && notif.senderUID && notif.recipientUID) {
            const existing = notifications.find(n => 
                n.caseId === notif.caseId && 
                n.senderUID === notif.senderUID && 
                n.recipientUID === notif.recipientUID &&
                (n.type === 'finder_match' || n.type === 'owner_claim')
            )

            if (existing) {
                // Scenario 1: Upgrade Generic Match to Specific Claim (with proof)
                if (notif.claimId && !existing.claimId) {
                    try { await deleteDoc(doc(db, 'notifications', existing.id)) } catch (e) {}
                } 
                // Scenario 2: Ignore Generic Match if Specific Claim already exists
                else if (!notif.claimId && existing.claimId) {
                    return // Silent drop
                }
                // Scenario 3: Update if claimId is same but something else changed (safety)
                else if (notif.type === existing.type && notif.claimId === existing.claimId && notif.timestamp !== existing.timestamp) {
                    // Update timestamp to bubble up
                    try { await updateDoc(doc(db, 'notifications', existing.id), { timestamp: new Date().toISOString(), read: false }) } catch(e){}
                    return
                }
            }
        }

        // Sanitize object: remove any undefined fields that Firestore doesn't like
        const sanitizedNotif = Object.fromEntries(
            Object.entries(notif).filter(([_, v]) => v !== undefined)
        )

        // NFPF = Notification From Person who Found (finder sends match)
        // NFPL = Notification From Person who Lost (owner sends claim)
        const num = Math.floor(100000 + Math.random() * 900000)
        let prefix = 'NOT'
        if (notif.prefixOverride) {
            prefix = notif.prefixOverride
        } else if (notif.type === 'finder_match') {
            prefix = (notif.claimId === null || notif.claimId === undefined) ? 'AUTO-NFPF' : 'NFPF'
        } else if (notif.type === 'owner_claim') {
            prefix = 'NFPL'
        }
        const id = `${prefix}-${num}`
        const newNotif = {
            ...sanitizedNotif,
            id,
            timestamp: new Date().toISOString(),
            read: false
        }
        try {
            await setDoc(doc(db, 'notifications', id), newNotif)

            // Make it buzz their phone! (External Push Notification)
            if (sanitizedNotif.recipientUID) {
                import('../services/pushService').then(async ({ sendPushNotification }) => {
                    import('firebase/firestore').then(async ({ getDoc, doc }) => {
                        const userSnap = await getDoc(doc(db, 'users', sanitizedNotif.recipientUID));
                        if (userSnap.exists() && userSnap.data().expoPushToken) {
                            const userData = userSnap.data();

                            if (notif.type === 'finder_match' && userData.matchAlerts === false) {
                                return; // user opted out of match alerts
                            }
                            
                            let pushTitle = 'New Notification';
                            let pushBody = 'You have a new update related to your report.';
                            
                            if (notif.type === 'finder_match') {
                                pushTitle = 'Match Found! 🔍';
                                pushBody = `Someone may have found your ${notif.itemTitle || 'item'}.`;
                            } else if (notif.type === 'owner_claim') {
                                pushTitle = 'Item Claimed! 📬';
                                pushBody = `Someone is requesting handover for the ${notif.itemTitle || 'item'} you found.`;
                            } else if (notif.type === 'claim_accepted') {
                                pushTitle = 'Claim Accepted ✅';
                                pushBody = `Your handover request was accepted for ${notif.itemTitle}. Chat is open.`;
                            } else if (notif.type === 'chat_message') {
                                pushTitle = `Message from ${notif.senderName || 'user'}`;
                                pushBody = notif.message || notif.text || 'Tap to reply.';
                            }

                            await sendPushNotification(userSnap.data().expoPushToken, pushTitle, pushBody, { url: '/(dashboard)/notifications' });
                        }
                    });
                }).catch(e => console.error("Error triggering push:", e));
            }
        } catch (e) {
            console.error("Error adding notification:", e)
        }
    }

    const markRead = async (id) => {
        try {
            await updateDoc(doc(db, 'notifications', id), { read: true })
        } catch (e) {
            console.error(e)
        }
    }

    const markAllRead = async (userUID) => {
        const batch = writeBatch(db)
        let count = 0
        notifications.forEach(n => {
            if (n.recipientUID === userUID && !n.read) {
                batch.update(doc(db, 'notifications', n.id), { read: true })
                count++
            }
        })
        if (count > 0) {
            try {
                await batch.commit()
            } catch (e) {
                console.error(e)
            }
        }
    }

    const clearAll = async (userUID) => {
        const batch = writeBatch(db)
        let count = 0
        notifications.forEach(n => {
            if (n.recipientUID === userUID) {
                batch.delete(doc(db, 'notifications', n.id))
                count++
            }
        })
        if (count > 0) {
            try {
                await batch.commit()
            } catch (e) {
                console.error(e)
            }
        }
    }

    const getUnreadCount = (userUID) => {
        return notifications.filter(n => n.recipientUID === userUID && !n.read).length
    }

    return (
        <NotificationContext.Provider value={{
            notifications,
            addNotification,
            markRead,
            markAllRead,
            clearAll,
            getUnreadCount
        }}>
            {children}
        </NotificationContext.Provider>
    )
}

export const useNotifications = () => useContext(NotificationContext)
