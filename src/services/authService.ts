import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { DEFAULT_SETTINGS, type UserProfile, type UserSettings } from '../types/music';
import { getInitials, readStorage, writeStorage } from '../utils/format';

const LOCAL_USERS_KEY = 'dv_music_local_users_v1';
const LOCAL_SESSION_KEY = 'dv_music_local_session_v1';

interface LocalAccountRecord {
  uid: string;
  displayName: string;
  email: string;
  passwordHash: string;
  createdAt: number;
  settings: UserSettings;
  isDemo?: boolean;
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`dv-music-salt:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(String.fromCharCode(...data));
}

function toProfile(record: Pick<LocalAccountRecord, 'uid' | 'displayName' | 'email' | 'createdAt' | 'settings' | 'isDemo'>): UserProfile {
  return {
    uid: record.uid,
    displayName: record.displayName,
    email: record.email,
    photoInitials: getInitials(record.displayName),
    createdAt: record.createdAt,
    isDemo: record.isDemo,
    settings: { ...DEFAULT_SETTINGS, ...(record.settings || {}) },
  };
}

function getFriendlyError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again in a moment.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled.';
    case 'auth/popup-blocked':
      return 'Popup was blocked. Please allow popups for Google Sign-In.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in Firebase Console yet.';
    case 'auth/unauthorized-domain':
      return 'Add this domain under Firebase Console → Auth → Authorized domains.';
    default:
      return 'Unable to complete authentication. Please try again.';
  }
}

export async function registerUser(
  displayName: string,
  email: string,
  password: string
): Promise<UserProfile> {
  const cleanName = displayName.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');

  if (isFirebaseConfigured && auth && db) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await fbUpdateProfile(cred.user, { displayName: cleanName });
      const profile: UserProfile = {
        uid: cred.user.uid,
        displayName: cleanName,
        email: cleanEmail,
        photoInitials: getInitials(cleanName),
        createdAt: Date.now(),
        settings: DEFAULT_SETTINGS,
      };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      return profile;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      throw new Error(getFriendlyError(code));
    }
  }

  // Local offline-first account store (zero-config mode before Firebase .env is attached)
  const users = readStorage<LocalAccountRecord[]>(LOCAL_USERS_KEY, []);
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const passwordHash = await hashPassword(password);
  const record: LocalAccountRecord = {
    uid: `local-${Date.now()}`,
    displayName: cleanName,
    email: cleanEmail,
    passwordHash,
    createdAt: Date.now(),
    settings: DEFAULT_SETTINGS,
  };
  writeStorage(LOCAL_USERS_KEY, [...users, record]);
  const profile = toProfile(record);
  writeStorage(LOCAL_SESSION_KEY, profile);
  return profile;
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
  if (!password) throw new Error('Please enter your password.');

  if (isFirebaseConfigured && auth && db) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        return { ...data, settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) } };
      }
      const fallback: UserProfile = {
        uid: cred.user.uid,
        displayName: cred.user.displayName || cleanEmail.split('@')[0],
        email: cleanEmail,
        photoInitials: getInitials(cred.user.displayName || cleanEmail),
        createdAt: Date.now(),
        settings: DEFAULT_SETTINGS,
      };
      await setDoc(doc(db, 'users', cred.user.uid), fallback);
      return fallback;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      throw new Error(getFriendlyError(code));
    }
  }

  const users = readStorage<LocalAccountRecord[]>(LOCAL_USERS_KEY, []);
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    throw new Error('No account found with this email. Please register first.');
  }
  const passwordHash = await hashPassword(password);
  if (found.passwordHash !== passwordHash) {
    throw new Error('Incorrect email or password.');
  }
  const profile = toProfile(found);
  writeStorage(LOCAL_SESSION_KEY, profile);
  return profile;
}

export async function loginAsGuestDemo(): Promise<UserProfile> {
  const demoProfile: UserProfile = {
    uid: 'guest-dv-listener',
    displayName: 'DV Listener',
    email: 'listener@dvmusic.app',
    photoInitials: 'DV',
    createdAt: Date.now(),
    isDemo: true,
    settings: DEFAULT_SETTINGS,
  };
  writeStorage(LOCAL_SESSION_KEY, demoProfile);
  return demoProfile;
}

export async function signInWithGoogle(): Promise<UserProfile> {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error(
      'Google Sign-In needs Firebase config (.env). Enable Google in Firebase Console → Authentication → Sign-in method, or use Explore as Guest for now.'
    );
  }
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const ref = doc(db, 'users', cred.user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      return { ...existing, settings: { ...DEFAULT_SETTINGS, ...(existing.settings || {}) } };
    }
    const name = cred.user.displayName || cred.user.email?.split('@')[0] || 'DV Listener';
    const profile: UserProfile = {
      uid: cred.user.uid,
      displayName: name,
      email: cred.user.email || '',
      photoInitials: getInitials(name),
      createdAt: Date.now(),
      settings: DEFAULT_SETTINGS,
    };
    await setDoc(ref, profile);
    return profile;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';
    throw new Error(getFriendlyError(code));
  }
}

export async function resetUserPassword(email: string): Promise<string> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes('@')) throw new Error('Enter a valid email address first.');
  if (isFirebaseConfigured && auth) {
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return `Password reset link sent to ${cleanEmail}.`;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      throw new Error(getFriendlyError(code));
    }
  }
  return `Local preview mode: connect Firebase .env to send live reset emails to ${cleanEmail}.`;
}

export async function logoutUser(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth).catch(() => undefined);
  }
  window.localStorage.removeItem(LOCAL_SESSION_KEY);
}

export async function updateUserProfileData(
  uid: string,
  updates: { displayName?: string; settings?: UserSettings }
): Promise<UserProfile | null> {
  if (isFirebaseConfigured && auth && db && !uid.startsWith('guest-') && !uid.startsWith('local-')) {
    const ref = doc(db, 'users', uid);
    const payload: Record<string, unknown> = {};
    if (updates.displayName) {
      payload.displayName = updates.displayName.trim();
      payload.photoInitials = getInitials(updates.displayName);
      if (auth.currentUser) {
        await fbUpdateProfile(auth.currentUser, { displayName: updates.displayName.trim() });
      }
    }
    if (updates.settings) {
      payload.settings = updates.settings;
    }
    await updateDoc(ref, payload);
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as UserProfile) : null;
  }

  const session = readStorage<UserProfile | null>(LOCAL_SESSION_KEY, null);
  if (!session || session.uid !== uid) return session;
  const next: UserProfile = {
    ...session,
    displayName: updates.displayName?.trim() || session.displayName,
    photoInitials: getInitials(updates.displayName?.trim() || session.displayName),
    settings: updates.settings ? { ...updates.settings } : session.settings,
  };
  writeStorage(LOCAL_SESSION_KEY, next);

  const users = readStorage<LocalAccountRecord[]>(LOCAL_USERS_KEY, []);
  const idx = users.findIndex((u) => u.uid === uid);
  if (idx >= 0) {
    users[idx] = {
      ...users[idx],
      displayName: next.displayName,
      settings: next.settings,
    };
    writeStorage(LOCAL_USERS_KEY, users);
  }
  return next;
}

export function subscribeToAuth(callback: (profile: UserProfile | null) => void): () => void {
  if (isFirebaseConfigured && auth && db) {
    const firestore = db;
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        const guest = readStorage<UserProfile | null>(LOCAL_SESSION_KEY, null);
        callback(guest?.isDemo ? guest : null);
        return;
      }
      try {
        const snap = await getDoc(doc(firestore, 'users', fbUser.uid));
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          callback({ ...data, settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) } });
          return;
        }
      } catch {
        // Fallback to Firebase Auth basic profile if offline
      }
      callback({
        uid: fbUser.uid,
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'DV User',
        email: fbUser.email || '',
        photoInitials: getInitials(fbUser.displayName || fbUser.email || 'DV'),
        createdAt: Date.now(),
        settings: DEFAULT_SETTINGS,
      });
    });
  }

  const saved = readStorage<UserProfile | null>(LOCAL_SESSION_KEY, null);
  callback(saved);
  return () => undefined;
}
