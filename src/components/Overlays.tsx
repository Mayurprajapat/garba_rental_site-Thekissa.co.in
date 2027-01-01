import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, CheckCircle2, ChevronDown, CreditCard, Download, Heart, Mail, MapPin, MessageCircle, Minus, Plus, ReceiptText, ShieldCheck, ShoppingBag, ShoppingBasket, Sparkles, Star, Trash2, Truck, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addonTotal, lookFor, normalizeSizes, photosFor, rentalPlan, rentalPrice, spinFramesFor, STORE, waLink, type Accessory, type Category, type RentalDays } from '../data/products';
import { itemImgFor } from '../lib/items';
import { getLocalBookings } from '../lib/localAdmin';
import { fetchOrderById, cloudLookupDiag, isUtrUsed, saveBooking } from '../lib/db';
import { looksFakeUtr } from '../lib/utr';
import { formatINR, isSecureOrderId, isValidIndianPhone, isValidInstagramUsername, makeOrderId, normalizeInstagramUsername } from '../lib/order';
import { useProducts } from '../lib/ProductsContext';
import { QRCodeSVG } from 'qrcode.react';
import { getSiteContent, useSiteVersion } from '../lib/siteContent';
import { isValidVpa, merchantUpi, upiUrl } from '../lib/upi';
import { fetchApprovedReviews, getLocalReviews, safeReviewPhotoUrl, submitReview, type Review } from '../lib/reviews';
import { validReview } from '../lib/reviewForm';
import { OPEN_ORDERS_EVENT, clearMyOrdersFully, getMyOrders, saveMyOrder, subscribeMyOrders, type MyOrder, type MyOrderItem } from '../lib/myOrders';
import { dataUrlToBlob, fileToCompressedDataUrl } from '../lib/proof';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { promoDiscount, type Plan } from '../store/useStore';
import { useStore } from '../store/useStore';
import SpinViewer from './SpinViewer';
import ManagedImage from './ManagedImage';

const SIZE_MEASUREMENTS: Record<string, { bust: string; waist: string; length: string }> = {
  S: { bust: '34"', waist: '28"', length: '57"' },
  M: { bust: '36"', waist: '30"', length: '57"' },
  L: { bust: '38"', waist: '32"', length: '57"' },
  XL: { bust: '40"', waist: '34"', length: '58"' },
  XXL: { bust: '42"', waist: '36"', length: '58"' },
};

export function QuickView() {
  const { products } = useProducts();
  const siteV = useSiteVersion();
  const id = useStore((s) => s.quickView);
  const mode = useStore((s) => s.quickViewMode);
  const rentDays = useStore((s) => s.quickViewDays);
  const setQuickView = useStore((s) => s.setQuickView);
  const addToCart = useStore((s) => s.addToCart);
  const toggleWish = useStore((s) => s.toggleWish);
  const wishlist = useStore((s) => s.wishlist);
  const p = products.find((x) => x.id === id) ?? null;
  const [picked, setPicked] = useState<string[]>([]);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [spin, setSpin] = useState(false);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState('');
  useEffect(() => { setPicked([]); setPhotoIdx(0); setSpin(false); setQty(1); setSize(''); }, [id]);
  // When the modal is open, lock the background page — all scrolling stays inside the card
  useEffect(() => {
    if (!p) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setQuickView(null); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [p]);
  const completeLook = getSiteContent().completeLook;
  const lookTitle = completeLook?.title?.trim() || 'THE MODEL WORE THIS';
  const lookSubtitle = completeLook?.subtitle?.trim() || 'The complete look is right here — nothing to search for.';
  const look = useMemo(() => (p ? lookFor(p) : []), [p, siteV]);
  const sizes = useMemo(() => normalizeSizes((p as any)?.sizes), [p]);
  const selSize = sizes.includes(size) ? size : sizes[0];
  const sizeRows = sizes.flatMap((label) => {
    const measurements = SIZE_MEASUREMENTS[label];
    return measurements ? [{ label, ...measurements }] : [];
  });
  const photos = useMemo(() => (p ? photosFor(p) : []), [p]);
  const frames = useMemo(() => (p ? spinFramesFor(p) : []), [p]);
  const canSpin = frames.length > 1;
  const paidAddons = look.filter((a) => a.tag === 'addon');
  const pickedTotal = p ? addonTotal(p, picked) : 0;
  const soldOut = (p?.stock ?? 1) <= 0;
  const basePrice = p ? (mode === 'rent' ? rentalPrice(p, rentDays) : p.buy) : 0;
  const lineTotal = basePrice + pickedTotal;
  const togglePick = (name: string) =>
    setPicked((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  const addDress = () => {
    if (!p || soldOut) return;
    addToCart(p.id, selSize, mode === 'rent' ? rentalPlan(rentDays) : 'buy', picked.length ? picked : undefined, undefined, qty);
    setQuickView(null);
  };
  return (
    <AnimatePresence>
      {p && (
        <motion.div className="editorial-quick-view fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setQuickView(null)} />
          <motion.div initial={{ y: 60, scale: 0.99 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60, scale: 0.99 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="editorial-quick-view-card relative bg-[#fffdfa] rounded-t-[1.5rem] sm:rounded-[1.5rem] max-w-4xl w-full overflow-y-auto md:overflow-hidden overscroll-contain grid md:grid-cols-[0.9fr_1.1fr] max-h-[94dvh] sm:max-h-[92vh] shadow-[0_50px_110px_-42px_rgba(35,25,20,.62)] ring-1 ring-[#e2d9ce]">
            <div className="bg-[#f3eee6] flex flex-col min-h-0 img-sheen">
              <div className="relative aspect-[3/4] max-h-[44dvh] md:aspect-auto md:h-[540px] md:max-h-[80vh] overflow-hidden shrink-0">
                {spin && canSpin ? (
                  <SpinViewer photos={frames} name={p.name} />
                ) : (
                <>
                <ManagedImage key={photos[photoIdx] ?? p.img} src={photos[photoIdx] ?? p.img} alt={p.name} fit="contain" className="w-full h-full" />
                {soldOut && <span className="absolute inset-0 grid place-items-center bg-black/45 z-[2]"><span className="bg-white text-black text-[12px] font-black tracking-[0.14em] rounded-full px-4 py-2">OUT OF STOCK</span></span>}
                {p.badge && !soldOut && <span className="absolute top-4 left-4 bg-[#1E1C1A] text-[#FFFFFF] text-[10px] font-bold tracking-[0.12em] rounded-full px-3 py-1.5 border border-[#FAFAF9]/70 z-[2]">{p.badge}</span>}
                {photoIdx > 0 && (
                  <span className="absolute top-4 right-4 bg-black/60 backdrop-blur text-white text-[10.5px] font-semibold rounded-full px-3 py-1.5">Same dress • another angle</span>
                )}
                </>
                )}
                {canSpin && (
                  <button onClick={() => { setSpin((v) => !v); }}
                    className="absolute bottom-3 right-3 z-[2] bg-[#FAFAF9]/65 backdrop-blur text-[#1E1C1A] text-[11px] font-bold rounded-full px-3.5 py-2 hover:bg-[#1E1C1A] hover:text-[#FFFFFF] transition">
                    {spin ? '✕ Photos' : '⟳ 360°'}
                  </button>
                )}
              </div>
            {photos.length > 1 && (
              <div className="flex gap-1.5 sm:gap-2 p-2 sm:p-2.5 bg-white border-t border-black/10 shrink-0">
                {photos.map((src, i) => (
                  <button key={`${src}-${i}`} onClick={() => { setPhotoIdx(i); setSpin(false); }} aria-label={`Photo ${i + 1}`}
                    className={`rounded-lg sm:rounded-xl overflow-hidden border-2 transition shrink-0 ${i === photoIdx ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'}`}>
                    <ManagedImage src={src} alt={`${p.name} photo ${i + 1}`} fit="contain" className="w-11 h-13 sm:w-14 sm:h-16" />
                  </button>
                ))}
                <span className="self-center text-[10.5px] sm:text-[11px] text-black/45 font-medium ml-1">Tap to<br />switch angle</span>
              </div>
            )}
            </div>
            <div className="p-4 sm:p-5 min-h-0 md:max-h-[88vh] md:overflow-y-auto md:overscroll-contain">
              <button onClick={() => setQuickView(null)} aria-label="Close" className="absolute top-4 right-4 w-10 h-10 grid place-items-center rounded-full bg-black/[.06] backdrop-blur hover:bg-[#c9a44a] hover:text-black transition z-[3]"><X size={16} /></button>
              <p className="text-[11px] font-bold tracking-[0.14em] text-neutral-400">{p.id} · {p.fabric.toUpperCase()}</p>
              <h3 className="premium-heading font-display font-black text-[22px] leading-tight mt-1.5 text-black">{p.name}</h3>
              <p className="text-[13px] text-neutral-500 mt-0.5">{p.hindi}</p>
              <div className="flex items-center gap-1.5 text-[13px] mt-2.5"><Star size={14} className="fill-[#c9960a] text-[#c9960a]" /><b>{p.rating}</b><span className="text-neutral-400">({p.reviews} reviews)</span></div>
              {!!look.length && (
                <div className="mt-4 rounded-2xl border border-black/[.07] bg-[#fafafa] p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-black"><Sparkles size={13} className="text-[#c9a44a]" /> {lookTitle}</p>
                  <p className="text-[11.5px] text-neutral-500 mt-0.5">{lookSubtitle}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {look.filter((a) => a.tag !== 'addon').map((a) => (
                      <div key={a.name} className="flex items-center gap-2 text-[12.5px] bg-white border border-black/[.07] rounded-xl px-3 py-2 transition">
                        <Check size={14} className="text-emerald-600 shrink-0" />
                        <span className="font-medium flex-1">{a.name}</span>
                        <span className={`text-[10px] font-bold rounded-full px-2 py-0.5 ${a.tag === 'free' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-black/[.05] text-black/60'}`}>
                          {a.tag === 'free' ? 'FREE' : 'INCLUDED'}
                        </span>
                      </div>
                    ))}
                    {paidAddons.map((a) => {
                      const on = picked.includes(a.name);
                      return (
                        <div key={a.name} className="flex gap-1.5">
                          <button onClick={() => togglePick(a.name)} title="Add with the dress"
                            className={`flex-1 flex items-center gap-2 text-[12.5px] border rounded-xl px-3 py-2 transition text-left ${on ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FFFFFF]' : 'bg-[#FAFAF9] border-[#E8E8E7]/35 hover:border-[#1E1C1A]/70'}`}>
                            <span className={`w-4 h-4 rounded-md border grid place-items-center shrink-0 ${on ? 'bg-white text-black border-white' : 'border-black/25'}`}>
                              {on && <Check size={12} />}
                            </span>
                            <span className="font-medium flex-1">{a.name}</span>
                            <b className="text-[12px]">+₹{(a.price ?? 0).toLocaleString('en-IN')}</b>
                          </button>
                          <button
                            onClick={() => { addToCart(p.id, 'One-size', 'buy', undefined, { name: a.name, price: a.price ?? 0, img: itemImgFor(a.name, p.img) }, qty); }}
                            title="Purchase this accessory separately"
                            className="shrink-0 text-[11px] font-bold border border-emerald-600 text-emerald-700 rounded-xl px-2.5 hover:bg-emerald-600 hover:text-white transition">
                            Buy<br />only
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {!!paidAddons.length && (
                    <p className="text-[11px] text-[#6f5b6a] mt-2">Select an item to add it to your look, or buy it separately.</p>
                  )}
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-2xl border border-[#e8dfcd] bg-[#f8f5ed] p-1" role="group" aria-label="Choose rent or buy">
                <button type="button" aria-pressed={mode === 'rent'} onClick={() => setQuickView(p.id, 'rent', rentDays)}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-bold transition-all duration-200 ${mode === 'rent' ? 'bg-gradient-to-br from-[#c9a44a] to-[#e8c66a] text-[#1e1c1a] shadow-[0_4px_12px_-5px_rgba(80,57,15,.55)]' : 'text-black/55 hover:bg-white/70 hover:text-black'}`}>
                  <CalendarDays size={15} /> Rent
                </button>
                <button type="button" aria-pressed={mode === 'buy'} onClick={() => setQuickView(p.id, 'buy', rentDays)}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-bold transition-all duration-200 ${mode === 'buy' ? 'bg-gradient-to-br from-[#c9a44a] to-[#e8c66a] text-[#1e1c1a] shadow-[0_4px_12px_-5px_rgba(80,57,15,.55)]' : 'text-black/55 hover:bg-white/70 hover:text-black'}`}>
                  <ShoppingBag size={15} /> Buy
                </button>
              </div>
              {mode === 'rent' && (
                <div className="mt-3 rounded-2xl border border-[#e8dfcd] bg-[#fbf8f1] p-3">
                  <p className="label-pro">Choose rental duration</p>
                  <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label={`${p.name} rental duration`}>
                    {([1, 3, 9] as const).map((option) => (
                      <button key={option} type="button" aria-pressed={rentDays === option}
                        onClick={() => setQuickView(p.id, 'rent', option)}
                        className={`rounded-xl border px-2 py-2 transition ${rentDays === option ? 'border-[#b58a46] bg-[#fff4d8] text-[#654817] ring-1 ring-[#c9a44a]/35 shadow-sm' : 'border-[#e8dfcd] bg-white text-[#66645f] hover:border-[#c9a44a]/60'}`}>
                        <span className="block text-[12px] font-bold">{option} {option === 1 ? 'day' : 'days'}</span>
                        <span className="mt-0.5 block text-[11px] font-semibold">₹{rentalPrice(p, option as RentalDays).toLocaleString('en-IN')}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 rounded-2xl border border-[#c9a44a]/45 bg-[#fffaf0] p-3.5">
                <p className="label-pro">{mode === 'rent' ? `${rentDays}-day rental price` : 'Purchase price'}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <b className="text-[18px]">₹{basePrice.toLocaleString('en-IN')}</b>
                  <span className="text-[11px] font-black text-[#1E1C1A] bg-[#FAFAF9] rounded-full px-2 py-0.5">{mode === 'rent' ? `${rentDays}-DAY RENTAL` : 'ONE-TIME PURCHASE'}</span>
                </div>
              </div>
              <div className="mt-3">
                <p className="label-pro">Select size</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`min-w-11 px-3.5 py-2 rounded-xl text-[13px] font-bold border transition ${s === selSize ? 'bg-[#292720] text-[#fbf9f4] border-[#292720]' : 'bg-white border-black/15 hover:border-black'}`}
                    >{s}</button>
                  ))}
                </div>
              </div>
              <div className="product-detail-trust mt-4" aria-label="Shopping information">
                <span><ShieldCheck size={17} /><b>Secure UPI checkout</b></span>
                <span><Truck size={17} /><b>Order updates</b></span>
                <span><MessageCircle size={17} /><b>Fit help on WhatsApp</b></span>
              </div>
              <details className="product-detail-accordion" open>
                <summary>Description <ChevronDown size={16} /></summary>
                <div className="product-detail-accordion-body">
                  <p>{p.desc || 'Contact us for more details about this style.'}</p>
                  <dl>
                    <div><dt>Fabric</dt><dd>{p.fabric || 'Contact us'}</dd></div>
                    <div><dt>Color</dt><dd>{p.colors?.length ? p.colors.join(', ') : 'Contact us'}</dd></div>
                    <div><dt>Available sizes</dt><dd>{sizes.join(', ')}</dd></div>
                  </dl>
                </div>
              </details>
              <details className="product-detail-accordion">
                <summary>Size Guide <ChevronDown size={16} /></summary>
                <div className="product-detail-accordion-body">
                  {(p.category === 'women' || p.category === 'premium') && sizeRows.length > 0 ? (
                    <>
                      <div className="product-size-table-wrap">
                        <table className="product-size-table">
                          <thead><tr><th>Size</th><th>Bust</th><th>Waist</th><th>Dress length</th></tr></thead>
                          <tbody>{sizeRows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.bust}</td><td>{row.waist}</td><td>{row.length}</td></tr>)}</tbody>
                        </table>
                      </div>
                      <p className="product-size-note">Measurements are approximate and may vary slightly by fit and fabric. Only sizes available for this product are shown.</p>
                    </>
                  ) : (
                    <p>Measurements for this style are not listed yet. Message us on WhatsApp and we’ll help you choose the right size.</p>
                  )}
                </div>
              </details>
              <details className="product-detail-accordion">
                <summary>Delivery, payment &amp; returns <ChevronDown size={16} /></summary>
                <div className="product-detail-accordion-body">
                  <p>Pay securely by UPI QR. The store confirms your order after reviewing payment and availability. Delivery timing and applicable return or exchange terms depend on the item and destination—please confirm with us before paying.</p>
                </div>
              </details>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-3"><b className="font-display text-[22px]">₹{(lineTotal * qty).toLocaleString('en-IN')}</b><span className="text-[11px] font-black text-[#1E1C1A] rounded-full bg-[#FAFAF9] px-2 py-0.5">{mode === 'rent' ? 'RENTAL' : 'PURCHASE'}</span></div>
              <p className="text-[11.5px] text-black/55 font-medium mt-0.5">{mode === 'rent' ? `Price shown is for a ${rentDays}-day rental.` : 'One-time purchase price.'}</p>
              <div className="flex items-center justify-between mt-4 border border-black/10 rounded-2xl px-3.5 py-2.5">
                <span className="text-[12.5px] font-bold">Quantity <span className="block text-[11px] font-normal text-black/50">How many would you like?</span></span>
                <span className="flex items-center gap-2">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity" className="w-9 h-9 grid place-items-center rounded-full border border-black/15 hover:bg-black hover:text-white transition disabled:opacity-30"><Minus size={15} /></button>
                  <b className="w-6 text-center text-[15px] tabular-nums">{qty}</b>
                  <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity" className="w-9 h-9 grid place-items-center rounded-full border border-black/15 hover:bg-black hover:text-white transition disabled:opacity-30"><Plus size={15} /></button>
                </span>
              </div>
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 mt-3">
                <button onClick={addDress} disabled={soldOut} className="btn-primary !py-3 !text-[13px] disabled:opacity-40"><ShoppingBasket size={15} /> {soldOut ? 'Out of stock' : <>{mode === 'rent' ? `Rent for ${rentDays} ${rentDays === 1 ? 'day' : 'days'}` : 'Buy now'}{qty > 1 ? ` · ${qty}` : ''}{pickedTotal ? ` +₹${pickedTotal.toLocaleString('en-IN')}` : ''}</>}</button>
                <button onClick={() => toggleWish(p.id)} className="btn-outline-dark !py-3 !text-[13px]"><Heart size={15} className={wishlist.includes(p.id) ? 'fill-[#c9a44a] text-[#c9a44a]' : ''} /> Wishlist</button>
              </div>
              {soldOut && <p className="text-[12px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-2 text-center">This item is currently out of stock. Please check back soon or ask on WhatsApp.</p>}
              <a href={waLink(`Hi TheKissa.co! I’m interested in ${p.name} (${p.id}), size ${selSize}, ${mode === 'rent' ? `${rentDays}-day rental` : 'purchase'} price ₹${basePrice}. Is it available?`)} target="_blank" className="mt-2 w-full inline-flex items-center justify-center gap-1.5 border border-[#c9a44a]/35 rounded-full py-3 text-[13px] font-semibold hover:border-[#c9a44a] transition"><MessageCircle size={15} /> Ask on WhatsApp</a>
              <ProductReviews productId={p.id} productName={p.name} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const [list, setList] = useState<Review[]>(() => getLocalReviews(productId));
  const [showForm, setShowForm] = useState(false);
  const [rName, setRName] = useState('');
  const [stars, setStars] = useState(5);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let on = true;
    setList(getLocalReviews(productId));
    (async () => {
      try {
        const cloud = await fetchApprovedReviews(productId);
        if (!on) return;
        const seen = new Set(cloud.map((r) => r.id));
        setList([...cloud, ...getLocalReviews(productId).filter((r) => !seen.has(r.id))].slice(0, 10));
      } catch { /* local list is fine */ }
    })();
    return () => { on = false; };
  }, [productId]);

  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setMsg('Please attach an image file (JPG/PNG).'); return; }
    if (f.size > 8 * 1024 * 1024) { setMsg('Photo is too large (max 8MB).'); return; }
    setMsg('');
    const small = await fileToCompressedDataUrl(f);
    if (!small) { setMsg('Could not read that photo — please try another.'); return; }
    setPhoto(small);
  };

  const submit = async () => {
    const err = validReview(rName, stars, text);
    if (err) { setMsg(err); return; }
    if (busy) return;
    setBusy(true);
    setMsg('');
    try {
      let url: string | undefined;
      if (photo && isSupabaseConfigured && supabase) {
        try {
          const blob = dataUrlToBlob(photo);
          if (blob) {
            const extension = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
            const path = `reviews/${productId}-${Date.now()}.${extension}`;
            const { error } = await supabase.storage.from('review-photos').upload(path, blob, { contentType: blob.type, upsert: false });
            if (!error) url = supabase.storage.from('review-photos').getPublicUrl(path).data.publicUrl || undefined;
          }
        } catch { /* local copy fallback below */ }
      }
      const mode = await submitReview({ productId, name: rName, rating: stars, text, photoUrl: url || (!isSupabaseConfigured ? photo || undefined : undefined) });
      setMsg(mode === 'cloud' ? 'Thanks! Your review will appear after store approval.' : 'Thanks! Your review is saved.');
      setRName(''); setStars(5); setText(''); setPhoto(null); setShowForm(false);
      setList(getLocalReviews(productId).length ? [...(await fetchApprovedReviews(productId)), ...getLocalReviews(productId)].slice(0, 10) : list);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-black/[.07] bg-[#fafafa] p-3.5">
      <div className="flex items-center gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] text-black"><Star size={13} className="fill-[#c9960a] text-[#c9960a]" /> CUSTOMER REVIEWS{list.length > 0 ? ` (${list.length})` : ''}</p>
        <button onClick={() => { setShowForm((v) => !v); setMsg(''); }} className="ml-auto text-[12px] font-bold text-[#8a6d1f] underline underline-offset-2">{showForm ? 'Close' : 'Write a review'}</button>
      </div>
      {list.length === 0 && !showForm && <p className="text-[12px] text-black/50 mt-1.5">No reviews yet — be the first to share your look.</p>}
      {list.length > 0 && (
        <div className="mt-2 space-y-2">
          {list.slice(0, 3).map((r) => {
            const photoUrl = safeReviewPhotoUrl(r.photo);
            return (
              <div key={r.id} className="bg-white border border-black/[.07] rounded-xl p-2.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={11} className={i <= r.rating ? 'fill-[#c9960a] text-[#c9960a]' : 'text-black/20'} />
                  ))}
                  <b className="text-[12px] ml-1">{r.name}</b>
                </div>
                <p className="text-[12.5px] text-neutral-600 mt-1 leading-relaxed">{r.text}</p>
                {photoUrl && <a href={photoUrl} target="_blank" rel="noopener noreferrer"><ManagedImage src={photoUrl} alt={`${r.name}'s Garba look in ${productName}`} loading="lazy" fit="contain" className="mt-1.5 w-20 h-20 rounded-xl border hover:opacity-90 transition" /></a>}
              </div>
            );
          })}
        </div>
      )}
      {showForm && (
        <div className="mt-2.5 space-y-2 bg-white border border-black/[.07] rounded-xl p-3">
          <div className="flex items-center gap-1">
            <span className="text-[12px] font-bold mr-1">Rating:</span>
            {[1, 2, 3, 4, 5].map((i) => (
              <button key={i} onClick={() => setStars(i)} aria-label={`${i} star`} className="p-0.5">
                <Star size={18} className={i <= stars ? 'fill-[#c9960a] text-[#c9960a]' : 'text-black/20 hover:text-black/40'} />
              </button>
            ))}
          </div>
          <input value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Your name" maxLength={60} className="w-full border border-black/15 rounded-xl px-3 py-2 text-[13px] outline-none focus:border-black" />
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="How was the fit, look, delivery?" rows={2} maxLength={500} className="w-full border border-black/15 rounded-xl px-3 py-2 text-[13px] outline-none focus:border-black resize-none" />
          <label className="block text-[12px] font-bold">Your Garba look photo (optional)
            <input type="file" accept="image/*" onChange={(e) => pickPhoto(e.target.files?.[0])} className="mt-1 w-full text-[13px] file:mr-2 file:rounded-full file:border file:border-black/15 file:bg-black file:text-white file:text-[12px] file:font-bold file:px-3 file:py-1.5" />
          </label>
          {photo && <ManagedImage src={photo} alt="Review photo preview" fit="contain" className="w-20 h-20 rounded-xl border" />}
          {msg && <p className="text-[12px] bg-[#faf7ef] border border-[#c9a44a]/40 rounded-xl px-3 py-2">{msg}</p>}
          <button onClick={submit} disabled={busy} className="btn-primary w-full !py-2.5 !text-[13px] disabled:opacity-50">{busy ? 'Submitting…' : 'Submit review'}</button>
        </div>
      )}
      {!showForm && msg && <p className="text-[12px] bg-[#faf7ef] border border-[#c9a44a]/40 rounded-xl px-3 py-2 mt-2">{msg}</p>}
    </div>
  );
}

export function CartDrawer() {
  const { products } = useProducts();
  useSiteVersion();
  const open = useStore((s) => s.cartOpen);
  const setOpen = useStore((s) => s.setCartOpen);
  const cart = useStore((s) => s.cart);
  const remove = useStore((s) => s.removeFromCart);
  const setQty = useStore((s) => s.setQty);
  const clear = useStore((s) => s.clearCart);

  const [step, setStep] = useState<'cart' | 'details' | 'qr' | 'done'>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [instagramUsername, setInstagramUsername] = useState('');
  const [utr, setUtr] = useState('');
  // Payment screenshot — required along with UTR (compressed dataURL preview)
  const [shot, setShot] = useState<string | null>(null);
  const [shotBusy, setShotBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  // Honeypot bot-trap — humans never fill it (off-screen field)
  const [company, setCompany] = useState('');
  const [paying, setPaying] = useState(false);
  const [err, setErr] = useState('');
  const [deliveryNotice, setDeliveryNotice] = useState('');
  const [tab, setTab] = useState<'list' | 'orders'>('list');
  const [orders, setOrders] = useState<MyOrder[]>([]);
  // Cloud order lookup uses the unguessable reference shown in the confirmation.
  const [lookupId, setLookupId] = useState('');
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupMsg, setLookupMsg] = useState('');
  const [pendingOrderId, setPendingOrderId] = useState('');
  const [order, setOrder] = useState<{ id: string; paymentId: string; mode: string; token: number; total: number; deposit: number; lines: string[]; items: MyOrder['items'] } | null>(null);
  const [promo, setPromo] = useState('');
  // Full-view (lightbox) for order photos in the cart
  const [viewPhoto, setViewPhoto] = useState<{ src: string; name: string } | null>(null);
  const address = [streetAddress.trim(), city.trim(), state.trim(), pinCode.trim()].filter(Boolean).join(', ');
  // Older orders did not save img — find a fallback photo from the catalog (pid → name → id in detail)
  const orderImgFor = (it: MyOrderItem): string | undefined => {
    if (it.img) return it.img;
    try {
      if (it.pid) {
        const byId = products.find((p) => p.id === it.pid);
        if (byId?.img) return byId.img;
      }
      const byName = products.find((p) => p.name === it.name);
      if (byName?.img) return byName.img;
      const idInDetail = products.find((p) => it.detail && it.detail.includes(p.id));
      if (idInDetail?.img) return idInDetail.img;
    } catch { /* ignore */ }
    return undefined;
  };
  const wasOpen = useRef(false);
  const resetAndClose = () => {
    setViewPhoto(null);
    setOpen(false);
    setTimeout(() => { setStep('cart'); setOrder(null); setErr(''); setDeliveryNotice(''); setUtr(''); setShot(null); setPromo(''); setName(''); setPhone(''); setEmail(''); setStreetAddress(''); setCity(''); setState(''); setPinCode(''); setInstagramUsername(''); setLookupMsg(''); }, 400);
  };

  // Compress screenshot immediately on pick (photos up to 8MB are OK)
  const onShot = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { setErr('Please attach an image file (JPG/PNG) of your payment.'); return; }
    if (f.size > 8 * 1024 * 1024) { setErr('Screenshot is too large (max 8MB) — take a smaller photo.'); return; }
    setErr('');
    setShotBusy(true);
    try {
      const small = await fileToCompressedDataUrl(f);
      if (!small) { setErr('Could not read that image — please try another screenshot.'); return; }
      setShot(small);
    } finally {
      setShotBusy(false);
    }
  };
  // If the drawer opens with an empty list but orders exist — show My Orders directly (so the user doesn't have to hunt for View order)
  useEffect(() => {
    if (open && !wasOpen.current) {
      try {
        setStep('cart');
        if (cart.length === 0 && getMyOrders().length > 0) setTab('orders');
      } catch { /* ignore */ }
    }
    wasOpen.current = open;
  }, [open, cart.length]);
  // Open the orders tab directly from the Navbar "My Orders" button
  useEffect(() => {
    const openOrders = () => {
      setStep('cart');
      setTab('orders');
      setOpen(true);
    };
    window.addEventListener(OPEN_ORDERS_EVENT, openOrders);
    return () => window.removeEventListener(OPEN_ORDERS_EVENT, openOrders);
  }, [setOpen]);

  const rowPrice = (r: { p: { buy: number; rent1: number; rent3: number; rent9: number; category: Category; desc: string; accessories?: Accessory[] }; plan: Plan; addons?: string[]; single?: { price: number } }) => {
    const days: RentalDays | null = r.plan === '1day' ? 1 : r.plan === '3day' ? 3 : r.plan === '9day' ? 9 : null;
    return r.single ? r.single.price : ((days ? rentalPrice(r.p, days) : r.p.buy) + addonTotal(r.p, r.addons));
  };

  // Lock the background page when the drawer is open + close on Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (viewPhoto) setViewPhoto(null); else resetAndClose(); } };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, viewPhoto]);

  useEffect(() => {
    const refreshOrders = () => {
      const list = getMyOrders();
      // If the admin gave a decision / ready date, pull it from the booking record (shows instantly on the same device)
      // Downgrade guard: never revert a confirmed/onway/delivered/returned/cancelled order
      // back to 'new' (old booking record).
      try {
        const byId = new Map(getLocalBookings().map((b) => [b.order_id, b]));
        list.forEach((o) => {
          const b = byId.get(o.id);
          if (!b) return;
          if (b.ready_date) (o as MyOrder).readyDate = b.ready_date;
          if (b.status) {
            const incoming = String(b.status);
            const prev = String(o.status || '');
            // 'new' must never overwrite confirmed/delivered/returned/cancelled
            if (!(incoming === 'new' && prev && prev !== 'new')) {
              (o as MyOrder).status = b.status;
            }
          }
          if (b.admin_note) (o as MyOrder).note = b.admin_note;
          if ((b as any).payment_status) (o as MyOrder).payStatus = (b as any).payment_status;
          // If the old snapshot lacks a photo, attach the one from the booking record
          try {
            const bItems: any[] = Array.isArray((b as any).items) ? (b as any).items : [];
            if (bItems.length === o.items.length) {
              o.items.forEach((it, i) => {
                if (!it.img) {
                  const src = bItems[i]?.img || bItems[i]?.single?.img;
                  if (src) it.img = String(src);
                }
                if (!it.pid) {
                  const pid = bItems[i]?.id || bItems[i]?.pid;
                  if (pid) it.pid = String(pid);
                }
              });
            }
          } catch { /* ignore */ }
        });
      } catch { /* ignore */ }
      setOrders(list);
    };
    refreshOrders();
    const unsub = subscribeMyOrders(refreshOrders);
    return unsub;
  }, []);

  // Fetch the latest status from the cloud (so the customer sees an admin cancel/confirm).
  // Silent sync once on drawer open + on the My Orders tab — on top of the same-device local merge.
  // A new status replaces the OLD one (cancel after confirm → only cancel is shown).
  const syncing = useRef(false);
  const [syncingUi, setSyncingUi] = useState(false);
  const syncCloudStatuses = async (silent = true): Promise<number> => {
    if (syncing.current) return 0;
    const mine = getMyOrders();
    if (!mine.length) return 0;
    const before = new Map(mine.map((o) => [o.id, `${o.status || ''}|${o.note || ''}|${o.readyDate || ''}|${(o as MyOrder).payStatus || ''}`]));
    syncing.current = true;
    if (!silent) setSyncingUi(true);
    try {
      await Promise.allSettled(mine.slice(0, 20).map((o) => fetchOrderById(o.id, { refresh: true })));
    } catch { /* if offline, the local copy is fine */ }
    syncing.current = false;
    if (!silent) setSyncingUi(false);
    let changed = 0;
    try {
      for (const o of getMyOrders()) {
        const prev = before.get(o.id);
        const now = `${o.status || ''}|${o.note || ''}|${o.readyDate || ''}|${(o as MyOrder).payStatus || ''}`;
        if (prev !== undefined && prev !== now) changed++;
      }
    } catch { /* ignore */ }
    return changed;
  };
  const refreshStatuses = async () => {
    const n = await syncCloudStatuses(false);
    if (n > 0) setLookupMsg(`✓ ${n} order${n === 1 ? '' : 's'} updated — latest status is shown below.`);
    else if (isSupabaseConfigured && cloudLookupDiag() === 'missing') setLookupMsg('Store sync setup is pending (one-time) — ask the store to enable it, then try again.');
    else setLookupMsg('✓ Already up to date — no new update from the store.');
    setTab('orders');
  };
  // Refresh only orders already saved on this device, using each unguessable order reference.
  const fastSyncOrders = async (): Promise<MyOrder[]> => {
    try {
      const mine = getMyOrders();
      if (!mine.length) return [];
      const before = new Map(mine.map((o) => [o.id, `${o.status || ''}|${o.note || ''}|${o.readyDate || ''}|${o.payStatus || ''}`]));
      await syncCloudStatuses(true);
      return getMyOrders().filter((o) => {
        const p = before.get(o.id);
        return p !== undefined && p !== `${o.status || ''}|${o.note || ''}|${o.readyDate || ''}|${o.payStatus || ''}`;
      });
    } catch { return []; }
  };
  useEffect(() => {
    if (open) {
      try {
        if (getMyOrders().length > 0) syncCloudStatuses(true);
      } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, tab]);

  // Fast live status — as soon as the admin panel changes (max ~10s), the customer gets a
  // PARTICULAR status + toast in My Orders. Only saved order references are queried;
  // the same browser already updates
  // same-second via events.
  const pushToast = useStore((s) => s.pushToast);
  useEffect(() => {
    let stop = false;
    const statusText = (s?: string) =>
      s === 'confirmed' ? 'Confirmed ✓'
      : s === 'onway' ? 'On the way 🚚 — arriving soon'
      : s === 'delivered' ? 'Delivered ✓ — enjoy!'
      : s === 'returned' ? 'Completed ✓'
      : s === 'cancelled' ? 'Cancelled — tap My Orders' : 'Order update — tap My Orders';
    const fastTick = async () => {
      try {
        if (stop || document.visibilityState === 'hidden') return;
        if (!getMyOrders().length) return;
        const changed = await fastSyncOrders();
        if (changed.length && !stop) {
          changed.slice(0, 2).forEach((o) => pushToast(`Order ${o.id}: ${statusText(o.status)}`));
        }
      } catch { /* if offline, retry on the next tick */ }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') fastTick();
    };
    fastTick();
    const t = setInterval(fastTick, 10000);
    window.addEventListener('focus', fastTick);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      stop = true;
      clearInterval(t);
      window.removeEventListener('focus', fastTick);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(() => cart.map((c) => ({ ...c, p: products.find((x) => x.id === c.id)! })).filter((r) => r.p), [cart, products]);
  const subtotal = rows.reduce((a, r) => a + rowPrice(r) * r.qty, 0);
  const deposit = 0;
  const disc = promo.trim() ? promoDiscount(subtotal, promo) : 0;
  const total = subtotal - disc;
  const payAmount = total;

  const runLookupById = async () => {
    const needle = lookupId.trim().toUpperCase();
    if (!needle) { setLookupMsg('Please enter the complete Order ID from your order confirmation.'); return; }
    setLookupBusy(true);
    setLookupMsg('');
    try {
      const found = await fetchOrderById(needle);
      if (found) {
        setLookupMsg(`✓ Order ${found.id} found — shown below.`);
        setTab('orders');
      } else {
        setLookupMsg('Order not found. Enter the complete Order ID from your confirmation. Older orders may only be available on the original device.');
      }
    } catch {
      setLookupMsg('Could not search right now — please try again.');
    } finally {
      setLookupBusy(false);
    }
  };

  // Designer invoice PDF — store details for the bill footer (PDF lib lazy-loads: the site won't slow down)
  const invoiceOpts = () => ({ brand: STORE.brand, phone: STORE.phoneDisplay, email: STORE.email, address: STORE.addressLong });
  const downloadDoneInvoice = async () => {
    if (!order) return;
    const { downloadInvoicePDF } = await import('../lib/invoice');
    downloadInvoicePDF({
      id: order.id,
      date: new Date().toISOString(),
      name: name.trim() || 'Customer',
      phone: phone.trim(),
      event: '',
      items: order.items,
      total: order.total,
      deposit: order.deposit,
      token: order.token,
      mode: order.mode,
    }, { ...invoiceOpts(), paymentId: order.paymentId || undefined });
  };

  const validateDetails = () => {
    if (name.trim().length < 3) return 'Please enter your full name';
    if (!isValidIndianPhone(phone)) return 'Please enter a valid 10-digit mobile number';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Please enter a valid email address';
    if (!streetAddress.trim() || !city.trim() || !state.trim()) return 'Please complete your street address, city and state';
    if (!/^[1-9]\d{5}$/.test(pinCode.trim())) return 'Please enter a valid 6-digit PIN code';
    if (!isValidInstagramUsername(instagramUsername)) return 'Please enter a valid Instagram username';
    if (!rows.length) return 'Your list is empty';
    return '';
  };

  const rowLabel = (r: { plan: Plan; size: string; qty: number; addons?: string[] }) => {
    const days = r.plan === '1day' ? 1 : r.plan === '3day' ? 3 : r.plan === '9day' ? 9 : null;
    const base = `${days ? `${days}-day rental` : 'Purchase'} · ${r.size} x${r.qty}`;
    return r.addons?.length ? `${base} + ${r.addons.join(', ')}` : base;
  };

  // The order always stays on the website — My Orders snapshot.
  // MANUAL CONFIRM: status 'new' = payment sent, admin confirmation pending.
  // The admin confirms after seeing a genuine payment, and cancels fake-UTR ones.
  const snapOrder = (orderId: string, token: number, mode: string, proof?: string) => saveMyOrder({
    id: orderId,
    date: new Date().toISOString(),
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim() || undefined,
    event: '',
    items: rows.map((r) => ({
      name: r.single ? r.single.name : r.p.name,
      detail: r.single ? `${r.p.id} collection item` : rowLabel(r),
      qty: r.qty,
      price: rowPrice(r) * r.qty,
      img: r.single?.img ?? r.p.img,
      pid: r.p.id,
    })),
    total,
    deposit,
    token,
    mode,
    status: 'new',
    proof,
  });

  const buildCustomerMsg = (o: { id: string; total: number; token: number }) =>
    `Order received — payment verification is pending.\n\nOrder ID: ${o.id}\nName: ${name}\nTotal: ${formatINR(o.total)}\nPayment submitted: ${formatINR(o.token)}\n\nYou can check order updates in My Orders. Thank you for shopping with TheKissa.co!`;

  const orderLines = () => rows.map((r, i) => r.single
    ? `${i + 1}. ${r.single.name} (accessory only — ${r.p.id} look) x${r.qty} = ${formatINR(r.single.price * r.qty)}`
    : `${i + 1}. ${r.p.name} (${r.p.id}) — ${rowLabel(r)} = ${formatINR(rowPrice(r) * r.qty)}`);

  const buildStoreMsg = (o: { id: string; token: number; total: number; lines: string[]; paymentId: string }) =>
    `New order ${o.id} — TheKissa.co\n\n${(o.lines.length ? o.lines : ['(See the order in Admin)']).join('\n')}\n\nName: ${name}\nMobile: ${phone}\nInstagram: @${normalizeInstagramUsername(instagramUsername)}\nDelivery address: ${address || 'Not provided'}\n\nOrder total: ${formatINR(o.total)}\nPayment submitted: ${formatINR(o.token)} via UPI QR (UTR ${o.paymentId}) — verify before confirming.`;

  const goQr = () => {
    const v = validateDetails();
    if (v) { setErr(v); return; }
    setErr('');
    const amt = total;
    if (amt < 1) {
      setErr('Amount is below ₹1 — please contact store on WhatsApp.');
      return;
    }
    try {
      setPendingOrderId(makeOrderId());
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Secure order reference could not be generated. Please try again.');
      return;
    }
    setStep('qr');
  };

  const upiId = merchantUpi();
  const upiLink = upiId && isValidVpa(upiId) ? upiUrl(upiId, getSiteContent().store.brand || 'TheKissa.co', payAmount, `Order payment ${name.trim()}`) : '';

  const copyUpi = async () => {
    try { await navigator.clipboard.writeText(upiId); } catch {
      const t = document.createElement('textarea');
      t.value = upiId;
      document.body.appendChild(t);
      t.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confirmQrPaid = async () => {
    if (paying) return;
    // No order is saved without payment — both UTR + screenshot are compulsory.
    // The order is saved as 'new' (pending) — the admin confirms or cancels after checking the UTR/screenshot.
    if (!/^\d{12}$/.test(utr.trim())) { setErr('Please enter the 12-digit UTR from your UPI app after payment — it is required.'); return; }
    if (looksFakeUtr(utr.trim())) { setErr('This UTR looks invalid (repeated or sequential digits). Please copy the exact 12-digit UTR from your UPI app.'); return; }
    if (!shot) { setErr('Please attach your payment screenshot — it is required to place the order.'); return; }
    if (!isSecureOrderId(pendingOrderId)) { setErr('Secure order reference is missing. Return to checkout and try again.'); return; }
    setErr('');
    // One UTR per order only — reuse is blocked instantly (genuine check, fail-open).
    // No limit on order count — every paid order is saved as 'new'; the admin confirms/cancels.
    try {
      if (await isUtrUsed(utr.trim())) { setErr('This UTR has already been used for another order. Please check the number in your UPI app.'); return; }
    } catch { /* guard fail ho to order mat roko */ }
    setPaying(true);
    const amt = total;
    const mode = 'upi-qr-full';
    try {
      const orderId = pendingOrderId;
      const ref = utr.trim();
      // Cloud uploads keep only the private storage path; the compressed copy stays local.
      let proof: string | null = shot;
      try {
        if (isSupabaseConfigured && supabase && shot) {
          const blob = dataUrlToBlob(shot);
          if (blob) {
            const extension = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
            const path = `proofs/${orderId}-${Date.now()}.${extension}`;
            const { error: upErr } = await supabase.storage.from('payment-proofs').upload(path, blob, { contentType: blob.type, upsert: false });
            if (!upErr) proof = path;
          }
        }
      } catch { /* upload fail ho to compressed copy hi save hogi */ }
      const saved = await saveBooking({
        order_id: orderId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        instagram_username: normalizeInstagramUsername(instagramUsername),
        category: 'cart',
        size: '',
        event_date: null,
        plan: rows.some((r2) => r2.plan !== 'buy')
          ? (rows.every((r2) => r2.plan === rows[0]?.plan) ? rows[0]?.plan ?? 'mixed' : 'mixed')
          : 'buy',
        honeypot: company,
        address: address.trim() || null,
        note: rows.map((r2) => r2.single ? `${r2.p.id} SINGLE:${r2.single.name} x${r2.qty}` : `${r2.p.id} ${r2.size} ${r2.plan} x${r2.qty}${r2.addons?.length ? ` +${r2.addons.join('+')}` : ''}`).join(' | ').slice(0, 500),
        items: rows.map((r2) => ({ id: r2.p.id, pid: r2.p.id, name: r2.single ? `${r2.single.name} (accessory only)` : r2.p.name, size: r2.size, plan: r2.plan, qty: r2.qty, price: rowPrice(r2) * r2.qty, addons: r2.addons ?? [], single: r2.single ?? null, img: r2.single?.img ?? r2.p.img })),
        subtotal,
        total,
        token_amount: amt,
        deposit,
        deposit_status: 'none',
        payment_mode: mode,
        payment_id: ref,
        payment_status: 'unverified',
        payment_proof: proof,
        promo_code: promo.trim() ? promo.trim().toUpperCase() : null,
      });
      if (!saved.ok) {
        setErr('Your payment was made, but we could not save the order online. Do not pay again. Please retry, or contact the store with your UTR if this keeps happening.');
        return;
      }
      if (saved.warning === 'email-column-missing') {
        setDeliveryNotice('Order saved, but the store database needs its email migration. Your email invoice may not be delivered; download a copy below or contact the store with your order ID.');
      } else if (saved.mode === 'local') {
        setDeliveryNotice('Automatic delivery is unavailable in local-only mode. Please send the order using WhatsApp and download your invoice below.');
      } else {
        setDeliveryNotice('');
      }
      setOrder({ id: orderId, paymentId: ref, mode, token: amt, total, deposit, lines: orderLines(), items: rows.map((r) => ({ name: r.single ? r.single.name : r.p.name, detail: r.single ? `${r.p.id} collection item` : rowLabel(r), qty: r.qty, price: rowPrice(r) * r.qty, img: r.single?.img ?? r.p.img, pid: r.p.id })) });
      setStep('done');
      snapOrder(orderId, amt, mode, proof || undefined);
      setPendingOrderId('');
      clear();
    } catch (e: any) {
      setErr(e?.message || 'Could not confirm order');
    } finally {
      setPaying(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="editorial-cart-overlay fixed inset-0 z-50">
          <motion.div className="absolute inset-0 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={resetAndClose} />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="editorial-cart-drawer absolute right-0 top-0 h-full w-full max-w-md bg-[#fffdfa] flex flex-col ring-1 ring-[#e2d9ce]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#c9a44a]/25 bg-[#11100e] text-[#f4efe4]">
              <div>
                <h3 className="font-semibold text-[17px] tracking-tight">Shopping cart {step === 'cart' ? `(${cart.reduce((a, c) => a + c.qty, 0)})` : step === 'details' ? '— Details' : step === 'qr' ? '— QR Payment' : '— Order received'}</h3>
                <p className="text-[11px] text-black/50 mt-0.5">Step {step === 'cart' ? '1/3 Cart' : step === 'details' ? '2/3 Details' : step === 'qr' ? '3/3 QR Payment' : '3/3 Order'} · Secure checkout</p>
              </div>
              <button onClick={resetAndClose} aria-label="Close" className="w-10 h-10 grid place-items-center rounded-full bg-white/10 hover:bg-[#c9a44a] hover:text-black transition"><X size={16} /></button>
            </div>
            {step === 'cart' && (
              <div className="flex gap-1.5 px-4 pt-3">
                <button onClick={() => setTab('list')} className={`flex-1 rounded-full py-2 text-[12.5px] font-bold transition ${tab === 'list' ? 'bg-[#c9a44a] text-[#11100e]' : 'bg-[#f1ebe2] text-black/60'}`}>Cart ({cart.reduce((a, c) => a + c.qty, 0)})</button>
                <button onClick={() => setTab('orders')} className={`flex-1 rounded-full py-2 text-[12.5px] font-bold transition ${tab === 'orders' ? 'bg-[#c9a44a] text-[#11100e]' : 'bg-[#f1ebe2] text-black/60'}`}>My Orders ({orders.length})</button>
              </div>
            )}

            {step === 'done' && order ? (
              <div className="flex-1 overflow-y-auto p-5">
                <div className="text-center py-2">
                  <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
                  <h4 className="font-semibold text-xl mt-3">Order received</h4>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">⏳ Waiting for store confirmation</p>
                  <p className="text-[12.5px] text-black/55 mt-2">The store will check your UTR + screenshot and confirm your order. You will see it in My Orders.</p>
                  {deliveryNotice && <p role="status" className="text-[12px] text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3">{deliveryNotice}</p>}
                  <p className="text-sm text-black/55 mt-2">Order ID: <b className="text-black">{order.id}</b></p>
                </div>
                <div className="mt-4 border border-black/10 rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 bg-[#11100e] text-[#d8bd77] flex items-center gap-2 text-sm font-semibold"><ReceiptText size={15} /> Invoice</div>
                  <div className="p-4 text-sm space-y-1.5">
                    <div className="flex justify-between gap-3"><span className="text-black/55 shrink-0">Order ID</span><b className="text-right break-words min-w-0">{order.id}</b></div>
                    <div className="flex justify-between gap-3"><span className="text-black/55 shrink-0">Name</span><b className="text-right break-words min-w-0">{name}</b></div>
                    {address.trim() && <div className="flex justify-between gap-3"><span className="text-black/55 shrink-0">Delivery</span><b className="text-[12.5px] text-right break-words min-w-0">{address.trim()}</b></div>}
                    <div className="flex justify-between gap-3"><span className="text-black/55 shrink-0">Payment</span><b className="text-right break-words min-w-0">{formatINR(order.token)} submitted via UPI QR · verification pending</b></div>
                    {order.paymentId && <div className="flex justify-between gap-3"><span className="text-black/55 shrink-0">Txn ID</span><b className="text-[12px] text-right break-all">{order.paymentId}</b></div>}
                    <div className="border-t border-black/10 my-2 pt-2 flex justify-between"><span>Total</span><b>{formatINR(order.total)}</b></div>
                    <p className="text-[11px] text-black/50 pt-1">The store will confirm the order after reviewing the payment.</p>
                  </div>
                </div>
                <p className="text-[12px] font-bold mt-4 text-center">Send this order to the store:</p>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <a href={waLink(buildStoreMsg(order))} target="_blank" className="bg-[#25d366] text-white font-semibold rounded-full py-3 text-sm flex items-center justify-center gap-1.5"><MessageCircle size={15} /> WhatsApp</a>
                  <a href={`mailto:${STORE.email}?subject=${encodeURIComponent(`New order ${order.id} — TheKissa.co`)}&body=${encodeURIComponent(buildStoreMsg(order))}`} className="bg-[#c9a44a] text-[#11100e] font-semibold rounded-full py-3 text-sm flex items-center justify-center gap-1.5"><Mail size={15} /> Email</a>
                </div>
                <p className="text-[12px] font-bold mt-4 text-center">Get confirmation on your email:</p>
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" inputMode="email" className="mt-2 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-black" />
                {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
                  ? <a href={`mailto:${email.trim()}?subject=${encodeURIComponent(`Order confirmed ${order.id} — TheKissa.co`)}&body=${encodeURIComponent(buildCustomerMsg(order))}`} className="mt-2 w-full bg-black text-white font-semibold rounded-full py-3 text-sm flex items-center justify-center gap-1.5"><Mail size={15} /> Send me confirmation</a>
                  : <span className="mt-2 w-full bg-black/[.06] text-black/40 font-semibold rounded-full py-3 text-sm flex items-center justify-center gap-1.5"><Mail size={15} /> Enter email above</span>}
                <p className="text-[12px] font-bold mt-4 text-center">Invoice for your records:</p>
                <button onClick={downloadDoneInvoice} className="btn-gold w-full mt-2 !py-3 !text-sm"><Download size={15} /> Download Invoice (PDF)</button>
                <button onClick={resetAndClose} className="w-full mt-3 bg-[#c9a44a] text-[#11100e] font-semibold rounded-full py-3 text-sm">Continue shopping</button>
                <button onClick={() => { setStep('cart'); setTab('orders'); }} className="w-full mt-2 border border-black/15 font-semibold rounded-full py-3 text-sm hover:bg-black hover:text-white transition">View in My Orders</button>
                <a href="/track" className="w-full mt-2 border border-[#c9a44a]/40 font-semibold rounded-full py-3 text-sm hover:bg-[#c9a44a] hover:border-[#c9a44a] hover:text-[#11100e] transition flex items-center justify-center gap-2">Track an order</a>
              </div>
            ) : step === 'details' ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <button onClick={() => setStep('cart')} className="text-xs font-semibold text-black/55 hover:text-black">← Back to list</button>
                <div className="grid gap-3">
                  <label className="text-xs font-bold">FULL NAME *<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Priya Sharma" className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">MOBILE *<input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile" inputMode="numeric" className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                  <label className="text-xs font-bold">EMAIL (optional — invoice by email)<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" inputMode="email" className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                  <label aria-hidden className="hp-trap">COMPANY<input value={company} onChange={(e) => setCompany(e.target.value)} tabIndex={-1} autoComplete="off" className="mt-1.5 w-full border rounded-xl px-3.5 py-2.5 text-sm" /></label>
                  <div className="grid gap-3">
                    <label className="text-xs font-bold">STREET ADDRESS *<input value={streetAddress} onChange={(e) => setStreetAddress(e.target.value)} placeholder="House no, street, area" autoComplete="street-address" maxLength={180} className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs font-bold">CITY *<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" autoComplete="address-level2" maxLength={80} className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                      <label className="text-xs font-bold">STATE *<input value={state} onChange={(e) => setState(e.target.value)} placeholder="State" autoComplete="address-level1" maxLength={80} className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                    </div>
                    <label className="text-xs font-bold">PIN CODE *<input value={pinCode} onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit PIN code" inputMode="numeric" autoComplete="postal-code" maxLength={6} className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /></label>
                  </div>
                  <label className="text-xs font-bold">INSTAGRAM USERNAME *<input value={instagramUsername} onChange={(e) => setInstagramUsername(e.target.value.replace(/\s/g, '').slice(0, 31))} placeholder="@your_username" autoCapitalize="none" autoComplete="off" maxLength={31} aria-describedby="instagram-help" className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" /><span id="instagram-help" className="mt-1 block text-[11px] font-normal text-black/55">Used only for order updates. See our <a href="/privacy" className="underline">Privacy Policy</a>.</span></label>
                </div>
                <div className="bg-[#fafafa] border border-black/10 rounded-2xl p-4 text-sm space-y-1">
                  <div className="flex justify-between"><span>Subtotal</span><b>{formatINR(subtotal)}</b></div>
                  {disc > 0 && <div className="flex justify-between text-emerald-700 font-semibold"><span>Promo {promo.trim().toUpperCase()}</span><b>−{formatINR(disc)}</b></div>}
                  <div className="flex gap-2 pt-1">
                    <input value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} placeholder="Promo code" className="flex-1 min-w-0 border border-black/15 rounded-xl px-3 py-2 text-[13px] font-semibold tracking-wide outline-none focus:border-black uppercase placeholder:normal-case placeholder:font-normal placeholder:tracking-normal" maxLength={20} />
                  </div>
                  {promo.trim() && disc <= 0 && <p className="text-[11.5px] text-rose-700 font-medium">This code is not valid for this order.</p>}
                  <div className="flex justify-between text-[15px]"><span>Order total</span><b>{formatINR(total)}</b></div>
                  <p className="text-[11px] text-black/50">Pay the full amount via UPI QR. Orders are confirmed after payment verification.</p>
                </div>
                <p className="text-xs font-bold">PAYMENT</p>
                <div className="grid gap-2">
                  <div className="border border-[#c9a44a]/40 rounded-2xl p-3.5 text-sm bg-[#fffaf0]">
                    <span className="font-bold">Full payment via UPI QR</span>
                    <span className="block text-[12.5px] mt-1">Amount due now: <b>{formatINR(total)}</b></span>
                  </div>
                </div>
                {err && <p className="text-[12.5px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{err}</p>}
                <button disabled={paying} onClick={goQr} className="w-full bg-[#c9a44a] text-[#11100e] font-semibold rounded-full py-3.5 text-sm disabled:opacity-50 flex items-center justify-center gap-2"><CreditCard size={15} /> {paying ? 'Processing…' : `Pay ${formatINR(payAmount)} via QR`}</button>
                <p className="text-[11px] text-black/45 text-center">GPay · PhonePe · Paytm · BHIM — QR scan & pay</p>
                <p className="text-[11px] text-black/45 text-center">By confirming you agree to our <a href="/terms" target="_blank" className="underline">Terms</a> &amp; <a href="/refunds" target="_blank" className="underline">Refund Policy</a></p>
                <p className="text-[11px] text-black/45 text-center flex items-center justify-center gap-1"><ShieldCheck size={12} /> Your details stay private · No spam calls</p>
              </div>
            ) : step === 'qr' ? (
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <button onClick={() => setStep('details')} className="text-xs font-semibold text-black/55 hover:text-black">← Back to details</button>
                {!upiLink ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm">
                    <b>QR payment is being set up.</b>
                    <p className="text-[12.5px] mt-1">Please contact the store on WhatsApp for payment.</p>
                  </div>
                ) : (
                  <>
                    <div className="border border-black/10 rounded-2xl p-4 text-center">
                      <p className="text-[11px] font-bold tracking-[0.14em]">SCAN & PAY FULL AMOUNT</p>
                      <b className="font-display text-[32px] text-[#8a6d1f] leading-none mt-1 block">{formatINR(payAmount)}</b>
                      <p className="text-[11.5px] text-emerald-700 font-semibold mt-1">Full payment for your order.</p>
                      <div className="mx-auto mt-3 w-fit bg-white p-3 rounded-2xl border border-black/10">
                        <QRCodeSVG value={upiLink} size={200} />
                      </div>
                      <p className="text-[11.5px] text-black/55 mt-2">GPay · PhonePe · Paytm · BHIM — scan with any UPI app</p>
                      <button onClick={copyUpi} className="mt-2 max-w-full text-[12.5px] font-bold border border-black/15 rounded-full px-4 py-2 hover:bg-black hover:text-white transition break-all">
                        {copied ? 'Copied ✓' : `Copy UPI ID: ${upiId}`}
                      </button>
                      <a href={upiLink} className="block mt-2 text-[12.5px] font-bold text-[#8a6d1f] underline">Open in UPI app →</a>
                    </div>
                    <label className="block text-[11px] font-bold tracking-wide">UTR / TRANSACTION ID * (12 digits, you get it after payment)
                      <input value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="Required — 12-digit UTR from your UPI app" inputMode="numeric" className="mt-1 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-normal outline-none focus:border-black" />
                      <span className="block font-normal text-black/50 mt-1 normal-case tracking-normal">Required — each UTR works only once and is verified by the store.</span>
                    </label>
                    <label className="block text-[11px] font-bold tracking-wide">PAYMENT SCREENSHOT * (required)
                      <input type="file" accept="image/*" onChange={(e) => onShot(e.target.files?.[0])} className="mt-1 w-full text-sm file:mr-3 file:rounded-full file:border file:border-black/15 file:bg-black file:text-white file:text-[12.5px] file:font-bold file:px-4 file:py-2 hover:file:brightness-125 file:transition" />
                      <span className="block font-normal text-black/50 mt-1 normal-case tracking-normal">Required — attach your UPI payment screenshot to place the order.</span>
                    </label>
                    {shotBusy && <p className="text-[12px] text-black/55">Compressing screenshot…</p>}
                    {shot && (
                      <div className="flex items-center gap-3 border border-emerald-200 bg-emerald-50 rounded-2xl p-2.5">
                        <ManagedImage src={shot} alt="Payment screenshot" fit="contain" className="w-14 h-14 rounded-xl border" />
                        <p className="text-[12px] font-bold text-emerald-800 flex-1">Screenshot attached ✓</p>
                        <button onClick={() => setShot(null)} className="text-[12px] font-bold text-rose-700 underline shrink-0">Remove</button>
                      </div>
                    )}
                    {err && <p className="text-[12.5px] text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{err}</p>}
                    <button disabled={paying} onClick={confirmQrPaid} className="w-full bg-[#c9a44a] text-[#11100e] font-semibold rounded-full py-3.5 text-sm disabled:opacity-50">I have paid {formatINR(payAmount)} — Confirm order</button>
                    <p className="text-[11px] text-black/45 text-center">🔒 100% safe — payment goes directly to the store account.</p>
                  </>
                )}
              </div>
            ) : tab === 'orders' ? (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
                  {/* Order wapas lao — dusra phone / cache clear ke baad */}
                  <div className="bg-white rounded-2xl p-3.5 border border-[#c9a44a]/50">
                    <b className="text-[13px]">Can&apos;t see your order?</b>
                    <p className="text-[11.5px] text-black/55 mt-0.5">For privacy, use the complete secure Order ID from your confirmation:</p>
                    <div className="flex gap-2 mt-2">
                      <input value={lookupId} onChange={(e) => setLookupId(e.target.value.toUpperCase())} placeholder="Complete secure Order ID" className="flex-1 min-w-0 border border-black/15 rounded-xl px-3 py-2 text-[13px] outline-none focus:border-black uppercase" />
                      <button onClick={runLookupById} disabled={lookupBusy} className="shrink-0 border border-black/15 text-[12.5px] font-bold rounded-xl px-4 py-2 hover:bg-black hover:text-white transition disabled:opacity-50">{lookupBusy ? '…' : 'Get'}</button>
                    </div>
                    {lookupMsg && <p className="text-[12px] mt-2 bg-[#faf7ef] border border-[#c9a44a]/40 rounded-xl px-3 py-2">{lookupMsg}</p>}
                    {orders.length > 0 && (
                      <button onClick={refreshStatuses} disabled={syncingUi} className="mt-2 w-full text-[12.5px] font-bold border border-black/15 rounded-xl px-3 py-2 hover:bg-black hover:text-white transition disabled:opacity-50">
                        {syncingUi ? 'Checking latest status…' : '↻ Refresh order status'}
                      </button>
                    )}
                  </div>
                  {orders.length === 0 && !lookupMsg && <p className="text-center text-black/50 py-8">No orders yet on this device.<br />Your confirmed orders will appear here.</p>}
                  {orders.map((o) => (
                    <div key={o.id} className={`rounded-2xl p-3.5 border ${o.status === 'cancelled' ? 'bg-rose-50/50 border-rose-300' : 'bg-white border-black/10'}`}>
                      {o.status === 'cancelled' && (
                        <div className="rounded-xl bg-rose-700 text-white px-3.5 py-3 mb-2.5 shadow-[0_12px_24px_-14px_rgba(190,18,60,.7)]">
                          <b className="text-[13.5px]">✕ Order cancelled by store</b>
                          <p className="text-[12px] text-white/85 mt-0.5">{o.note || 'Sorry — this item is currently unavailable. Please contact the store for help.'}</p>
                          {o.payStatus !== 'verified' && o.token > 0 && <p className="text-[12px] font-bold text-white mt-1">Refund of {formatINR(o.token)} will be done on WhatsApp/UPI — contact the store.</p>}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <b className="text-[13.5px]">{o.id}</b>
                        <span className="ml-auto text-[11px] text-black/50">{new Date(o.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      </div>
                      <div className="mt-2 space-y-2">
                        {o.items.map((it, i) => {
                          const src = orderImgFor(it);
                          return (
                          <div key={i} className="flex gap-3 text-[12px] bg-white border border-black/10 rounded-2xl p-2 overflow-hidden">
                            {src ? (
                              <button onClick={() => setViewPhoto({ src, name: it.name })} title="Tap to view full photo" className="relative shrink-0 group">
                                <ManagedImage src={src} alt={it.name} loading="lazy" fit="contain" className="w-20 h-24 rounded-xl border border-black/10 group-hover:opacity-90 transition" />
                                <span className="absolute bottom-1 right-1 bg-black/65 text-white text-[9px] font-bold rounded-full px-2 py-0.5">View ⤢</span>
                              </button>
                            ) : (
                              <span className="w-20 h-24 grid place-items-center rounded-xl border border-black/10 bg-black/5 text-black/30 text-[10px] font-bold shrink-0">No<br />photo</span>
                            )}
                            <span className="text-black/70 min-w-0 flex-1 py-0.5">
                              <b className="block text-[13px] leading-snug text-black">{it.name}</b>
                              <span className="block text-[10.5px] text-black/45 mt-0.5">{it.detail}</span>
                              <span className="block text-[11px] text-black/55 mt-0.5">Qty: <b>{it.qty}</b></span>
                              <b className="block text-[14px] mt-0.5">{formatINR(it.price)}</b>
                            </span>
                          </div>
                          );
                        })}
                      </div>
                      <div className="border-t border-black/10 mt-2 pt-2 flex justify-between text-[13px]"><span>Total</span><b>{formatINR(o.total)}</b></div>
                      <p className="text-[11px] text-black/55 mt-0.5">Payment submitted: {formatINR(o.token)} via UPI QR{o.payStatus === 'verified' ? ' · payment verified ✓' : o.payStatus === 'rejected' ? ' · payment needs attention — store will contact you' : ' · verification pending'}</p>
                      <span className={`inline-block mt-1 text-[10.5px] font-bold rounded-full px-2 py-0.5 border ${o.status === 'cancelled' ? 'text-white bg-rose-600 border-rose-600' : o.status === 'delivered' || o.status === 'returned' ? 'text-violet-800 bg-violet-50 border-violet-200' : o.status === 'confirmed' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' : o.status === 'onway' ? 'text-orange-800 bg-orange-50 border-orange-200' : 'text-amber-800 bg-amber-50 border-amber-200'}`}>
                        {o.status === 'cancelled' ? '✕ Cancelled' : o.status === 'delivered' || o.status === 'returned' ? '✓ Completed' : o.status === 'confirmed' ? '✓ Confirmed' : o.status === 'onway' ? '🚚 On the way — arriving soon' : '⏳ Payment sent — awaiting store confirmation'}
                      </span>
                      {o.readyDate && o.status !== 'cancelled' && <span className="inline-block mt-1 ml-1.5 text-[10.5px] font-bold text-[#765b20] bg-[#faf3ea] border border-[#c9a44a]/50 rounded-full px-2 py-0.5">📦 Available by {new Date(o.readyDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                      {o.note && o.status !== 'cancelled' && <p className="text-[12px] mt-1.5 bg-[#faf7ef] border border-[#c9a44a]/40 rounded-xl px-3 py-2"><b>Store message:</b> {o.note}</p>}
                      {o.status === 'cancelled' ? (
                        <>
                          <button onClick={() => { resetAndClose(); setTimeout(() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }), 450); }} className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 bg-[#c9a44a] text-[#11100e] text-[12.5px] font-bold rounded-full py-2.5">Browse the collection →</button>
                          <a href={waLink(`Hi TheKissa.co! My order ${o.id} was cancelled. Please help me choose another item. Name: ${o.name}, Mobile: ${o.phone}`)} target="_blank" className="mt-2 w-full inline-flex items-center justify-center gap-1.5 bg-[#25d366] text-white text-[12.5px] font-bold rounded-full py-2.5"><MessageCircle size={14} /> Contact us on WhatsApp</a>
                        </>
                      ) : (
                      <a href={waLink(`Hi TheKissa.co! Reorder ${o.id} — same items please. Name: ${o.name}, Mobile: ${o.phone}`)} target="_blank" className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 bg-[#25d366] text-white text-[12.5px] font-bold rounded-full py-2.5"><MessageCircle size={14} /> Reorder on WhatsApp</a>
                      )}
                      <button onClick={async () => { const { downloadInvoicePDF } = await import('../lib/invoice'); downloadInvoicePDF(o, invoiceOpts()); }} className="mt-2 w-full inline-flex items-center justify-center gap-1.5 border border-[#c9a44a]/60 text-[#765b20] text-[12.5px] font-bold rounded-full py-2.5 hover:bg-[#c9a44a] hover:text-[#11100e] hover:border-[#c9a44a] transition"><Download size={14} /> Download Invoice (PDF)</button>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-black/10 bg-white" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
                  <p className="text-[11px] text-black/50 text-center">Orders stay saved on this device/browser and are also sent to the store on WhatsApp.<br />To view on another phone, use Find with your mobile number above.</p>
                  {orders.length > 0 && <button onClick={() => { if (confirm('Remove all orders from this device? (The store keeps its WhatsApp record.)')) { clearMyOrdersFully(); setOrders([]); } }} className="w-full text-xs text-black/50 underline mt-1">Clear history</button>}
                </div>
              </>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
                  {orders.length > 0 && rows.length > 0 && (
                    <button onClick={() => setTab('orders')} className="w-full flex items-center justify-center gap-1.5 text-[12.5px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-2 hover:bg-emerald-100 transition">
                      ✓ You have {orders.length} order{orders.length === 1 ? '' : 's'} — View →
                    </button>
                  )}
                  {rows.length === 0 && orders.length > 0 && (
                    <div className="bg-white rounded-2xl p-4 border border-emerald-200 text-center">
                      <p className="text-[13px] font-bold text-emerald-800">✓ You have {orders.length} order{orders.length === 1 ? '' : 's'}</p>
                      <button onClick={() => setTab('orders')} className="mt-2 w-full bg-[#c9a44a] text-[#11100e] text-[13px] font-bold rounded-full py-2.5">View my order →</button>
                    </div>
                  )}
                  {rows.length === 0 && orders.length === 0 && <p className="text-center text-black/50 py-16">Your cart is empty.<br />Add an item from the collection.</p>}
                  {rows.map((r) => (
                    <div key={`${r.id}-${r.size}-${r.plan}-${(r.addons ?? []).join('+')}-${r.single?.name ?? ''}`} className="flex gap-3 bg-white rounded-2xl p-2.5 border border-black/10">
                      <button onClick={() => setViewPhoto({ src: r.single?.img ?? r.p.img, name: r.single?.name ?? r.p.name })} title="Tap to view full photo" className="relative shrink-0 group">
                        <ManagedImage src={r.single?.img ?? r.p.img} className="w-16 h-20 rounded-xl border border-black/10 group-hover:opacity-90 transition" alt={r.single?.name ?? r.p.name} fit="contain" />
                        <span className="absolute bottom-1 right-1 bg-black/65 text-white text-[9px] font-bold rounded-full px-2 py-0.5">⤢</span>
                      </button>
                      <div className="flex-1 text-sm">
                        {r.single ? (
                          <>
                            <span className="inline-block text-[10px] font-bold tracking-wide bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full px-2 py-0.5">ITEM</span>
                            <b className="text-[13px] leading-tight block mt-1">{r.single.name}</b>
                            <p className="text-[11px] text-black/55">x{r.qty}</p>
                          </>
                        ) : (
                          <>
                            <span className={`inline-block text-[10px] font-bold tracking-wide rounded-full px-2 py-0.5 border ${r.plan !== 'buy' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-[#c9a44a] text-[#11100e] border-[#c9a44a]'}`}>{r.plan === 'buy' ? 'PURCHASE' : `${r.plan.slice(0, -3)}-DAY RENTAL`}</span>
                            <b className="text-[13px] leading-tight block mt-1">{r.p.name}</b>
                            <p className="text-[11px] text-black/55">Size {r.size} • x{r.qty}</p>
                          </>
                        )}
                        {!!r.addons?.length && <p className="text-[11px] text-emerald-700 font-medium">+ {r.addons.join(', ')}</p>}
                        <b className="text-[14px]">{formatINR(rowPrice(r) * r.qty)}</b>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[11px] font-bold text-black/55">Qty:</span>
                          <span className="flex items-center gap-1.5 border border-black/10 rounded-full px-1 py-0.5">
                            <button onClick={() => setQty(r.id, r.size, r.plan, r.addons, r.single?.name, r.qty - 1)} disabled={r.qty <= 1} aria-label="Decrease quantity" className="w-8 h-8 grid place-items-center rounded-full hover:bg-black hover:text-white transition disabled:opacity-30"><Minus size={13} /></button>
                            <b className="w-5 text-center text-[13px] tabular-nums">{r.qty}</b>
                            <button onClick={() => setQty(r.id, r.size, r.plan, r.addons, r.single?.name, r.qty + 1)} aria-label="Increase quantity" className="w-8 h-8 grid place-items-center rounded-full hover:bg-black hover:text-white transition disabled:opacity-30"><Plus size={13} /></button>
                          </span>
                        </div>
                      </div>
                      <button onClick={() => remove(r.id, r.size, r.plan, r.addons, r.single?.name)} aria-label="Remove item" className="text-red-600 w-10 h-10 grid place-items-center rounded-full hover:bg-red-50 transition shrink-0"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-black/10 bg-white space-y-2.5" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between"><span>Subtotal</span><b>{formatINR(subtotal)}</b></div>
                    <div className="flex justify-between text-[17px]"><span>Order total</span><b>{formatINR(total)}</b></div>
                    <p className="text-[11px] text-black/50">Full payment is collected at checkout.</p>
                  </div>
                  <button disabled={rows.length === 0} onClick={() => setStep('details')} className="w-full bg-[#c9a44a] text-[#11100e] font-semibold rounded-full py-3.5 text-sm disabled:opacity-40 flex items-center justify-center gap-2"><ShoppingBasket size={15} /> Proceed to Checkout →</button>
                  <button onClick={clear} className="w-full text-xs text-black/50 underline">Clear list</button>
                </div>
              </>
            )}
          </motion.aside>
          {/* Order photo full-view — thumbnail tap par badi photo */}
          <AnimatePresence>
            {viewPhoto && (
              <motion.div className="absolute inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setViewPhoto(null)} />
                <motion.div initial={{ scale: 0.92, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 16 }} transition={{ duration: 0.22 }}
                  className="relative bg-white rounded-2xl overflow-hidden max-w-sm w-full shadow-2xl">
                  <ManagedImage src={viewPhoto.src} alt={viewPhoto.name} fit="contain" className="w-full max-h-[70vh] bg-black" />
                  <div className="flex items-center gap-2 p-3">
                    <b className="text-[13px] flex-1 min-w-0 truncate">{viewPhoto.name}</b>
                    <button onClick={() => setViewPhoto(null)} aria-label="Close photo" className="w-9 h-9 grid place-items-center rounded-full bg-black/5 hover:bg-[#c9a44a] hover:text-black transition shrink-0"><X size={15} /></button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div className="fixed bottom-28 sm:bottom-5 left-1/2 -translate-x-1/2 z-[60] space-y-2 w-max max-w-[90vw]">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="bg-[#3d0a18] text-white text-sm font-semibold rounded-full px-5 py-2.5 shadow-2xl flex items-center gap-2 text-center break-words whitespace-normal max-w-[90vw]">
            <Plus size={14} className="text-[#ffc93c]" /> {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function TrackFloat() {
  return (
    <a href="/track"
      className="luxury-track-float fixed bottom-5 right-5 z-40 hidden h-14 w-14 place-items-center rounded-full transition hover:scale-105 sm:grid" aria-label="Track your delivery"><MapPin size={24} /></a>
  );
}
