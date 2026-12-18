import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from './firebase';
import type {
  BlogPost,
  DevelopmentUpdate,
  GameItem,
  HomepageSection,
  StudioSettings,
  UserProfile,
} from '../types/studio';

interface BootstrapData {
  settings: StudioSettings | null;
  sections: HomepageSection[];
  featuredGames: GameItem[];
  latestUpdates: DevelopmentUpdate[];
  latestPosts: BlogPost[];
}

interface StudioContextValue {
  bootstrap: BootstrapData;
  loading: boolean;
  error: string | null;
  refreshBootstrap: () => Promise<void>;
  firebaseUser: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const StudioContext = createContext<StudioContextValue | undefined>(undefined);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [bootstrap, setBootstrap] = useState<BootstrapData>({
    settings: null,
    sections: [],
    featuredGames: [],
    latestUpdates: [],
    latestPosts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshBootstrap = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/studio/bootstrap');
      if (!res.ok) {
        throw new Error('Unable to load studio content.');
      }
      const data = await res.json();
      setBootstrap({
        settings: data.settings ?? null,
        sections: data.sections ?? [],
        featuredGames: data.featuredGames ?? [],
        latestUpdates: data.latestUpdates ?? [],
        latestPosts: data.latestPosts ?? [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load studio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setAuthLoading(false);
      return;
    }
    try {
      setAuthError(null);
      const res = await authFetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile ?? null);
      } else {
        setProfile(null);
      }
    } catch (err) {
      setProfile(null);
      setAuthError(err instanceof Error ? err.message : 'Session verification failed.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setAuthLoading(true);
        await refreshProfile();
      } else {
        setProfile(null);
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [refreshProfile]);

  const signIn = useCallback(async () => {
    try {
      setAuthError(null);
      setAuthLoading(true);
      await signInWithGoogle();
      await refreshProfile();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
      setAuthLoading(false);
    }
  }, [refreshProfile]);

  const signOutUser = useCallback(async () => {
    await logOut();
    setProfile(null);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        bootstrap,
        loading,
        error,
        refreshBootstrap,
        firebaseUser,
        profile,
        authLoading,
        authError,
        signIn,
        signOut: signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
