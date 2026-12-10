import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Gem, Heart, Search, SearchX, ShoppingBag, SlidersHorizontal, Star, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_SIZES, lookFor, rentalPlan, rentalPrice, spinFramesFor, type Product, type RentalDays } from '../data/products';
import type { LiveProduct } from '../lib/ProductsContext';
import { categoriesEvent, dressInTile, getCategories, isOutfit, itemInTile, matchesOutfitCollection, OUTFIT_COLLECTIONS, type OutfitCollectionId, type ShopCategory } from '../lib/categories';
import { colorHex, swatchesFor } from '../lib/colors';
import { itemImgFor } from '../lib/items';
import { useProducts } from '../lib/ProductsContext';
import { getSiteContent, useSiteVersion } from '../lib/siteContent';
import { useStore } from '../store/useStore';
import FilterBar, { type PriceRange } from './FilterBar';
import CollectionTabs from './CollectionTabs';
import ManagedImage from './ManagedImage';

export interface SingleItem { name: string; price: number; img: string; productId: string; }

const CATEGORY_LABELS: Record<Product['category'], string> = {
  women: 'Women',
  men: 'Men',
  kids: 'Kids',
  combo: 'Premium',
  premium: 'Premium',
};

export function singlesFor(products: Product[]): SingleItem[] {
  const map = new Map<string, SingleItem>();
  products.forEach((p) => {
    lookFor(p).filter((a) => a.tag === 'addon' && (a.price ?? 0) > 0).forEach((a) => {
      const key = a.name.toLowerCase();
      if (!map.has(key)) map.set(key, { name: a.name, price: a.price ?? 0, img: itemImgFor(a.name, p.img), productId: p.id });
    });
  });
  return [...map.values()];
}

function TileImg({ src, alt }: { src: string; alt: string }) {
  return <ManagedImage src={src} alt={alt} fit="contain" fallbackClassName="absolute inset-0 grid place-items-center text-[10px] text-neutral-400 bg-[#FAFAF9]" className="absolute inset-0 w-full h-full" />;
}

function ProductCard({ p, index }: { p: LiveProduct; index: number }) {
  useSiteVersion();
  const [mode, setMode] = useState<'rent' | 'buy'>('buy');
  const [days, setDays] = useState<RentalDays>(1);
  const toggleWish = useStore((s) => s.toggleWish);
  const addToCart = useStore((s) => s.addToCart);
  const wishlist = useStore((s) => s.wishlist);
  const setQuickView = useStore((s) => s.setQuickView);
  const wished = wishlist.includes(p.id);
  const price = mode === 'rent' ? rentalPrice(p, days) : p.buy;
  const rank = index < 3 ? `N°0${index + 1}` : null;
  const freeDandiya = lookFor(p).some((a) => a.tag === 'free' && /dandiya/i.test(a.name));
  const frames = spinFramesFor(p);
  const soldOut = (p.stock ?? 1) <= 0;
  const catLabel = CATEGORY_LABELS[p.category];
  const colors = (p.colors ?? []).slice(0, 3);

  return (
    <div className="product-card luxury-product editorial-story-card group relative" style={{ animationDelay: `${Math.min(index, 7) * 55}ms` }} onClick={() => setQuickView(p.id, mode, days)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f3f1e7]">
        <ManagedImage src={p.img} alt={p.name} fit="contain" className="product-card-img w-full h-full transition duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
        {soldOut && <span className="absolute inset-0 z-[1] grid place-items-center bg-black/45"><span className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-black tracking-[0.14em] text-[#1E1C1A]">OUT OF STOCK</span></span>}
        <div className="absolute left-3 top-3 z-[2] flex flex-col items-start gap-1.5">
          {p.badge && <span className="sf-chip-dark">{p.badge}</span>}
          {rank && <span className="sf-chip-soft">{rank}</span>}
        </div>
        <button onClick={(e) => { e.stopPropagation(); toggleWish(p.id); }} aria-label="Wishlist" className={`absolute right-3 top-3 z-[2] grid h-10 w-10 place-items-center rounded-full bg-white/90 backdrop-blur shadow-[0_6px_16px_-8px_rgba(0,0,0,.4)] transition hover:scale-110 ${wished ? 'heart-pop' : ''}`}><Heart size={15} className={wished ? 'fill-[#a45c3c] text-[#a45c3c]' : 'text-[#22302a]'} /></button>
        <span className="absolute bottom-3 left-3 z-[2] rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#22302a] backdrop-blur">{catLabel}</span>
        {frames.length > 1 && <span className="absolute bottom-3 right-3 z-[2] rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">⟳ 360°</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="product-card-name font-sans font-semibold text-[13.5px] leading-snug tracking-tight sm:text-[15px]">{p.name}</h3>
        <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#6d7368]">
          <Star size={12} className="fill-[#b58a46] text-[#b58a46]" /> {p.rating}
          <span className="text-[#a9a295]">({p.reviews} reviews)</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <span className="rounded-full border border-[#d9d5c7] bg-[#f1efe6] px-2 py-0.5 text-[10px] font-bold text-[#5f665b]">{p.fabric}</span>
          {colors.map((c) => (
            <span key={c} className="inline-flex items-center gap-1 rounded-full border border-[#d9d5c7] bg-[#f1efe6] px-2 py-0.5 text-[10px] font-bold text-[#5f665b]">
              <span className="h-2 w-2 rounded-full ring-1 ring-black/10" style={{ background: colorHex(c) }} />{c}
            </span>
          ))}
        </div>
        <p className="product-card-description mt-2 line-clamp-2 text-[11.5px] leading-snug text-[#78806f] sm:text-[12px]">{p.desc}</p>
        {freeDandiya && <p className="mt-2 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-black text-emerald-700">✓ FREE Dandiya</p>}
        <div className="mt-auto pt-3">
          <div className="mb-2 grid grid-cols-2 gap-1 rounded-2xl border border-[#e8dfcd] bg-[#f8f5ed] p-1" role="group" aria-label={`${p.name} purchase option`}>
            <button type="button" aria-pressed={mode === 'rent'} onClick={(e) => { e.stopPropagation(); setMode('rent'); }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold transition-all duration-200 ${mode === 'rent' ? 'bg-gradient-to-br from-[#c9a44a] to-[#e8c66a] text-[#1e1c1a] shadow-[0_3px_10px_-4px_rgba(80,57,15,.55)]' : 'text-[#6d7368] hover:bg-white/70 hover:text-[#22302a]'}`}>
              <CalendarDays size={13} /> Rent
            </button>
            <button type="button" aria-pressed={mode === 'buy'} onClick={(e) => { e.stopPropagation(); setMode('buy'); }}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold transition-all duration-200 ${mode === 'buy' ? 'bg-gradient-to-br from-[#c9a44a] to-[#e8c66a] text-[#1e1c1a] shadow-[0_3px_10px_-4px_rgba(80,57,15,.55)]' : 'text-[#6d7368] hover:bg-white/70 hover:text-[#22302a]'}`}>
              <ShoppingBag size={13} /> Buy
            </button>
          </div>
          {mode === 'rent' && (
            <div className="mb-3 grid grid-cols-3 gap-1.5" role="group" aria-label={`${p.name} rental duration`}>
              {([1, 3, 9] as const).map((option) => (
                <button key={option} type="button" aria-pressed={days === option}
                  onClick={(e) => { e.stopPropagation(); setDays(option); }}
                  className={`rounded-xl border px-1 py-1.5 text-[10px] font-bold transition ${days === option ? 'border-[#b58a46] bg-[#fff9e9] text-[#6e501b] ring-1 ring-[#c9a44a]/35' : 'border-[#e8dfcd] bg-white/70 text-[#79766f] hover:border-[#c9a44a]/60'}`}>
                  {option} {option === 1 ? 'day' : 'days'}
                </button>
              ))}
            </div>
          )}
          <div className="mb-2 flex items-end justify-between gap-2">
            <div>
              <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-[#8a9184]">{mode === 'rent' ? `${days}-day rental` : 'Price'}</span>
              <b className="block font-display text-[19px] leading-none text-[#22302a] tabular-nums sm:text-[21px]">₹{price.toLocaleString('en-IN')}</b>
            </div>
            <span className="text-[10px] text-[#8a9184]">{mode === 'rent' ? `${days} ${days === 1 ? 'day' : 'days'}` : 'One-time'}</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!soldOut) addToCart(p.id, p.sizes?.[0] || 'M', mode === 'rent' ? rentalPlan(days) : 'buy');
            }}
            disabled={soldOut}
            className="sf-buy-btn"
          >
            {soldOut ? 'Stock out' : <><ShoppingBag size={14} /> {mode === 'rent' ? `Rent for ${days} ${days === 1 ? 'day' : 'days'}` : 'Buy now'} <span className="ml-1 opacity-70">→</span></>}
          </button>
        </div>
      </div>
    </div>
  );
}

function SingleCard({ item }: { item: SingleItem }) {
  const addToCart = useStore((s) => s.addToCart);
  const { products } = useProducts();
  const parent = products.find((x) => x.id === item.productId);

  return (
    <div className="product-card luxury-product editorial-story-card group relative bg-[#f7f6ef]">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f3f1e7]">
        <ManagedImage src={item.img} alt={item.name} fit="contain" className="product-card-img w-full h-full transition duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#22302a] backdrop-blur">Accessory</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b58a46]"><Gem size={12} /> Add-on</div>
        <h3 className="mt-1 line-clamp-2 min-h-[42px] font-display text-[15px] font-semibold leading-snug tracking-tight text-[#22302a]">{item.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-[#78806f]">Available for one-time purchase.</p>
        <div className="mt-auto pt-3">
          <div className="mb-2 flex items-end justify-between gap-2">
            <div>
              <span className="block text-[8px] font-bold uppercase tracking-[0.16em] text-[#8a9184]">Price</span>
              <b className="block font-display text-[19px] leading-none text-[#22302a] tabular-nums">₹{item.price.toLocaleString('en-IN')}</b>
            </div>
            <span className="text-[10px] text-[#8a9184]">One-time</span>
          </div>
          <button onClick={() => addToCart(item.productId, 'One-size', 'buy', undefined, { name: item.name, price: item.price, img: item.img })} className="sf-buy-btn">Buy now <span className="ml-1 opacity-70">→</span></button>
        </div>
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
  const sizes = useStore((s) => s.sizes);
  const setSizes = useStore((s) => s.setSizes);
  const stockOnly = useStore((s) => s.stockOnly);
  const setStockOnly = useStore((s) => s.setStockOnly);
  const outfitCollection = useStore((s) => s.outfitCollection);
  const setOutfitCollection = useStore((s) => s.setOutfitCollection);
  const activeCat = useStore((s) => s.activeCat);
  const setActiveCat = useStore((s) => s.setActiveCat);
  const wishOnly = useStore((s) => s.wishOnly);
  const setWishOnly = useStore((s) => s.setWishOnly);
  const wishlist = useStore((s) => s.wishlist);
  const [showFilters, setShowFilters] = useState(false);
  const [cats, setCats] = useState<ShopCategory[]>(() => getCategories());

  useEffect(() => {
    const refresh = () => setCats(getCategories());
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    const evt = categoriesEvent();
    window.addEventListener(evt, refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.removeEventListener(evt, refresh); window.removeEventListener('storage', refresh); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  const pickCat = (c: ShopCategory | null) => { setOutfitCollection('all'); if (!c) { setActiveCat(null); setSearch(''); setWishOnly(false); return; } setActiveCat({ id: c.id, label: c.label, kind: c.kind, query: c.query, cats: c.cats }); setSearch(''); };

  const isItemMode = activeCat?.kind === 'item';
  const clearCat = () => { setActiveCat(null); setOutfitCollection('all'); };
  const pickOutfitCollection = (collection: OutfitCollectionId) => {
    setOutfitCollection(collection);
    setActiveCat(null);
    setSearch('');
    setWishOnly(false);
  };

  const list = useMemo(() => {
    let l = [...PRODUCTS];
    if (activeCat?.kind === 'dress') l = l.filter((p) => dressInTile(p, activeCat));
    else if (!activeCat) l = l.filter((p) => isOutfit(p));
    l = l.filter((p) => p.category !== 'men');
    if (!activeCat) l = l.filter((p) => matchesOutfitCollection(p, outfitCollection));
    l = l.filter((p) => p.buy >= minPrice && p.buy <= maxPrice);
    if (colors.length) l = l.filter((p) => (p.colors ?? []).some((c) => colors.includes(c)));
    if (sizes.length) l = l.filter((p) => (p.sizes ?? []).some((size) => sizes.includes(size)));
    if (stockOnly) l = l.filter((p) => (p.stock ?? 0) > 0);
    if (search.trim()) { const words = search.toLowerCase().split(/\s+/).filter(Boolean); l = l.filter((p) => { const hay = `${p.name} ${p.hindi} ${p.id} ${p.desc} ${p.category} ${p.fabric} ${p.colors.join(' ')} ${(p.accessories ?? []).map((a) => a.name).join(' ')}`.toLowerCase(); return words.every((w) => hay.includes(w)); }); }
    if (sort === 'low') l = [...l].sort((a, b) => a.buy - b.buy);
    if (sort === 'high') l = [...l].sort((a, b) => b.buy - a.buy);
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating);
    if (wishOnly) l = l.filter((p) => wishlist.includes(p.id));
    return l;
  }, [PRODUCTS, activeCat, search, sort, minPrice, maxPrice, colors, sizes, stockOnly, outfitCollection, wishOnly, wishlist, siteV]);

  const collectionCounts = useMemo(() => {
    const counts: Partial<Record<OutfitCollectionId, number>> = {};
    for (const collection of OUTFIT_COLLECTIONS) {
      if (collection.id !== 'all') {
        counts[collection.id] = PRODUCTS.filter((p) =>
          p.category !== 'men' && isOutfit(p) && matchesOutfitCollection(p, collection.id)
        ).length;
      }
    }
    return counts;
  }, [PRODUCTS, siteV]);

  const itemList = useMemo(() => {
    if (!isItemMode) return [];
    const tile = activeCat; if (!tile) return [];
    let items = singlesFor(PRODUCTS).filter((it) => { const parent = PRODUCTS.find((p) => p.id === it.productId); return itemInTile(it.name, parent ?? {}, tile); });
    items = items.filter((it) => it.price >= minPrice && it.price <= maxPrice);
    if (colors.length) items = items.filter((it) => { const parent = PRODUCTS.find((p) => p.id === it.productId); return (parent?.colors ?? []).some((c) => colors.includes(c)); });
    if (sizes.length) items = items.filter((it) => { const parent = PRODUCTS.find((p) => p.id === it.productId); return (parent?.sizes ?? []).some((size) => sizes.includes(size)); });
    if (stockOnly) items = items.filter((it) => { const parent = PRODUCTS.find((p) => p.id === it.productId); return (parent?.stock ?? 0) > 0; });
    if (wishOnly) items = items.filter((it) => wishlist.includes(it.productId));
    if (sort === 'low') items = [...items].sort((a, b) => a.price - b.price);
    if (sort === 'high') items = [...items].sort((a, b) => b.price - a.price);
    return items;
  }, [PRODUCTS, activeCat, minPrice, maxPrice, colors, sizes, stockOnly, sort, isItemMode, wishOnly, wishlist, siteV]);

  const bounds = useMemo(() => { const buys = PRODUCTS.map((p) => p.buy); const lo = Math.floor(Math.min(...buys, 999) / 100) * 100; const hi = Math.ceil(Math.max(...buys, 4000) / 100) * 100; return { min: lo, max: hi }; }, [PRODUCTS, siteV]);

  const range: PriceRange = { min: Math.min(Math.max(minPrice, bounds.min), bounds.max - 100), max: Math.max(Math.min(maxPrice, bounds.max), bounds.min + 100) };

  const presets = useMemo(() => { const { min, max } = bounds; const quarter = Math.round((max - min) / 4 / 100) * 100; return [ { label: 'All prices', range: { min, max } }, { label: `Under ₹${(min + quarter).toLocaleString('en-IN')}`, range: { min, max: min + quarter } }, { label: `₹${(min + quarter).toLocaleString('en-IN')} – ₹${(min + quarter * 2).toLocaleString('en-IN')}`, range: { min: min + quarter, max: min + quarter * 2 } }, { label: `₹${(min + quarter * 2).toLocaleString('en-IN')}+`, range: { min: min + quarter * 2, max } } ]; }, [bounds]);

  const swatches = useMemo(() => swatchesFor(PRODUCTS.flatMap((p) => p.colors ?? [])), [PRODUCTS, siteV]);

  const activeFilters = (range.min > bounds.min || range.max < bounds.max ? 1 : 0) + (colors.length ? 1 : 0) + (sizes.length ? 1 : 0) + (stockOnly ? 1 : 0) + (sort !== 'pop' ? 1 : 0) + (wishOnly ? 1 : 0);

  const resetFilters = () => { setPriceRange(bounds.min, bounds.max); setColors([]); setSizes([]); setStockOnly(false); setSort('pop'); setSearch(''); clearCat(); setWishOnly(false); };

  const tileCounts = useMemo(() => { const singles = singlesFor(PRODUCTS); const m = new Map<string, number>(); cats.forEach((c) => { m.set(c.id, c.kind === 'item' ? singles.filter((it) => { const parent = PRODUCTS.find((p) => p.id === it.productId); return itemInTile(it.name, parent ?? {}, c); }).length : PRODUCTS.filter((p) => dressInTile(p, c)).length); }); return m; }, [PRODUCTS, cats, siteV]);

  return (
    <section id="shop" className="luxury-shop editorial-shop pt-7 pb-4 sm:pt-10 sm:pb-5">
      <div className="container-x">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          <div>
            <p className="editorial-section-kicker text-[10px] font-medium tracking-wide text-[#88847F] mb-1">{loading ? 'Updating collection&hellip;' : live ? 'In stock · ready to ship' : 'The collection'}</p>
            <h2 className="editorial-section-title font-display font-medium text-3xl sm:text-[42px] mt-1 tracking-tight">Shop <span>Collection</span></h2>
          </div>
        </div>

        {cats.length > 0 && (
          <div className="container-x pb-2">
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
              {cats.map((c) => {
                const on = activeCat?.id === c.id;
                const n = tileCounts.get(c.id) ?? 0;
                return (
                  <button key={c.id} onClick={() => pickCat(on ? null : c)} className={`product-card luxury-category editorial-category-card relative shrink-0 w-[140px] sm:w-[160px] h-[100px] sm:h-[112px] rounded-2xl overflow-hidden text-left transition-all duration-200 ${on ? 'is-active' : ''}`}>
                    <TileImg src={c.img} alt={c.label} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />
                    <span className="absolute top-2 right-2 text-[8.5px] font-bold tracking-wider uppercase bg-[#1E1C1A]/95 text-[#C5A652] ring-1 ring-[#1E1C1A]/45 rounded-full px-2 py-1">{n} {c.kind === 'item' ? (n === 1 ? 'Item' : 'Items') : (n === 1 ? 'Design' : 'Designs')}</span>
                    <span className="absolute bottom-0 inset-x-0 px-2.5 pb-2 pt-5 bg-gradient-to-t from-black/70 to-transparent flex items-center gap-1"><span className="text-[12px] font-bold text-white leading-tight line-clamp-2 drop-shadow">{c.label}</span><span className="ml-auto text-white/85 text-[13px] font-black shrink-0">&rarr;</span></span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="sticky top-[57px] z-30 bg-white border-y border-[#E8E8E7]">
          <div className="container-x py-2 flex flex-col gap-2">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              <button onClick={() => pickCat(null)} className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold border transition-all duration-200 ${!activeCat && outfitCollection === 'all' && !search.trim() && !wishOnly ? 'bg-[#1E1C1A] text-[#FFFFFF] border-[#1E1C1A]' : 'bg-[#FAFAF9] text-[#88847F] border-[#1E1C1A]/30 hover:border-[#1E1C1A]/70 hover:text-[#FAFAFA]'}`}>All Styles</button>
              {cats.map((c) => <button key={c.id} onClick={() => pickCat(c)} className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-semibold border transition-all duration-200 ${activeCat?.id === c.id ? 'bg-[#1E1C1A] text-[#FFFFFF] border-[#1E1C1A]' : 'bg-[#FAFAF9] text-[#88847F] border-[#1E1C1A]/30 hover:border-[#1E1C1A]/70 hover:text-[#FAFAFA]'}`}>{c.label}</button>)}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center gap-1.5 bg-[#FAFAF9] border border-[#1E1C1A]/30 rounded-full pl-3 pr-1 py-1 focus-within:border-[#1E1C1A]/70 transition min-w-0"><Search size={14} className="text-[#1E1C1A] shrink-0" /><input id="shop-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search — mirror, red, blouse…" aria-label="Search the collection" className="flex-1 bg-transparent text-[#1E1C1A] outline-none text-[12.5px] min-w-0 placeholder:text-[#8a9184]" />{search.trim() && <button onClick={() => setSearch('')} aria-label="Clear search" className="w-7 h-7 grid place-items-center rounded-full bg-black/5 hover:bg-black hover:text-white transition shrink-0"><X size={12} /></button>}</div>
              <select value={sort} onChange={(e) => setSort(e.target.value as never)} aria-label="Sort products" className="shrink-0 rounded-full border border-[#1E1C1A]/30 bg-[#FAFAF9] px-3 py-2 text-[12.5px] font-semibold text-[#1E1C1A] outline-none">
                <option value="pop">Popular</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
              <button onClick={() => setShowFilters((v) => !v)} className="shrink-0 relative flex items-center gap-1.5 text-[12.5px] font-semibold text-[#88847F] border border-[#1E1C1A]/30 rounded-full px-3.5 py-1.5 hover:border-[#1E1C1A]/70 bg-[#FAFAF9] transition"><SlidersHorizontal size={14} /><span className="hidden sm:inline">Filters</span>{activeFilters > 0 && <span className="w-4 h-4 rounded-full bg-[#1E1C1A] text-[#FFFFFF] text-[9px] font-bold grid place-items-center">{activeFilters}</span>}</button>
            </div>

            {search.trim() && <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 bg-black text-white text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">&ldquo; {search.trim()} &rdquo;<button onClick={() => setSearch('')} aria-label="Clear search" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button></span></div>}
            {activeCat && <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 bg-[#1E1C1A] text-[#FFFFFF] text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">{activeCat.label} &middot; {isItemMode ? 'accessories' : 'styles'}<button onClick={clearCat} aria-label="Clear category" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button></span></div>}
            {wishOnly && <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 bg-black text-white text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">♥ Wishlist only<button onClick={() => setWishOnly(false)} aria-label="Show all" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button></span></div>}
            {sizes.length > 0 && <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 bg-[#1E1C1A] text-[#FFFFFF] text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">Size: {sizes.join(', ')}<button onClick={() => setSizes([])} aria-label="Clear size" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button></span></div>}
            {stockOnly && <div className="flex items-center gap-2"><span className="inline-flex items-center gap-1.5 bg-[#1E1C1A] text-[#FFFFFF] text-[12px] font-semibold rounded-full pl-3.5 pr-1.5 py-1">In stock only<button onClick={() => setStockOnly(false)} aria-label="Show out of stock" className="w-7 h-7 grid place-items-center rounded-full bg-white/20 hover:bg-white hover:text-black transition"><X size={12} /></button></span></div>}

            {showFilters && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-3 bg-[#FAFAF9] ring-1 ring-[#1E1C1A]/25 rounded-2xl px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-[0.12em] text-[#88847F]">Size</span>
                    {ALL_SIZES.map((size) => {
                      const on = sizes.includes(size);
                      return <button key={size} onClick={() => setSizes(on ? sizes.filter((v) => v !== size) : [...sizes, size])} aria-pressed={on} className={`h-8 min-w-8 rounded-full border px-2.5 text-[12px] font-bold transition ${on ? 'border-[#1E1C1A] bg-[#1E1C1A] text-white' : 'border-[#1E1C1A]/25 bg-white text-[#1E1C1A] hover:border-[#1E1C1A]/70'}`}>{size}</button>;
                    })}
                  </div>
                  <button onClick={() => setStockOnly(!stockOnly)} aria-pressed={stockOnly} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${stockOnly ? 'border-[#1E1C1A] bg-[#1E1C1A] text-white' : 'border-[#1E1C1A]/25 bg-white text-[#1E1C1A]'}`}><span className={`h-2 w-2 rounded-full ${stockOnly ? 'bg-[#C5A652]' : 'bg-[#b8b8b1]'}`} />In stock only</button>
                  {activeFilters > 0 && <button onClick={resetFilters} className="text-[12px] font-semibold text-black underline underline-offset-2">Clear all</button>}
                </div>
                <FilterBar bounds={bounds} range={range} onRange={(r) => setPriceRange(r.min, r.max)} presets={presets} colors={swatches} activeColors={colors} onColors={setColors} onReset={resetFilters} activeCount={activeFilters} />
              </div>
            )}
          </div>
        </div>

        <div className="container-x py-4">
          <div className="commerce-layout grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
            <aside className="commerce-filter-sidebar hidden lg:block">
              <div className="sticky top-[112px] space-y-3">
                <div className="rounded-xl border border-[#dedfd9] bg-white p-3.5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[13px] font-black text-[#1E1C1A]">Filters</p>
                    {activeFilters > 0 && <button onClick={resetFilters} className="text-[11px] font-bold text-[#2874f0] hover:underline">Clear all</button>}
                  </div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#88847F]">Sort by</label>
                  <select value={sort} onChange={(e) => setSort(e.target.value as never)} aria-label="Sort products" className="mt-1.5 w-full rounded-lg border border-[#dedfd9] bg-white px-3 py-2.5 text-[12px] font-semibold text-[#1E1C1A] outline-none">
                    <option value="pop">Popularity</option>
                    <option value="low">Price: low to high</option>
                    <option value="high">Price: high to low</option>
                    <option value="rating">Top rated</option>
                  </select>
                </div>
                <div className="rounded-xl border border-[#dedfd9] bg-white p-3.5">
                  <p className="mb-2 text-[11px] font-black uppercase tracking-[0.08em] text-[#88847F]">Size</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_SIZES.map((size) => {
                      const on = sizes.includes(size);
                      return <button key={size} onClick={() => setSizes(on ? sizes.filter((v) => v !== size) : [...sizes, size])} aria-pressed={on} className={`h-9 min-w-9 rounded-lg border px-2.5 text-[12px] font-bold transition ${on ? 'border-[#2874f0] bg-[#2874f0] text-white' : 'border-[#dedfd9] bg-white text-[#1E1C1A] hover:border-[#2874f0]'}`}>{size}</button>;
                    })}
                  </div>
                  <button onClick={() => setStockOnly(!stockOnly)} aria-pressed={stockOnly} className="mt-3 flex w-full items-center justify-between rounded-lg border border-[#dedfd9] px-3 py-2.5 text-[12px] font-bold text-[#1E1C1A]">
                    In stock only
                    <span className={`relative h-5 w-9 rounded-full transition ${stockOnly ? 'bg-[#2874f0]' : 'bg-[#d4d7d1]'}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${stockOnly ? 'left-[18px]' : 'left-0.5'}`} /></span>
                  </button>
                </div>
                <FilterBar bounds={bounds} range={range} onRange={(r) => setPriceRange(r.min, r.max)} presets={presets} colors={swatches} activeColors={colors} onColors={setColors} onReset={resetFilters} activeCount={activeFilters} />
              </div>
            </aside>
            <div className="commerce-results min-w-0">
          <CollectionTabs value={outfitCollection} onChange={pickOutfitCollection} counts={collectionCounts} />
            {loading && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3" aria-hidden>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="card overflow-hidden">
                    <div className="aspect-[3/4] bg-[#FAFAF9] animate-pulse" />
                    <div className="p-3.5 space-y-2"><div className="h-3.5 bg-[#FAFAF9] animate-pulse w-3/4" /><div className="h-5 bg-[#FAFAF9] animate-pulse w-1/2" /><div className="h-9 bg-[#FAFAF9] animate-pulse" /></div>
                  </div>
                ))}
              </div>
            )}
            {isItemMode ? (
              <>
                <motion.div layout className="editorial-product-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
                  <AnimatePresence mode="popLayout">
                    {itemList.map((it) => <SingleCard key={it.name} item={it} />)}
                  </AnimatePresence>
                  {itemList.length === 0 && !loading && (
                    <div className="text-center py-10"><span className="mx-auto w-14 h-14 rounded-full bg-[#FAFAF9] ring-1 ring-[#1E1C1A]/40 grid place-items-center"><Gem size={22} className="text-[#1E1C1A]" /></span><p className="font-display font-semibold text-lg mt-4">No items in this category yet</p><button onClick={resetFilters} className="btn-primary !py-2.5 !text-[13px]">Show all</button></div>
                  )}
                </motion.div>
              </>
            ) : (
              <>
                <motion.div layout className="editorial-product-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
                  <AnimatePresence mode="popLayout">
                    {list.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
                  </AnimatePresence>
                </motion.div>
                {list.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <span className="mx-auto w-14 h-14 rounded-full bg-[#FAFAF9] ring-1 ring-[#1E1C1A]/40 grid place-items-center"><SearchX size={22} className="text-[#1E1C1A]" /></span>
                    <p className="font-display font-semibold text-lg mt-4">Nothing found</p>
                    <p className="text-[#88847F] text-[13px] mt-1">Try another search, category, colour or price band.</p>
                    <div className="flex flex-wrap gap-2 justify-center mt-4"><button onClick={resetFilters} className="btn-primary !py-2.5 !text-[13px]">Reset filters</button></div>
                  </div>
                )}
              </>
            )}
            </div>
          </div>
          <p className="text-center text-xs text-[#88847F] mt-4">{getSiteContent().shopNote}</p>
        </div>
      </div>
    </section>
  );
}