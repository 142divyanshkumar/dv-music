import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loginAsGuestDemo,
  loginUser,
  logoutUser,
  registerUser,
  resetUserPassword,
  signInWithGoogle,
  subscribeToAuth,
  updateUserProfileData,
} from '../services/authService';
import type { UserProfile, UserSettings } from '../types/music';
import { readStorage, writeStorage } from '../utils/format';

const ONBOARDING_KEY = 'dv_music_onboarded_v1';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  hasCompletedOnboarding: boolean;
  completeOnboarding: () => void;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  resetPassword: (email: string) => Promise<string>;
  logout: () => Promise<void>;
  updateProfile: (updates: { displayName?: string; settings?: UserSettings }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() =>
    readStorage<boolean>(ONBOARDING_KEY, false)
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuth((profile) => {
      setUser(profile);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const completeOnboarding = useCallback(() => {
    writeStorage(ONBOARDING_KEY, true);
    setHasCompletedOnboarding(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const profile = await loginUser(email, password);
    setUser(profile);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    const profile = await signInWithGoogle();
    setUser(profile);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const profile = await registerUser(name, email, password);
    setUser(profile);
  }, []);

  const continueAsGuest = useCallback(async () => {
    const profile = await loginAsGuestDemo();
    setUser(profile);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    return resetUserPassword(email);
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (updates: { displayName?: string; settings?: UserSettings }) => {
      if (!user) return;
      const updated = await updateUserProfileData(user.uid, updates);
      if (updated) setUser(updated);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        hasCompletedOnboarding,
        completeOnboarding,
        login,
        loginWithGoogle,
        register,
        continueAsGuest,
        resetPassword,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
