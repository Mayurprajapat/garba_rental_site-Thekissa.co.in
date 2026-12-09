import { isSupabaseConfigured, supabase } from './supabase';

export const STORE_POS = { lat: 22.7196, lng: 75.8577, label: 'TheKissa.co dispatch hub · Indore' };

export type DeliveryStatus = 'assigned' | 'picked' | 'onway' | 'delivered';

export interface Delivery {
  code: string;
  bookingId: number | string;
  customer: string;
  phone: string;
  address: string;
  destLat: number;
  destLng: number;
  agent: string;
  agentPhone: string;
  status: DeliveryStatus;
  agentLat: number | null;
  agentLng: number | null;
  updatedAt: string;
  createdAt: string;
}

const KEY = 'raasleela-deliveries';

export function getLocalDeliveries(): Delivery[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

export function saveLocalDeliveries(list: Delivery[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('raasleela-deliveries-updated'));
}

export function makeCode(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function etaMin(km: number): number {
  return Math.max(2, Math.round((km / 22) * 60));
}

export async function listDeliveries(): Promise<Delivery[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('deliveries').select('*').order('created_at', { ascending: false }).limit(100);
    if (error) throw new Error(`Could not load deliveries: ${error.message}`);
    return (data ?? []).map((r: any) => ({
      code: r.code, bookingId: r.booking_id, customer: r.customer, phone: r.phone,
      address: r.address, destLat: r.dest_lat, destLng: r.dest_lng,
      agent: r.agent, agentPhone: r.agent_phone, status: r.status,
      agentLat: r.agent_lat, agentLng: r.agent_lng,
      updatedAt: r.updated_at, createdAt: r.created_at,
    }));
  }
  return getLocalDeliveries();
}

export async function upsertDelivery(d: Delivery): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('deliveries').upsert({
      code: d.code, booking_id: String(d.bookingId), customer: d.customer, phone: d.phone,
      address: d.address, dest_lat: d.destLat, dest_lng: d.destLng,
      agent: d.agent, agent_phone: d.agentPhone, status: d.status,
      agent_lat: d.agentLat, agent_lng: d.agentLng, updated_at: new Date().toISOString(),
    }, { onConflict: 'code' });
    if (error) throw new Error(`Could not save delivery: ${error.message}`);
  }
  const all = getLocalDeliveries();
  const i = all.findIndex((x) => x.code === d.code);
  if (i >= 0) all[i] = d; else all.unshift(d);
  saveLocalDeliveries(all.slice(0, 100));
}

export async function getDelivery(code: string): Promise<Delivery | null> {
  const c = code.toUpperCase();
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('get_delivery_by_code', { p_code: c });
    if (error) throw new Error(`Could not load delivery: ${error.message}`);
    const row = Array.isArray(data) ? data[0] : data;
    return row ? mapDeliveryRow(row) : null;
  }
  return getLocalDeliveries().find((x) => x.code === c) ?? null;
}

export async function updateDeliveryPosition(d: Delivery): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('update_delivery_position', {
      p_code: d.code,
      p_agent_lat: d.agentLat,
      p_agent_lng: d.agentLng,
      p_status: d.status,
    });
    if (error) throw new Error(`Could not update delivery location: ${error.message}`);
    if (!data) throw new Error('Delivery link is invalid or has expired.');
    return;
  }
  const all = getLocalDeliveries();
  const index = all.findIndex((x) => x.code === d.code);
  if (index < 0) throw new Error('Delivery not found on this device.');
  all[index] = { ...all[index], agentLat: d.agentLat, agentLng: d.agentLng, status: d.status, updatedAt: d.updatedAt };
  saveLocalDeliveries(all);
}

function mapDeliveryRow(row: any): Delivery {
  return {
    code: row.code, bookingId: row.booking_id, customer: row.customer, phone: row.phone,
    address: row.address, destLat: row.dest_lat, destLng: row.dest_lng,
    agent: row.agent, agentPhone: row.agent_phone, status: row.status,
    agentLat: row.agent_lat, agentLng: row.agent_lng,
    updatedAt: row.updated_at, createdAt: row.created_at,
  };
}
