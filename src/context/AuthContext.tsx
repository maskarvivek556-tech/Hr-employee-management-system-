import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UserAccount } from '../types/ems';
import { hashDemoPassword, verifyDemoPassword } from '../lib/auth';
import { EMS_STORAGE_KEYS, loadStoredSession, persistSession, safeReadStorage, safeWriteStorage } from '../lib/storage';

interface AuthContextValue {
  currentUser: UserAccount | null;
  isAuthReady: boolean;
  login: (email: string, password: string, rememberMe: boolean) => { ok: true; user: UserAccount } | { ok: false; error: string };
  logout: () => void;
  refreshSessionUser: (updatedUser: UserAccount) => void;
  changePassword: (currentPassword: string, newPassword: string) => { ok: true } | { ok: false; error: string };
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const stored = loadStoredSession();
    if (stored) {
      // Reconcile against latest users table in LocalStorage so profile/name updates sync on refresh
      const allUsers = safeReadStorage<UserAccount[]>(EMS_STORAGE_KEYS.USERS, []);
      const freshUser = allUsers.find((u) => u.id === stored.id);
      setCurrentUser(freshUser ?? stored);
    }
    setIsAuthReady(true);
  }, []);

  const login = useCallback((email: string, password: string, rememberMe: boolean) => {
    const normalizedEmail = email.trim().toLowerCase();
    const users = safeReadStorage<UserAccount[]>(EMS_STORAGE_KEYS.USERS, []);
    const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!matched) {
      return { ok: false as const, error: 'No account found with that email address.' };
    }

    if (!verifyDemoPassword(password, matched.passwordHash)) {
      return { ok: false as const, error: 'Incorrect password. Please check your credentials and try again.' };
    }

    persistSession(matched, rememberMe);
    setCurrentUser(matched);
    return { ok: true as const, user: matched };
  }, []);

  const logout = useCallback(() => {
    persistSession(null, true);
    setCurrentUser(null);
  }, []);

  const refreshSessionUser = useCallback((updatedUser: UserAccount) => {
    setCurrentUser((prev) => {
      if (!prev || prev.id !== updatedUser.id) return prev;
      const rememberLocal = Boolean(window.localStorage.getItem(EMS_STORAGE_KEYS.CURRENT_USER));
      persistSession(updatedUser, rememberLocal);
      return updatedUser;
    });
  }, []);

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      if (!currentUser) {
        return { ok: false as const, error: 'You must be signed in to change your password.' };
      }

      const users = safeReadStorage<UserAccount[]>(EMS_STORAGE_KEYS.USERS, []);
      const targetIdx = users.findIndex((u) => u.id === currentUser.id);
      if (targetIdx === -1) {
        return { ok: false as const, error: 'Account record could not be located.' };
      }

      if (!verifyDemoPassword(currentPassword, users[targetIdx].passwordHash)) {
        return { ok: false as const, error: 'Current password is incorrect.' };
      }

      if (newPassword.length < 6) {
        return { ok: false as const, error: 'New password must be at least 6 characters long.' };
      }

      const updatedUser: UserAccount = {
        ...users[targetIdx],
        passwordHash: hashDemoPassword(newPassword),
      };
      const updatedUsers = [...users];
      updatedUsers[targetIdx] = updatedUser;
      safeWriteStorage(EMS_STORAGE_KEYS.USERS, updatedUsers);
      refreshSessionUser(updatedUser);

      return { ok: true as const };
    },
    [currentUser, refreshSessionUser]
  );

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthReady,
        login,
        logout,
        refreshSessionUser,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
