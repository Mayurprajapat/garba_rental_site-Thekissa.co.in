import { addLocalBooking } from './localAdmin';
import { getMyOrders, mergeMyOrders, type MyOrder } from './myOrders';
import { isSecureOrderId } from './order';
import { isSupabaseConfigured, supabase } from './supabase';

/** Cloud lookup health — RPC functions (SETUP_ONCE) missing hon to 'missing'. */
let lookupDiag: 'ok' | 'missing' | 'unknown' = 'unknown';
export function cloudLookupDiag(): 'ok' | 'missing' | 'unknown' {
  return lookupDiag;
}
function noteRpcError(e: any) {
  const m = `${String(e?.message || '')} ${String(e?.code || '')}`;
  if (/could not find the function|PGRST202|does not exist/i.test(m)) lookupDiag = 'missing';
}

// Booking save — always local (visible in the admin panel),
// plus Supabase when configured.
//
// MANUAL CONFIRM: every new order is saved as 'new' (pending) —
// the admin confirms genuine payments with 1 tap, and cancels fake UTR /
// wrong-screenshot ones with 1 tap. No system can 100% auto-verify a typed
// UTR (UTRs have no checksum), so confirmation stays with the admin.
// payment_status is kept separately ('unverified') — verify it in
// Reports → Payments whenever you get time.
//
// Cloud checkout requires the complete bookings schema. Never retry with a
// reduced row: that could report a paid order while dropping its order/payment data.
export async function saveBooking(payload: {
  name: string;
  phone: string;
  instagram_username?: string | null;
  email?: string | null;
  category?: string;
  size?: string;
  event_date?: string | null;
  plan?: string;
  note?: string;
  items?: any[];
  subtotal?: number;
  total?: number;
  order_id?: string;
  token_amount?: number;
  deposit?: number;
  deposit_status?: string;
  payment_mode?: string;
  payment_id?: string;
  payment_status?: string;
  /** Promo code applied at checkout (uppercase, optional) */
  promo_code?: string | null;
  /** Payment screenshot (cloud URL ya compressed dataURL) */
  payment_proof?: string | null;
  /** Admin sets the date by which the order will be ready (YYYY-MM-DD) */
  ready_date?: string | null;
  /** Admin's message for the customer (Out of stock / Available etc.) */
  admin_note?: string | null;
  /** Customer's delivery address (filled at checkout) */
  address?: string | null;
  /** Bot-trap — if filled, drop the booking silently (spam protection) */
  honeypot?: string;
}) {
  // Honeypot filled = bot. Return a success-like response, but do not save.
  if (payload.honeypot && payload.honeypot.trim()) return { ok: true as const, mode: 'local' as const };
  try {
    addLocalBooking({
      order_id: payload.order_id,
      name: payload.name,
      phone: payload.phone,
      instagram_username: payload.instagram_username ?? null,
      email: payload.email ?? null,
      category: payload.category ?? '',
      size: payload.size ?? '',
      event_date: payload.event_date || null,
      plan: payload.plan ?? '',
      note: payload.note ?? '',
      items: payload.items ?? [],
      subtotal: payload.subtotal ?? 0,
      total: payload.total ?? 0,
      token_amount: payload.token_amount ?? 0,
      deposit: payload.deposit ?? 0,
      deposit_status: payload.deposit_status ?? 'pending',
      payment_mode: payload.payment_mode ?? 'pending',
      payment_id: payload.payment_id ?? '',
      payment_status: payload.payment_status ?? 'pending',
      ready_date: payload.ready_date ?? null,
      admin_note: payload.admin_note ?? null,
      address: payload.address ?? null,
      promo_code: payload.promo_code ?? null,
      payment_proof: payload.payment_proof ?? null,
      status: 'new',
    });
  } catch { /* ignore */ }

  if (!isSupabaseConfigured || !supabase) return { ok: true as const, mode: 'local' as const };
  const row = {
    order_id: payload.order_id ?? '',
    name: payload.name,
    phone: payload.phone,
    instagram_username: payload.instagram_username?.trim() || '',
    ...(payload.email?.trim() ? { email: payload.email.trim() } : {}),
    category: payload.category ?? '',
    size: payload.size ?? '',
    event_date: payload.event_date || null,
    plan: payload.plan ?? '',
    note: payload.note ?? '',
    items: payload.items ?? [],
    subtotal: payload.subtotal ?? 0,
    total: payload.total ?? 0,
    token_amount: payload.token_amount ?? 0,
    deposit: payload.deposit ?? 0,
    deposit_status: payload.deposit_status ?? 'pending',
    payment_mode: payload.payment_mode ?? 'pending',
    payment_id: payload.payment_id ?? '',
    payment_status: payload.payment_status ?? 'pending',
    ready_date: payload.ready_date ?? null,
    admin_note: payload.admin_note ?? null,
    address: payload.address ?? null,
    promo_code: payload.promo_code ?? null,
    payment_proof: payload.payment_proof ?? null,
    status: 'new',
  };
  let { error } = await supabase.from('bookings').insert(row);
  if (error && payload.email?.trim() && /email/i.test(error.message) && /column|schema cache|PGRST204|42703/i.test(`${error.message} ${error.code || ''}`)) {
    const { email: _email, ...legacyRow } = row;
    const retry = await supabase.from('bookings').insert(legacyRow);
    if (!retry.error) {
      console.error('Order saved without customer email; apply supabase/migration_order_notifications.sql to enable email invoices.');
      return { ok: true as const, mode: 'cloud' as const, warning: 'email-column-missing' as const };
    }
    error = retry.error;
  }
  if (error) {
    console.error('Booking save failed', error);
    return { ok: false as const, mode: 'cloud' as const, error: error.message };
  }
  return { ok: true as const, mode: 'cloud' as const };
}

/** Supabase booking row → MyOrder (customer view). Safe even if the items shape differs. */
function bookingRowToMyOrder(r: any): MyOrder | null {
  try {
    const orderId = String(r.order_id || '').trim() || `#${String(r.id ?? '').slice(-6)}`;
    if (!orderId || orderId === '#') return null;
    const rawItems = Array.isArray(r.items) ? r.items : [];
    const items = rawItems.map((it: any, i: number) => {
      const imgRaw = String(it?.img || it?.single?.img || '').trim();
      const pidRaw = String(it?.id || it?.pid || '').trim();
      return {
        name: String(it?.name || it?.id || `Item ${i + 1}`),
        detail: [it?.size, it?.plan, Array.isArray(it?.addons) && it.addons.length ? `+ ${it.addons.join(', ')}` : '']
          .filter(Boolean).join(' · ') || 'Purchase',
        qty: Number(it?.qty || 1),
        price: Number(it?.price ?? it?.rent ?? 0) || 0,
        // Photo — img saved at checkout, else the single accessory's img
        img: imgRaw || undefined,
        pid: pidRaw || undefined,
      };
    });
    // Old rows may have empty items — then build one line from the note so the order never looks empty
    const safeItems = items.length ? items : [{
      name: 'Clothing item',
      detail: String(r.note || r.category || 'Purchase order').slice(0, 120),
      qty: 1,
      price: Number(r.total || r.subtotal || 0),
    }];
    // Keep the cloud/admin status as-is — the customer sees the same status
    // (confirmed / onway / delivered / returned / cancelled).
    const status = String(r.status || 'new');
    return {
      id: orderId,
      date: String(r.created_at || new Date().toISOString()),
      name: String(r.name || ''),
      phone: String(r.phone || ''),
      email: String(r.email || '') || undefined,
      event: String(r.event_date || 'TBD'),
      items: safeItems,
      total: Number(r.total ?? r.subtotal ?? 0),
      deposit: Number(r.deposit ?? 0),
      token: Number(r.token_amount ?? 0),
      mode: String(r.payment_mode || 'pay-on-delivery'),
      status,
      payStatus: String(r.payment_status || 'unverified'),
      proof: r.payment_proof ? String(r.payment_proof) : undefined,
      note: r.admin_note ? String(r.admin_note) : undefined,
      readyDate: r.ready_date ? String(r.ready_date) : undefined,
    };
  } catch { return null; }
}

/** Whether a UTR was already used on another order (secure RPC — only true/false, no data leak).
 *  Returns false when the RPC/column is missing (a genuine order is never blocked). */
export async function isUtrUsed(utr: string): Promise<boolean> {
  const needle = String(utr || '').trim();
  if (!/^\d{12}$/.test(needle)) return false;
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const { data, error } = await supabase.rpc('check_utr_used', { p_utr: needle });
    if (error) { noteRpcError(error); return false; }
    lookupDiag = 'ok';
    return data === true;
  } catch (e) {
    noteRpcError(e);
    return false;
  }
}

/** Find one order by order ID (local + cloud).
 *  With refresh:true, fetch the fresh status from cloud even when found locally (for sync). */
export async function fetchOrderById(orderId: string, opts?: { refresh?: boolean }): Promise<MyOrder | null> {
  const needle = String(orderId || '').trim().toUpperCase();
  if (!needle) return null;
  const local = getMyOrders().find((o) => String(o.id || '').toUpperCase() === needle) ?? null;
  if (!opts?.refresh) {
    if (local) return local;
  }
  if (!isSecureOrderId(needle)) return local;
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const rpc = await supabase.rpc('get_my_order_by_id', { p_order_id: needle });
    if (!rpc.error && rpc.data) {
      lookupDiag = 'ok';
      const row = Array.isArray(rpc.data) ? rpc.data[0] : rpc.data;
      if (row) {
        const converted = bookingRowToMyOrder(row);
        if (converted) { mergeMyOrders([converted]); return converted; }
      }
    } else if (rpc.error) {
      noteRpcError(rpc.error);
    }
  } catch (e) {
    noteRpcError(e);
  }
  return getMyOrders().find((o) => String(o.id || '').toUpperCase() === needle) ?? null;
}
