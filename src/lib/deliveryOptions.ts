// ── Delivery options: 60-Min Express vs Scheduled ─────────────────────────
// Product page + checkout dono yahan se options lete hain.
//
// Sab mock hai — REAL API plug karne ke liye neeche `// REAL API:` lines hain
// (pincode availability check, live ETA, slot inventory). UI same rahega.

export type DeliveryMode = 'express' | 'scheduled';

export interface ExpressInfo {
  available: boolean;
  /** Store se customer tak approximate minutes (live ETA badge is par chalta hai) */
  etaMinutes: number;
  /** Mock zone name — real API se aayega */
  zone: string;
}

export interface TimeSlot {
  id: string;
  label: string;
  from: string;
  to: string;
  /** Mock inventory — real API slot book hona par false dega */
  open: boolean;
}

export const EXPRESS_FEE = 99;
export const SCHEDULED_FEE = 0;

/**
 * Pincode → 60-min express availability.
 * Indore (452xxx) + nearby hi abhi express par hain.
 */
export async function checkExpress(pincodeRaw: string): Promise<{ checking: boolean; info: ExpressInfo | null; error: string }> {
  const pin = pincodeRaw.replace(/\D/g, '');
  if (pin.length !== 6) return { checking: false, info: null, error: 'Enter a 6-digit pincode' };
  // ── MOCK 600ms latency ────────────────────────────────────────────────
  // REAL API: const r = await fetch(`/api/delivery/express?pincode=${pin}`);
  //           const info = await r.json();  // { available, etaMinutes, zone }
  await new Promise((r) => setTimeout(r, 600));
  const nearIndore = /^45[2-4]/.test(pin);
  const info: ExpressInfo = nearIndore
    ? { available: true, etaMinutes: 60, zone: 'Indore city' }
    : { available: false, etaMinutes: 0, zone: '' };
  return { checking: false, info, error: '' };
}

/** Express live ETA — abhi 60, har minute thoda ghatta hai (badge countdown). */
export function expressEtaLabel(baseMinutes: number, startedAt: number): string {
  const left = Math.max(1, baseMinutes - Math.floor((Date.now() - startedAt) / 60000));
  return left >= 60 ? '60-min express' : `Arrives in ~${left} min`;
}

/** Aaj ya kal ke liye date list (date picker ke quick chips). */
export function deliveryDays(count = 7): { iso: string; day: string; date: string }[] {
  const out: { iso: string; day: string; date: string }[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    out.push({
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    });
  }
  return out;
}

const SLOT_DEFS: { id: string; from: string; to: string; label: string }[] = [
  { id: 's1', from: '09:00', to: '12:00', label: '09 AM – 12 PM' },
  { id: 's2', from: '12:00', to: '15:00', label: '12 PM – 03 PM' },
  { id: 's3', from: '15:00', to: '18:00', label: '03 PM – 06 PM' },
  { id: 's4', from: '18:00', to: '21:00', label: '06 PM – 09 PM' },
  { id: 's5', from: '21:00', to: '23:00', label: '09 PM – 11 PM' },
];

/**
 * Scheduled delivery slots for a date.
 * Mock: aaj ke bache hue slots hi open; kal se sab open.
 * REAL API: const r = await fetch(`/api/delivery/slots?date=${iso}`);
 */
export async function fetchSlots(iso: string): Promise<TimeSlot[]> {
  await new Promise((r) => setTimeout(r, 350));
  const today = new Date().toISOString().slice(0, 10);
  const nowH = new Date().getHours();
  return SLOT_DEFS.map((s) => ({
    ...s,
    open: iso !== today || Number(s.from.slice(0, 2)) > nowH + 1,
  }));
}

export interface DeliveryChoice {
  mode: DeliveryMode;
  pincode: string;
  date: string;
  slotId: string;
}

export function deliverySummaryText(c: DeliveryChoice | null): string {
  if (!c) return '';
  if (c.mode === 'express') return `60-min express to ${c.pincode}`;
  const slot = SLOT_DEFS.find((s) => s.id === c.slotId);
  return `Scheduled ${c.date}${slot ? ` · ${slot.label}` : ''}`;
}
