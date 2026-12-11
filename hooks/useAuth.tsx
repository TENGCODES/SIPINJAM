import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Profile } from '../types/auth';

type EmailConfirmationInput = {
  code?: string;
  tokenHash?: string;
  accessToken?: string;
  refreshToken?: string;
};

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  profileError: string | null;
  signIn: (email: string, password: string) => Promise<Profile>;
  signUp: (input: { fullName: string; nimNip: string; email: string; password: string; emailRedirectTo: string }) => Promise<{ confirmationRequired: boolean }>;
  confirmEmail: (input: EmailConfirmationInput) => Promise<void>;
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
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profileError, setProfileError] = useState<string | null>(null);
  const requestSequence = useRef(0);
  const currentSession = useRef<Session | null>(null);
  const currentProfile = useRef<Profile | null>(null);

  const resolveSession = useCallback(async (nextSession: Session | null) => {
    const requestId = ++requestSequence.current;
    currentSession.current = nextSession;
    setSession(nextSession);
    setProfileError(null);
    if (!nextSession) {
      currentProfile.current = null;
      setProfile(null);
      setLoading(false);
      return null;
    }
    if (currentProfile.current?.id !== nextSession.user.id) {
      currentProfile.current = null;
      setProfile(null);
      setLoading(true);
    }
    try {
      const nextProfile = await fetchProfile(nextSession.user.id);
      if (requestSequence.current === requestId) {
        currentProfile.current = nextProfile;
        setProfile(nextProfile);
      }
      return nextProfile;
    } catch (error) {
      if (requestSequence.current === requestId) {
        currentProfile.current = null;
        setProfile(null);
        setProfileError(error instanceof Error ? error.message : 'PROFILE_LOAD_FAILED');
      }
      return null;
    } finally {
      if (requestSequence.current === requestId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    let authEventReceived = false;

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventReceived = true;
      const eventId = ++requestSequence.current;
      setTimeout(() => {
        if (mounted && requestSequence.current === eventId) void resolveSession(nextSession);
      }, 0);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted || authEventReceived) return;
      if (error) {
        setProfileError(error.message);
        setSession(null);
        setProfile(null);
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
  }, [resolveSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi');

    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    if (!data.user) throw new Error('PROFILE_NOT_FOUND');

    const signedInProfile = await resolveSession(data.session);
    if (!signedInProfile) throw new Error('PROFILE_NOT_FOUND');
    return signedInProfile;
  }, [resolveSession]);

  const signUp = useCallback(async ({ fullName, nimNip, email, password, emailRedirectTo }: {
    fullName: string;
    nimNip: string;
    email: string;
    password: string;
    emailRedirectTo: string;
  }) => {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi');

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo,
        data: { full_name: fullName.trim(), nim_nip: nimNip.trim() },
      },
    });
    if (error) throw error;

    if (data.session) {
      const signedUpProfile = await resolveSession(data.session);
      if (!signedUpProfile) throw new Error('PROFILE_NOT_FOUND');
      return { confirmationRequired: false };
    }

    return { confirmationRequired: true };
  }, [resolveSession]);

  const confirmEmail = useCallback(async ({ code, tokenHash, accessToken, refreshToken }: EmailConfirmationInput) => {
    if (!supabase) throw new Error('Supabase belum dikonfigurasi');

    const result = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : tokenHash
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'signup' })
        : accessToken && refreshToken
          ? await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
          : null;
    if (!result) throw new Error('EMAIL_CONFIRMATION_LINK_INVALID');
    if (result.error) throw result.error;
    if (!result.data.session) throw new Error('EMAIL_CONFIRMATION_SESSION_MISSING');

    const confirmedProfile = await resolveSession(result.data.session);
    if (!confirmedProfile) throw new Error('PROFILE_NOT_FOUND');
  }, [resolveSession]);

  const signOut = useCallback(async () => {
    if (!supabase) {
      await resolveSession(null);
      return;
    }

    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
    await resolveSession(null);
  }, [resolveSession]);

  const refreshProfile = useCallback(async () => {
    if (!currentSession.current) return;
    await resolveSession(currentSession.current);
  }, [resolveSession]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    profile,
    loading,
    configured: isSupabaseConfigured,
    profileError,
    signIn,
    signUp,
    confirmEmail,
    signOut,
    refreshProfile,
  }), [session, profile, loading, profileError, signIn, signUp, confirmEmail, signOut, refreshProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return context;
}
