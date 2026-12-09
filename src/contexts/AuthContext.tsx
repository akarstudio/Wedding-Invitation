import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AdminUserRecord } from '../types/wedding';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  adminChecking: boolean;
  isAdmin: boolean;
  adminRecord: AdminUserRecord | null;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshAdminStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const BOOTSTRAP_OWNER_EMAIL = 'abrar.noceng@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRecord, setAdminRecord] = useState<AdminUserRecord | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const verifyAdminAccess = useCallback(async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      setAdminRecord(null);
      setAdminChecking(false);
      return;
    }

    setAdminChecking(true);
    setAuthError(null);

    try {
      if (!currentUser.emailVerified) {
        setIsAdmin(false);
        setAdminRecord(null);
        setAuthError('Your Google account email is not verified.');
        return;
      }

      const adminDocRef = doc(db, 'admins', currentUser.uid);
      let snap;
      try {
        snap = await getDoc(adminDocRef);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `admins/${currentUser.uid}`);
      }

      if (snap && snap.exists()) {
        const data = snap.data() as AdminUserRecord;
        setAdminRecord(data);
        setIsAdmin(data.role === 'admin');
        return;
      }

      // Initial admin bootstrap: if verified runtime owner signs in for the first time,
      // persist their trusted admins/{uid} record in Firestore (protected by firestore.rules).
      if (currentUser.email?.toLowerCase() === BOOTSTRAP_OWNER_EMAIL) {
        const newAdminPayload = {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || 'Wedding Way Administrator',
          role: 'admin' as const,
          addedBy: currentUser.uid,
          createdAt: serverTimestamp(),
        };
        try {
          await setDoc(adminDocRef, newAdminPayload);
          const createdSnap = await getDoc(adminDocRef);
          if (createdSnap.exists()) {
            setAdminRecord(createdSnap.data() as AdminUserRecord);
          }
          setIsAdmin(true);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `admins/${currentUser.uid}`);
        }
        return;
      }

      // Any other authenticated user without an admins/{uid} document is strictly unauthorized
      setIsAdmin(false);
      setAdminRecord(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to verify administrator privileges.';
      setAuthError(
        msg.includes('permission') || msg.includes('PERMISSION_DENIED')
          ? 'Administrator access denied by database security rules.'
          : 'Unable to verify administrator privileges. Please check your connection.'
      );
      setIsAdmin(false);
      setAdminRecord(null);
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      void verifyAdminAccess(firebaseUser);
    });
    return unsubscribe;
  }, [verifyAdminAccess]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Sign-in was cancelled before completion.');
      } else if (message.includes('popup-blocked')) {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
      } else {
        setAuthError('Google Sign-In could not be completed. Please try again.');
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setIsAdmin(false);
    setAdminRecord(null);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    await verifyAdminAccess(auth.currentUser);
  }, [verifyAdminAccess]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        adminChecking,
        isAdmin,
        adminRecord,
        authError,
        signInWithGoogle,
        signOutUser,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
