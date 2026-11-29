import type { User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from './supabase';

export interface SessionUser {
  id: string;
  handle: string;
  name?: string;
  createdAt: string;
}

export type SignUpResult = 'signed-in' | 'confirm-email' | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LEGACY_OTP_TICKET_KEY = 'thekissa-otp-ticket';

try {
  localStorage.removeItem(LEGACY_OTP_TICKET_KEY);
} catch {
  // Storage may be unavailable in private browsing.
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

function sessionUser(user: User): SessionUser | null {
  const email = normalizeEmail(user.email || '');
  if (!email) return null;

  const name = user.user_metadata?.full_name || user.user_metadata?.name;
  return {
    id: user.id,
    handle: email,
    name: typeof name === 'string' && name.trim() ? name.trim() : undefined,
    createdAt: user.created_at || new Date().toISOString(),
  };
}

function authErrorMessage(message: string, action: 'signin' | 'signup' | 'reset' | 'password' | 'logout'): string {
  const text = message.toLowerCase();
  if (/rate.?limit|too many|wait.*second/.test(text)) {
    return 'Too many attempts. Wait a little before trying again.';
  }
  if (/invalid login credentials|invalid credentials/.test(text)) {
    return 'Email or password is incorrect.';
  }
  if (/email not confirmed/.test(text)) {
    return 'Confirm your email using the link we sent, then sign in.';
  }
  if (/already registered|user already exists/.test(text)) {
    return 'An account already exists for this email. Sign in or reset its password.';
  }
  if (/password.*(weak|short|at least)|weak password/.test(text)) {
    return 'Choose a stronger password with at least 8 characters.';
  }
  if (/signups? (are )?not allowed|signup.*disabled/.test(text)) {
    return 'New accounts are currently disabled. Please contact TheKissa.';
  }
  if (/smtp|email provider/.test(text)) {
    return 'Email delivery is not configured in Supabase yet. Please contact TheKissa.';
  }
  if (action === 'signup') return 'Could not create your account. Check your details and try again.';
  if (action === 'reset') return 'Could not send password reset instructions. Please try again.';
  if (action === 'password') return 'Could not update your password. Please try again.';
  if (action === 'logout') return 'Could not sign out. Please try again.';
  return 'Could not sign in. Please try again.';
}

interface AuthState {
  user: SessionUser | null;
  busy: boolean;
  ready: boolean;
  passwordRecovery: boolean;
  error: string;
  setError: (error: string) => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, name: string) => Promise<SignUpResult>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  logout: () => Promise<boolean>;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  busy: false,
  ready: false,
  passwordRecovery: false,
  error: '',

  setError: (error) => set({ error }),

  signIn: async (emailRaw, password) => {
    const email = normalizeEmail(emailRaw);
    if (!isValidEmail(email)) {
      set({ busy: false, error: 'Enter a valid email address.' });
      return false;
    }
    if (!password) {
      set({ busy: false, error: 'Enter your password.' });
      return false;
    }
    if (!supabase) {
      set({ busy: false, error: 'Sign-in is unavailable right now. Please try again later.' });
      return false;
    }

    set({ busy: true, error: '' });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'signin') });
        return false;
      }

      const user = data.user ? sessionUser(data.user) : null;
      if (!user || !data.session) {
        set({ busy: false, error: 'Sign-in did not return a valid session. Please try again.' });
        return false;
      }
      set({ user, busy: false, passwordRecovery: false, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'signin') });
      return false;
    }
  },

  signUp: async (emailRaw, password, name) => {
    const email = normalizeEmail(emailRaw);
    if (!isValidEmail(email)) {
      set({ busy: false, error: 'Enter a valid email address.' });
      return null;
    }
    if (password.length < 8) {
      set({ busy: false, error: 'Choose a password with at least 8 characters.' });
      return null;
    }
    if (!supabase) {
      set({ busy: false, error: 'Account creation is unavailable right now. Please try again later.' });
      return null;
    }

    set({ busy: true, error: '' });
    try {
      const trimmedName = name.trim();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: trimmedName ? { data: { full_name: trimmedName } } : undefined,
      });
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'signup') });
        return null;
      }

      const user = data.session && data.user ? sessionUser(data.user) : null;
      if (data.session && !user) {
        set({ busy: false, error: 'Your account is missing an email address. Please contact TheKissa.' });
        return null;
      }
      set({ user, busy: false, passwordRecovery: false, error: '' });
      return data.session ? 'signed-in' : 'confirm-email';
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'signup') });
      return null;
    }
  },

  requestPasswordReset: async (emailRaw) => {
    const email = normalizeEmail(emailRaw);
    if (!isValidEmail(email)) {
      set({ busy: false, error: 'Enter a valid email address.' });
      return false;
    }
    if (!supabase) {
      set({ busy: false, error: 'Password recovery is unavailable right now. Please try again later.' });
      return false;
    }

    set({ busy: true, error: '' });
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'reset') });
        return false;
      }
      set({ busy: false, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'reset') });
      return false;
    }
  },

  updatePassword: async (password) => {
    if (password.length < 8) {
      set({ busy: false, error: 'Choose a password with at least 8 characters.' });
      return false;
    }
    if (!supabase) {
      set({ busy: false, error: 'Password update is unavailable right now. Please try again later.' });
      return false;
    }

    set({ busy: true, error: '' });
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'password') });
        return false;
      }

      const user = data.user ? sessionUser(data.user) : get().user;
      if (!user) {
        set({ busy: false, error: 'Your recovery session expired. Request a new reset link.' });
        return false;
      }
      set({ user, busy: false, passwordRecovery: false, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'password') });
      return false;
    }
  },

  logout: async () => {
    if (!supabase) {
      set({ user: null, busy: false, passwordRecovery: false, error: '' });
      return true;
    }

    set({ busy: true, error: '' });
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'logout') });
        return false;
      }
      set({ user: null, busy: false, passwordRecovery: false, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'logout') });
      return false;
    }
  },
}));

export function initAuthSync(): () => void {
  if (!supabase) {
    useAuth.setState({ user: null, ready: true });
    return () => undefined;
  }

  const recoveryRedirect = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery'
    || new URLSearchParams(window.location.search).get('type') === 'recovery';
  let active = true;
  let authEventSeen = false;
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    authEventSeen = true;
    const user = session ? sessionUser(session.user) : null;
    if (session && !user) {
      useAuth.setState({
        user: null,
        ready: true,
        passwordRecovery: false,
        error: 'Please sign in with an email account to use customer login.',
      });
      return;
    }
    if (event === 'SIGNED_OUT' || event === 'PASSWORD_RECOVERY' || user) {
      useAuth.setState({
        user,
        ready: true,
        passwordRecovery: event === 'PASSWORD_RECOVERY' || (recoveryRedirect && Boolean(user)),
        error: '',
      });
      return;
    }
    useAuth.setState({ ready: true, error: '' });
  });

  void supabase.auth.getSession()
    .then(({ data, error }) => {
      if (!active || authEventSeen) return;
      if (error) {
        useAuth.setState({ user: null, ready: true, error: 'Could not restore your sign-in session. Please try again.' });
        return;
      }
      const user = data.session ? sessionUser(data.session.user) : null;
      useAuth.setState({
        user,
        ready: true,
        passwordRecovery: recoveryRedirect && Boolean(user),
        error: data.session && !user ? 'Please sign in with an email account to use customer login.' : '',
      });
    })
    .catch(() => {
      if (active && !authEventSeen) {
        useAuth.setState({ user: null, ready: true, error: 'Could not restore your sign-in session. Please try again.' });
      }
    });

  return () => {
    active = false;
    subscription.unsubscribe();
  };
}

export function shortName(user: SessionUser | null): string {
  if (!user) return '';
  if (user.name) return user.name;
  return user.handle.split('@')[0];
}
