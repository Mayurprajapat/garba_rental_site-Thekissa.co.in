import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ChevronLeft, ChevronRight, Search, ShieldCheck, Star, Truck, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { getSiteContent, DEFAULT_CONTENT, useSiteVersion } from '../lib/siteContent';
import { waLink } from '../data/products';
import { useStore } from '../store/useStore';

export default function Hero() {
  const setSearch = useStore((s) => s.setSearch);
  const setCategory = useStore((s) => s.setCategory);
  const setActiveCat = useStore((s) => s.setActiveCat);
  const setWishOnly = useStore((s) => s.setWishOnly);
  const [q, setQ] = useState('');
  const [zoom, setZoom] = useState<number | null>(null);
  useSiteVersion();

  const hero = getSiteContent().hero;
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
      document.body.style.overflow = previousOverflow;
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
      <section id="top" className="relative isolate overflow-hidden bg-[#11100e] text-[#f4efe4] scroll-mt-28">
        <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full border border-[#c9a44a]/[.12]" />
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-[24rem] w-[24rem] rounded-full border border-[#c9a44a]/[.12]" />
        <div aria-hidden className="pointer-events-none absolute -right-36 -bottom-56 h-[36rem] w-[36rem] rounded-full bg-[#c9a44a]/[.07] blur-3xl" />

        <div className="container-x relative grid items-center gap-9 py-9 sm:py-12 md:min-h-[560px] md:grid-cols-[1.05fr_.95fr] md:gap-8 lg:min-h-[620px] lg:gap-12 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 min-w-0 md:order-2"
          >
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.24em] text-[#8b7557]">
              <span className="h-px w-8 bg-[#c9a44a]" />
              TheKissa.co · Indore
            </p>

            <h1 className="mt-5 max-w-[680px] font-display text-[clamp(2.8rem,5.8vw,5.8rem)] font-medium leading-[.94] tracking-[-.055em] text-[#f4efe4]">
              {hero.titleA}
              <span className="mt-1 block font-display-i font-normal text-[#d8bd77]">{hero.titleB}</span>
            </h1>

            <p className="mt-5 max-w-xl text-[14px] leading-7 text-[#b8b0a1] sm:text-[16px]">
              {hero.subtitle.includes('{price}') ? (
                <>
                  {hero.subtitle.split('{price}')[0]}
                  <b className="font-semibold text-[#f4efe4]">{hero.minPrice}</b>
                  {hero.subtitle.split('{price}').slice(1).join('{price}')}
                </>
              ) : hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={goShop}
                className="inline-flex items-center gap-2 rounded-full bg-[#c9a44a] px-5 py-3 text-[13px] font-bold text-[#11100e] transition hover:-translate-y-0.5 hover:bg-[#dfc477]"
              >
                Explore the collection <ArrowDownRight size={16} />
              </button>
              <a
                href={waLink('Hi TheKissa.co! I need help choosing an item from the collection.')}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#c9a44a]/45 px-5 py-3 text-[13px] font-semibold text-[#e2cb8d] transition hover:border-[#c9a44a] hover:bg-white/[.04]"
              >
                WhatsApp us
              </a>
            </div>

            <form
              onSubmit={onSearch}
              className="mt-6 flex max-w-lg items-center gap-3 rounded-full border border-[#c9a44a]/35 bg-[#1a1915] p-1.5 pl-4 transition focus-within:border-[#c9a44a]/75 focus-within:bg-[#201e18]"
            >
              <Search size={17} className="shrink-0 text-[#c9a44a]" />
              <input
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Find a colour, style or outfit…"
                aria-label="Search collection"
                className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-[#f4efe4] outline-none placeholder:text-[#918a7c]"
              />
              <button type="submit" className="rounded-full bg-[#c9a44a] px-4 py-2.5 text-[12px] font-bold text-[#11100e] transition hover:bg-[#dfc477]">
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-medium text-[#b8b0a1] sm:text-[12px]">
              <span className="inline-flex items-center gap-2"><Star size={14} className="fill-[#c9a44a] text-[#c9a44a]" /> 4.9 rated</span>
              <span className="inline-flex items-center gap-2"><Truck size={15} className="text-[#c9a44a]" /> Order updates</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-[#c9a44a]" /> Secure checkout</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="relative mx-auto w-full max-w-[620px] pb-5 pl-2 sm:pl-5 md:order-1 lg:pb-7"
          >
            <div className="absolute -right-3 top-8 h-28 w-28 rounded-full border border-[#c9a44a]/35 sm:-right-5 sm:h-40 sm:w-40" />
            <button
              type="button"
              onClick={() => setZoom(0)}
              title="View outfit photo"
              className="relative block aspect-[1.03] w-full overflow-hidden rounded-[1.4rem] border border-[#c9a44a]/45 bg-[#e9e1d3] p-3 shadow-[0_28px_70px_-46px_rgba(0,0,0,.8)] sm:rounded-[1.8rem] sm:p-5"
            >
              <img
                src={gallery[0]}
                alt="Featured clothing from TheKissa.co"
                fetchPriority="high"
                className="h-full w-full object-contain mix-blend-multiply"
                draggable={false}
              />
              <span className="absolute left-5 top-5 rounded-full bg-[#11100e] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.18em] text-[#d8bd77] ring-1 ring-[#c9a44a]/55 sm:left-7 sm:top-7">
                TheKissa edit
              </span>
              <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-[#c9a44a]/45 bg-[#11100e]/90 px-3 py-1.5 text-[10px] font-semibold text-[#f4efe4] backdrop-blur sm:right-7 sm:top-7">
                <Star size={12} className="fill-[#c9960a] text-[#c9960a]" /> 4.9 rated
              </span>
            </button>

            <button
              type="button"
              onClick={() => setZoom(1)}
              title="View another outfit"
              className="absolute -bottom-1 left-0 h-28 w-24 overflow-hidden rounded-2xl border-4 border-[#11100e] bg-[#e9e1d3] shadow-[0_14px_34px_-18px_rgba(0,0,0,.8)] transition hover:-translate-y-1 sm:h-36 sm:w-32 sm:rounded-[1.4rem]"
            >
              <img src={gallery[1]} alt="More festive outfit styles" className="h-full w-full object-contain mix-blend-multiply" loading="lazy" />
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
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-[#f2ede3] shadow-2xl"
            >
              <img key={gallery[zoom]} src={gallery[zoom]} alt={`TheKissa clothing ${zoom + 1}`} className="max-h-[78vh] w-full object-contain" />
              <div className="flex items-center gap-2 border-t border-black/10 bg-white p-3">
                <button onClick={() => setZoom((zoom - 1 + gallery.length) % gallery.length)} aria-label="Previous photo" className="grid h-10 w-10 place-items-center rounded-full bg-black/5 transition hover:bg-[#2a0d17] hover:text-white"><ChevronLeft size={18} /></button>
                <b className="flex-1 text-center text-[13px] tabular-nums">{zoom + 1} / {gallery.length}</b>
                <button onClick={() => setZoom((zoom + 1) % gallery.length)} aria-label="Next photo" className="grid h-10 w-10 place-items-center rounded-full bg-black/5 transition hover:bg-[#2a0d17] hover:text-white"><ChevronRight size={18} /></button>
                <button onClick={() => setZoom(null)} aria-label="Close photo" className="grid h-10 w-10 place-items-center rounded-full bg-[#2a0d17] text-white transition hover:bg-[#641629]"><X size={16} /></button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
