import { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../config/firebase';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    sendEmailVerification,
    sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

// Allowed college domains → auto-assigned roles
const ALLOWED_DOMAINS = {
    'cuchd.in': 'student',
    'cumail.in': 'faculty',
};

export const AuthProvider = ({ children }) => {
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let unsubProfile = null;
        const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // To support Admin bypass, we MUST check the role even if not verified yet.
                const docRef = doc(db, 'users', firebaseUser.uid);
                
                // Listen for real-time profile changes
                unsubProfile = onSnapshot(docRef, async (docSnap) => {
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        console.log("SNAPSHOT FETCHED PROFILE:", data);
                        console.log("SNAPSHOT RAW ROLE VALUE:", data.role);
                        const isAdmin = data.role?.trim().toLowerCase() === 'admin';
                        
                        if (firebaseUser.emailVerified || isAdmin) {
                            setUserProfile({ uid: firebaseUser.uid, email: firebaseUser.email, ...data });

                            // Push Notification Setup (non-blocking)
                            import('../services/pushService').then(async ({ registerForPushNotificationsAsync }) => {
                                const token = await registerForPushNotificationsAsync();
                                if (token && data.expoPushToken !== token) {
                                    updateDoc(docRef, { expoPushToken: token }).catch(e => console.log("Push update err", e));
                                }
                            }).catch(() => {});
                        } else {
                            // Signed in but not verified
                            setUserProfile(null);
                        }
                    } else {
                        // Profile missing cleanup - ALWAYS unsubscribe before signing out
                        if (unsubProfile) unsubProfile();
                        await signOut(auth);
                        setUserProfile(null);
                    }
                    setLoading(false); // ALWAYS release loading after profile check
                }, (err) => {
                    console.error("Profile listener error:", err);
                    setLoading(false);
                });
            } else {
                if (unsubProfile) {
                    unsubProfile();
                    unsubProfile = null;
                }
                setUserProfile(null);
                setLoading(false);
            }
        });

        // SAFETY TIMEOUT: Never let the app hang on loading for more than 6 seconds
        const timeout = setTimeout(() => {
            setLoading(prev => {
                if (prev) console.warn("Auth check timed out - forcing load finish");
                return false;
            });
        }, 6000);

        return () => {
            unsubAuth();
            if (unsubProfile) unsubProfile();
            clearTimeout(timeout);
        };
    }, []);

    // ── Sign Up ───────────────────────────────────────────────────────────────
    // Creates account, saves profile, sends verification email.
    // Does NOT sign out — signup.jsx polls for verification then calls logout().
    const signup = async (email, password, name, extraData = {}) => {
        const domain = email.split('@')[1];
        const role = ALLOWED_DOMAINS[domain] || 'student';

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const newProfile = {
            name,
            role,
            department: extraData.department || '',
            collegeId: extraData.collegeId || '',
            createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'users', user.uid), newProfile);

        // Send verification email to the college address
        await sendEmailVerification(user);
        // ⚠️ Do NOT sign out here
    };

    // ── Poll for email verification ───────────────────────────────────────────
    // Reloads the Firebase user from the server and returns emailVerified.
    const checkEmailVerified = async () => {
        if (!auth.currentUser) return false;
        await auth.currentUser.reload();
        
        if (auth.currentUser.emailVerified && !userProfile) {
            try {
                const docRef = doc(db, 'users', auth.currentUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setUserProfile({ uid: auth.currentUser.uid, email: auth.currentUser.email, ...docSnap.data() });
                } else {
                    setUserProfile({ uid: auth.currentUser.uid, email: auth.currentUser.email, name: auth.currentUser.displayName || 'User', role: 'student', department: '', collegeId: '' });
                }
            } catch (e) {
                console.error('Error fetching user data after verification:', e);
            }
        }
        
        return auth.currentUser.emailVerified;
    };

    // ── Sign In ───────────────────────────────────────────────────────────────
    // Logs in with email+password, but only allows access if the email is verified (unless admin).
    const login = async (email, password) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Fetch user profile immediately to check role.
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        const profile = docSnap.exists() ? docSnap.data() : null;
        console.log("LOGIN FETCHED PROFILE:", profile);
        console.log("LOGIN RAW ROLE VALUE:", profile?.role);
        const isAdmin = profile?.role?.trim().toLowerCase() === 'admin';

        if (!user.emailVerified && !isAdmin) {
            await signOut(auth); // don't let them in
            throw new Error('EMAIL_NOT_VERIFIED');
        }

        if (profile) {
            setUserProfile({ uid: user.uid, email: user.email, ...profile });
        } else {
            setUserProfile({ uid: user.uid, email: user.email, name: user.displayName || 'User', role: 'student', department: '', collegeId: '' });
        }

        return user;
    };

    const resendVerificationEmail = async (email, password) => {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        await signOut(auth);
    };

    // ── Forgot Password ───────────────────────────────────────────────────────
    const resetPassword = async (email) => {
        await sendPasswordResetEmail(auth, email);
    };

    // ── Sign Out ──────────────────────────────────────────────────────────────
    const logout = async () => {
        await signOut(auth);
        setUserProfile(null);
    };

    const updatePrivacySettings = async (hideUid) => {
        try {
            if (userProfile?.uid) {
                await updateDoc(doc(db, 'users', userProfile.uid), { hideUid });
                setUserProfile(prev => ({ ...prev, hideUid }));
            }
        } catch (e) {
            console.error('Error updating privacy:', e);
        }
    };

    const updateMatchAlertsSettings = async (matchAlerts) => {
        try {
            if (userProfile?.uid) {
                await updateDoc(doc(db, 'users', userProfile.uid), { matchAlerts });
                setUserProfile(prev => ({ ...prev, matchAlerts }));
            }
        } catch (e) {
            console.error('Error updating match alerts:', e);
        }
    };

    return (
        <AuthContext.Provider value={{
            currentUser: userProfile,
            login,
            signup,
            resetPassword,
            logout,
            checkEmailVerified,
            resendVerificationEmail,
            loading,
            updatePrivacySettings,
            updateMatchAlertsSettings,
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
