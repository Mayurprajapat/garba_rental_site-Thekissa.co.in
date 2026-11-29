import { AnimatePresence, motion } from 'framer-motion';
import { Gem, Heart, Search, SearchX, ShoppingBag, ShoppingBasket, SlidersHorizontal, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
      className={`card card-hover group cursor-pointer h-full overflow-hidden flex flex-col !rounded-[18px] border-[#c9a44a]/25 bg-[#191815] shadow-[0_8px_24px_-20px_rgba(0,0,0,.8)] ${featured ? 'lg:col-span-2' : ''}`}
      onClick={() => setQuickView(p.id, 'buy')}
    >
      <div className={`relative overflow-hidden bg-[#f3eee6] img-sheen ${featured ? 'aspect-[3/4] sm:aspect-[4/5]' : 'aspect-[3/4]'}`}>
        <img src={p.img} alt={p.name} loading="lazy" decoding="async" className={`w-full h-full transition duration-700 group-hover:scale-[1.06] ${featured ? 'object-cover' : 'object-contain'}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300" />
        {soldOut && <span className="absolute inset-0 grid place-items-center bg-black/45 z-[1]"><span className="bg-white text-black text-[11px] font-black tracking-[0.14em] rounded-full px-3.5 py-1.5">OUT OF STOCK</span></span>}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-[2]">
          {rank && <span className="bg-[#11100e]/95 text-[#d8bd77] ring-1 ring-[#c9a44a]/45 text-[9px] font-bold tracking-[0.12em] rounded-full px-2.5 py-1.5">{rank}</span>}
          <span className="bg-[#11100e]/95 backdrop-blur text-[#e2cb8d] text-[10px] font-bold tracking-[0.08em] uppercase rounded-full px-2.5 py-1 border border-[#c9a44a]/35">{catLabel}</span>
          {p.badge && (
            <span className="bg-[#c9a44a]/95 backdrop-blur text-[#11100e] text-[10px] font-bold tracking-[0.1em] rounded-full px-2.5 py-1.5">{p.badge}</span>
          )}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); toggleWish(p.id); }}
          aria-label="Wishlist"
          className={`absolute top-3 right-3 w-10 h-10 grid place-items-center rounded-full bg-white/95 backdrop-blur shadow-[0_6px_16px_-8px_rgba(0,0,0,.4)] hover:scale-110 transition z-[2] ${wished ? 'heart-pop' : ''}`}
        >
          <Heart size={15} className={wished ? 'fill-[#c9a44a] text-[#c9a44a]' : 'text-[#11100e]'} />
        </button>
        {frames.length > 1 && (
          <span className="absolute bottom-3 left-3 z-[2] bg-black/65 backdrop-blur text-white text-[10px] font-bold tracking-wide rounded-full px-2.5 py-1">⟳ 360°</span>
        )}
      </div>
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1">
        <h3 className="font-display font-semibold text-[13.5px] sm:text-[15.5px] leading-snug line-clamp-2 text-[#f4efe4] tracking-tight min-h-[38px] sm:min-h-[42px]">{p.name}</h3>
        <div className="flex flex-wrap gap-1 mt-1.5">
          <span className="text-[10px] sm:text-[10.5px] font-bold text-[#e2cb8d] bg-[#11100e] border border-[#c9a44a]/40 rounded-full px-2 py-0.5 sm:py-1 truncate max-w-full">{p.fabric}</span>
          {p.colors?.[0] && (
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[10.5px] font-bold text-[#e2cb8d] bg-[#11100e] border border-[#c9a44a]/25 rounded-full px-2 py-0.5 sm:py-1">
              <span className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15" style={{ background: colorHex(p.colors[0]) }} /> {p.colors[0]}
            </span>
          )}
        </div>
        <p className="text-[11.5px] sm:text-[12px] text-[#b8b0a1] mt-1.5 leading-snug sm:leading-relaxed line-clamp-2">{p.desc}</p>
        <div className="flex items-center gap-1 text-xs font-semibold text-[#8a6d00] mt-1.5">
          <Star size={12} className="fill-[#c9960a] text-[#c9960a]" /> {p.rating}
          <span className="text-[#a9a08f] font-normal">({p.reviews})</span>
        </div>
        <div className="hairline-premium my-1.5 sm:my-2" />
        <div className="flex items-end justify-between gap-2 mt-auto pt-2">
          <div className="min-w-0">
            <span className="block text-[8px] sm:text-[9px] font-bold tracking-[0.16em] text-[#c9a44a] uppercase">Price</span>
            <b className="block font-display text-[17px] sm:text-[19px] text-[#e2cb8d] tabular-nums leading-tight truncate">₹{price.toLocaleString('en-IN')}</b>
          </div>
          <span className="text-[10px] sm:text-[11px] text-[#a9a08f] text-right">One-time<br className="sm:hidden" /> purchase</span>
        </div>
        {freeDandiya && <p className="text-[10.5px] sm:text-[11.5px] font-black text-emerald-700 mt-0.5">✓ FREE Dandiya</p>}
        <div className="grid grid-cols-2 gap-1 sm:gap-1.5 mt-1.5 sm:mt-2">
          <button onClick={(e) => { e.stopPropagation(); if (!soldOut) setQuickView(p.id, 'buy'); }}
            disabled={soldOut}
            className="inline-flex items-center justify-center gap-1 text-[#11100e] text-[12px] sm:text-[12.5px] font-bold rounded-full py-2.5 px-1 bg-[#c9a44a] hover:bg-[#dfc477] transition disabled:opacity-40 whitespace-nowrap">
            <ShoppingBasket size={13} className="shrink-0" /> {soldOut ? 'Stock out' : 'Buy now'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); if (!soldOut) addToCart(p.id, sizes0(p), 'buy'); }}
            disabled={soldOut}
            className="inline-flex items-center justify-center gap-1 text-[#e2cb8d] text-[12px] sm:text-[12.5px] font-bold rounded-full py-2.5 px-1 bg-[#11100e] border border-[#c9a44a]/45 hover:bg-[#272319] transition disabled:opacity-40 whitespace-nowrap">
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

function SingleCard({ item }: { item: SingleItem }) {
  const addToCart = useStore((s) => s.addToCart);
  const setQuickView = useStore((s) => s.setQuickView);
  const { products } = useProducts();
  const parent = products.find((x) => x.id === item.productId);

  return (
    <div className="card card-hover group h-full overflow-hidden flex flex-col !rounded-[18px] border-[#c9a44a]/25 bg-[#191815] shadow-[0_8px_24px_-20px_rgba(0,0,0,.8)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#f3eee6] img-sheen">
        <img src={item.img} alt={item.name} loading="lazy" decoding="async" className="w-full h-full object-contain transition duration-700 group-hover:scale-[1.06]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300" />
      </div>
      <div className="p-3 sm:p-3.5 flex flex-col flex-1">
        <div className="flex items-center gap-1 text-xs font-semibold text-[#8a6d00]">
          <Gem size={12} className="text-[#c9a44a]" />
          <span className="text-[10px] font-bold text-[#e2cb8d] bg-[#11100e] border border-[#c9a44a]/35 rounded-full px-2 py-0.5">One size</span>
        </div>
        <h3 className="font-display font-semibold text-[14.5px] sm:text-[15.5px] leading-snug mt-1.5 line-clamp-2 text-[#f4efe4] tracking-tight min-h-[42px]">{item.name}</h3>
        <p className="text-[12px] text-[#b8b0a1] mt-2 leading-relaxed line-clamp-2">Available for one-time purchase.</p>
        <div className="hairline-premium my-2" />
        <div className="flex items-end justify-between gap-2 mt-auto pt-2">
          <div>
            <span className="block text-[8px] sm:text-[9px] font-bold tracking-[0.16em] text-[#c9a44a] uppercase">Price</span>
            <b className="font-display text-[19px] sm:text-[20px] text-[#e2cb8d] tabular-nums leading-none">₹{item.price.toLocaleString('en-IN')}</b>
          </div>
          <span className="text-[10px] sm:text-[11px] text-[#a9a08f]">One-time purchase</span>
        </div>
        <button onClick={() => addToCart(item.productId, 'One-size', 'buy', undefined, { name: item.name, price: item.price, img: item.img })}
          className="mt-3 w-full inline-flex items-center justify-center gap-2 text-[#11100e] text-[13px] font-bold rounded-full py-2.5 bg-[#c9a44a] hover:bg-[#dfc477] hover:-translate-y-px active:translate-y-0 transition">
          <ShoppingBag size={14} /> Add to Bag
        </button>
        <button onClick={() => setQuickView(item.productId, 'buy')} className="mt-1.5 text-[12px] font-semibold text-[#b8b0a1] hover:text-[#d8bd77] transition">View look →</button>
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
    <section id="shop" className="bg-[#11100e] border-b border-[#c9a44a]/20 scroll-mt-[112px]">
      <div className="container-x pt-7 pb-3 sm:pt-10 sm:pb-4">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <div>
            <p className="eyebrow">{isItemMode ? activeCat?.label ?? 'The collection' : 'The collection'}</p>
            <h2 className="premium-heading font-display font-medium text-2xl sm:text-3xl mt-1 text-[#f4efe4] tracking-tight">
              {isItemMode ? <>{activeCat?.label} — <span className="font-display-i text-[#d8bd77]">accessories</span></> : <>Discover the <span className="font-display-i text-[#d8bd77]">Collection</span></>}
            </h2>
          </div>
          <p className="text-[11px] font-medium tracking-wide text-[#b8b0a1] sm:ml-auto">
            {loading ? 'Updating collection…' : live ? 'Live stock' : 'Current collection'}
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
                  className={`relative shrink-0 w-[140px] sm:w-[160px] h-[100px] sm:h-[112px] rounded-[1.1rem] overflow-hidden bg-[#11100e] text-left transition-all duration-200 ${on ? 'ring-2 ring-[#c9a44a] ring-offset-2 ring-offset-[#11100e] shadow-[0_14px_28px_-18px_rgba(0,0,0,.8)] -translate-y-0.5' : 'ring-1 ring-[#c9a44a]/35 hover:ring-[#c9a44a]/80 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_-18px_rgba(0,0,0,.7)]'}`}>
                  <TileImg src={c.img} alt={c.label} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                  <span className="absolute top-2 right-2 text-[8.5px] font-bold tracking-wider uppercase bg-[#11100e]/95 text-[#e2cb8d] ring-1 ring-[#c9a44a]/45 rounded-full px-2 py-1">{n} {c.kind === 'item' ? (n === 1 ? 'Item' : 'Items') : (n === 1 ? 'Design' : 'Designs')}</span>
                  <span className="absolute bottom-0 inset-x-0 px-2.5 pb-2 pt-5 bg-gradient-to-t from-black/70 to-transparent flex items-center gap-1">
                    <span className="text-[12px] font-bold text-white leading-tight line-clamp-2 drop-shadow">{c.label}</span>
                    <span className="ml-auto text-white/85 text-[13px] font-black shrink-0">→</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sticky filter bar — filters stay in reach while the collection scrolls */}
      <div className="sticky top-[116px] sm:top-[100px] z-30 glass border-y border-[#e7ded2] shadow-[0_10px_24px_-22px_rgba(48,34,27,.35)]">
        <div className="container-x py-2 flex flex-col gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <button onClick={() => pickCat(null)}
              className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold border transition-all duration-200 ${!activeCat && !search.trim() && !wishOnly ? 'bg-[#c9a44a] text-[#11100e] border-[#c9a44a]' : 'bg-[#191815] text-[#e2cb8d] border-[#c9a44a]/30 hover:border-[#c9a44a]/70 hover:text-[#f4efe4]'}`}>
              All Styles
            </button>
            {cats.map((c) => (
              <button key={c.id} onClick={() => pickCat(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold border transition-all duration-200 ${activeCat?.id === c.id ? 'bg-[#c9a44a] text-[#11100e] border-[#c9a44a]' : 'bg-[#191815] text-[#e2cb8d] border-[#c9a44a]/30 hover:border-[#c9a44a]/70 hover:text-[#f4efe4]'}`}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-1 items-center gap-1.5 bg-[#191815] border border-[#c9a44a]/30 rounded-full pl-3 pr-1 py-1 focus-within:border-[#c9a44a]/70 transition min-w-0">
              <Search size={14} className="text-[#c9a44a] shrink-0" />
              <input id="shop-search" value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search — mirror, red, blouse…"
                className="flex-1 bg-transparent text-[#f4efe4] outline-none text-[12.5px] min-w-0 placeholder:text-[#918a7c]" />
              {search.trim() && (
                <button onClick={() => setSearch('')} aria-label="Clear search" className="w-7 h-7 grid place-items-center rounded-full bg-black/5 hover:bg-black hover:text-white transition shrink-0"><X size={12} /></button>
              )}
            </div>
            <button onClick={() => setShowFilters((v) => !v)}
              className="shrink-0 relative flex items-center gap-1.5 text-[12.5px] font-semibold text-[#e2cb8d] border border-[#c9a44a]/30 rounded-full px-3.5 py-1.5 hover:border-[#c9a44a]/70 bg-[#191815] transition">
              <SlidersHorizontal size={14} /> <span className="hidden sm:inline">Filters</span>
              {activeFilters > 0 &&               <span className="w-4 h-4 rounded-full bg-[#c9a44a] text-[#11100e] text-[9px] font-bold grid place-items-center">{activeFilters}</span>}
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
              <span className="inline-flex items-center gap-1.5 bg-[#c9a44a] text-[#11100e] text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">
                {activeCat.label} · {isItemMode ? 'accessories' : 'styles'}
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
              <div className="flex flex-wrap items-center gap-3 bg-[#191815] ring-1 ring-[#c9a44a]/25 rounded-2xl px-4 py-3">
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
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
                <AnimatePresence mode="popLayout">
                  {itemList.map((it) => (
                    <SingleCard key={it.name} item={it} />
                  ))}
                </AnimatePresence>
              </motion.div>
              {itemList.length === 0 && !loading && (
                <div className="text-center py-10">
                  <span className="mx-auto w-14 h-14 rounded-full bg-[#191815] ring-1 ring-[#c9a44a]/40 grid place-items-center"><Gem size={22} className="text-[#c9a44a]" /></span>
                  <p className="font-display font-semibold text-lg mt-4">No items in this category yet</p>
                  <button onClick={resetFilters} className="btn-primary mt-4 !py-2.5 !text-[13px]">Show all</button>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Bento-grid showcase — pehla har row ka hero piece (2-column) */}
              <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
                <AnimatePresence mode="popLayout">
                  {list.map((p, i) => (
                    <ProductCard key={p.id} p={p} index={i} featured={i === 0 || i === 6} />
                  ))}
                </AnimatePresence>
              </motion.div>
              {list.length === 0 && !loading && (
                <div className="text-center py-12">
                  <span className="mx-auto w-14 h-14 rounded-full bg-[#191815] ring-1 ring-[#c9a44a]/40 grid place-items-center"><SearchX size={22} className="text-[#c9a44a]" /></span>
                  <p className="font-display font-semibold text-lg mt-4">
                    {gender === 'men' ? "Men's edit is coming soon" : 'Nothing found'}
                  </p>
                  <p className="text-[#b8b0a1] text-[13px] mt-1">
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
        <p className="text-center text-xs text-[#b8b0a1] mt-4">{getSiteContent().shopNote}</p>
      </div>
    </section>
  );
}
