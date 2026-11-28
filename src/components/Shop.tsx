import { AnimatePresence, motion } from 'framer-motion';
import { Gem, Heart, Search, SearchX, ShoppingBag, ShoppingBasket, SlidersHorizontal, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { lookFor, spinFramesFor, type Product } from '../data/products';
import type { LiveProduct } from '../lib/ProductsContext';
import { categoriesEvent, dressInTile, getCategories, isOutfit, itemInTile, type ShopCategory } from '../lib/categories';
import { colorHex, swatchesFor } from '../lib/colors';
import { itemImgFor } from '../lib/items';
import { useProducts } from '../lib/ProductsContext';
import { getSiteContent, useSiteVersion } from '../lib/siteContent';
import { useStore } from '../store/useStore';
import FilterBar, { type PriceRange } from './FilterBar';
import GenderSwipe from './GenderSwipe';

export interface SingleItem {
  name: string;
  price: number;
  img: string;
  productId: string;
}

/** Items rented alone without a dress (addon accessories) — dedupe by name. */
export function singlesFor(products: Product[]): SingleItem[] {
  const map = new Map<string, SingleItem>();
  products.forEach((p) => {
    lookFor(p)
      .filter((a) => a.tag === 'addon' && (a.price ?? 0) > 0)
      .forEach((a) => {
        const key = a.name.toLowerCase();
        if (!map.has(key)) map.set(key, { name: a.name, price: a.price ?? 0, img: itemImgFor(a.name, p.img), productId: p.id });
      });
  });
  return [...map.values()];
}

/** Category tile photo — toot/broken link ho to "No photo" box (kabhi broken icon nahi). */
function TileImg({ src, alt }: { src: string; alt: string }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    return <div className="absolute inset-0 grid place-items-center text-[10px] text-neutral-400 bg-[#f4f1ea]">No photo</div>;
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setErr(true)} className="absolute inset-0 w-full h-full object-cover" />;
}

function ProductCard({ p, index, featured = false }: { p: LiveProduct; index: number; featured?: boolean }) {
  useSiteVersion();
  const toggleWish = useStore((s) => s.toggleWish);
  const wishlist = useStore((s) => s.wishlist);
  const setQuickView = useStore((s) => s.setQuickView);
  const addToCart = useStore((s) => s.addToCart);
  const wished = wishlist.includes(p.id);
  const price = p.buy; // Buy-only storefront — sirf purchase price
  const rank = index < 3 ? `N°0${index + 1}` : null;
  const freeDandiya = lookFor(p).some((a) => a.tag === 'free' && /dandiya/i.test(a.name));
  const frames = spinFramesFor(p);
  const soldOut = (p.stock ?? 1) <= 0;
  const catLabel = { women: 'Women', men: 'Men', kids: 'Kids', combo: 'Combo', premium: 'Premium' }[p.category] ?? p.category;

  return (
    <div
      className={`card card-hover card-shine card-glow-border group cursor-pointer h-full overflow-hidden flex flex-col !rounded-[20px] ring-1 ring-[#c9a44a]/35 hover:ring-[#c9a44a]/70 ${featured ? 'lg:col-span-2' : ''}`}
      style={{ '--glow-delay': `${-((index % 6) * 1.08)}s` } as CSSProperties}
      onClick={() => setQuickView(p.id, 'buy')}
    >
      <div className={`relative overflow-hidden bg-[#f4f1ea] img-sheen ${featured ? 'aspect-[3/4] sm:aspect-[4/5]' : 'aspect-[3/4]'}`}>
        <img src={p.img} alt={p.name} loading="lazy" decoding="async" className={`w-full h-full transition duration-700 group-hover:scale-[1.06] ${featured ? 'object-cover' : 'object-contain'}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300" />
        <div aria-hidden className="pointer-events-none absolute inset-2 rounded-xl ring-1 ring-inset ring-[#e8c66a]/60 z-[2]" />
        <span aria-hidden className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#c9a44a] rounded-tl-lg z-[2]" />
        <span aria-hidden className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#c9a44a] rounded-tr-lg z-[2]" />
        <span aria-hidden className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#c9a44a] rounded-bl-lg z-[2]" />
        <span aria-hidden className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#c9a44a] rounded-br-lg z-[2]" />
        {soldOut && <span className="absolute inset-0 grid place-items-center bg-black/45 z-[1]"><span className="bg-white text-black text-[11px] font-black tracking-[0.14em] rounded-full px-3.5 py-1.5">OUT OF STOCK</span></span>}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-[2]">
          {rank && <span className="bg-gradient-to-br from-[#f5e3ae] via-[#e8c66a] to-[#b98a2e] text-[#3d0a1a] text-[10px] font-black tracking-[0.1em] rounded-full px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,.6),0_6px_14px_-6px_rgba(120,85,20,.5)]">{rank}</span>}
          <span className="bg-white/95 backdrop-blur text-[#641629] text-[10px] font-bold tracking-[0.08em] uppercase rounded-full px-2.5 py-1 ring-1 ring-[#c9a44a]/35">{catLabel}</span>
          {p.badge && (
            <span className="bg-[#3d0a1a]/90 backdrop-blur text-[#f0d78c] text-[10px] font-bold tracking-[0.1em] rounded-full px-2.5 py-1.5 ring-1 ring-[#c9a44a]/40">{p.badge}</span>
          )}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); toggleWish(p.id); }}
          aria-label="Wishlist"
          className={`absolute top-3 right-3 w-10 h-10 grid place-items-center rounded-full bg-white/95 backdrop-blur shadow-[0_6px_16px_-8px_rgba(0,0,0,.4)] hover:scale-110 transition z-[2] ${wished ? 'heart-pop' : ''}`}
        >
          <Heart size={15} className={wished ? 'fill-[#641629] text-[#641629]' : 'text-black'} />
        </button>
        {frames.length > 1 && (
          <span className="absolute bottom-3 left-3 z-[2] bg-black/65 backdrop-blur text-white text-[10px] font-bold tracking-wide rounded-full px-2.5 py-1">⟳ 360°</span>
        )}
      </div>
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-[13.5px] sm:text-[15.5px] leading-snug line-clamp-2 text-black tracking-tight min-h-[38px] sm:min-h-[42px]">{p.name}</h3>
        <div className="flex flex-wrap gap-1 mt-1.5">
          <span className="text-[10px] sm:text-[10.5px] font-bold text-[#3d2b36] bg-[#faf3ea] border border-[#c9a44a]/40 rounded-full px-2 py-0.5 sm:py-1 truncate max-w-full">{p.fabric}</span>
          {p.colors?.[0] && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] font-bold text-[#3d2b36] bg-white border border-black/10 rounded-full px-2 py-0.5 sm:py-1">
              <span className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15" style={{ background: colorHex(p.colors[0]) }} /> {p.colors[0]}
            </span>
          )}
        </div>
        <p className="text-[11.5px] sm:text-[12px] text-neutral-500 mt-1.5 leading-snug sm:leading-relaxed line-clamp-2">{p.desc}</p>
        <div className="flex items-center gap-1 text-xs font-semibold text-[#8a6d00] mt-1.5">
          <Star size={12} className="fill-[#c9960a] text-[#c9960a]" /> {p.rating}
          <span className="text-[#8a7584] font-normal">({p.reviews})</span>
          <span className="ml-auto text-[9.5px] sm:text-[10px] font-black text-white bg-[#641629] rounded-full px-2 py-0.5">BUY ONLY</span>
        </div>
        <div className="hairline-premium my-1.5 sm:my-2" />
        <div className="rounded-lg sm:rounded-xl border border-[#641629]/25 bg-[#641629]/[.05] px-1 py-1 sm:py-1.5 text-center min-w-0 overflow-hidden mt-auto">
          <span className="block text-[7.5px] sm:text-[8.5px] font-black tracking-[0.06em] text-[#641629] whitespace-nowrap">BUY · YOURS FOREVER</span>
          <b className="block font-display text-[13px] sm:text-[16px] text-[#641629] tabular-nums leading-tight truncate">₹{price.toLocaleString('en-IN')}</b>
        </div>
        <p className="text-[10.5px] sm:text-[11.5px] font-bold text-[#641629] mt-1 sm:mt-1.5 leading-snug">Free delivery · no return needed</p>
        {freeDandiya && <p className="text-[10.5px] sm:text-[11.5px] font-black text-emerald-700 mt-0.5">✓ FREE Dandiya</p>}
        <div className="grid grid-cols-2 gap-1 sm:gap-1.5 mt-1.5 sm:mt-2">
          <button onClick={(e) => { e.stopPropagation(); if (!soldOut) setQuickView(p.id, 'buy'); }}
            disabled={soldOut}
            className="inline-flex items-center justify-center gap-1 text-[#f7ead0] text-[12px] sm:text-[12.5px] font-bold rounded-full py-2.5 px-1 bg-gradient-to-b from-[#2b141b] to-[#1c0d12] ring-1 ring-[#c9a44a]/40 shadow-[0_12px_22px_-12px_rgba(34,17,20,.55)] hover:brightness-125 transition disabled:opacity-40 whitespace-nowrap">
            <ShoppingBasket size={13} className="shrink-0" /> {soldOut ? 'Stock out' : 'Buy now'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); if (!soldOut) addToCart(p.id, sizes0(p), 'buy'); }}
            disabled={soldOut}
            className="inline-flex items-center justify-center gap-1 text-[#641629] text-[12px] sm:text-[12.5px] font-bold rounded-full py-2.5 px-1 bg-white border border-[#641629]/35 hover:bg-[#641629] hover:text-white transition disabled:opacity-40 whitespace-nowrap">
            <ShoppingBag size={13} className="shrink-0" /> Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
}

/** Default size — product ki pehli available size */
function sizes0(p: Product): string {
  return (p.sizes?.[0] ?? 'M');
}

function SingleCard({ item, index = 0 }: { item: SingleItem; index?: number }) {
  const addToCart = useStore((s) => s.addToCart);
  const setQuickView = useStore((s) => s.setQuickView);
  const { products } = useProducts();
  const parent = products.find((x) => x.id === item.productId);

  return (
    <div className="card card-hover card-shine card-glow-border group h-full overflow-hidden flex flex-col !rounded-[18px] ring-1 ring-[#c9a44a]/30 hover:ring-[#c9a44a]/70" style={{ '--glow-delay': `${-((index % 6) * 1.08)}s` } as CSSProperties}>
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f4f1ea] img-sheen">
        <img src={item.img} alt={item.name} loading="lazy" decoding="async" className="w-full h-full object-contain transition duration-700 group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300" />
        <div aria-hidden className="pointer-events-none absolute inset-2 rounded-xl ring-1 ring-inset ring-[#e8c66a]/60 z-[1]" />
        <span className="absolute top-3 left-3 z-[2] bg-gradient-to-br from-[#f0d78c] to-[#c9a44a] text-[#1a0f1e] text-[10px] font-black tracking-[0.1em] rounded-full px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,.5)]">BUY ONLY</span>
      </div>
      <div className="p-3 sm:p-3.5 flex flex-col flex-1">
        <div className="flex items-center gap-1 text-xs font-semibold text-[#8a6d00]">
          <Gem size={12} className="text-[#c9960a]" />
          <span className="text-[10px] font-bold text-[#641629] bg-[#641629]/[.06] border border-[#641629]/20 rounded-full px-2 py-0.5">One-size · buy alone</span>
        </div>
        <h3 className="font-display font-semibold text-[14.5px] sm:text-[15.5px] leading-snug mt-1.5 line-clamp-2 text-black tracking-tight min-h-[42px]">{item.name}</h3>
        <p className="text-[12px] text-neutral-500 mt-2 leading-relaxed line-clamp-2">Buy alone — yours forever, no return needed.</p>
        <div className="hairline-premium my-2" />
        <div className="flex items-baseline gap-2 mt-auto">
          <b className="font-display text-[19px] sm:text-[20px] text-[#641629] tabular-nums leading-none">₹{item.price.toLocaleString('en-IN')}</b>
          <span className="text-[11.5px] font-semibold text-neutral-500">buy</span>
        </div>
        <button onClick={() => addToCart(item.productId, 'One-size', 'buy', undefined, { name: item.name, price: item.price, img: item.img })}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 text-white text-[13px] font-bold rounded-full py-2.5 bg-[#221114] shadow-[0_12px_22px_-12px_rgba(34,17,20,.55)] hover:brightness-125 hover:-translate-y-px active:translate-y-0 transition">
          <ShoppingBag size={14} /> Add to Bag
        </button>
        <button onClick={() => setQuickView(item.productId, 'buy')} className="mt-1.5 text-[12px] font-semibold text-neutral-400 hover:text-[#641629] transition">View look →</button>
        {parent && <span className="sr-only">{parent.name}</span>}
      </div>
    </div>
  );
}

export default function Shop() {
  const { products: PRODUCTS, loading, live } = useProducts();
  const siteV = useSiteVersion();
  const search = useStore((s) => s.search);
  const setSearch = useStore((s) => s.setSearch);
  const sort = useStore((s) => s.sort);
  const setSort = useStore((s) => s.setSort);
  const maxPrice = useStore((s) => s.maxPrice);
  const minPrice = useStore((s) => s.minPrice);
  const setPriceRange = useStore((s) => s.setPriceRange);
  const colors = useStore((s) => s.colors);
  const setColors = useStore((s) => s.setColors);
  const gender = useStore((s) => s.gender);
  const setGender = useStore((s) => s.setGender);
  const activeCat = useStore((s) => s.activeCat);
  const setActiveCat = useStore((s) => s.setActiveCat);
  const wishOnly = useStore((s) => s.wishOnly);
  const setWishOnly = useStore((s) => s.setWishOnly);
  const wishlist = useStore((s) => s.wishlist);
  const [showFilters, setShowFilters] = useState(false);
  const [cats, setCats] = useState<ShopCategory[]>(() => getCategories());

  useEffect(() => {
    const refresh = () => setCats(getCategories());
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const evt = categoriesEvent();
    window.addEventListener(evt, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener(evt, refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const pickCat = (c: ShopCategory | null) => {
    if (!c) {
      setActiveCat(null);
      setSearch('');
      setWishOnly(false);
      return;
    }
    setActiveCat({ id: c.id, label: c.label, kind: c.kind, query: c.query, cats: c.cats });
    setSearch('');
  };

  const isItemMode = activeCat?.kind === 'item';
  const clearCat = () => setActiveCat(null);

  const list = useMemo(() => {
    let l = [...PRODUCTS];
    if (activeCat?.kind === 'dress') {
      // Tile rule: dress par tags tick hain to sirf ticked tiles — warna keyword + group match
      l = l.filter((p) => dressInTile(p, activeCat));
    } else if (!activeCat) {
      // All Outfits = sirf outfits — Jewellery / Blouse bahar (wo apni tile me dikhenge)
      l = l.filter((p) => isOutfit(p));
    }
    // Men's / Women's collection switch
    l = l.filter((p) => (gender === 'women' ? p.category !== 'men' : p.category === 'men' || p.category === 'combo'));
    // Buy-only price band (min–max)
    l = l.filter((p) => p.buy >= minPrice && p.buy <= maxPrice);
    // Colour swatches
    if (colors.length) l = l.filter((p) => (p.colors ?? []).some((c) => colors.includes(c)));
    if (search.trim()) {
      const words = search.toLowerCase().split(/\s+/).filter(Boolean);
      l = l.filter((p) => {
        const hay = `${p.name} ${p.hindi} ${p.id} ${p.desc} ${p.category} ${p.fabric} ${p.colors.join(' ')} ${(p.accessories ?? []).map((a) => a.name).join(' ')}`.toLowerCase();
        return words.every((w) => hay.includes(w));
      });
    }
    if (sort === 'low') l = [...l].sort((a, b) => a.buy - b.buy);
    if (sort === 'high') l = [...l].sort((a, b) => b.buy - a.buy);
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating);
    if (wishOnly) l = l.filter((p) => wishlist.includes(p.id));
    return l;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PRODUCTS, activeCat, search, sort, minPrice, maxPrice, colors, gender, wishOnly, wishlist, siteV]);

  // Har gender ki collection size — swipe switch par count
  const genderCounts = useMemo(() => ({
    women: PRODUCTS.filter((p) => p.category !== 'men').length,
    men: PRODUCTS.filter((p) => p.category === 'men' || p.category === 'combo').length,
  }), [PRODUCTS, siteV]);

  // Item mode — ONLY single-rent items (no dress mix). Tile rule: parent dress par
  // tags tick hain to wahi final, warna item naam se keyword match.
  const itemList = useMemo(() => {
    if (!isItemMode) return [];
    const tile = activeCat;
    if (!tile) return [];
    let items = singlesFor(PRODUCTS).filter((it) => {
      const parent = PRODUCTS.find((p) => p.id === it.productId);
      return itemInTile(it.name, parent ?? {}, tile);
    });
    items = items.filter((it) => it.price >= minPrice && it.price <= maxPrice);
    // Colour filter — single items parent product ke colours se match hote hain
    if (colors.length) {
      items = items.filter((it) => {
        const parent = PRODUCTS.find((p) => p.id === it.productId);
        return (parent?.colors ?? []).some((c) => colors.includes(c));
      });
    }
    if (wishOnly) items = items.filter((it) => wishlist.includes(it.productId));
    if (sort === 'low') items = [...items].sort((a, b) => a.price - b.price);
    if (sort === 'high') items = [...items].sort((a, b) => b.price - a.price);
    return items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PRODUCTS, activeCat, minPrice, maxPrice, colors, sort, isItemMode, wishOnly, wishlist, siteV]);

  // Price bounds + presets + colour swatches (sab products se)
  const bounds = useMemo(() => {
    const buys = PRODUCTS.map((p) => p.buy);
    const lo = Math.floor(Math.min(...buys, 999) / 100) * 100;
    const hi = Math.ceil(Math.max(...buys, 4000) / 100) * 100;
    return { min: lo, max: hi };
  }, [PRODUCTS, siteV]);

  const range: PriceRange = {
    min: Math.min(Math.max(minPrice, bounds.min), bounds.max - 100),
    max: Math.max(Math.min(maxPrice, bounds.max), bounds.min + 100),
  };

  const presets = useMemo(() => {
    const { min, max } = bounds;
    const quarter = Math.round((max - min) / 4 / 100) * 100;
    return [
      { label: 'All prices', range: { min, max } },
      { label: `Under ₹${(min + quarter).toLocaleString('en-IN')}`, range: { min, max: min + quarter } },
      { label: `₹${(min + quarter).toLocaleString('en-IN')} – ₹${(min + quarter * 2).toLocaleString('en-IN')}`, range: { min: min + quarter, max: min + quarter * 2 } },
      { label: `₹${(min + quarter * 2).toLocaleString('en-IN')}+`, range: { min: min + quarter * 2, max } },
    ];
  }, [bounds]);

  const swatches = useMemo(() => swatchesFor(PRODUCTS.flatMap((p) => p.colors ?? [])), [PRODUCTS, siteV]);

  const activeFilters =
    (range.min > bounds.min || range.max < bounds.max ? 1 : 0) +
    (colors.length ? 1 : 0) +
    (sort !== 'pop' ? 1 : 0) +
    (wishOnly ? 1 : 0);

  const resetFilters = () => {
    setPriceRange(bounds.min, bounds.max);
    setColors([]);
    setSort('pop');
    setSearch('');
    clearCat();
    setWishOnly(false);
  };

  // Har tile me kitne designs/items hain — tile par hi dikhta hai
  const tileCounts = useMemo(() => {
    const singles = singlesFor(PRODUCTS);
    const m = new Map<string, number>();
    cats.forEach((c) => {
      m.set(c.id, c.kind === 'item'
        ? singles.filter((it) => {
            const parent = PRODUCTS.find((p) => p.id === it.productId);
            return itemInTile(it.name, parent ?? {}, c);
          }).length
        : PRODUCTS.filter((p) => dressInTile(p, c)).length);
    });
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PRODUCTS, cats, siteV]);

  return (
    <section id="shop" className="bg-[#faf8f6] border-b border-[#641629]/10 scroll-mt-[112px]">
      <div className="container-x pt-4 pb-2">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <div>
            <p className="eyebrow">{isItemMode ? activeCat?.label ?? 'The festive collection' : 'The festive collection'}</p>
            <h2 className="premium-heading font-display font-black text-xl sm:text-2xl mt-1 text-black">
              {isItemMode ? <>{activeCat?.label} — <span className="font-display-i text-[#641629]">items only</span></> : <>Dress for Every <span className="font-display-i text-[#641629]">Celebration</span></>}
            </h2>
          </div>
          <p className="text-[12.5px] text-neutral-400 sm:ml-auto">
            Buy only · Free shipping · {loading ? 'Updating…' : live ? 'Live stock' : 'Ready to dispatch'}
          </p>
        </div>
      </div>

      {/* Photo category strip — each garment/item gets its own tile, tap = filter */}
      {cats.length > 0 && (
        <div className="container-x pb-2">
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            {cats.map((c) => {
              const on = activeCat?.id === c.id;
              const n = tileCounts.get(c.id) ?? 0;
              return (
                <button key={c.id} onClick={() => pickCat(on ? null : c)}
                  className={`relative shrink-0 w-[140px] sm:w-[160px] h-[100px] sm:h-[112px] rounded-2xl overflow-hidden bg-[#2b0a18] text-left transition-all duration-200 ${on ? 'ring-[3px] ring-[#e8c66a] ring-offset-2 ring-offset-[#faf8f6] shadow-[0_16px_32px_-14px_rgba(201,164,74,.8)] -translate-y-0.5' : 'ring-1 ring-[#c9a44a]/50 hover:ring-[#e8c66a] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-14px_rgba(201,164,74,.7)]'}`}>
                  <TileImg src={c.img} alt={c.label} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                  <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e8c66a]/80 to-transparent" />
                  <span className="absolute top-1.5 right-1.5 text-[8.5px] font-black tracking-wider uppercase bg-gradient-to-b from-[#f5e3ae] to-[#c9a44a] text-[#3d0a1a] rounded-full px-2 py-0.5 shadow">{n} {c.kind === 'item' ? (n === 1 ? 'Item' : 'Items') : (n === 1 ? 'Design' : 'Designs')}</span>
                  <span className="absolute bottom-0 inset-x-0 px-2.5 pb-2 pt-5 bg-gradient-to-t from-black/70 to-transparent flex items-center gap-1">
                    <span className="text-[12px] font-bold text-white leading-tight line-clamp-2 drop-shadow">{c.label}</span>
                    <span className="ml-auto text-[#e8c66a] text-[13px] font-black shrink-0">→</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sticky filter bar — filters stay in reach while the collection scrolls */}
      <div className="sticky top-[116px] sm:top-[100px] z-30 glass border-y border-black/[.07] shadow-[0_12px_28px_-22px_rgba(0,0,0,.45)]">
        <div className="container-x py-2 flex flex-col gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <button onClick={() => pickCat(null)}
              className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-bold border transition-all duration-200 ${!activeCat && !search.trim() && !wishOnly ? 'bg-[#641629] text-white border-[#641629] shadow-[0_8px_18px_-8px_rgba(77,15,31,.7)]' : 'bg-white text-[#3d2b36] border-black/10 hover:border-[#641629]/50 hover:text-[#641629]'}`}>
              All Outfits
            </button>
            {cats.map((c) => (
              <button key={c.id} onClick={() => pickCat(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-bold border transition-all duration-200 ${activeCat?.id === c.id ? 'bg-[#641629] text-white border-[#641629] shadow-[0_8px_18px_-8px_rgba(77,15,31,.7)]' : 'bg-white text-[#3d2b36] border-black/10 hover:border-[#641629]/50 hover:text-[#641629]'}`}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="chip-gold shrink-0">Buy only</div>
            <div className="flex flex-1 items-center gap-1.5 bg-white border border-black/10 rounded-full pl-3 pr-1 py-1 focus-within:border-[#641629]/60 transition min-w-0">
              <Search size={14} className="text-black/35 shrink-0" />
              <input id="shop-search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search — mirror, red, blouse…"
                className="flex-1 bg-transparent outline-none text-[12.5px] min-w-0 placeholder:text-black/35" />
              {search.trim() && (
                <button onClick={() => setSearch('')} aria-label="Clear search" className="w-7 h-7 grid place-items-center rounded-full bg-black/5 hover:bg-black hover:text-white transition shrink-0"><X size={12} /></button>
              )}
            </div>
            <button onClick={() => setShowFilters((v) => !v)}
              className="shrink-0 relative flex items-center gap-1.5 text-[12.5px] font-semibold border border-black/10 rounded-full px-3.5 py-1.5 hover:border-black/40 bg-white transition">
              <SlidersHorizontal size={14} /> <span className="hidden sm:inline">Filters</span>
              {activeFilters > 0 && <span className="w-4 h-4 rounded-full bg-[#641629] text-white text-[9px] font-bold grid place-items-center">{activeFilters}</span>}
            </button>
          </div>

          {search.trim() && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-black text-white text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">
                “{search.trim()}”
                <button onClick={() => setSearch('')} aria-label="Clear search" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button>
              </span>
            </div>
          )}
          {activeCat && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-[#641629] text-white text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">
                {activeCat.label} · {isItemMode ? 'items only' : 'dresses'}
                <button onClick={clearCat} aria-label="Clear category" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button>
              </span>
            </div>
          )}
          {wishOnly && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-black text-white text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">
                ♥ Wishlist only
                <button onClick={() => setWishOnly(false)} aria-label="Show all" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button>
              </span>
            </div>
          )}

          {showFilters && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3 bg-black/[.03] ring-1 ring-black/5 rounded-2xl px-4 py-3">
                <select value={sort} onChange={(e) => setSort(e.target.value as never)} className="input-pro !w-auto !py-1.5 text-[12.5px]">
                  <option value="pop">Most popular</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                  <option value="rating">Top rated</option>
                </select>
                {activeFilters > 0 && (
                  <button onClick={resetFilters} className="text-[12px] font-semibold text-black underline underline-offset-2">Clear all</button>
                )}
              </div>
              {/* Smart filters — min–max price + colour swatches */}
              <FilterBar
                bounds={bounds}
                range={range}
                onRange={(r) => setPriceRange(r.min, r.max)}
                presets={presets}
                colors={swatches}
                activeColors={colors}
                onColors={setColors}
                onReset={resetFilters}
                activeCount={activeFilters}
              />
            </div>
          )}
        </div>
      </div>

      <div className="container-x py-4">
        <GenderSwipe value={gender} onChange={setGender} womenCount={genderCounts.women} menCount={genderCounts.men}>
          {loading && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3" aria-hidden>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card overflow-hidden">
                  <div className="aspect-[3/4] bg-[#f0e8e2] animate-pulse" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-3.5 rounded-full bg-[#f0e8e2] animate-pulse w-3/4" />
                    <div className="h-5 rounded-full bg-[#f0e8e2] animate-pulse w-1/2" />
                    <div className="h-9 rounded-full bg-[#f0e8e2] animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          )}
          {isItemMode ? (
            <>
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 mt-4">
                <AnimatePresence mode="popLayout">
                  {itemList.map((it, i) => (
                    <SingleCard key={it.name} item={it} index={i} />
                  ))}
                </AnimatePresence>
              </motion.div>
              {itemList.length === 0 && !loading && (
                <div className="text-center py-10">
                  <span className="mx-auto w-14 h-14 rounded-full bg-[#641629]/[.06] grid place-items-center"><Gem size={22} className="text-[#641629]" /></span>
                  <p className="font-display font-semibold text-lg mt-4">No items in this category yet</p>
                  <button onClick={resetFilters} className="btn-primary mt-4 !py-2.5 !text-[13px]">Show all</button>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Bento-grid showcase — pehla har row ka hero piece (2-column) */}
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 mt-4">
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <ProductCard key={p.id} p={p} index={i} featured={i === 0 || i === 6} />
                  ))}
                </AnimatePresence>
              </motion.div>
              {list.length === 0 && !loading && (
                <div className="text-center py-12">
                  <span className="mx-auto w-14 h-14 rounded-full bg-[#641629]/[.06] grid place-items-center"><SearchX size={22} className="text-[#641629]" /></span>
                  <p className="font-display font-semibold text-lg mt-4">
                    {gender === 'men' ? "Men's edit is coming soon" : 'Nothing found'}
                  </p>
                  <p className="text-[#6f5b6a] text-[13px] mt-1">
                    {gender === 'men'
                      ? 'The men’s collection drops shortly — meanwhile the women’s edit is ready.'
                      : 'Try another search, colour or price band.'}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center mt-4">
                    <button onClick={resetFilters} className="btn-primary !py-2.5 !text-[13px]">Reset filters</button>
                    {gender === 'men' && (
                      <button onClick={() => setGender('women')} className="btn-outline-dark !py-2.5 !text-[13px]">View Women&apos;s edit</button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </GenderSwipe>
        <p className="text-center text-xs text-[#8a7584] mt-4">{getSiteContent().shopNote}</p>
      </div>
    </section>
  );
}
