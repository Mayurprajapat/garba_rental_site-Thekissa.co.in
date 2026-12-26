import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, MessageCircle, Navigation, Phone, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import ManagedImage from './ManagedImage';
import { waLink } from '../data/products';
import { STORE } from '../data/store';
import { getSiteContent, DEFAULT_CONTENT, useSiteVersion } from '../lib/siteContent';
import Logo from './Logo';

/** Marigold toran — festive bunting strip. Pure CSS/static, no logic. */
const TORAN_BLOOMS: { bg: string; w: number; h: number }[] = [
  { bg: 'radial-gradient(circle at 35% 30%, #fef3c7, #fbbf24 45%, #b45309)', w: 13, h: 13 },
  { bg: 'radial-gradient(circle at 35% 30%, #bbf7d0, #22c55e 55%, #15803d)', w: 9, h: 13 },
  { bg: 'radial-gradient(circle at 35% 30%, #ffedd5, #fb923c 45%, #9a3412)', w: 12, h: 12 },
  { bg: 'radial-gradient(circle at 35% 30%, #fef9c3, #fde047 45%, #a16207)', w: 13, h: 13 },
  { bg: 'radial-gradient(circle at 35% 30%, #fecaca, #ef4444 50%, #7f1d1d)', w: 10, h: 10 },
  { bg: 'radial-gradient(circle at 35% 30%, #bbf7d0, #22c55e 55%, #15803d)', w: 9, h: 13 },
];
const TORAN_DROPS = [10, 18, 13, 22, 15, 20, 12, 24];

export function ToranDivider() {
  return (
    <div aria-hidden className="bg-[#fbf8f3] overflow-hidden select-none">
      <div className="h-px bg-gradient-to-r from-transparent via-[#b59a72]/65 to-transparent" />
      <div className="flex items-start justify-around max-w-6xl mx-auto px-1">
        {Array.from({ length: 30 }).map((_, i) => {
          const b = TORAN_BLOOMS[i % TORAN_BLOOMS.length];
          return (
            <span key={i} className="flex flex-col items-center shrink-0">
              <span className="w-px bg-[#1E1C1A]/70" style={{ height: TORAN_DROPS[i % TORAN_DROPS.length] }} />
              <span className="toran-bloom" style={{ background: b.bg, width: b.w, height: b.h }} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function FeatureBanner() {
  useSiteVersion();
  const icons = [Sparkles, ShieldCheck, Navigation];
  const items = getSiteContent().features.map((t, i) => ({ icon: icons[i % icons.length], t }));
  return (
    <div className="retail-feature-banner editorial-feature-strip border-b border-noir/25 bg-noir">
      <div className="container-x grid grid-cols-2 divide-x divide-[#E8E8E7]/20 py-4 lg:grid-cols-4">
        {items.map((it) => (
          <span key={it.t} className="flex items-center justify-center gap-2.5 px-2 py-2 text-[11px] font-semibold leading-snug text-[#e2d5b6] sm:text-[12px]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FAFAF9] text-[#88847F] ring-1 ring-[#E8E8E7]/35">
              <it.icon size={15} />
            </span>
            <span className="max-w-[180px]">{it.t}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function EditorialStory() {
  useSiteVersion();
  const looks = getSiteContent().looks;
  const imgs = looks.imgs.length ? looks.imgs : DEFAULT_CONTENT.looks.imgs;

  return (
    <section className="editorial-storytelling" aria-label="The collection, considered">
      <div className="editorial-story-intro container-x">
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="editorial-story-photo editorial-story-photo-tall"
        >
          <ManagedImage src={imgs[1] || imgs[0]} alt="A festive look from TheKissa's collection" fit="contain" loading="lazy" />
          <figcaption>Made for the nights you remember</figcaption>
        </motion.figure>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="editorial-story-copy"
        >
          <p className="editorial-story-kicker">The art of getting dressed</p>
          <h2>A little tradition.<br /><em>A lot of movement.</em></h2>
          <p>Colour, craft and thoughtful details come together in pieces made to feel as good as they look.</p>
          <a href="#shop" className="editorial-story-link">Discover the collection <span aria-hidden>↗</span></a>
        </motion.div>
      </div>

      <div className="editorial-story-center">
        <p className="editorial-story-kicker">TheKissa, in its element</p>
        <h2>Simple from afar.</h2>
        <p>Every look tells its own story. Find the one that feels like yours.</p>
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="editorial-story-photo editorial-story-photo-wide"
        >
          <ManagedImage src={imgs[2] || imgs[0]} alt="A closer view of a festive outfit from TheKissa" fit="contain" loading="lazy" />
        </motion.figure>
      </div>

      <div className="editorial-story-detail container-x">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="editorial-story-copy"
        >
          <p className="editorial-story-kicker">A closer look</p>
          <h2>Considered<br /><em>up close.</em></h2>
          <p>Intricate finishes, expressive colour and the little details that make a favourite feel entirely your own.</p>
        </motion.div>
        <motion.figure
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="editorial-story-photo editorial-story-photo-detail"
        >
          <ManagedImage src={imgs[3] || imgs[1] || imgs[0]} alt="A detailed festive ensemble from TheKissa" fit="contain" loading="lazy" />
          <figcaption>Thoughtfully chosen. Made to be lived in.</figcaption>
        </motion.figure>
      </div>
    </section>
  );
}

export function AnnouncementBar() {
  useSiteVersion();
  const a = getSiteContent().announcement;
  if (!a?.show) return null;
  const message = a.msg || '60 MINUTES BETWEEN YOUR WISHLIST AND YOUR WARDROBE.';
  const highlighted = /^60\s+MINUTES\b/i.test(message);
  const messageParts = highlighted
    ? message.split(/^60\s+MINUTES\b/i)
    : [message];

  return (
    <div className="sf-announce">
      <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center">
        <span className="sf-announce-badge">{a.badge || 'THEKISSA EDIT'}</span>
        <span className="sf-announce-msg">
          {highlighted ? (
            <>
              <strong>60 MINUTES</strong>
              {messageParts[1]}
            </>
          ) : message}
        </span>
        <a href="#shop" className="sf-announce-link">Shop the edit →</a>
      </div>
    </div>
  );
}

export function Process() {
  useSiteVersion();
  const proc = getSiteContent().process;
  return (
    <section id="process" className="editorial-process bg-noir border-y border-noir/20">
      <div className="container-x py-5">
      <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-4">
        <h2 className="editorial-section-title premium-heading font-display font-black text-lg sm:text-xl">{proc.title}</h2>
        <a href="#shop" className="text-[13px] font-semibold text-[#88847F] underline underline-offset-2 decoration-[#1E1C1A] sm:ml-auto shrink-0">Explore the collection →</a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
        {proc.steps.map((s, i) => (
          <motion.div key={`${s.n}-${i}`} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
            className="card card-hover editorial-story-card p-3.5 relative overflow-hidden">
            <span className="chip-gold !text-[10px] !tracking-[0.18em]">{s.n}</span>
            <h3 className="font-semibold text-[13.5px] mt-2">{s.h}</h3>
            <p className="text-[12px] text-[#b8b0a1] mt-1 leading-relaxed">{s.p}</p>
          </motion.div>
        ))}
      </div>
      </div>
    </section>
  );
}

export function Looks() {
  useSiteVersion();
  const looks = getSiteContent().looks;
  const imgs = looks.imgs.length ? looks.imgs : DEFAULT_CONTENT.looks.imgs;
  // Tap-to-zoom — customer photo tap kare to badi dikhe
  const [zoom, setZoom] = useState<number | null>(null);
  useEffect(() => {
    if (zoom === null) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
      else if (e.key === 'ArrowRight') setZoom((z) => (z === null ? z : (z + 1) % imgs.length));
      else if (e.key === 'ArrowLeft') setZoom((z) => (z === null ? z : (z - 1 + imgs.length) % imgs.length));
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [zoom === null, imgs.length]);
  return (
    <section id="looks" className="container-x py-5">
      <p className="eyebrow text-center">{looks.subtitle}</p>
      <h2 className="editorial-section-title premium-heading font-display font-black text-lg sm:text-xl text-center mt-1.5">{looks.title}</h2>
      <div className="flex gap-2.5 mt-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4">
        {imgs.map((src, i) => (
          <motion.button key={src} type="button" onClick={() => setZoom(i)} title="Tap to view full photo"
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
            className="editorial-look-card shrink-0 snap-start rounded-2xl ring-1 ring-[#c9a44a]/30 hover:ring-[#c9a44a]/70 hover:scale-[1.03] transition overflow-hidden card-shadow relative group p-0 bg-transparent">
            <ManagedImage src={src} alt={`TheKissa clothing look ${i + 1}`} fit="cover" loading="lazy"
              className="h-28 sm:h-36 w-auto block pointer-events-none" draggable={false} />
            <span className="absolute bottom-1.5 right-1.5 bg-black/60 text-white text-[10px] font-bold rounded-full px-2 py-0.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">⤢ Badi dekho</span>
          </motion.button>
        ))}
      </div>
      <p className="text-center text-[11px] text-[#b8b0a1] mt-2">{looks.note} · Tap any photo to zoom</p>
      {/* Full-view lightbox */}
      <AnimatePresence>
        {zoom !== null && imgs[zoom] && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setZoom(null)} />
            <motion.div initial={{ scale: 0.92, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 16 }} transition={{ duration: 0.22 }}
              className="relative bg-white rounded-2xl overflow-hidden max-w-md w-full shadow-2xl">
              <ManagedImage key={imgs[zoom]} src={imgs[zoom]} alt={`TheKissa clothing look ${zoom + 1} — full view`} fit="contain" className="w-full max-h-[72vh] bg-black" />
              <div className="flex items-center gap-2 p-3">
                <button onClick={() => setZoom((zoom - 1 + imgs.length) % imgs.length)} aria-label="Previous photo" className="w-9 h-9 grid place-items-center rounded-full bg-black/5 hover:bg-[#c9a44a] hover:text-black transition shrink-0"><ChevronLeft size={16} /></button>
                <b className="text-[13px] flex-1 text-center tabular-nums">{zoom + 1} / {imgs.length}</b>
                <button onClick={() => setZoom((zoom + 1) % imgs.length)} aria-label="Next photo" className="w-9 h-9 grid place-items-center rounded-full bg-black/5 hover:bg-[#c9a44a] hover:text-black transition shrink-0"><ChevronRight size={16} /></button>
                <button onClick={() => setZoom(null)} aria-label="Close photo" className="w-9 h-9 grid place-items-center rounded-full bg-black text-white hover:bg-[#c9a44a] hover:text-black transition shrink-0"><X size={15} /></button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  useSiteVersion();
  const faqs = getSiteContent().faqs;
  return (
    <section id="faq" className="editorial-faq bg-noir border-y border-noir/20">
      <div className="max-w-3xl mx-auto px-4 py-5">
      <h2 className="editorial-section-title premium-heading font-display font-black text-lg sm:text-xl text-center">Frequently asked questions</h2>
      <div className="mt-3 space-y-2">
        {faqs.map((f, i) => (
          <div key={`${i}-${f.q}`} className={`card overflow-hidden transition ${open === i ? 'card-shadow border-[#E8E8E7]/60 ring-1 ring-[#E8E8E7]/30' : ''}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-3 px-4 py-3 font-semibold text-left text-[14px]">
              {f.q}<ChevronDown size={17} className={`shrink-0 text-[#8a7584] transition ${open === i ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>{open === i && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                <p className="px-4 pb-4 text-sm text-[#b8b0a1] leading-relaxed">{f.a}</p>
              </motion.div>
            )}</AnimatePresence>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}

export function MobileBar() {
  return (
    <div className="editorial-mobile-bar sm:hidden fixed bottom-0 inset-x-0 z-40 bg-noir/95 backdrop-blur border-t border-lime-500/35 px-4 pt-2.5" style={{ paddingBottom: 'calc(0.65rem + env(safe-area-inset-bottom))' }}>
      <div className="grid grid-cols-2 gap-2.5">
        <a href="#shop" className="bg-lime-500 text-noir text-center font-semibold text-[13.5px] rounded-full py-3">Shop collection</a>
        <a href={waLink('Hi TheKissa.co! I need help choosing a product.')} target="_blank" className="bg-lime-400 text-noir text-center font-semibold text-[13.5px] rounded-full py-3">WhatsApp us</a>
      </div>
    </div>
  );
}

export function Footer() {
  useSiteVersion();
  const foot = getSiteContent().footer;
  return (
    <footer id="contact" className="sf-footer relative overflow-hidden bg-noir">
      <div className="sf-footer-cta">
        <div className="container-x flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between md:py-12">
          <div className="max-w-xl">
            <p className="sf-footer-eyebrow">Personal styling help</p>
            <h2 className="sf-footer-title">Not sure which outfit is right for you?</h2>
            <p className="sf-footer-sub">Message our team on WhatsApp for sizing, fabric and delivery guidance — we reply personally.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={waLink('Hi TheKissa.co! I need help choosing an outfit.')} target="_blank" rel="noreferrer" className="sf-footer-btn sf-footer-btn-gold"><MessageCircle size={16} /> Chat on WhatsApp</a>
            <a href={STORE.phoneHref} className="sf-footer-btn sf-footer-btn-ghost"><Phone size={15} /> {STORE.phoneDisplay}</a>
          </div>
        </div>
      </div>

      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-9 py-12 text-sm lg:grid-cols-4 bg-noir">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <Logo className="w-11 h-11" />
            <span>
              <b className="sf-footer-brand">TheKissa.co</b>
              <small className="sf-footer-tag">CLOTHING &amp; STYLE</small>
            </span>
          </div>
          <p className="sf-footer-about mt-4">{foot.about}</p>
          <p className="sf-footer-contact mt-4">
            <a href={STORE.phoneHref}>{STORE.phoneDisplay}</a>
            <span className="block break-all">{STORE.email}</span>
          </p>
        </div>

        <div>
          <h4 className="sf-footer-heading">Shop</h4>
          <div className="sf-footer-links">
            <a href="#shop">Women’s collection</a>
            <a href="#shop">Men’s collection</a>
            <a href="#shop">Accessories</a>
            <a href="#looks">TheKissa edit</a>
          </div>
        </div>

        <div>
          <h4 className="sf-footer-heading">Support</h4>
          <div className="sf-footer-links">
            <a href="#process">Our approach</a>
            <a href="#faq">FAQs</a>
            <a href="/track">Track an order</a>
            <a href="/contact">Contact us</a>
          </div>
        </div>

        <div>
          <h4 className="sf-footer-heading sf-footer-heading-icon"><MapPin size={14} /> Visit us</h4>
          <p className="sf-footer-about">{foot.delivery}<br />{STORE.hours}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="sf-footer-pill"><ShieldCheck size={13} /> Secure checkout</span>
            <span className="sf-footer-pill"><Truck size={13} /> Order updates</span>
          </div>
        </div>
      </div>

      <div className="sf-footer-bottom">
        <div className="container-x flex flex-col gap-3 py-5 text-[11.5px] sm:flex-row sm:items-center">
          <p style={{ color: 'text-lime-100' }}>© 2026 TheKissa.co. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 sm:ml-auto sm:pr-32 lg:pr-36">
            <a href="/terms">Terms &amp; Conditions</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/refunds">Refunds &amp; Cancellation</a>
          </div>
        </div>
        <p className="sf-footer-credit text-lime-100">{foot.credit || 'Built by Mayur (TEXOWEB.SOLUTIONS)'}</p>
      </div>
    </footer>
  );
}
