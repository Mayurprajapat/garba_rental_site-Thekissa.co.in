import type { User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from './supabase';

export type AuthChannel = 'phone' | 'email';

export interface SessionUser {
  id: string;
  channel: AuthChannel;
  handle: string;
  name?: string;
  createdAt: string;
}

export interface OtpTicket {
  channel: AuthChannel;
  handle: string;
  sentAt: number;
}

const RESEND_GAP_MS = 30 * 1000;
const TICKET_KEY = 'thekissa-otp-ticket';

export const customerOtpSignupEnabled =
  String(import.meta.env.VITE_CUSTOMER_OTP_SIGNUP_ENABLED || '').toLowerCase() === 'true';

export function normalizeHandle(channel: AuthChannel, raw: string): string {
  const value = raw.trim().toLowerCase();
  if (channel !== 'phone') return value;

  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

export function isValidHandle(channel: AuthChannel, handle: string): boolean {
  return channel === 'phone'
    ? /^[6-9]\d{9}$/.test(handle)
    : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(handle);
}

function displayHandle(channel: AuthChannel, handle: string): string {
  if (channel === 'email') return handle;
  return `+91 ${handle.slice(0, 5)} ${handle.slice(5)}`;
}

function readTicket(): OtpTicket | null {
  try {
    const raw = localStorage.getItem(TICKET_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as OtpTicket & { devCode?: string };
    if (
      !saved ||
      saved.devCode ||
      (saved.channel !== 'phone' && saved.channel !== 'email') ||
      !isValidHandle(saved.channel, saved.handle) ||
      !Number.isFinite(saved.sentAt)
    ) {
      localStorage.removeItem(TICKET_KEY);
      return null;
    }
    return { channel: saved.channel, handle: saved.handle, sentAt: saved.sentAt };
  } catch {
    return null;
  }
}

function writeTicket(ticket: OtpTicket | null) {
  try {
    if (ticket) localStorage.setItem(TICKET_KEY, JSON.stringify(ticket));
    else localStorage.removeItem(TICKET_KEY);
  } catch {
    // OTP verification uses Supabase; local storage only preserves the resend timer.
  }
}

export function resendCooldownLeft(ticket: OtpTicket | null = readTicket()): number {
  if (!ticket) return 0;
  return Math.max(0, Math.ceil((ticket.sentAt + RESEND_GAP_MS - Date.now()) / 1000));
}

function sessionUser(user: User, fallback?: OtpTicket): SessionUser | null {
  const channel: AuthChannel = fallback?.channel ?? (user.phone ? 'phone' : 'email');
  const rawHandle = channel === 'phone'
    ? normalizeHandle('phone', user.phone || fallback?.handle || '')
    : String(user.email || fallback?.handle || '').trim().toLowerCase();
  if (!rawHandle) return null;

  const name = user.user_metadata?.full_name || user.user_metadata?.name;
  return {
    id: user.id,
    channel,
    handle: displayHandle(channel, rawHandle),
    name: typeof name === 'string' && name.trim() ? name.trim() : undefined,
    createdAt: user.created_at || new Date().toISOString(),
  };
}

function authErrorMessage(message: string, action: 'send' | 'verify' | 'logout'): string {
  const text = message.toLowerCase();
  if (/rate.?limit|too many|wait.*second/.test(text)) {
    return 'Too many attempts. Wait a little before trying again.';
  }
  if (/expired|invalid.*token|token.*invalid/.test(text)) {
    return 'That code is invalid or expired. Request a new code and try again.';
  }
  if (/user.*not found|signups? (are )?not allowed|signup.*disabled/.test(text)) {
    return 'This account is not enabled for OTP yet. Please contact TheKissa.';
  }
  if (/sms provider|phone provider/.test(text)) {
    return 'Phone OTP is not configured in Supabase yet. Please use Email or contact TheKissa to enable SMS delivery.';
  }
  if (/smtp|email provider/.test(text)) {
    return 'Email OTP delivery is not configured in Supabase yet. Please contact TheKissa.';
  }
  if (action === 'send') return 'Could not send the code. Check your details and try again.';
  if (action === 'verify') return 'Could not verify the code. Please try again.';
  return 'Could not sign out. Please try again.';
}

interface AuthState {
  user: SessionUser | null;
  ticket: OtpTicket | null;
  busy: boolean;
  ready: boolean;
  error: string;
  setError: (error: string) => void;
  clearOtpRequest: () => void;
  sendOtp: (channel: AuthChannel, handleRaw: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  verify: (code: string) => Promise<boolean>;
  logout: () => Promise<boolean>;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  ticket: readTicket(),
  busy: false,
  ready: false,
  error: '',

  setError: (error) => set({ error }),
  clearOtpRequest: () => {
    writeTicket(null);
    set({ ticket: null, error: '' });
  },

  sendOtp: async (channel, handleRaw) => {
    const handle = normalizeHandle(channel, handleRaw);
    if (!isValidHandle(channel, handle)) {
      set({ busy: false, error: channel === 'phone' ? 'Enter a valid 10-digit mobile number.' : 'Enter a valid email address.' });
      return false;
    }
    if (!supabase) {
      set({ busy: false, error: 'OTP sign-in is unavailable right now. Please try again later.' });
      return false;
    }

    set({ busy: true, error: '' });
    try {
      const options = { shouldCreateUser: customerOtpSignupEnabled };
      const response = channel === 'phone'
        ? await supabase.auth.signInWithOtp({ phone: `+91${handle}`, options })
        : await supabase.auth.signInWithOtp({ email: handle, options });

      if (response.error) {
        set({ busy: false, error: authErrorMessage(response.error.message, 'send') });
        return false;
      }

      const ticket = { channel, handle, sentAt: Date.now() };
      writeTicket(ticket);
      set({ ticket, busy: false, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'send') });
      return false;
    }
  },

  resendOtp: async () => {
    const ticket = get().ticket ?? readTicket();
    if (!ticket) {
      set({ error: 'Request a code before trying to resend it.' });
      return false;
    }
    if (resendCooldownLeft(ticket) > 0) {
      set({ error: 'Please wait for the resend timer before requesting another code.' });
      return false;
    }
    return get().sendOtp(ticket.channel, ticket.handle);
  },

  verify: async (codeRaw) => {
    const ticket = get().ticket ?? readTicket();
    const code = codeRaw.replace(/\D/g, '');
    if (!ticket) {
      set({ error: 'Your code request has expired. Request a new code.' });
      return false;
    }
    if (!/^\d{6}$/.test(code)) {
      set({ error: 'Enter the 6-digit code.' });
      return false;
    }
    if (!supabase) {
      set({ error: 'OTP sign-in is unavailable right now. Please try again later.' });
      return false;
    }

    set({ busy: true, error: '' });
    try {
      const response = ticket.channel === 'phone'
        ? await supabase.auth.verifyOtp({ phone: `+91${ticket.handle}`, token: code, type: 'sms' })
        : await supabase.auth.verifyOtp({ email: ticket.handle, token: code, type: 'email' });

      if (response.error) {
        set({ busy: false, error: authErrorMessage(response.error.message, 'verify') });
        return false;
      }
      if (!response.data.user || !response.data.session) {
        set({ busy: false, error: 'The code was accepted but no sign-in session was returned. Try again.' });
        return false;
      }

      const user = sessionUser(response.data.user, ticket);
      if (!user) {
        set({ busy: false, error: 'Your account is missing a verified email or phone number.' });
        return false;
      }
      writeTicket(null);
      set({ user, ticket: null, busy: false, ready: true, error: '' });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      set({ busy: false, error: authErrorMessage(message, 'verify') });
      return false;
    }
  },

  logout: async () => {
    if (!supabase) {
      writeTicket(null);
      set({ user: null, ticket: null, busy: false, error: '' });
      return true;
    }

    set({ busy: true, error: '' });
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        set({ busy: false, error: authErrorMessage(error.message, 'logout') });
        return false;
      }
      writeTicket(null);
      set({ user: null, ticket: null, busy: false, error: '' });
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

  let active = true;
  let authEventSeen = false;
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    authEventSeen = true;
    const user = session ? sessionUser(session.user) : null;
    if (session && !user) {
      useAuth.setState({ user: null, ready: true, error: 'Your account is missing a verified email or phone number.' });
      return;
    }
    if (event === 'SIGNED_OUT' || user) writeTicket(null);
    useAuth.setState({ user, ticket: user ? null : useAuth.getState().ticket, ready: true, error: '' });
  });

  void supabase.auth.getSession()
    .then(({ data, error }) => {
      if (!active || authEventSeen) return;
      if (error) {
        useAuth.setState({ user: null, ready: true, error: 'Could not restore your sign-in session. Please try again.' });
        return;
      }
      const user = data.session ? sessionUser(data.session.user) : null;
      useAuth.setState({ user, ticket: user ? null : useAuth.getState().ticket, ready: true, error: '' });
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
  if (user.channel === 'email') return user.handle.split('@')[0];
  return user.handle.slice(-4);
}
