// ── OTP login (Phone / Email) ──────────────────────────────────────────────
// Session + OTP flow. Sab kuch mock API par chalta hai — jab real backend
// lagega, sirf `requestOtp` / `verifyOtp` ke andar REAL API call lagani hai
// (neeche `// REAL API:` comments me jagah mark ki gayi hai). UI ko koi
// change nahi karna padega.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AuthChannel = 'phone' | 'email';

export interface SessionUser {
  id: string;
  channel: AuthChannel;
  /** Phone (10-digit, +91 display) ya email — jisme login kiya */
  handle: string;
  name?: string;
  createdAt: string;
}

export interface OtpTicket {
  channel: AuthChannel;
  handle: string;
  /** Mock: OTP dev me screen par dikh jata hai. REAL API me ye field hat jayega. */
  devCode: string;
  expiresAt: number;
  sentAt: number;
}

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minute validity
const RESEND_GAP_MS = 30 * 1000; // 30 second resend cooldown
const KEY = 'thekissa-otp-ticket';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function normalizeHandle(channel: AuthChannel, raw: string): string {
  const v = raw.trim().toLowerCase();
  if (channel === 'phone') {
    const digits = v.replace(/\D/g, '').slice(-10);
    return digits;
  }
  return v;
}

export function isValidHandle(channel: AuthChannel, handle: string): boolean {
  return channel === 'phone' ? /^[6-9]\d{9}$/.test(handle) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(handle);
}

function displayHandle(channel: AuthChannel, handle: string): string {
  if (channel === 'email') return handle;
  return `+91 ${handle.slice(0, 5)} ${handle.slice(5)}`;
}

function makeDevCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function ticketKey(): string {
  return KEY;
}

function readTicket(): OtpTicket | null {
  try {
    const raw = localStorage.getItem(ticketKey());
    if (!raw) return null;
    const t = JSON.parse(raw) as OtpTicket;
    if (!t || Date.now() > t.expiresAt) {
      localStorage.removeItem(ticketKey());
      return null;
    }
    return t;
  } catch {
    return null;
  }
}

function writeTicket(t: OtpTicket | null) {
  try {
    if (t) localStorage.setItem(ticketKey(), JSON.stringify(t));
    else localStorage.removeItem(ticketKey());
  } catch { /* private mode — ignore */ }
}

/** Kitne second baad resend chalega (0 = abhi bhej sakte ho). */
export function resendCooldownLeft(): number {
  const t = readTicket();
  if (!t) return 0;
  return Math.max(0, Math.ceil((t.sentAt + RESEND_GAP_MS - Date.now()) / 1000));
}

interface AuthState {
  user: SessionUser | null;
  ticket: OtpTicket | null;
  busy: boolean;
  error: string;
  setBusy: (b: boolean) => void;
  setError: (e: string) => void;
  sendOtp: (channel: AuthChannel, handleRaw: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  verify: (code: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      ticket: null,
      busy: false,
      error: '',

      setBusy: (busy) => set({ busy }),
      setError: (error) => set({ error }),

      sendOtp: async (channel, handleRaw) => {
        const handle = normalizeHandle(channel, handleRaw);
        if (!isValidHandle(channel, handle)) {
          set({ error: channel === 'phone' ? 'Enter a valid 10-digit mobile number' : 'Enter a valid email address' });
          return false;
        }
        set({ busy: true, error: '' });
        try {
          // ── MOCK: 900ms delay + dev OTP ────────────────────────────────
          // REAL API: const r = await fetch('/api/auth/request-otp', { method:'POST',
          //   body: JSON.stringify({ channel, handle }) }); if (!r.ok) throw ...
          await sleep(900);
          const devCode = makeDevCode();
          const ticket: OtpTicket = { channel, handle, devCode, expiresAt: Date.now() + OTP_TTL_MS, sentAt: Date.now() };
          writeTicket(ticket);
          set({ ticket, busy: false, error: '' });
          return true;
        } catch {
          set({ busy: false, error: 'Could not send the code — please try again' });
          return false;
        }
      },

      resendOtp: async () => {
        const t = get().ticket ?? readTicket();
        if (!t) return false;
        if (resendCooldownLeft() > 0) return false;
        return get().sendOtp(t.channel, t.handle);
      },

      verify: async (codeRaw) => {
        const t = get().ticket ?? readTicket();
        const code = codeRaw.replace(/\D/g, '');
        if (!t) {
          set({ error: 'Session expired — request a new code' });
          return false;
        }
        if (code.length !== 6) {
          set({ error: 'Enter the 6-digit code' });
          return false;
        }
        if (Date.now() > t.expiresAt) {
          writeTicket(null);
          set({ ticket: null, error: 'Code expired — request a new one' });
          return false;
        }
        set({ busy: true, error: '' });
        try {
          // ── MOCK: code match ───────────────────────────────────────────
          // REAL API: const r = await fetch('/api/auth/verify-otp', { method:'POST',
          //   body: JSON.stringify({ channel: t.channel, handle: t.handle, code }) });
          //           const user = await r.json();
          await sleep(700);
          if (code !== t.devCode) {
            set({ busy: false, error: 'Incorrect code — check and try again' });
            return false;
          }
          const user: SessionUser = {
            id: `u_${t.handle}`,
            channel: t.channel,
            handle: displayHandle(t.channel, t.handle),
            createdAt: new Date().toISOString(),
          };
          writeTicket(null);
          set({ user, ticket: null, busy: false, error: '' });
          return true;
        } catch {
          set({ busy: false, error: 'Verification failed — please try again' });
          return false;
        }
      },

      logout: () => {
        // Session khatam — sirf auth data, cart/wishlist/wardrobe safe
        set({ user: null, ticket: null, error: '' });
        writeTicket(null);
      },
    }),
    { name: 'thekissa-auth', partialize: (s) => ({ user: s.user }) as AuthState }
  )
);

/** Navbar/checkout ke liye short label — "Priya" style nickname. */
export function shortName(user: SessionUser | null): string {
  if (!user) return '';
  if (user.name) return user.name;
  if (user.channel === 'email') return user.handle.split('@')[0];
  return user.handle.slice(-4);
}
