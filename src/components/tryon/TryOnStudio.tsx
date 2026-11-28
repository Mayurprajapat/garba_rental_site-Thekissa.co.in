import { Canvas } from '@react-three/fiber';
import { Box, Loader2, RotateCcw, Save, Shirt, Sparkles, UserRound } from 'lucide-react';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { colorHex } from '../../lib/colors';
import { useProducts } from '../../lib/ProductsContext';
import { useWardrobe } from '../../lib/wardrobe';
import Mannequin, { type Gender, type Outfit3D } from './Mannequin';

type Slot = 'top' | 'bottom' | 'outer';

/** Product ka garment slot — naam ke keywords se (mock classification). */
function slotFor(name: string): Slot | 'look' {
  const n = name.toLowerCase();
  if (/\bkoti\b|jacket|coat|shacket|outer/.test(n)) return 'outer';
  if (/\blouse\b|choli|shirt|top|kurti|tee|bralette/.test(n)) return 'top';
  if (/\blehenga\b|chaniya|skirt|ghaghra|pant|trouser|bottom|palazzo/.test(n)) return 'bottom';
  return 'look'; // full outfit → top + bottom dono par apply hoga
}

const SLOT_LABEL: Record<Slot, string> = { top: 'Tops', bottom: 'Bottoms', outer: 'Outerwear' };

function webglOk(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * 3D Try-On studio — rotatable 360° mannequin (Men/Women switch),
 * garment select karke model par live preview, ek click par wardrobe look.
 */
export default function TryOnStudio({ initialOutfitIds }: { initialOutfitIds?: string[] }) {
  const { products } = useProducts();
  const [gender, setGender] = useState<Gender>('women');
  const [slot, setSlot] = useState<Slot>('top');
  const [picked, setPicked] = useState<Record<Slot, string | null>>({ top: null, bottom: null, outer: null });
  const [saved, setSaved] = useState(false);
  const [glOk, setGlOk] = useState(true);
  const toggleSave = useWardrobe((s) => s.toggleSave);
  const savedIds = useWardrobe((s) => s.saved);

  useEffect(() => { setGlOk(webglOk()); }, []);

  // Wardrobe look se aaye ids → slots me map karo (one-click preview)
  useEffect(() => {
    if (!initialOutfitIds?.length) return;
    const next: Record<Slot, string | null> = { top: null, bottom: null, outer: null };
    initialOutfitIds.forEach((id) => {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      const s = slotFor(p.name);
      if (s === 'look') { if (!next.top) next.top = id; else if (!next.bottom) next.bottom = id; }
      else if (!next[s]) next[s] = id;
    });
    setPicked(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOutfitIds, products]);

  const list = useMemo(() => {
    const inSlot = products.filter((p) => {
      const s = slotFor(p.name);
      return s === slot || s === 'look';
    });
    // Pehle exact slot wale products, phir full looks
    return inSlot.sort((a, b) => Number(slotFor(b.name) === slot) - Number(slotFor(a.name) === slot));
  }, [products, slot]);

  const outfit: Outfit3D = useMemo(() => {
    const g = (id: string | null, fallback: string): Outfit3D['top'] | undefined => {
      if (!id) return undefined;
      const p = products.find((x) => x.id === id);
      if (!p) return undefined;
      return { color: colorHex(p.colors?.[0] ?? fallback), map: p.img };
    };
    const top = g(picked.top, '#efe7dc');
    const bottom = g(picked.bottom, '#3a3a42');
    const outer = g(picked.outer, '#2b2b33');
    // Full-look product top par pick hua ho to bottom bhi wahi fabric dikhe
    const topIsLook = !!picked.top && slotFor(products.find((x) => x.id === picked.top)?.name ?? '') === 'look';
    return { top, bottom: bottom ?? (topIsLook ? top : undefined), outer };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked, products]);

  const activePicked = picked[slot];
  const activeProduct = products.find((p) => p.id === activePicked);

  const applyP = (id: string) => {
    setPicked((prev) => ({ ...prev, [slot]: prev[slot] === id ? null : id }));
    setSaved(false);
  };

  const clearAll = () => { setPicked({ top: null, bottom: null, outer: null }); setSaved(false); };

  const savePicked = () => {
    const ids = [picked.top, picked.bottom, picked.outer].filter(Boolean) as string[];
    ids.forEach((id) => { if (!savedIds.includes(id)) toggleSave(id); });
    setSaved(true);
  };

  return (
    <div className="grid lg:grid-cols-[1.15fr_1fr] gap-4 sm:gap-5">
      {/* ── Canvas ── */}
      <div className="relative rounded-[1.5rem] overflow-hidden ring-1 ring-[#c9a44a]/35 bg-gradient-to-b from-[#f7f2ea] to-[#efe7dc] min-h-[380px] sm:min-h-[520px]">
        {glOk ? (
          <Suspense fallback={
            <div className="absolute inset-0 grid place-items-center text-center p-6">
              <div>
                <Loader2 size={26} className="animate-spin mx-auto text-[#641629]" />
                <p className="text-[13px] font-semibold text-black/55 mt-3">Loading 3D studio…</p>
              </div>
            </div>
          }>
            <Canvas shadows dpr={[1, 1.8]} camera={{ position: [0, 0.35, 3.4], fov: 34 }} gl={{ antialias: true }}>
              <Mannequin gender={gender} outfit={outfit} />
            </Canvas>
          </Suspense>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-6 text-center">
            <div>
              <Box size={30} className="mx-auto text-black/35" />
              <p className="text-[14px] font-bold mt-3">3D isn&apos;t available on this device</p>
              <p className="text-[12.5px] text-black/55 mt-1">You can still browse and save the look — open it on a newer browser.</p>
            </div>
          </div>
        )}

        {/* Gender switch (model) */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/85 backdrop-blur rounded-full p-1 ring-1 ring-black/10 shadow-sm">
          {(['women', 'men'] as Gender[]).map((g) => (
            <button key={g} onClick={() => setGender(g)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-black transition ${gender === g ? 'bg-[#1c0d12] text-white' : 'text-black/55 hover:text-black'}`}>
              <UserRound size={13} /> {g === 'women' ? 'Women' : 'Men'}
            </button>
          ))}
        </div>

        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-semibold text-black/50 bg-white/80 backdrop-blur rounded-full px-3.5 py-1.5 ring-1 ring-black/5 whitespace-nowrap">
          Drag to rotate 360° · scroll to zoom
        </p>

        {(activeProduct || Object.values(picked).some(Boolean)) && (
          <button onClick={clearAll} className="absolute top-3 right-3 inline-flex items-center gap-1.5 text-[11.5px] font-bold bg-white/85 backdrop-blur rounded-full px-3 py-2 ring-1 ring-black/10 hover:bg-white transition">
            <RotateCcw size={12} /> Reset
          </button>
        )}
      </div>

      {/* ── Controls ── */}
      <div className="flex flex-col gap-3">
        <div className="rounded-[1.25rem] ring-1 ring-black/10 bg-white p-4">
          <p className="eyebrow">3D try-on studio</p>
          <h2 className="font-display font-black text-xl sm:text-2xl mt-1 leading-tight">
            Build the look, <span className="font-display-i text-[#641629]">see it move</span>
          </h2>
          <p className="text-[13px] text-black/55 mt-1">Pick a top, bottom and outerwear — rotate the model to check the whole outfit before you buy.</p>

          {/* Slot tabs */}
          <div className="grid grid-cols-3 gap-1.5 mt-3.5 bg-black/[.04] rounded-full p-1">
            {(Object.keys(SLOT_LABEL) as Slot[]).map((s) => (
              <button key={s} onClick={() => setSlot(s)}
                className={`rounded-full py-2 text-[12.5px] font-black transition ${slot === s ? 'bg-white shadow-[0_6px_16px_-12px_rgba(0,0,0,.6)] text-black' : 'text-black/50 hover:text-black'}`}>
                {SLOT_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        {/* Product picker */}
        <div className="rounded-[1.25rem] ring-1 ring-black/10 bg-white p-4 flex-1">
          <div className="flex items-center gap-2">
            <Shirt size={14} className="text-[#641629]" />
            <b className="text-[13px]">Choose a {SLOT_LABEL[slot].toLowerCase().replace(/s$/, '')}</b>
            <span className="ml-auto text-[11.5px] text-black/45 font-semibold">{list.length} styles</span>
          </div>

          {list.length === 0 ? (
            <p className="text-[13px] text-black/55 bg-black/[.03] rounded-xl px-3.5 py-3 mt-3">No styles in this slot yet — check back soon.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3 max-h-[300px] overflow-y-auto pr-1">
              {list.map((p) => {
                const on = activePicked === p.id;
                return (
                  <button key={p.id} onClick={() => applyP(p.id)} title={p.name}
                    className={`relative rounded-xl overflow-hidden border-2 transition text-left ${on ? 'border-[#641629] ring-2 ring-[#641629]/25' : 'border-transparent hover:border-black/20'}`}>
                    <span className="block aspect-square bg-[#f4f1ea]">
                      <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
                    </span>
                    <span className="block text-[10px] font-bold leading-tight px-1.5 py-1 line-clamp-2">{p.name}</span>
                    {on && <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#641629] text-white grid place-items-center text-[11px] font-black">✓</span>}
                  </button>
                );
              })}
            </div>
          )}

          {/* Current outfit summary */}
          <div className="mt-3.5 pt-3.5 border-t border-black/[.07] space-y-1.5">
            {(Object.keys(SLOT_LABEL) as Slot[]).map((s) => {
              const id = picked[s];
              const p = products.find((x) => x.id === id);
              return (
                <div key={s} className="flex items-center gap-2 text-[12.5px]">
                  <span className="w-20 shrink-0 text-black/45 font-bold text-[11px] uppercase tracking-wide">{SLOT_LABEL[s]}</span>
                  {p ? (
                    <>
                      <span className="w-4 h-4 rounded-full ring-1 ring-black/15 shrink-0" style={{ background: colorHex(p.colors?.[0] ?? '') }} />
                      <span className="flex-1 truncate font-semibold">{p.name}</span>
                      <button onClick={() => setPicked((prev) => ({ ...prev, [s]: null }))} className="text-[11.5px] font-bold text-black/40 hover:text-rose-600">remove</button>
                    </>
                  ) : <span className="text-black/35">— none —</span>}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3.5">
            <button onClick={savePicked} disabled={!Object.values(picked).some(Boolean)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-bold bg-[#1c0d12] text-white disabled:opacity-40 hover:brightness-125 transition">
              <Save size={14} /> {saved ? 'Saved ✓' : 'Save to wardrobe'}
            </button>
            <a href="/wardrobe" className="inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-bold border border-black/15 hover:border-black transition">
              <Sparkles size={14} /> My looks
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
