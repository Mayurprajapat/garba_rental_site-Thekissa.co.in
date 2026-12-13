import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ChevronLeft, ChevronRight, Search, ShieldCheck, Star, Truck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { getSiteContent, DEFAULT_CONTENT, useSiteVersion } from '../lib/siteContent';
import { waLink } from '../data/products';
import { useStore } from '../store/useStore';
import ManagedImage from './ManagedImage';

export default function Hero() {
  const setSearch = useStore((s) => s.setSearch);
  const setCategory = useStore((s) => s.setCategory);
  const setActiveCat = useStore((s) => s.setActiveCat);
  const setWishOnly = useStore((s) => s.setWishOnly);
  const [q, setQ] = useState('');
  const [zoom, setZoom] = useState<number | null>(null);
  useSiteVersion();

  const hero = getSiteContent().hero;
  const announcement = getSiteContent().announcement;
  const promiseMessage = announcement?.msg || '60 MINUTES BETWEEN YOUR WISHLIST AND YOUR WARDROBE.';
  const promiseMatch = promiseMessage.match(/^(\d+\s+MINUTES)\s*(.*)$/i);
  const promiseNumber = promiseMatch?.[1]?.toUpperCase() || '60 MINUTES';
  const promiseCopy = promiseMatch?.[2]?.replace(/^[\s—:.-]+/, '').toUpperCase() || 'BETWEEN YOUR WISHLIST AND YOUR WARDROBE.';
  const heroImgs = hero.imgs?.length ? hero.imgs : DEFAULT_CONTENT.hero.imgs;
  const gallery = [
    heroImgs[0] || DEFAULT_CONTENT.hero.imgs[0],
    heroImgs[1] || DEFAULT_CONTENT.hero.imgs[1],
    heroImgs[2] || DEFAULT_CONTENT.hero.imgs[2],
  ];
  useEffect(() => {
    if (zoom === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoom(null);
      else if (event.key === 'ArrowRight') setZoom((index) => (index === null ? index : (index + 1) % gallery.length));
      else if (event.key === 'ArrowLeft') setZoom((index) => (index === null ? index : (index - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow!;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoom === null, gallery.length]);

  const goShop = () => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    setCategory('all');
    setActiveCat(null);
    setWishOnly(false);
    setSearch(q.trim());
    goShop();
  };

  return (
    <>
      <section id="top" className="editorial-hero luxury-hero relative isolate overflow-hidden scroll-mt-28" style={{ background: '#0c0c0c', color: '#f5f5f0', display: 'block' }}>
        {/* Background ovals */}
        <div aria-hidden className="glass-orb pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full border border-[#1E1C1A]/[.12]" />
        <div aria-hidden className="glass-orb pointer-events-none absolute -left-20 -top-20 h-[24rem] w-[24rem] rounded-full border border-[#1E1C1A]/[.12]" />
        <div aria-hidden className="glass-orb pointer-events-none absolute -right-36 -bottom-56 h-[36rem] w-[36rem] rounded-full bg-[#1E1C1A]/[.07] blur-3xl" />

        <div className="container-x relative grid items-center gap-9 py-9 sm:py-12 md:min-h-[560px] md:grid-cols-[1.05fr_.95fr] md:gap-8 lg:min-h-[620px] lg:gap-12 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="luxury-hero-copy relative z-10 min-w-0 md:order-1"
            style={{ color: '#f5f5f0' }}
          >
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.24em] text-[#88847F]">
              <span className="h-px w-8 bg-[#1E1C1A]" /> TheKissa.co · Indore
            </p>

            {announcement?.show && (
              <div className="luxury-hero-promise" role="note">
                <span className="luxury-hero-promise-number">{promiseNumber}</span>
                <span className="luxury-hero-promise-copy">{promiseCopy}</span>
              </div>
            )}

            <h1 className="editorial-hero-title mt-5 max-w-[680px] font-display text-[clamp(2.8rem,5.8vw,5.8rem)] font-medium leading-[.94] tracking-[-.055em] text-[#1E1C1A]">
              {hero.titleA}
              <span className="mt-1 block font-display-i font-normal text-[#C6512C]">{hero.titleB}</span>
            </h1>

            <p className="mt-5 max-w-xl text-[14px] leading-7 sm:text-[16px]" style={{ color: 'rgba(245,245,240,.72)' }}>
              {hero.subtitle.includes('{price}') ? (
                <>
                  {hero.subtitle.split('{price}')[0]}
                  <b className="font-semibold text-[#1E1C1A]">{hero.minPrice}</b>
                  {hero.subtitle.split('{price}').slice(1).join('{price}')}
                </>
              ) : hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={goShop}
                className="editorial-primary-button luxury-cta inline-flex items-center gap-2 rounded-full px-5 py-3 text-[13px] font-bold transition hover:-translate-y-0.5"
                style={{ background: '#c4ff00', color: '#0c0c0c', border: '1px solid #c4ff00', borderRadius: '9999px' }}
              >
                Explore the collection <ArrowDownRight size={16} />
              </button>
              <a
                href={waLink('Hi TheKissa.co! I need help choosing an item from the collection.')}
                target="_blank"
                rel="noreferrer"
                className="editorial-secondary-button luxury-secondary-cta inline-flex items-center gap-2 rounded-full border border-[#1E1C1A]/45 px-5 py-3 text-[13px] font-semibold text-[#888477] transition hover:border-[#1E1C1A] hover:bg-white/[.04]"
              >
                WhatsApp us
              </a>
            </div>

            <form
              onSubmit={onSearch}
              className="luxury-search mt-6 flex max-w-lg items-center gap-3 rounded-full border border-[#1E1C1A]/35 bg-[#FAFAF9] p-1.5 pl-4 transition focus-within:border-[#1E1C1A]/75 focus-within:bg-[#F5F5F4]"
            >
              <Search size={17} className="shrink-0 text-[#1E1C1A]" />
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Find a colour, style or outfit…"
                aria-label="Search collection"
                className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-[#1E1C1A] outline-none placeholder:text-[#88847F]"
              />
              <button type="submit" className="rounded-full px-4 py-2.5 text-[12px] font-bold transition" style={{ background: '#c4ff00', color: '#0c0c0c' }}>
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium text-[#88847F] sm:text-[12px]">
              <span className="inline-flex items-center gap-2"><Star size={14} className="fill-[#1E1C1A] text-[#1E1C1A]" /> 4.9 rated</span>
              <span className="inline-flex items-center gap-2"><Truck size={15} className="text-[#1E1C1A]" /> Order updates</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#1E1C1A]" /> Secure checkout</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="luxury-hero-visual relative mx-auto w-full max-w-[620px] pb-5 pl-2 sm:pl-5 md:order-2 lg:pb-7"
          >
            <div className="absolute -right-3 top-8 h-28 w-28 rounded-full border border-[#1E1C1A]/35 sm:-right-5 sm:h-40 sm:w-40" />
            <button
              type="button"
              onClick={() => setZoom(0)}
              title="View outfit photo"
              className="editorial-hero-frame luxury-hero-frame relative block aspect-[1.03] w-full overflow-hidden rounded-md border border-[#1E1C1A]/45 bg-[#FAFAF9] p-3 shadow-[0_28px_70px_-46px_rgba(0,0,0,.8)] sm:rounded-[1.8rem] sm:p-5"
            >
              <ManagedImage
                src={gallery[0]}
                alt="Featured clothing from TheKissa.co"
                fetchPriority="high"
                fit="contain"
                className="h-full w-full mix-blend-multiply"
                draggable={false}
              />
              <span className="absolute left-5 top-5 rounded-full bg-[#1E1C1A] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.18em] text-[#FFFFFF] ring-1 ring-[#1E1C1A]/55 sm:left-7 sm:top-7">
                TheKissa edit
              </span>
              <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-[#1E1C1A]/45 bg-[#1E1C1A]/90 px-3 py-1.5 text-[10px] font-semibold text-[#FAFAFA] backdrop-blur sm:right-7 sm:top-7">
                <Star size={12} className="fill-[#C6512C] text-[#C6512C]" /> 4.9 rated
              </span>
            </button>

            <button
              type="button"
              onClick={() => setZoom(1)}
              title="View another outfit"
              className="editorial-hero-thumb luxury-hero-thumb absolute -bottom-1 left-0 h-28 w-24 overflow-hidden rounded-md border-4 border-[#1E1C1A] bg-[#FAFAF9] shadow-[0_14px_34px_-18px_rgba(0,0,0,.8)] transition hover:-translate-y-1 sm:h-36 sm:w-32 sm:rounded-[1.4rem]"
            >
              <ManagedImage src={gallery[1]} alt="More festive outfit styles" fit="contain" className="h-full w-full mix-blend-multiply" loading="lazy" />
            </button>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {zoom !== null && gallery[zoom] && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button type="button" aria-label="Close photo" className="absolute inset-0 bg-black/85 backdrop-blur-sm" onClick={() => setZoom(null)} />
            <motion.div
              initial={{ scale: 0.94, y: 14 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 14 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-md bg-[#FAFAF9] shadow-2xl"
            >
              <ManagedImage key={gallery[zoom]} src={gallery[zoom]} alt={`TheKissa clothing ${zoom + 1}`} fit="contain" className="max-h-[78vh] w-full" />
              <div className="flex items-center gap-2 border-t border-[#E8E8E7] bg-white p-3">
                <button onClick={() => setZoom((zoom - 1 + gallery.length) % gallery.length)} aria-label="Previous photo" className="grid h-10 w-10 place-items-center rounded-md bg-black/5 transition hover:bg-[#2a0d17] hover:text-white"><ChevronLeft size={18} /></button>
                <b className="flex-1 text-center text-[13px] tabular-nums">{zoom + 1} / {gallery.length}</b>
                <button onClick={() => setZoom((zoom + 1) % gallery.length)} aria-label="Next photo" className="grid h-10 w-10 place-items-center rounded-md bg-black/5 transition hover:bg-[#2a0d17] hover:text-white"><ChevronRight size={18} /></button>
                <button onClick={() => setZoom(null)} aria-label="Close photo" className="grid h-10 w-10 place-items-center rounded-md bg-[#2a0d17] text-white transition hover:bg-[#641629]"><X size={16} /></button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}