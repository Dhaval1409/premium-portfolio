'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  PRIMARY_ADMIN_EMAIL,
  testConnection,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

interface FirebaseAuthContextValue {
  user: User | null;
  authReady: boolean;
  checkingAdmin: boolean;
  isAdmin: boolean;
  allowedEmails: string[];
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveAllowedEmails: (emails: string[]) => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

export function FirebaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [allowedEmails, setAllowedEmails] = useState<string[]>([PRIMARY_ADMIN_EMAIL]);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        setIsAdmin(false);
        setAllowedEmails([PRIMARY_ADMIN_EMAIL]);
        setCheckingAdmin(false);
        return;
      }

      setCheckingAdmin(true);
      const email = (currentUser.email || '').toLowerCase();
      const verified = Boolean(currentUser.emailVerified);

      if (!verified || !email) {
        setIsAdmin(false);
        setCheckingAdmin(false);
        return;
      }

      const isPrimary = email === PRIMARY_ADMIN_EMAIL;

      try {
        const snap = await getDoc(doc(db, 'settings', 'access'));
        if (!active) return;

        if (snap.exists()) {
          const data = snap.data() as { allowedEmails?: unknown };
          const list = Array.isArray(data.allowedEmails)
            ? data.allowedEmails
                .filter((e): e is string => typeof e === 'string')
                .map((e) => e.toLowerCase())
            : [PRIMARY_ADMIN_EMAIL];

          const merged = Array.from(new Set([PRIMARY_ADMIN_EMAIL, ...list])).slice(0, 10);
          setAllowedEmails(merged);
          setIsAdmin(isPrimary || merged.includes(email));
        } else {
          setAllowedEmails([PRIMARY_ADMIN_EMAIL]);
          setIsAdmin(isPrimary);
        }
      } catch {
        if (!active) return;
        // Permission denied for non-admin users is expected; primary admin remains authorized.
        setAllowedEmails([PRIMARY_ADMIN_EMAIL]);
        setIsAdmin(isPrimary);
      } finally {
        if (active) setCheckingAdmin(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const message = err instanceof Error ? err.message : 'Google Sign-In failed.';
      const host =
        typeof window !== 'undefined' ? window.location.hostname : 'this domain';

      if (code === 'auth/unauthorized-domain' || message.includes('unauthorized-domain')) {
        setAuthError(
          `Sign-in is blocked on "${host}". Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        message.includes('popup-closed-by-user')
      ) {
        setAuthError('Google sign-in window was closed before completing login.');
      } else if (code === 'auth/popup-blocked' || message.includes('popup-blocked')) {
        setAuthError(
          'Sign-in popup was blocked by your browser. Please allow popups for this site (or open the app in a new tab) and try again.'
        );
      } else if (
        code === 'auth/cancelled-popup-request' ||
        message.includes('cancelled-popup-request')
      ) {
        setAuthError('Another sign-in popup was already open. Please try again.');
      } else if (
        code === 'auth/network-request-failed' ||
        message.includes('network-request-failed')
      ) {
        setAuthError(
          'Network error while connecting to Google Sign-In. Please check your internet connection and try again.'
        );
      } else if (
        code === 'auth/operation-not-allowed' ||
        message.includes('operation-not-allowed')
      ) {
        setAuthError(
          'Google Sign-In is not enabled in Firebase Authentication settings.'
        );
      } else {
        setAuthError(code ? `${message} (${code})` : message);
      }
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const saveAllowedEmails = useCallback(
    async (rawEmails: string[]) => {
      if (!auth.currentUser) {
        throw new Error('You must be signed in as an admin to update authorized Gmails.');
      }

      const normalized = Array.from(
        new Set([
          PRIMARY_ADMIN_EMAIL,
          ...rawEmails
            .map((e) => e.trim().toLowerCase())
            .filter((e) => EMAIL_PATTERN.test(e)),
        ])
      ).slice(0, 10);

      const ref = doc(db, 'settings', 'access');
      const path = 'settings/access';

      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            allowedEmails: normalized,
            updatedBy: auth.currentUser.uid,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            primaryEmail: PRIMARY_ADMIN_EMAIL,
            allowedEmails: normalized,
            updatedBy: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setAllowedEmails(normalized);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    []
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseAuthContext.Provider
      value={{
        user,
        authReady,
        checkingAdmin,
        isAdmin,
        allowedEmails,
        authError,
        signInWithGoogle,
        signOutAdmin,
        saveAllowedEmails,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseAuthContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseAuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
