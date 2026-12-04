/**
 * @fileoverview React Context and hook for Firebase Authentication (Email/Password
 * with email verification + Password Reset + Google Sign-In popup).
 */

'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, mapFirebaseAuthError } from '@/lib/firebase';
import { CloudAuthUser } from '@/lib/nexus-cloud-sync';
import { sanitizeTextInput } from '@/lib/nexus-security';

export interface FirebaseAuthContextValue {
  user: CloudAuthUser | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  authNotice: string | null;
  clearAuthFeedback: () => void;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (
    displayName: string,
    email: string,
    password: string
  ) => Promise<boolean>;
  signInWithGoogle: () => Promise<boolean>;
  sendVerificationLink: () => Promise<boolean>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendPasswordReset: (email: string) => Promise<boolean>;
  signOutUser: () => Promise<void>;
}

const FirebaseAuthContext = createContext<FirebaseAuthContextValue | null>(null);

/**
 * Converts a Firebase Auth User instance into a clean serializable CloudAuthUser object.
 */
function toCloudAuthUser(firebaseUser: User | null): CloudAuthUser | null {
  if (!firebaseUser) return null;
  const usesGoogle = firebaseUser.providerData.some(
    (p) => p.providerId === 'google.com'
  );
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    emailVerified: firebaseUser.emailVerified,
    authProvider: usesGoogle ? 'google.com' : 'password',
  };
}

/**
 * Provider managing Firebase Authentication state and account actions across NEXUS OS.
 */
export function FirebaseAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<CloudAuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(toCloudAuthUser(firebaseUser));
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const clearAuthFeedback = useCallback(() => {
    setAuthError(null);
    setAuthNotice(null);
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const cleanEmail = sanitizeTextInput(email, 254).trim();
      if (!cleanEmail || !password) {
        setAuthError('Please enter both your email address and password.');
        return false;
      }
      setAuthLoading(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        setUser(toCloudAuthUser(cred.user));
        setAuthNotice(
          cred.user.emailVerified
            ? 'Signed in! Your career progress is syncing with your cloud account.'
            : 'Signed in! Verify your email via the link in your inbox to enable cloud sync.'
        );
        return true;
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (
      displayName: string,
      email: string,
      password: string
    ): Promise<boolean> => {
      const cleanName = sanitizeTextInput(displayName, 100).trim();
      const cleanEmail = sanitizeTextInput(email, 254).trim();
      if (!cleanName) {
        setAuthError('Please enter your name so we can personalize your workspace.');
        return false;
      }
      if (!cleanEmail || password.length < 6) {
        setAuthError(
          'Please enter a valid email address and a password of at least 6 characters.'
        );
        return false;
      }
      setAuthLoading(true);
      setAuthError(null);
      setAuthNotice(null);
      try {
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        await updateProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user);
        setUser(
          toCloudAuthUser({
            ...cred.user,
            displayName: cleanName,
          } as User)
        );
        setAuthNotice(
          `Account created for ${cleanEmail}! We sent a verification link to your inbox—click it and press "I've Verified" to enable automatic cloud sync.`
        );
        return true;
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      setUser(toCloudAuthUser(cred.user));
      setAuthNotice(
        'Signed in with Google! Your NEXUS career progress is now synced to the cloud.'
      );
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const sendVerificationLink = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(
        `Verification email resent to ${auth.currentUser.email}. Check your inbox or spam folder.`
      );
      return true;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshVerificationStatus = useCallback(async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    setAuthLoading(true);
    setAuthError(null);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      const refreshed = toCloudAuthUser(auth.currentUser);
      setUser(refreshed);
      if (refreshed?.emailVerified) {
        setAuthNotice('Email verified! Syncing your career progress to the cloud now.');
        return true;
      }
      setAuthError(
        'Your email is not verified yet. Please click the verification link sent to your inbox first.'
      );
      return false;
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const sendPasswordReset = useCallback(
    async (email: string): Promise<boolean> => {
      const cleanEmail = sanitizeTextInput(email, 254).trim();
      if (!cleanEmail) {
        setAuthError('Enter your email address first to receive a password reset link.');
        return false;
      }
      setAuthLoading(true);
      setAuthError(null);
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        setAuthNotice(
          `Password reset link sent to ${cleanEmail}. Check your inbox to set a new password.`
        );
        return true;
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const signOutUser = useCallback(async (): Promise<void> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setUser(null);
      setAuthNotice('Signed out cleanly. Local browser copy remains intact.');
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const value = useMemo<FirebaseAuthContextValue>(
    () => ({
      user,
      authReady,
      authLoading,
      authError,
      authNotice,
      clearAuthFeedback,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      sendVerificationLink,
      refreshVerificationStatus,
      sendPasswordReset,
      signOutUser,
    }),
    [
      user,
      authReady,
      authLoading,
      authError,
      authNotice,
      clearAuthFeedback,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      sendVerificationLink,
      refreshVerificationStatus,
      sendPasswordReset,
      signOutUser,
    ]
  );

  return (
    <FirebaseAuthContext.Provider value={value}>
      {children}
    </FirebaseAuthContext.Provider>
  );
}

/**
 * Consumes the FirebaseAuthProvider context inside client components.
 */
export function useFirebaseAuth(): FirebaseAuthContextValue {
  const ctx = useContext(FirebaseAuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseAuthProvider');
  }
  return ctx;
}
