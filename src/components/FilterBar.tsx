import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { colorHex, isGradient } from '../lib/colors';

export interface PriceRange { min: number; max: number }

/**
 * Smart filter bar — min-max range slider + quick preset chips + colour swatches.
 * Non-intrusive: ek hi strip, grid ko bina reload kiye filter karta hai.
 */
export default function FilterBar({
  bounds, range, onRange, presets, colors, activeColors, onColors, onReset, activeCount,
}: {
  bounds: PriceRange;
  range: PriceRange;
  onRange: (r: PriceRange) => void;
  presets: { label: string; range: PriceRange }[];
  colors: string[];
  activeColors: string[];
  onColors: (c: string[]) => void;
  onReset: () => void;
  activeCount: number;
}) {
  const { min: bMin, max: bMax } = bounds;
  const span = Math.max(1, bMax - bMin);

  const clampRange = (r: PriceRange): PriceRange => {
    const lo = Math.min(Math.max(r.min, bMin), bMax - 100);
    const hi = Math.max(Math.min(r.max, bMax), bMin + 100);
    return lo > hi ? { min: hi - 100, max: hi } : { min: lo, max: hi };
  };

  const toggleColor = (c: string) =>
    onColors(activeColors.includes(c) ? activeColors.filter((x) => x !== c) : [...activeColors, c]);

  const presetOn = (r: PriceRange) => range.min === r.min && range.max === r.max;

  return (
    <div className="editorial-filter-panel rounded-2xl border border-[#E8E8E7] bg-[#FAFAF9] px-3.5 py-3 shadow-[0_10px_30px_-26px_rgba(0,0,0,.08)]">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black tracking-[0.12em] uppercase text-[#88847F]">
          <SlidersHorizontal size={12} /> Filters
        </span>
        {activeCount > 0 && (
          <button onClick={onReset} className="ml-auto inline-flex items-center gap-1 text-[11.5px] font-bold text-[#88847F] hover:text-[#1E1C1A] transition">
            <RotateCcw size={12} /> Reset ({activeCount})
          </button>
        )}
      </div>

      {/* ── Price presets ── */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-0.5 pb-0.5">
        {presets.map((p) => (
          <button key={p.label} onClick={() => onRange(p.range)}
            className={`editorial-price-preset shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-bold transition ${presetOn(p.range) ? 'is-selected bg-[#1E1C1A] text-[#FFFFFF] border-[#1E1C1A]' : 'border-[#E8E8E7] hover:border-[#1E1C1A]/60 hover:text-[#1E1C1A] bg-[#FAFAF9]'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {/* ── Min–Max dual range ── */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[12px] font-bold">
          <span className="tabular-nums">₹{range.min.toLocaleString('en-IN')}</span>
          <span className="text-[#88847F] font-semibold text-[11px]">MIN — MAX</span>
          <span className="tabular-nums">₹{range.max.toLocaleString('en-IN')}</span>
        </div>
        <div className="relative h-7 mt-1.5 select-none">
          {/* track fill */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-[#FAFAF9]" />
          <div className="absolute top-1/2 -translate-y-1/2 h-1.5 rounded-full bg-gradient-to-r from-[#1E1C1A] to-[#C6512C]"
            style={{ left: `${((range.min - bMin) / span) * 100}%`, right: `${100 - ((range.max - bMin) / span) * 100}%` }} />
          <input type="range" min={bMin} max={bMax} step={100} value={range.min} aria-label="Minimum price"
            onChange={(e) => onRange(clampRange({ ...range, min: Math.min(Number(e.target.value), range.max - 100) }))}
            className="range-dual absolute inset-0 w-full h-full" />
          <input type="range" min={bMin} max={bMax} step={100} value={range.max} aria-label="Maximum price"
            onChange={(e) => onRange(clampRange({ ...range, max: Math.max(Number(e.target.value), range.min + 100) }))}
            className="range-dual absolute inset-0 w-full h-full" />
        </div>
      </div>

      {/* ── Colour swatches ── */}
      {colors.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[#FAFAF9]/7">
          <p className="text-[10.5px] font-black tracking-[0.12em] uppercase text-[#88847F]/45 mb-2">Colour</p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const on = activeColors.includes(c);
              return (
                <button key={c} onClick={() => toggleColor(c)} title={c} aria-pressed={on} aria-label={`Filter by ${c}`}
                  className={`relative w-8 h-8 rounded-full transition grid place-items-center ${on ? 'ring-2 ring-[#1E1C1A] ring-offset-2 ring-offset-white scale-105' : 'ring-1 ring-[#E8E8E7]/40 hover:ring-[#1E1C1A]/40 hover:scale-105'}`}>
                  <span className="w-6 h-6 rounded-full border border-black/10"
                    style={isGradient(c) ? { backgroundImage: colorHex(c) } : { background: colorHex(c) }} />
                  {on && <span className="absolute inset-0 grid place-items-center text-[10px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,.8)]">✓</span>}
                </button>
              );
            })}
          </div>
          {activeColors.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {activeColors.map((c) => (
                <span key={c} className="inline-flex items-center gap-1 bg-[#1E1C1A] text-[#FFFFFF] text-[11.5px] font-bold rounded-full pl-2.5 pr-1.5 py-1">
                  {c}
                  <button onClick={() => toggleColor(c)} aria-label={`Remove ${c}`} className="w-4 h-4 grid place-items-center rounded-full bg-[#FAFAF9]/20 hover:bg-white hover:text-black transition"><X size={9} /></button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
