import { useMemo } from 'react';

/** Colour name → hex (visual swatches ke liye). Unknown name = neutral dot. */
const MAP: Record<string, string> = {
  red: '#c0272d', wine: '#6d1b32', maroon: '#641629', 'maroon-gold': '#6d2231',
  pink: '#e56a8a', magenta: '#b5177f', 'navy-magenta': '#26305e', orange: '#e2701f',
  yellow: '#e9b93c', 'red-yellow': '#d98324', gold: '#c9a44a', 'gold-maroon': '#a8802c',
  green: '#1f7a4d', teal: '#0f7f7a', 'teal-gold': '#127069', blue: '#2b5fb0',
  navy: '#233055', purple: '#6b3fa0', white: '#f4f1ea', black: '#1a1a1a',
  grey: '#9a9a9a', gray: '#9a9a9a', 'black-white': '#2b2b2b', multicolor: 'linear-gradient(135deg,#c0272d,#e9b93c,#1f7a4d,#2b5fb0)',
  'white-black': '#e9e4dd', 'wine-multi': '#6d1b32', 'gold-multi': '#c9a44a',
};

export function colorHex(name: string): string {
  const k = name.trim().toLowerCase();
  return MAP[k] ?? '#b9b0a6';
}

export function isGradient(name: string): boolean {
  return MAP[name.trim().toLowerCase()]?.includes('gradient') ?? false;
}

/**
 * Product colours se swatch list banao — order preserve, dedupe, max 10.
 */
export function swatchesFor(colors: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  colors.forEach((c) => {
    const n = c.trim();
    if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  });
  return out.slice(0, 10);
}

export function useSwatches(colors: string[]): string[] {
  return useMemo(() => swatchesFor(colors), [colors]);
}
