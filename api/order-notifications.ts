import { timingSafeEqual } from 'node:crypto';
import { generateInvoicePDF } from '../src/lib/invoice.js';

type Channel = 'admin_whatsapp' | 'customer_whatsapp' | 'customer_email';
type StoreSettings = { brand: string; phone: string; email: string; address: string };
type ApiRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
};
type ApiResponse = {
  status(code: number): ApiResponse;
  json(body: unknown): void;
};
type JsonRecord = Record<string, unknown>;

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function isRecord(value: unknown): value is JsonRecord {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function validWebhookSecret(req: ApiRequest): boolean {
  const expected = process.env.ORDER_WEBHOOK_SECRET || '';
  const header = req.headers['x-order-webhook-secret'];
  const supplied = Array.isArray(header) ? header[0] || '' : header || '';
  if (!expected || !supplied) return false;
  const expectedBytes = Buffer.from(expected);
  const suppliedBytes = Buffer.from(supplied);
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

function supabaseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    apikey: SERVICE_KEY,
    authorization: `Bearer ${SERVICE_KEY}`,
    'content-type': 'application/json',
    ...extra,
  };
}

async function supabaseRequest(path: string, init: RequestInit = {}): Promise<unknown> {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error('Supabase server credentials are not configured');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: supabaseHeaders((init.headers || {}) as Record<string, string>),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase request failed (${response.status}): ${body.slice(0, 300)}`);
  return body ? JSON.parse(body) : null;
}

function normalizedPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  const mobile = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (/^[6-9]\d{9}$/.test(mobile)) return `91${mobile}`;
  throw new Error('Order has an invalid WhatsApp number');
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char] || char);
}

function inr(value: number): string {
  return `INR ${Math.round(value).toLocaleString('en-IN')}`;
}

async function getStoreSettings(): Promise<StoreSettings> {
  const rows = await supabaseRequest('site_content?select=data&id=eq.1') as JsonRecord[];
  const data = isRecord(rows?.[0]?.data) ? rows[0].data : {};
  const store = isRecord(data.store) ? data.store : {};
  return {
    brand: text(store.brand) || 'TheKissa.co',
    phone: text(store.phone),
    email: text(store.email),
    address: text(store.addressLong || store.addressShort) || 'Indore, Madhya Pradesh',
  };
}

async function claimChannel(orderId: string, channel: Channel): Promise<boolean> {
  const key = encodeURIComponent(orderId);
  const now = new Date().toISOString();
  await supabaseRequest('order_notification_deliveries?on_conflict=order_id,channel', {
    method: 'POST',
    headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
    body: JSON.stringify({ order_id: orderId, channel, status: 'pending', attempts: 0, updated_at: now }),
  });
  const rows = await supabaseRequest(
    `order_notification_deliveries?select=status,attempts,updated_at&order_id=eq.${key}&channel=eq.${channel}`
  ) as JsonRecord[];
  const job = rows?.[0];
  if (!job) throw new Error(`Could not read delivery state for ${channel}`);
  const status = text(job.status);
  const attempts = Number(job.attempts) || 0;
  if (status === 'sent' || attempts >= 3) return false;
  if (status === 'sending' && Date.now() - Date.parse(text(job.updated_at)) < 10 * 60 * 1000) return false;

  const filters = [
    `order_id=eq.${key}`,
    `channel=eq.${channel}`,
    `status=eq.${encodeURIComponent(status)}`,
    `attempts=eq.${attempts}`,
  ];
  if (status === 'sending') filters.push(`updated_at=eq.${encodeURIComponent(text(job.updated_at))}`);
  const claimed = await supabaseRequest(`order_notification_deliveries?${filters.join('&')}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ status: 'sending', attempts: attempts + 1, updated_at: now, last_error: null }),
  }) as JsonRecord[];
  return Array.isArray(claimed) && claimed.length > 0;
}

async function updateChannel(orderId: string, channel: Channel, status: 'sent' | 'failed', error?: string): Promise<void> {
  const key = encodeURIComponent(orderId);
  await supabaseRequest(
    `order_notification_deliveries?order_id=eq.${key}&channel=eq.${channel}&status=eq.sending`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        updated_at: new Date().toISOString(),
        sent_at: status === 'sent' ? new Date().toISOString() : null,
        last_error: error ? error.slice(0, 1000) : null,
      }),
    }
  );
}

async function metaPost(path: string, body: unknown): Promise<JsonRecord> {
  const token = process.env.META_WA_ACCESS_TOKEN || '';
  const phoneId = process.env.META_WA_PHONE_NUMBER_ID || '';
  const version = process.env.META_WA_API_VERSION || '';
  if (!token || !phoneId || !/^v\d+\.\d+$/.test(version)) {
    throw new Error('WhatsApp Cloud API credentials or version are not configured');
  }
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneId}/${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json() as JsonRecord;
  if (!response.ok) throw new Error(`WhatsApp API failed (${response.status}): ${JSON.stringify(result).slice(0, 500)}`);
  return result;
}

async function sendAdminWhatsApp(to: string, order: JsonRecord): Promise<void> {
  const template = process.env.META_WA_ADMIN_TEMPLATE || '';
  if (!template) throw new Error('Admin WhatsApp template is not configured');
  const language = process.env.META_WA_TEMPLATE_LANGUAGE || 'en';
  await metaPost('messages', {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: template,
      language: { code: language },
      components: [{
        type: 'body',
        parameters: [
          { type: 'text', text: text(order.order_id) },
          { type: 'text', text: text(order.name) },
          { type: 'text', text: inr(Number(order.total) || 0) },
        ],
      }],
    },
  });
}

async function uploadInvoice(pdf: ArrayBuffer, filename: string): Promise<string> {
  const token = process.env.META_WA_ACCESS_TOKEN || '';
  const phoneId = process.env.META_WA_PHONE_NUMBER_ID || '';
  const version = process.env.META_WA_API_VERSION || '';
  if (!token || !phoneId || !/^v\d+\.\d+$/.test(version)) {
    throw new Error('WhatsApp Cloud API credentials or version are not configured');
  }
  const form = new FormData();
  form.append('messaging_product', 'whatsapp');
  form.append('type', 'application/pdf');
  form.append('file', new Blob([pdf], { type: 'application/pdf' }), filename);
  const response = await fetch(`https://graph.facebook.com/${version}/${phoneId}/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const result = await response.json() as JsonRecord;
  if (!response.ok || !text(result.id)) {
    throw new Error(`WhatsApp invoice upload failed (${response.status}): ${JSON.stringify(result).slice(0, 500)}`);
  }
  return text(result.id);
}

async function sendCustomerWhatsApp(to: string, orderId: string, mediaId: string, filename: string): Promise<void> {
  const template = process.env.META_WA_CUSTOMER_INVOICE_TEMPLATE || '';
  if (!template) throw new Error('Customer WhatsApp invoice template is not configured');
  const language = process.env.META_WA_TEMPLATE_LANGUAGE || 'en';
  await metaPost('messages', {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: template,
      language: { code: language },
      components: [
        { type: 'header', parameters: [{ type: 'document', document: { id: mediaId, filename } }] },
        { type: 'body', parameters: [{ type: 'text', text: orderId }] },
      ],
    },
  });
}

async function sendCustomerEmail(to: string, orderId: string, pdf: ArrayBuffer, filename: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY || '';
  const from = process.env.RESEND_FROM_EMAIL || '';
  if (!apiKey || !from) throw new Error('Resend email credentials are not configured');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Invoice for order ${orderId} — TheKissa.co`,
      html: `<p>Thank you for your order <strong>${escapeHtml(orderId)}</strong>.</p><p>Your payment is awaiting store verification. The attached invoice is not a payment confirmation.</p><p>Thank you,<br>TheKissa.co</p>`,
      attachments: [{ filename, content: Buffer.from(pdf).toString('base64') }],
    }),
  });
  const result = await response.text();
  if (!response.ok) throw new Error(`Email provider failed (${response.status}): ${result.slice(0, 500)}`);
}

async function deliver(
  orderId: string,
  channel: Channel,
  send: () => Promise<void>,
  failures: string[],
): Promise<void> {
  if (!(await claimChannel(orderId, channel))) return;
  try {
    await send();
    await updateChannel(orderId, channel, 'sent');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown delivery error';
    await updateChannel(orderId, channel, 'failed', message);
    failures.push(channel);
    console.error(`Order notification failed for ${orderId} (${channel}): ${message}`);
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  if (!validWebhookSecret(req)) {
    res.status(401).json({ error: 'Unauthorized webhook' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) as unknown : req.body;
    if (!isRecord(body) || body.type !== 'INSERT' || body.table !== 'bookings' || body.schema !== 'public' || !isRecord(body.record)) {
      res.status(200).json({ skipped: true });
      return;
    }
    const record = body.record;
    const orderId = text(record.order_id);
    if (!/^RL-\d{4}-\d{4}$/.test(orderId) || text(record.status) !== 'new' || text(record.payment_status) !== 'unverified') {
      res.status(200).json({ skipped: true });
      return;
    }

    const items = Array.isArray(record.items) ? record.items.map((raw, index) => {
      const item = isRecord(raw) ? raw : {};
      const addons = Array.isArray(item.addons) ? item.addons.map(text).filter(Boolean) : [];
      return {
        name: text(item.name) || `Item ${index + 1}`,
        detail: [text(item.size), text(item.plan), addons.length ? `+ ${addons.join(', ')}` : ''].filter(Boolean).join(' · ') || 'Purchase',
        qty: Number(item.qty) || 1,
        price: Number(item.price) || 0,
        img: text(item.img) || undefined,
        pid: text(item.pid || item.id) || undefined,
      };
    }) : [];
    const order = {
      id: orderId,
      date: text(record.created_at) || new Date().toISOString(),
      name: text(record.name) || 'Customer',
      phone: text(record.phone),
      email: text(record.email),
      event: text(record.event_date) || 'TBD',
      items,
      total: Number(record.total) || 0,
      deposit: Number(record.deposit) || 0,
      token: Number(record.token_amount) || 0,
      mode: text(record.payment_mode) || 'upi-qr-full',
      status: text(record.status) || 'new',
      payStatus: text(record.payment_status) || 'unverified',
    };
    if (order.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
      throw new Error('Order has an invalid customer email');
    }
    const store = await getStoreSettings();
    const pdf = generateInvoicePDF(order, {
      brand: store.brand,
      phone: store.phone,
      email: store.email,
      address: store.address,
      paymentId: text(record.payment_id) || undefined,
    });
    const filename = `TheKissa-Invoice-${orderId}.pdf`;
    const adminPhone = normalizedPhone(store.phone);
    const customerPhone = normalizedPhone(order.phone);
    const failures: string[] = [];
    let mediaId: string | null = null;

    await deliver(orderId, 'admin_whatsapp', () => sendAdminWhatsApp(adminPhone, record), failures);
    await deliver(orderId, 'customer_whatsapp', async () => {
      mediaId = await uploadInvoice(pdf, filename);
      await sendCustomerWhatsApp(customerPhone, orderId, mediaId, filename);
    }, failures);
    if (order.email) {
      await deliver(orderId, 'customer_email', () => sendCustomerEmail(order.email, orderId, pdf, filename), failures);
    }
    if (failures.length) {
      res.status(502).json({ error: 'One or more order notifications failed', failedChannels: failures });
      return;
    }
    res.status(200).json({ ok: true, orderId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown notification error';
    console.error('Order notification webhook failed:', message);
    res.status(500).json({ error: 'Order notification processing failed' });
  }
}
