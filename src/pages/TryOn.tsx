import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { Toasts } from '../components/Overlays';
import { Footer } from '../components/Sections';
import TryOnStudio from '../components/tryon/TryOnStudio';

/** 3D Try-On studio page — /tryon (wardrobe look se ?outfit=id par khulta hai). */
export default function TryOnPage() {
  const [params] = useSearchParams();
  const outfitParam = params.get('outfit');
  const [ids, setIds] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    if (!outfitParam) { setIds(undefined); return; }
    try {
      const raw = localStorage.getItem('thekissa-wardrobe');
      const parsed = raw ? JSON.parse(raw) : null;
      const outfits = parsed?.state?.outfits ?? [];
      const found = outfits.find((o: { id: string }) => o.id === outfitParam);
      setIds(found?.items ?? []);
    } catch {
      setIds([]);
    }
  }, [outfitParam]);

  return (
    <div className="min-h-screen bg-[#11100e] text-[#f4efe4]">
      <Navbar />
      <main className="container-x py-6 sm:py-10">
        <div className="max-w-2xl">
          <p className="eyebrow">Virtual try-on</p>
          <h1 className="premium-heading font-display font-black text-2xl sm:text-4xl mt-1.5 leading-[1.05]">
            The 3D <span className="font-display-i text-[#d8bd77]">fitting room</span>
          </h1>
          <p className="text-[14px] text-[#b8b0a1] mt-2">
            Rotate the model 360°, switch between Men &amp; Women, and layer tops, bottoms and outerwear
            before you add anything to your bag.
          </p>
        </div>
        <div className="mt-6">
          <TryOnStudio initialOutfitIds={ids} />
        </div>
      </main>
      <Footer />
      <Toasts />
    </div>
  );
}
