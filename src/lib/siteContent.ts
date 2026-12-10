// Website content — Admin panel → Website tab se badlo, code chhune ki zaroorat nahi.
// Save dabate hi local (isi browser) + cloud (Supabase, sab devices) dono me jata hai.
// Website cloud se turant update hoti hai (Realtime). Bina cloud ke local mode me chalta hai.
import { useEffect, useState } from 'react';
import type { Accessory, Category } from '../data/products';
import { isSupabaseConfigured, supabase } from './supabase';

export interface StoreInfo {
  brand: string;
  /** mobile number — 10 digits or with +91, display format is generated automatically */
  phone: string;
  email: string;
  city: string;
  addressShort: string;
  addressLong: string;
  hours: string;
  hoursShort: string;
  /** Shop's UPI ID for QR payments (e.g. name@okhdfc) — change via Admin → Website → Store */
  upi: string;
}

export interface Promo {
  code: string;
  percent: number;
}

export interface ProcStep {
  n: string;
  h: string;
  p: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface SiteContent {
  store: StoreInfo;
  announcement: { show: boolean; badge: string; msg: string };
  hero: { titleA: string; titleB: string; subtitle: string; minPrice: string; imgs: string[] };
  features: string[];
  promos: Promo[];
  process: { title: string; steps: ProcStep[] };
  looks: { title: string; subtitle: string; note: string; imgs: string[] };
  faqs: Faq[];
  booking: { title: string; subtitle: string; points: string[] };
  footer: { about: string; delivery: string; credit: string; refundablePct: number };
  shopNote: string;
  /** Refundable extra % — Admin → Website se badalta hai. Default 30. */
  refundablePct: number;
  /** Dress QuickView card — "THE MODEL WORE THIS" box. Editable from Admin → Website. */
  completeLook: CompleteLook;
}

export interface CompleteLook {
  title: string;
  subtitle: string;
  /** Short note — the "Tick = joins the dress…" line */
  hint: string;
  /** Category-wise default lines. If a dress has its own `accessories`, those take precedence. */
  defaults: Record<Category, Accessory[]>;
}

/**
 * Refund % ko display text me auto-sync karo.
 * Admin sirf refundablePct badle — Features / FAQs / shop note me likha purana "30%"
 * apne-aap naye % me badal jayega. Sirf refund-rate wale numbers badalte hain:
 * - "100%" (means fully refundable) kabhi nahi chhedte
 * - cancellation slabs ("50% refunded" etc.) kabhi nahi chhedte — unme
 *   "refundable extra" phrase nahi hota
 */
export function applyRefundPctToText(text: string, pct: number): string {
  if (typeof text !== 'string' || !text) return text;
  if (!/refund|deposit/i.test(text)) return text;
  const p = Math.min(90, Math.max(0, Math.round(pct)));
  let out = text;
  // Legacy: "100% Refundable Security Deposit" → "100% Refundable Extra (P%)"
  out = out.replace(/100%\s*refundable\s*security\s*deposit/gi, `100% Refundable Extra (${p}%)`);
  // Legacy: "100% refundable deposit" → "100% refundable P% extra"
  out = out.replace(/100%\s*refundable\s*deposit/gi, `100% refundable ${p}% extra`);
  // "Refundable Extra (NN%)" → "(P%)"
  out = out.replace(/(refundable extra\s*\(\s*)\d{1,2}(\s*%\s*\))/gi, `$1${p}$2`);
  // "100% refundable NN% extra" → keep 100%, replace NN
  out = out.replace(/(100%\s*refundable\s*)\d{1,2}(\s*%\s*extra)/gi, `$1${p}$2`);
  // "Refundable extra NN%" (number AFTER the phrase)
  out = out.replace(/(refundable extra[^0-9%]{0,20})\b\d{1,2}(\s*%)/gi, `$1${p}$2`);
  // "NN% refundable extra" (number BEFORE the phrase)
  out = out.replace(/\b\d{1,2}(\s*%[^0-9%]{0,20}refundable extra)/gi, `${p}$1`);
  return out;
}

/** Features + FAQs + shopNote + booking points — sab me refund % sync karke do. */
export function withSyncedRefundTexts<T extends Pick<SiteContent, 'features' | 'faqs' | 'shopNote' | 'booking'> & { refundablePct: number }>(c: T): T {
  const pct = c.refundablePct;
  return {
    ...c,
    features: Array.isArray((c as any).features)
      ? (c as any).features.map((t: any) => applyRefundPctToText(String(t ?? ''), pct))
      : (c as any).features,
    faqs: Array.isArray((c as any).faqs)
      ? (c as any).faqs.map((f: any) => ({
          q: applyRefundPctToText(String(f?.q ?? ''), pct),
          a: applyRefundPctToText(String(f?.a ?? ''), pct),
        }))
      : (c as any).faqs,
    shopNote: typeof (c as any).shopNote === 'string'
      ? applyRefundPctToText((c as any).shopNote, pct)
      : (c as any).shopNote,
    booking: (c as any).booking
      ? {
          ...(c as any).booking,
          points: Array.isArray((c as any).booking?.points)
            ? (c as any).booking.points.map((t: any) => applyRefundPctToText(String(t ?? ''), pct))
            : (c as any).booking.points,
        }
      : (c as any).booking,
  };
}

export const DEFAULT_COMPLETE_LOOK: CompleteLook = {
  title: 'THE MODEL WORE THIS',
  subtitle: 'The complete look is right here — nothing to search for.',
  hint: 'Choose an item to add it to your look, or shop it on its own.',
  defaults: {
    women: [
      { name: 'Bandhani dupatta', tag: 'included' },
      { name: 'Latkan + dori', tag: 'included' },
      { name: 'Oxidised jhumka', tag: 'addon', price: 99 },
      { name: 'Kamarbandh (tagdi)', tag: 'addon', price: 149 },
      { name: 'Dandiya pair', tag: 'free' },
    ],
    men: [
      { name: 'Pagdi / safa', tag: 'included' },
      { name: 'Dupatta', tag: 'included' },
      { name: 'Mojari', tag: 'addon', price: 149 },
      { name: 'Brooch set', tag: 'addon', price: 49 },
      { name: 'Dandiya pair', tag: 'free' },
    ],
    kids: [
      { name: 'Dupatta + hair accessory', tag: 'included' },
      { name: 'Latkan', tag: 'included' },
      { name: 'Kids jhumka', tag: 'addon', price: 79 },
      { name: 'Dandiya (small)', tag: 'free' },
    ],
    combo: [
      { name: 'Her dupatta + his pagdi', tag: 'included' },
      { name: 'Couple dandiya set', tag: 'free' },
      { name: 'Jewellery set', tag: 'addon', price: 199 },
    ],
    premium: [
      { name: 'Designer dupatta + latkan', tag: 'included' },
      { name: 'Jewellery set', tag: 'included' },
      { name: 'Kamarbandh (tagdi)', tag: 'addon', price: 149 },
      { name: 'Dandiya pair', tag: 'free' },
    ],
  },
};

export const DEFAULT_CONTENT: SiteContent = {
  store: {
    brand: 'TheKissa.co',
    phone: '6268305900',
    email: 'support.thekissa.co.in@gmail.com',
    city: 'Indore',
    addressShort: 'Indore · India',
    addressLong: 'Online clothing store · Indore, Madhya Pradesh, India',
    hours: 'Online store · Indore, India',
    hoursShort: 'Online store',
    upi: 'thekissa.co@ptaxis',
  },
  announcement: { show: true, badge: 'THEKISSA EDIT', msg: '60 MINUTES BETWEEN YOUR WISHLIST AND YOUR WARDROBE.' },
  hero: {
    titleA: 'Room to',
    titleB: 'Move.',
    subtitle: 'Festive clothing and thoughtful details, made for nights that move with you.',
    minPrice: '₹299',
    imgs: ['/images/g-hero.webp', '/images/g-chaniya2.webp', '/images/g-pinkmulti.webp'],
  },
  features: ['A considered clothing edit', 'One-time purchases', 'UPI checkout', 'Order updates'],
  promos: [],
  process: {
    title: 'A considered way to shop',
    steps: [
      { n: '01', h: 'Explore the collection', p: 'Browse the current edit and choose a size and quantity.' },
      { n: '02', h: 'Place your order', p: 'Complete payment through the online checkout. Orders are confirmed after payment verification.' },
      { n: '03', h: 'Pack & deliver', p: 'We pack your picks with care and share tracking updates until they reach you.' },
    ],
  },
  looks: {
    title: 'TheKissa Edit',
    subtitle: 'A closer look',
    note: 'Swipe → to explore more styles',
    imgs: [
      '/images/g-hero.webp', '/images/g-chaniya2.webp',
      '/images/g-girls2.jpg', '/images/g-koti.webp',
      '/images/g-pinkmulti.webp', '/images/g-chaniya1.jpg',
    ],
  },
  faqs: [
    { q: 'How do I place an order?', a: 'Choose an item, select a size and quantity, then complete checkout.' },
    { q: 'When is my order confirmed?', a: 'The store reviews the payment details before confirming an order. You can check updates in My Orders.' },
    { q: 'Need help choosing a size?', a: 'Contact TheKissa by WhatsApp or email before placing your order.' },
    { q: 'Where can I find delivery and payment details?', a: 'Contact TheKissa for current delivery, cancellation and refund terms before ordering.' },
  ],
  booking: {
    title: 'Shop TheKissa',
    subtitle: 'Choose an item and complete your purchase through the online checkout.',
    points: ['Explore the current collection', 'Choose size and quantity', 'Payment is reviewed before order confirmation'],
  },
  footer: {
    about: 'TheKissa is an online clothing and accessories store based in Indore, India.',
    delivery: 'Indore · Madhya Pradesh · India',
    credit: 'Built by Mayur (TEXOWEB.SOLUTIONS)',
    refundablePct: 30,
  },
  /** Legacy field retained for older saved site content. */
  refundablePct: 30,
  shopNote: 'Purchase-only collection · UPI checkout · Order confirmation after payment verification',
  completeLook: DEFAULT_COMPLETE_LOOK,
};

const KEY = 'raasleela-site-content';
const SAVED_AT_KEY = 'raasleela-site-saved-at';
const EVT = 'raasleela-site-updated';

function valid(c: any): c is SiteContent {
  return !!c && typeof c === 'object' && !!c.store && typeof c.store.phone === 'string' && Array.isArray(c.promos) && Array.isArray(c.faqs);
}

function cleanLookItem(a: any): Accessory | null {
  if (!a || typeof (a as any).name !== 'string' || !(a as any).name.trim()) return null;
  const name = (a as any).name.trim().slice(0, 80);
  const tag = (a as any).tag === 'free' ? 'free' : (a as any).tag === 'addon' ? 'addon' : 'included';
  const out: Accessory = { name, tag };
  if (tag === 'addon') out.price = Math.max(0, Math.round(Number((a as any).price) || 0));
  if (typeof (a as any).x === 'number' && typeof (a as any).y === 'number') {
    out.x = Math.min(95, Math.max(0, (a as any).x));
    out.y = Math.min(95, Math.max(0, (a as any).y));
  }
  return out;
}

function normalizeCompleteLook(raw: any): CompleteLook {
  const d = DEFAULT_COMPLETE_LOOK;
  const saved = raw && typeof raw === 'object' ? raw : {};
  const savedDefaults = saved.defaults && typeof saved.defaults === 'object' ? saved.defaults : {};
  const defaults = {} as Record<Category, Accessory[]>;
  (Object.keys(d.defaults) as Category[]).forEach((cat) => {
    const arr = savedDefaults[cat];
    defaults[cat] = Array.isArray(arr)
      ? arr.map(cleanLookItem).filter((x): x is Accessory => !!x).slice(0, 30)
      : [...d.defaults[cat]];
  });
  const text = (v: any, fb: string) =>
    typeof v === 'string' && v.trim() && !/\b(?:rent\w*|garba|deposit|return)\b/i.test(v) ? v : fb;
  return {
    title: text(saved.title, d.title).slice(0, 60),
    subtitle: text(saved.subtitle, d.subtitle).slice(0, 140),
    hint: text(saved.hint, d.hint).slice(0, 160),
    defaults,
  };
}

function normalize(c: SiteContent): SiteContent {
  // Refundable extra % — admin sets it (0–90). Invalid/old values fall back to 30.
  // Note: null/undefined/'' = not set → 30. Explicit 0 = no extra (allowed).
  // NOTE: pct SABSE PEHLE nikalo — neeche saare "30%" migration + display texts isi se sync honge.
  const rawPctIn = (c as any).refundablePct;
  const rawPct = rawPctIn == null || rawPctIn === '' ? NaN : Number(rawPctIn);
  const refundablePct = Number.isFinite(rawPct) ? Math.min(90, Math.max(0, Math.round(rawPct))) : 30;
  const savedStore = c.store || {};
  const savedHero = (c as any).hero || {};
  const savedAnnouncement = (c as any).announcement || {};
  const savedProcess = (c as any).process || {};
  const savedLooks = c.looks || {};
  const legacyCopy = /\b(?:rent\w*|garba|navratri|deposit|refundable|pickup|event|book\w*|outfit|return\w*|exchange\w*|stain|damage cover|dry-clean\w*|sanitis\w*)\b|free[- ](?:shipping|delivery)|same[- ]day|doorstep|1\s*[-–]\s*2\s*hours/i;
  const cleanCopy = (value: unknown, fallback: string): string =>
    typeof value === 'string' && value.trim() && !legacyCopy.test(value) ? value : fallback;
  const heroTitleA = typeof savedHero.titleA === 'string' && savedHero.titleA.trim() === 'Style,'
    ? DEFAULT_CONTENT.hero.titleA
    : cleanCopy(savedHero.titleA, DEFAULT_CONTENT.hero.titleA);
  const heroTitleB = typeof savedHero.titleB === 'string' && savedHero.titleB.trim() === 'thoughtfully chosen.'
    ? DEFAULT_CONTENT.hero.titleB
    : cleanCopy(savedHero.titleB, DEFAULT_CONTENT.hero.titleB);
  const heroSubtitle = typeof savedHero.subtitle === 'string' && savedHero.subtitle.trim() === 'Discover a considered edit of clothing and accessories from TheKissa.'
    ? DEFAULT_CONTENT.hero.subtitle
    : cleanCopy(savedHero.subtitle, DEFAULT_CONTENT.hero.subtitle);
  // Remove mens/kids/combo images from previously saved photos
  const BANNED_IMG = /combo|kids|boys|kediya|kedia|angarkha|girls1/i;
  const looksImgs = Array.isArray(savedLooks.imgs)
    ? savedLooks.imgs.filter((s) => typeof s === 'string' && s.trim() && !BANNED_IMG.test(s))
    : [...DEFAULT_CONTENT.looks.imgs];
  // Migrate previously saved content to the new defaults (preserving client-written text)
  // NOTE: hardcoded "(30%)" nahi — current pct se sync, taaki purana save bhi naya rate dikhaye.
  const savedFeatures = Array.isArray((c as any).features)
    ? (c as any).features.map((t: unknown, i: number) => cleanCopy(t, DEFAULT_CONTENT.features[i % DEFAULT_CONTENT.features.length]))
    : [...DEFAULT_CONTENT.features];
  const annBadge = cleanCopy(savedAnnouncement.badge, DEFAULT_CONTENT.announcement.badge);
  const savedAnnMsg = savedAnnouncement.msg === 'Discover clothing and accessories, thoughtfully chosen.'
    ? DEFAULT_CONTENT.announcement.msg
    : savedAnnouncement.msg;
  const annMsg = cleanCopy(savedAnnMsg, DEFAULT_CONTENT.announcement.msg);
  const savedMinPrice = (c as any).hero?.minPrice;
  const minPrice = savedMinPrice === '₹799' ? DEFAULT_CONTENT.hero.minPrice : (savedMinPrice ?? DEFAULT_CONTENT.hero.minPrice);
  // Hero photos — purane saved content me imgs nahi honge to defaults do. Max 3 rakho.
  const rawHeroImgs = Array.isArray(savedHero.imgs) ? savedHero.imgs : [];
  const cleanHeroImgs = rawHeroImgs.filter((s: any) => typeof s === 'string' && s.trim()).slice(0, 3);
  while (cleanHeroImgs.length < 3) cleanHeroImgs.push(DEFAULT_CONTENT.hero.imgs[cleanHeroImgs.length]);
  const shopNote = cleanCopy((c as any).shopNote, DEFAULT_CONTENT.shopNote);
  const savedProcessSteps = Array.isArray(savedProcess.steps) ? savedProcess.steps : [];
  const process = {
    title: cleanCopy(savedProcess.title, DEFAULT_CONTENT.process.title),
    steps: DEFAULT_CONTENT.process.steps.map((fallback, i) => {
      const step = savedProcessSteps[i] || {};
      return {
        n: cleanCopy(step.n, fallback.n),
        h: cleanCopy(step.h, fallback.h),
        p: cleanCopy(step.p, fallback.p),
      };
    }),
  };
  const savedFaqs = Array.isArray(c.faqs)
    ? c.faqs.filter((f: any) => !legacyCopy.test(`${f?.q ?? ''} ${f?.a ?? ''}`))
    : [];
  const faqs = (savedFaqs.length ? savedFaqs : DEFAULT_CONTENT.faqs)
    .map((f: any, i: number) => ({
      q: cleanCopy(f?.q, DEFAULT_CONTENT.faqs[i % DEFAULT_CONTENT.faqs.length].q),
      a: cleanCopy(f?.a, DEFAULT_CONTENT.faqs[i % DEFAULT_CONTENT.faqs.length].a),
    }));
  const savedBooking = (c as any).booking || {};
  const bookingPoints = Array.isArray(savedBooking.points) ? savedBooking.points : [];
  return {
    ...DEFAULT_CONTENT,
    ...c,
    refundablePct,
    promos: Array.isArray(c.promos)
      ? c.promos.filter((promo) => !legacyCopy.test(String(promo?.code ?? '')))
      : [],
    store: {
      ...DEFAULT_CONTENT.store,
      ...savedStore,
      // Update the old brand name to the new one
      brand: !savedStore.brand || savedStore.brand === 'TheKissa.co.in'
        ? DEFAULT_CONTENT.store.brand
        : savedStore.brand,
      addressShort: cleanCopy(savedStore.addressShort, DEFAULT_CONTENT.store.addressShort),
      addressLong: cleanCopy(savedStore.addressLong, DEFAULT_CONTENT.store.addressLong),
      hours: cleanCopy(savedStore.hours, DEFAULT_CONTENT.store.hours),
      hoursShort: cleanCopy(savedStore.hoursShort, DEFAULT_CONTENT.store.hoursShort),
      // Use the default if UPI is empty / old (migrate the previously saved value)
      upi: savedStore.upi?.trim() && savedStore.upi.trim() !== '9425417744@ptaxis' ? savedStore.upi : DEFAULT_CONTENT.store.upi,
      // Replace the old default email with the new admin email
      email: !savedStore.email || savedStore.email === 'hello@thekissa.in'
        ? DEFAULT_CONTENT.store.email
        : savedStore.email,
    },
    announcement: { ...DEFAULT_CONTENT.announcement, ...savedAnnouncement, badge: annBadge, msg: annMsg },
    hero: { ...DEFAULT_CONTENT.hero, ...(c.hero || {}), titleA: heroTitleA, titleB: heroTitleB, subtitle: heroSubtitle, minPrice, imgs: cleanHeroImgs },
    features: savedFeatures,
    process,
    looks: {
      ...DEFAULT_CONTENT.looks,
      ...(c.looks || {}),
      title: cleanCopy(savedLooks.title, DEFAULT_CONTENT.looks.title),
      subtitle: cleanCopy(savedLooks.subtitle, DEFAULT_CONTENT.looks.subtitle),
      note: cleanCopy(savedLooks.note, DEFAULT_CONTENT.looks.note),
      imgs: looksImgs,
    },
    booking: {
      ...DEFAULT_CONTENT.booking,
      title: cleanCopy(savedBooking.title, DEFAULT_CONTENT.booking.title),
      subtitle: cleanCopy(savedBooking.subtitle, DEFAULT_CONTENT.booking.subtitle),
      points: DEFAULT_CONTENT.booking.points.map((fallback, i) => cleanCopy(bookingPoints[i], fallback)),
    },
    footer: {
      ...DEFAULT_CONTENT.footer,
      ...(c.footer || {}),
      about: cleanCopy((c as any).footer?.about, DEFAULT_CONTENT.footer.about),
      delivery: cleanCopy((c as any).footer?.delivery, DEFAULT_CONTENT.footer.delivery),
      credit: typeof (c as any).footer?.credit === 'string' && (c as any).footer.credit.trim() && (c as any).footer.credit.trim() !== 'Built by Mayur' ? (c as any).footer.credit : DEFAULT_CONTENT.footer.credit,
    },
    faqs,
    shopNote,
    completeLook: normalizeCompleteLook((c as any).completeLook),
  };
}

export function getSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const c = JSON.parse(raw);
      if (valid(c)) return normalize(c);
    }
  } catch { /* ignore */ }
  return normalize({ ...DEFAULT_CONTENT });
}

export function saveSiteContent(c: SiteContent): { ok: boolean; error?: string } {
  let json = '';
  try {
    json = JSON.stringify(c);
  } catch {
    return { ok: false, error: 'Data ready nahi ho paya — koi galat value hai. Page reload karke dobara try karo.' };
  }
  try {
    localStorage.setItem(KEY, json);
  } catch (e: any) {
    const m = `${e?.name || ''} ${e?.message || ''} ${e?.code ?? ''}`;
    if (/quota|QUOTA|22/.test(m)) {
      return {
        ok: false,
        error: 'Phone storage FULL ho gaya — Save fail hua. Kuch photos hatao (Customer photos / Hero photos se ✕ dabao), phir Save dabao.',
      };
    }
    return { ok: false, error: `Save fail: ${e?.message || 'browser storage error'}` };
  }
  // Verify — likha hua wapas padhke confirm karo (silent fail ab nahi hoga)
  try {
    const back = localStorage.getItem(KEY);
    if (!back || !valid(JSON.parse(back))) {
      return { ok: false, error: 'Save verify nahi hua — browser storage block hai (private mode?). Normal browser me kholo.' };
    }
  } catch {
    return { ok: false, error: 'Save verify nahi hua — dobara try karo.' };
  }
  try {
    localStorage.setItem(SAVED_AT_KEY, String(Date.now()));
  } catch { /* time stamp na likha paye to bhi save ok hai */ }
  try {
    window.dispatchEvent(new Event(EVT));
  } catch { /* ignore */ }
  return { ok: true };
}

function getSavedAt(): number {
  try {
    return Number(localStorage.getItem(SAVED_AT_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

/** Cloud (Supabase site_content table, id=1) me push — Save ke baad sab devices par live. */
export async function pushSiteContentToCloud(c: SiteContent): Promise<{ ok: boolean; error?: string; missingTable?: boolean }> {
  if (!isSupabaseConfigured || !supabase) return { ok: false, error: 'Cloud connected nahi hai (local mode).' };
  try {
    const { error } = await supabase
      .from('site_content')
      .upsert({ id: 1, data: c as any, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) {
      const m = `${error.message || ''} ${(error as any)?.code || ''}`;
      if (/site_content/i.test(m) && /does not exist|schema cache|relation|PGRST/i.test(m)) {
        return {
          ok: false,
          missingTable: true,
          error: 'Cloud table bani nahi hai — Supabase > SQL Editor me supabase/migration_site_content.sql ek baar Run karo, phir Save dabao.',
        };
      }
      return { ok: false, error: `Cloud save fail: ${error.message}` };
    }
    try {
      localStorage.setItem(SAVED_AT_KEY, String(Date.now()));
    } catch { /* ignore */ }
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: `Cloud save fail: ${e?.message || 'network error'} (net aane par dobara Save dabao)` };
  }
}

/** Cloud se kheecho — nayi copy mile to local me lagao + website ko batao. Last-write-wins. */
export async function pullSiteContentFromCloud(): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { data, error } = await supabase.from('site_content').select('data,updated_at').eq('id', 1).maybeSingle();
    if (error || !data?.data || !valid(data.data)) return false;
    const cloudTime = data.updated_at ? new Date(data.updated_at).getTime() : 0;
    if (cloudTime && cloudTime <= getSavedAt()) return false;
    const incoming = normalize(data.data as SiteContent);
    let current = '';
    try {
      current = JSON.stringify(normalize(getSiteContent()));
    } catch { /* ignore */ }
    if (JSON.stringify(incoming) === current) {
      try {
        localStorage.setItem(SAVED_AT_KEY, String(cloudTime || Date.now()));
      } catch { /* ignore */ }
      return false;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(incoming));
      localStorage.setItem(SAVED_AT_KEY, String(cloudTime || Date.now()));
    } catch {
      return false;
    }
    try {
      window.dispatchEvent(new Event(EVT));
    } catch { /* ignore */ }
    return true;
  } catch {
    return false;
  }
}

let syncStarted = false;

/** App start par ek baar chalao — cloud pull + Realtime subscribe + focus refresh. */
export function initSiteContentSync(): void {
  if (syncStarted) return;
  syncStarted = true;
  if (!isSupabaseConfigured || !supabase) return;
  pullSiteContentFromCloud();
  try {
    const sb = supabase;
    sb.channel('site-content-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_content' }, () => {
        pullSiteContentFromCloud();
      })
      .subscribe();
  } catch { /* realtime na mile to focus/pull fallback kaafi */ }
  const onFocus = () => {
    pullSiteContentFromCloud();
  };
  const onVisible = () => {
    if (document.visibilityState === 'visible') pullSiteContentFromCloud();
  };
  try {
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
  } catch { /* ignore */ }
}

export function resetSiteContent(): SiteContent {
  const d = normalize({ ...DEFAULT_CONTENT });
  saveSiteContent(d);
  return d;
}

export function siteEvent(): string {
  return EVT;
}

/** Attach in website components so the screen updates automatically right after saving from Admin. */
export function useSiteVersion(): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((x) => x + 1);
    const onVisible = () => {
      if (document.visibilityState === 'visible') bump();
    };
    const evt = siteEvent();
    window.addEventListener(evt, bump);
    window.addEventListener('storage', bump);
    window.addEventListener('focus', bump);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(evt, bump);
      window.removeEventListener('storage', bump);
      window.removeEventListener('focus', bump);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return v;
}

/** List like "NAVRATRI20, GROUP25" — for placeholders and notes */
export function promoCodesText(): string {
  return getSiteContent().promos.map((p) => p.code).join(' / ') || '—';
}
