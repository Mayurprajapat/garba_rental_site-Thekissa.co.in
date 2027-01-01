import { getSiteContent } from './siteContent';

// Order helpers — secure, unguessable order references for customer lookups.
const SECURE_ORDER_ID_PATTERN = /^RL-\d{4}-[A-F0-9]{32}$/;

export function makeOrderId(): string {
  if (typeof globalThis.crypto?.getRandomValues !== 'function') {
    throw new Error('Secure order ID generation is unavailable. Open the website over HTTPS and try again.');
  }
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const rand = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  const year = new Date().getFullYear();
  return `RL-${year}-${rand}`;
}

export function isSecureOrderId(id: string): boolean {
  return SECURE_ORDER_ID_PATTERN.test(String(id || '').trim().toUpperCase());
}

// Refundable extra percentage — read from Admin → Website → Store settings.
// Falls back to 30 if not set (legacy installations).
// NOTE: always call this fresh — admin can change it from the panel,
// so never cache it in a module-level const.
export function getRefundablePct(): number {
  try {
    const c = getSiteContent();
    if (c && typeof c.refundablePct === 'number' && Number.isFinite(c.refundablePct)) {
      const v = Math.round(c.refundablePct);
      if (v >= 0 && v <= 90) return v;
    }
  } catch { /* ignore */ }
  return 30;
}

export function tokenAdvance(total: number): number {
  if (total <= 0) return 0;
  // Legacy: 20% ya minimum ₹499 — jo bada ho, total se zyada nahi
  // (purane orders ke display ke liye rakha hai; naya flow halfAdvance use karta hai)
  return Math.min(total, Math.max(499, Math.round(total * 0.2)));
}

/** Half payment — order ke time 50% advance, baaki 50% delivery par. */
export function halfAdvance(total: number): number {
  if (total <= 0) return 0;
  return Math.round(total / 2);
}

/** Refundable extra — har dress par rent ka {pct}%, return par wapas. Admin panel se badalta hai. */
export function refundablePct(): number {
  return getRefundablePct();
}

/** @deprecated Use getRefundablePct() — this const goes stale after admin changes the rate. */
export const REFUNDABLE_PCT = 30;

export function refundableExtra(rent: number): number {
  if (!(rent > 0)) return 0;
  return Math.round((rent * getRefundablePct()) / 100);
}

export function formatINR(n: number): string {
  return `₹${(n || 0).toLocaleString('en-IN')}`;
}

export function isValidIndianPhone(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, ''));
}

export function normalizeInstagramUsername(value: string): string {
  return value.trim().replace(/^@/, '');
}

export function isValidInstagramUsername(value: string): boolean {
  const username = normalizeInstagramUsername(value);
  return /^[A-Za-z0-9._]{1,30}$/.test(username)
    && !username.startsWith('.')
    && !username.endsWith('.')
    && !username.includes('..');
}
