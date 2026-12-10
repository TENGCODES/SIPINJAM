import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile } from '../types/auth';

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  profileError: string | null;
  signIn: (email: string, password: string) => Promise<Profile>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function fetchProfile(userId: string) {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi');

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, nim_nip, role, phone, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('PROFILE_NOT_FOUND');

  return data as Profile;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const requestSequence = useRef(0);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    let sequence = 0;

    const resolveSession = async (nextSession: Session | null) => {
      const requestId = ++sequence;
      requestSequence.current = requestId;
      setSession(nextSession);
      setProfileError(null);

      if (!nextSession) {
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const nextProfile = await fetchProfile(nextSession.user.id);
        if (mounted && requestSequence.current === requestId) setProfile(nextProfile);
      } catch (error) {
        if (mounted && requestSequence.current === requestId) {
          setProfile(null);
          setProfileError(error instanceof Error ? error.message : 'PROFILE_LOAD_FAILED');
        }
      } finally {
        if (mounted && requestSequence.current === requestId) setLoading(false);
      }
    };

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setTimeout(() => {
        if (mounted) void resolveSession(nextSession);
      }, 0);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setProfileError(error.message);
        setSession(null);
        setLoading(false);
        return;
      }
      void resolveSession(data.session);
    });

    return () => {
      mounted = false;
      requestSequence.current += 1;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi');

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    if (!data.user) throw new Error('PROFILE_NOT_FOUND');

    const signedInProfile = await fetchProfile(data.user.id);
    setSession(data.session);
    setProfile(signedInProfile);
    setProfileError(null);
    return signedInProfile;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      setSession(null);
      setProfile(null);
      return;
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session) return;
    setProfile(await fetchProfile(session.user.id));
  }, [session]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    profile,
    loading,
    configured: isSupabaseConfigured,
    profileError,
    signIn,
    signOut,
    refreshProfile,
  }), [session, profile, loading, profileError, signIn, signOut, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return context;
}
