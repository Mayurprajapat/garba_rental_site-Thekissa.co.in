import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, type ReactNode } from 'react';

export type Gender = 'women' | 'men';

/**
 * Men's ↔ Women's swipe switch.
 * - Mobile: tab bar par horizontal swipe (drag) se collection switch
 * - Desktop: click + arrow buttons, animated pill (layoutId) se smooth transition
 * Children ko `key` se re-mount karao (Shop grid) — slide animation khud ho jayegi.
 */
export default function GenderSwipe({
  value, onChange, children, womenCount = 0, menCount = 0,
}: {
  value: Gender;
  onChange: (g: Gender) => void;
  children: ReactNode;
  womenCount?: number;
  menCount?: number;
}) {
  const startX = useRef(0);
  const tabs: { id: Gender; label: string; sub: string; count: number }[] = [
    { id: 'women', label: "Women's", sub: 'The edit', count: womenCount },
    { id: 'men', label: "Men's", sub: 'The edit', count: menCount },
  ];

  const switchTo = (g: Gender) => { if (g !== value) onChange(g); };

  const go = (dir: 1 | -1) => switchTo(dir === 1 ? 'men' : 'women');

  return (
    <div
      className="select-none"
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        const dx = e.clientX - startX.current;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
      /* Mobile touch swipe */
      onTouchStart={(e) => { startX.current = e.touches[0]?.clientX ?? 0; }}
      onTouchEnd={(e) => {
        const dx = (e.changedTouches[0]?.clientX ?? 0) - startX.current;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="flex items-center gap-3">
        <div role="tablist" aria-label="Collection" className="relative flex items-center bg-black/[.05] rounded-full p-1 border border-black/[.07]">
          {tabs.map((t) => {
            const on = value === t.id;
            return (
              <button key={t.id} role="tab" aria-selected={on} onClick={() => switchTo(t.id)}
                className={`relative z-10 px-4 sm:px-6 py-2.5 text-[13px] sm:text-[14px] font-black transition-colors duration-300 ${on ? 'text-white' : 'text-black/55 hover:text-black'}`}>
                {on && (
                  <motion.span layoutId="gender-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-b from-[#2b141b] to-[#1c0d12] ring-1 ring-[#c9a44a]/50 shadow-[0_10px_22px_-14px_rgba(34,17,20,.8)]" />
                )}
                <span className="relative flex items-center gap-1.5">
                  {t.label}
                  <span className={`text-[10px] font-bold tabular-nums ${on ? 'text-[#e8c66a]' : 'text-black/35'}`}>{t.count}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop arrows — same switch, animated */}
        <div className="hidden sm:flex items-center gap-1.5">
          <button onClick={() => go(-1)} disabled={value === 'women'} aria-label="Women's collection"
            className="w-9 h-9 grid place-items-center rounded-full border border-black/12 hover:border-black hover:bg-black hover:text-white transition disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-inherit disabled:hover:border-black/12">
            <ArrowLeft size={15} />
          </button>
          <button onClick={() => go(1)} disabled={value === 'men'} aria-label="Men's collection"
            className="w-9 h-9 grid place-items-center rounded-full border border-black/12 hover:border-black hover:bg-black hover:text-white transition disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-inherit disabled:hover:border-black/12">
            <ArrowRight size={15} />
          </button>
        </div>

        <p className="hidden md:block text-[11.5px] text-black/40 font-medium ml-auto">← Swipe / drag to switch →</p>
      </div>

      {/* Content — direction-aware slide */}
      <motion.div key={value} initial={{ opacity: 0, x: value === 'men' ? 40 : -40 }}
        animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}>
        {children}
      </motion.div>
    </div>
  );
}
