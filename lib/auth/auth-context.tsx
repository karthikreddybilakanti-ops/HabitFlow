'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { HabitStore } from '@/lib/storage/store';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  timezone: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ error: string | null }>;
  signup: (name: string, email: string, password?: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  updateProfile: (data: Partial<AuthUser>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const AUTH_STORAGE_KEY = 'habitracker_auth_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const authUser: AuthUser = {
              id: session.user.id,
              email: session.user.email || '',
              name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
            };
            setUser(authUser);
            HabitStore.getInstance().setUserContext(authUser.id, authUser.name, authUser.email);
            setLoading(false);
            return;
          }
        }

        // Local session storage check
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const parsed: AuthUser = JSON.parse(stored);
          setUser(parsed);
          HabitStore.getInstance().setUserContext(parsed.id, parsed.name, parsed.email);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password?: string) => {
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        setLoading(false);
        return { error: 'Please enter your email and password.' };
      }

      const supabase = createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.user) {
          setLoading(false);
          return { error: 'Invalid email or password.' };
        }
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          name: data.user.user_metadata?.name || cleanEmail.split('@')[0],
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        };
        setUser(authUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
        HabitStore.getInstance().setUserContext(authUser.id, authUser.name, authUser.email);
        setLoading(false);
        return { error: null };
      }

      // Fallback auth check against existing stored user accounts
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const existing: AuthUser = JSON.parse(stored);
        if (existing.email.toLowerCase() === cleanEmail) {
          setUser(existing);
          HabitStore.getInstance().setUserContext(existing.id, existing.name, existing.email);
          setLoading(false);
          return { error: null };
        }
      }

      // If no pre-existing account match
      setLoading(false);
      return { error: 'Invalid email or password.' };
    } catch (e) {
      setLoading(false);
      return { error: 'Invalid email or password.' };
    }
  };

  const signup = async (name: string, email: string, password?: string) => {
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();

      if (!cleanName || !cleanEmail || !password) {
        setLoading(false);
        return { error: 'Please fill in all required fields.' };
      }

      const supabase = createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { name: cleanName } },
        });
        if (error) {
          setLoading(false);
          return { error: error.message };
        }
        if (data.user) {
          const authUser: AuthUser = {
            id: data.user.id,
            email: cleanEmail,
            name: cleanName,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
          };
          setUser(authUser);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
          HabitStore.getInstance().setUserContext(authUser.id, cleanName, cleanEmail);
          setLoading(false);
          return { error: null };
        }
      }

      const userId = `usr-${Date.now()}`;
      const authUser: AuthUser = {
        id: userId,
        email: cleanEmail,
        name: cleanName,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      };
      setUser(authUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
      HabitStore.getInstance().setUserContext(userId, cleanName, cleanEmail);
      setLoading(false);
      return { error: null };
    } catch (e) {
      setLoading(false);
      return { error: (e as Error).message };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (e) {
      console.error('Signout error:', e);
    }
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setLoading(false);
    router.push('/login');
  };

  const resetPassword = async (email: string) => {
    try {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) return { error: error.message };
      }
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) return { error: error.message };
      }
      return { error: null };
    } catch (e) {
      return { error: (e as Error).message };
    }
  };

  const updateProfile = async (data: Partial<AuthUser>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    HabitStore.getInstance().saveProfile({
      name: updated.name,
      email: updated.email,
      timezone: updated.timezone,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        resetPassword,
        updatePassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
