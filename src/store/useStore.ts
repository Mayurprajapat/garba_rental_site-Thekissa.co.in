import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Category, RentalDays } from '../data/products';
import type { OutfitCollectionId } from '../lib/categories';
import { getSiteContent } from '../lib/siteContent';

export type Plan = '1day' | '3day' | '9day' | 'buy';

export interface CartItem {
  id: string;
  size: string;
  plan: Plan;
  qty: number;
  addons?: string[];
  // Bina dress ke sirf accessory rent ho to ye set hota hai (price snapshot)
  single?: { name: string; price: number; img?: string };
}

export interface ActiveCat {
  id: string;
  label: string;
  kind: 'dress' | 'item';
  query: string;
  cats?: Category[];
}

interface Toast { id: number; msg: string; }

interface Store {
  cart: CartItem[];
  wishlist: string[];
  category: Category | 'all';
  search: string;
  sort: 'pop' | 'low' | 'high' | 'rating';
  minPrice: number;
  maxPrice: number;
  /** Active colour filters (swatches) */
  colors: string[];
  /** Active size filters */
  sizes: string[];
  /** Show only products with available stock */
  stockOnly: boolean;
  /** Men's / Women's collection switch */
  gender: 'women' | 'men';
  outfitCollection: OutfitCollectionId;
  quickView: string | null;
  quickViewMode: 'rent' | 'buy';
  quickViewDays: RentalDays;
  cartOpen: boolean;
  activeCat: ActiveCat | null;
  setActiveCat: (c: ActiveCat | null) => void;
  wishOnly: boolean;
  setWishOnly: (b: boolean) => void;
  promo: string;
  toasts: Toast[];
  setCategory: (c: Category | 'all') => void;
  setSearch: (s: string) => void;
  setSort: (s: Store['sort']) => void;
  setMinPrice: (n: number) => void;
  setMaxPrice: (n: number) => void;
  setPriceRange: (min: number, max: number) => void;
  setColors: (c: string[]) => void;
  setSizes: (s: string[]) => void;
  setStockOnly: (b: boolean) => void;
  setGender: (g: 'women' | 'men') => void;
  setOutfitCollection: (collection: OutfitCollectionId) => void;
  setQuickView: (id: string | null, mode?: 'rent' | 'buy', days?: RentalDays) => void;
  setCartOpen: (b: boolean) => void;
  setPromo: (p: string) => void;
  addToCart: (id: string, size: string, plan: Plan, addons?: string[], single?: { name: string; price: number; img?: string }, qty?: number) => void;
  removeFromCart: (id: string, size: string, plan: Plan, addons?: string[], singleName?: string) => void;
  setQty: (id: string, size: string, plan: Plan, addons: string[] | undefined, singleName: string | undefined, qty: number) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  pushToast: (msg: string) => void;
}

let toastId = 1;
// Mistap guard — same item par double-tap ho to dusri tap ignore (800ms window)
let lastAddKey = '';
let lastAddAt = 0;

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      category: 'all',
      search: '',
      sort: 'pop',
      minPrice: 0,
      maxPrice: 99999,
      colors: [],
      sizes: [],
      stockOnly: false,
      gender: 'women',
      outfitCollection: 'all',
      quickView: null,
      quickViewMode: 'buy',
      quickViewDays: 1,
      cartOpen: false,
      activeCat: null,
      setActiveCat: (activeCat) => set({ activeCat }),
      wishOnly: false,
      setWishOnly: (wishOnly) => set({ wishOnly }),
      promo: '',
      toasts: [],
      setCategory: (category) => set({ category }),
      setSearch: (search) => set({ search }),
      setSort: (sort) => set({ sort }),
      setMinPrice: (minPrice) => set({ minPrice }),
      setMaxPrice: (maxPrice) => set({ maxPrice }),
      setPriceRange: (minPrice, maxPrice) => set({ minPrice, maxPrice }),
      setColors: (colors) => set({ colors }),
      setSizes: (sizes) => set({ sizes }),
      setStockOnly: (stockOnly) => set({ stockOnly }),
      setGender: (gender) => set({ gender }),
      setOutfitCollection: (outfitCollection) => set({ outfitCollection }),
      setQuickView: (quickView, mode, days) => set((state) => ({
        quickView,
        quickViewMode: mode ?? 'buy',
        quickViewDays: quickView ? (days ?? state.quickViewDays) : 1,
      })),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setPromo: (promo) => set({ promo }),
      addToCart: (id, size, requestedPlan, addons, single, qty = 1) => {
        const { cart } = get();
        const plan: Plan = single ? 'buy' : requestedPlan;
        const key = (addons ?? []).join('|');
        const sName = single?.name ?? '';
        const dedupeKey = `${id}|${size}|${plan}|${key}|${sName}`;
        const now = Date.now();
        if (dedupeKey === lastAddKey && now - lastAddAt < 800) return;
        lastAddKey = dedupeKey;
        lastAddAt = now;
        // Quantity ki koi upper limit nahi — jitne chahiye utne (min 1)
        const want = Math.max(1, Math.round(qty) || 1);
        const found = cart.find((c) => c.id === id && c.size === size && c.plan === plan && (c.addons ?? []).join('|') === key && (c.single?.name ?? '') === sName);
        const next = found
          ? cart.map((c) => (c === found ? { ...c, qty: c.qty + want } : c))
          : [...cart, { id, size, plan, qty: want, addons: addons?.length ? [...addons] : undefined, single: single ? { ...single } : undefined }];
        set({ cart: next, cartOpen: true });
        get().pushToast(single ? `${single.name} added to your cart!` : 'Added to your cart!');
      },
      setQty: (id, size, plan, addons, singleName, qty) => {
        const q = Math.max(1, Math.round(qty) || 1);
        const key = (addons ?? []).join('|');
        set({
          cart: get().cart.map((c) =>
            c.id === id && c.size === size && c.plan === plan
            && (c.addons ?? []).join('|') === key
            && (c.single?.name ?? '') === (singleName ?? '')
              ? { ...c, qty: q }
              : c
          ),
        });
      },
      removeFromCart: (id, size, plan, addons, singleName) =>
        set({
          cart: get().cart.filter((c) => !(c.id === id && c.size === size && c.plan === plan
            && (c.addons ?? []).join('|') === (addons ?? []).join('|')
            && (c.single?.name ?? '') === (singleName ?? ''))),
        }),
      clearCart: () => set({ cart: [] }),
      toggleWish: (id) => {
        const w = get().wishlist;
        set({ wishlist: w.includes(id) ? w.filter((x) => x !== id) : [...w, id] });
        get().pushToast(w.includes(id) ? 'Removed from wishlist' : 'Saved to wishlist!');
      },
      pushToast: (msg) => {
        const id = toastId++;
        set({ toasts: [...get().toasts, { id, msg }] });
        setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 2600);
      },
    }),
    {
      name: 'raasleela-store',
      version: 1,
      migrate: (persistedState, version) => {
        const persisted = (persistedState && typeof persistedState === 'object'
          ? persistedState
          : {}) as Partial<Store>;
        if (version < 1) {
          return {
            ...persisted,
            cart: Array.isArray(persisted.cart)
              ? persisted.cart.map((item) => ({ ...item, plan: 'buy' as const }))
              : [],
          } as Store;
        }
        return persisted as Store;
      },
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist }) as Store,
    }
  )
);

export function promoDiscount(subtotal: number, promo: string): number {
  // Promo codes are configured through Admin → Website.
  const p = promo.trim().toUpperCase();
  if (!p) return 0;
  const found = getSiteContent().promos.find((x) => (x.code || '').toUpperCase() === p);
  if (!found || !(found.percent > 0)) return 0;
  return Math.round((subtotal * Math.min(90, found.percent)) / 100);
}
