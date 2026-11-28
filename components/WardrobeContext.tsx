import { create } from "zustand";
import { ReactNode } from "react";

type Outfit = {
  id: string;
  name: string;
  items: string[];
};

type WardrobeState = {
  savedItems: Record<string, string[]>;
  savedOutfits: Outfit[];
  addItem: (productId: string) => void;
  saveOutfit: (name: string, items: string[]) => void;
  removeItem: (productId: string) => void;
};

export const useWardrobe = create<WardrobeState>((set) => ({
  savedItems: {},
  savedOutfits: [],
  addItem: (productId) =>
    set((state) => {
      const newList = state.savedItems[productId]?.slice() ?? [];
      newList.push(productId);
      return { ...state, savedItems: { ...state.savedItems, [productId]: newList } };
    }),
  removeItem: (productId) =>
    set((state) => {
      const updated = { ...state.savedItems };
      delete updated[productId];
      return { ...state, savedItems: updated };
    }),
  saveOutfit: (name, items) =>
    set((state) => ({
      savedOutfits: [...state.savedOutfits, { id: Date.now(), name, items }],
    })),
});

export const WardrobeProvider = ({ children }: { children: ReactNode }) => {
  return <WardrobeState>{children}</WardrobeState>;
};