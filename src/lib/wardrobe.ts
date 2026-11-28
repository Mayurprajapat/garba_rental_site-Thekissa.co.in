// ── My Wardrobe — saved items + custom outfits/looks ──────────────────────
// Logged-in user apne saved dresses ko "looks" me group kar sakta hai
// (Casual / Party / Office …) aur unhe ek click par 3D Try-On studio me
// preview kar sakta hai.
//
// Abhi sab local (localStorage) par hai — REAL API plug karne ke liye
// `// REAL API:` comments me functions hain; UI ko badalna nahi padega.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Outfit {
  id: string;
  name: string;
  /** Product ids jo is look me hain */
  items: string[];
  createdAt: string;
}

const SUGGESTED_LOOKS = ['Casual', 'Party', 'Office'];

function uid(): string {
  return `o_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

interface WardrobeState {
  /** Saved product ids (wishlist jaisa, par wardrobe alag rakha hai) */
  saved: string[];
  outfits: Outfit[];
  toggleSave: (productId: string) => void;
  isSaved: (productId: string) => boolean;
  createOutfit: (name: string, items?: string[]) => string;
  renameOutfit: (id: string, name: string) => void;
  deleteOutfit: (id: string) => void;
  addToOutfit: (id: string, productId: string) => void;
  removeFromOutfit: (id: string, productId: string) => void;
  suggestedLooks: () => string[];
}

export const useWardrobe = create<WardrobeState>()(
  persist(
    (set, get) => ({
      saved: [],
      outfits: [],

      toggleSave: (productId) => {
        const { saved } = get();
        const has = saved.includes(productId);
        set({ saved: has ? saved.filter((x) => x !== productId) : [...saved, productId] });
        // REAL API: await fetch('/api/wardrobe/save', { method:'POST', body: JSON.stringify({ productId }) })
      },

      isSaved: (productId) => get().saved.includes(productId),

      createOutfit: (name, items = []) => {
        const id = uid();
        const outfit: Outfit = {
          id,
          name: name.trim() || 'New look',
          items: [...new Set(items)],
          createdAt: new Date().toISOString(),
        };
        set({ outfits: [...get().outfits, outfit] });
        // REAL API: await fetch('/api/wardrobe/outfits', { method:'POST', body: JSON.stringify(outfit) })
        return id;
      },

      renameOutfit: (id, name) =>
        set({ outfits: get().outfits.map((o) => (o.id === id ? { ...o, name: name.trim() || o.name } : o)) }),

      deleteOutfit: (id) => set({ outfits: get().outfits.filter((o) => o.id !== id) }),

      addToOutfit: (id, productId) =>
        set({
          outfits: get().outfits.map((o) =>
            o.id === id && !o.items.includes(productId) ? { ...o, items: [...o.items, productId] } : o
          ),
        }),

      removeFromOutfit: (id, productId) =>
        set({
          outfits: get().outfits.map((o) =>
            o.id === id ? { ...o, items: o.items.filter((x) => x !== productId) } : o
          ),
        }),

      suggestedLooks: () => SUGGESTED_LOOKS,
    }),
    { name: 'thekissa-wardrobe' }
  )
);
