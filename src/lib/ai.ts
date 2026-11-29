// AI Assistant brain — demo mode (runs without an API key)
// If VITE_AI_API_URL + VITE_AI_API_KEY are set, calls the live LLM; otherwise local smart rules.
// Local rules run on PRODUCTS data, so it never quotes wrong rates/sizes.

import { PRODUCTS } from '../data/products';

const AI_URL = (import.meta.env.VITE_AI_API_URL as string) || '';
const AI_KEY = (import.meta.env.VITE_AI_API_KEY as string) || '';

// NOTE: This key becomes PUBLIC in the frontend bundle — never put a real provider secret
// here. Use your backend proxy URL for the live LLM and
// always keep secrets server-side.
if (AI_KEY && typeof location !== 'undefined' && !/localhost|127\.0\.0\.1/.test(location.hostname)) {
  console.warn('[ai] VITE_AI_API_KEY is bundled publicly in the frontend. Use a backend proxy and keep real provider keys server-side.');
}

export interface ChatProduct {
  id: string;
  name: string;
  price: number;
  fabric: string;
}

function pickProducts(query: string, limit = 3): ChatProduct[] {
  const q = query.toLowerCase();
  let list = [...PRODUCTS];

  // Category detect
  if (/bridal|premium|designer|dulhan|lehenga/.test(q)) list = list.filter((p) => p.category === 'premium');
  else if (/chaniya|choli|blouse|ghaghra|women|ladies|koti|dupatta/.test(q)) list = list.filter((p) => p.category === 'women');
  else if (/\bmen\b|menswear|gents|shirt|trouser/.test(q)) list = list.filter((p) => p.category === 'men');

  // budget detect — "1500", "₹2000", "under 2000"
  const m = q.match(/(\d{3,5})/);
  if (m) {
    const budget = parseInt(m[1], 10);
    if (budget >= 500 && budget <= 15000) {
      list = list.filter((p) => p.buy <= budget).sort((a, b) => b.rating - a.rating);
    }
  }

  // color detect
  const colors = ['red', 'white', 'black', 'yellow', 'green', 'pink', 'wine', 'gold', 'navy', 'mirror', 'multicolor'];
  const wantColor = colors.find((c) => q.includes(c));
  if (wantColor) {
    const matched = list.filter((p) =>
      `${p.name} ${p.colors.join(' ')} ${p.hindi}`.toLowerCase().includes(wantColor)
    );
    if (matched.length) list = matched;
  }

  if (!list.length) list = [...PRODUCTS].sort((a, b) => b.rating - a.rating);
  return list.slice(0, limit).map((p) => ({ id: p.id, name: p.name, price: p.buy, fabric: p.fabric }));
}

function localReply(query: string): { text: string; products: ChatProduct[] } {
  const q = query.toLowerCase();

  if (/namaste|hello|hi\b|hey|sat sri|kem cho/.test(q) && q.length < 20) {
    return {
      text: 'Hello! I am the TheKissa.co assistant. Tell me your budget, size or preferred style and I will share matching items from the current collection.',
      products: pickProducts('', 3),
    };
  }
  if (/rent|rental/.test(q)) {
    return { text: 'TheKissa offers its listed products for one-time purchase through the online store.', products: [] };
  }
  if (/\bmen\b|menswear|gents|shirt|trouser/.test(q) && !PRODUCTS.some((p) => p.category === 'men')) {
    return { text: "Men's products are not listed in the current catalog yet. Please check back or contact TheKissa for updates.", products: [] };
  }
  if (/jhumka|jewell|accessor|kamarbandh|mojari|pagdi|dandiya|dupatta|latkan|complete look|poora look|model ne/.test(q)) {
    return { text: 'Open a product page to review its listed details and available add-ons. You can add products to your cart for purchase.', products: pickProducts(query, 3) };
  }
  if (/deliver|delivery|shipping|kitne din|kab aayega/.test(q)) {
    return { text: 'Please contact TheKissa to confirm delivery availability and timing for your location.', products: [] };
  }
  if (/size/.test(q)) {
    return { text: 'Sizes S to XXL available — tell me your size and I will suggest the best option.', products: pickProducts(query, 3) };
  }
  if (/price|rate|cost|charge|paisa/.test(q) && !/\d/.test(q)) {
    return { text: 'Product prices are shown on their listings. Share a budget and I can help find items within it.', products: pickProducts('', 3) };
  }
  if (/book|order|reserve|buy|lena hai/.test(q)) {
    const recs = pickProducts(query, 3);
    return { text: `Here are ${recs.length} items from the current collection. Select one, choose your size and quantity, and add it to your cart.`, products: recs };
  }

  const recs = pickProducts(query, 3);
  if (recs.length) {
    const lines = recs.map((r, i) => `${i + 1}. ${r.name} (${r.id}) — ₹${r.price.toLocaleString('en-IN')} · ${r.fabric}`).join('\n');
    return { text: `Here are your ${recs.length} best matches:\n${lines}\n\nTell me more about size or budget and I will filter further?`, products: recs };
  }
  return { text: 'Got it! Share your budget + size — e.g. "wine chaniya M under 2000".', products: [] };
}

export async function askAssistant(query: string): Promise<{ text: string; products: ChatProduct[]; live: boolean }> {
  if (/\bmen\b|menswear|gents|shirt|trouser/.test(query) && !PRODUCTS.some((p) => p.category === 'men')) {
    const r = localReply(query);
    return { ...r, live: false };
  }
  // If a live LLM is configured, send it there (with products context)
  if (AI_URL && AI_KEY) {
    try {
      const res = await fetch(AI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${AI_KEY}` },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `You are TheKissa.co's clothing and accessories shopping assistant. Reply in English, briefly. Only suggest from this catalog: ${PRODUCTS.map((p) => `${p.id}:${p.name}:Rs${p.buy}:${p.category}`).join(', ')}. Never invent products or prices. All listed items are for purchase only.`,
            },
            { role: 'user', content: query },
          ],
        }),
      });
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content || data?.text || '';
      if (text) return { text, products: pickProducts(query, 3), live: true };
    } catch {
      // fallback local
    }
  }
  const r = localReply(query);
  return { ...r, live: false };
}
