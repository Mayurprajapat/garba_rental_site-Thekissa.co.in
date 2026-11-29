import { Eye, Heart, KeyRound, Layers, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthModal from '../components/AuthModal';
import Navbar from '../components/Navbar';
import { QuickView, Toasts } from '../components/Overlays';
import { Footer } from '../components/Sections';
import { useAuth } from '../lib/auth';
import { useProducts } from '../lib/ProductsContext';
import { useWardrobe } from '../lib/wardrobe';
import { useStore } from '../store/useStore';

/**
 * My Wardrobe — saved items + custom outfits/looks.
 * Logged-in user looks bana sakta hai aur unhe ek click par 3D studio me preview kar sakta hai.
 */
export default function WardrobePage() {
  const user = useAuth((s) => s.user);
  const authReady = useAuth((s) => s.ready);
  const [authOpen, setAuthOpen] = useState(false);
  const { products, loading } = useProducts();
  const saved = useWardrobe((s) => s.saved);
  const outfits = useWardrobe((s) => s.outfits);
  const toggleSave = useWardrobe((s) => s.toggleSave);
  const createOutfit = useWardrobe((s) => s.createOutfit);
  const deleteOutfit = useWardrobe((s) => s.deleteOutfit);
  const addToOutfit = useWardrobe((s) => s.addToOutfit);
  const removeFromOutfit = useWardrobe((s) => s.removeFromOutfit);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [addTo, setAddTo] = useState<string | null>(null);
  const navigate = useNavigate();

  const savedProducts = useMemo(() => saved.map((id) => products.find((p) => p.id === id)).filter(Boolean), [saved, products]);
  const outfitCount = (items: string[]) => items.length;

  const submitNew = () => {
    if (!newName.trim()) return;
    createOutfit(newName);
    setNewName('');
    setCreating(false);
  };

  return (
    <div className="min-h-screen bg-[#11100e] text-[#f4efe4]">
      <Navbar />
      <main className="container-x py-6 sm:py-10">
        {/* Header */}
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div className="min-w-0">
            <p className="eyebrow">Your closet</p>
            <h1 className="premium-heading font-display font-black text-2xl sm:text-4xl mt-1.5 leading-[1.05]">
              My <span className="font-display-i text-[#d8bd77]">Wardrobe</span>
            </h1>
            <p className="text-[14px] text-[#b8b0a1] mt-2 max-w-xl">
              Save pieces you love, group them into looks — Casual, Party, Office — and preview any look
              on the 3D model in one click.
            </p>
          </div>
          <Link to="/tryon" className="btn-gold ml-auto !py-3 !text-[13.5px]"><Sparkles size={15} /> Open 3D studio</Link>
        </div>

        {/* Auth gate */}
        {!authReady ? (
          <div className="mt-8 rounded-[1.5rem] ring-1 ring-black/10 bg-white p-7 sm:p-10 text-center max-w-lg mx-auto" role="status">
            <p className="font-display font-black text-xl">Restoring your wardrobe…</p>
            <p className="text-[13.5px] text-black/60 mt-1.5">Checking your secure sign-in session.</p>
          </div>
        ) : !user ? (
          <div className="mt-8 rounded-[1.5rem] ring-1 ring-[#c9a44a]/40 bg-gradient-to-b from-white to-[#fbf6ec] p-7 sm:p-10 text-center max-w-lg mx-auto">
            <span className="mx-auto w-14 h-14 rounded-full bg-[#641629]/[.07] border border-[#641629]/15 grid place-items-center"><KeyRound size={24} className="text-[#641629]" /></span>
            <h2 className="font-display font-black text-xl mt-4">Sign in to save your looks</h2>
            <p className="text-[13.5px] text-black/60 mt-1.5">Sign in with your email and password to keep your wardrobe synced on this device.</p>
            <button onClick={() => setAuthOpen(true)} className="btn-primary mt-5 !py-3">Sign in or create account</button>
          </div>
        ) : (
          <>
            {/* ── Saved items ── */}
            <section className="mt-9">
              <div className="flex items-center gap-2">
                <Heart size={16} className="text-[#641629]" />
                <h2 className="font-display font-black text-lg sm:text-xl">Saved pieces</h2>
                <span className="text-[12.5px] font-bold text-black/45 bg-black/[.05] rounded-full px-2.5 py-1">{saved.length}</span>
              </div>

              {loading && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-4" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden ring-1 ring-black/5">
                      <div className="aspect-[3/4] bg-[#f0e8e2] animate-pulse" />
                      <div className="p-3 space-y-2"><div className="h-3 rounded-full bg-[#f0e8e2] animate-pulse w-3/4" /></div>
                    </div>
                  ))}
                </div>
              )}

              {!loading && savedProducts.length === 0 && (
                <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white p-7 text-center">
                  <p className="font-display font-semibold text-[16px]">Nothing saved yet</p>
                  <p className="text-[13px] text-black/55 mt-1">Tap ♥ on any piece in the collection — it will land here.</p>
                  <Link to="/#shop" className="btn-outline-dark mt-4 !py-2.5 !text-[13px]">Browse the collection</Link>
                </div>
              )}

              {savedProducts.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-4">
                  {savedProducts.map((p) => p && (
                    <div key={p.id} className="group rounded-2xl overflow-hidden bg-white ring-1 ring-black/10 hover:ring-[#c9a44a]/70 transition card-hover">
                      <button onClick={() => useStore.getState().setQuickView(p.id, 'buy')} className="block w-full relative aspect-[3/4] bg-[#f3eee6] overflow-hidden">
                        <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover transition duration-500 group-hover:scale-[1.05]" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent text-white text-[11px] font-bold px-3 py-4 opacity-0 group-hover:opacity-100 transition">Quick view</span>
                      </button>
                      <div className="p-2.5">
                        <p className="text-[12.5px] font-bold leading-tight line-clamp-2 min-h-[34px]">{p.name}</p>
                        <b className="block text-[13.5px] text-[#641629] mt-1">₹{p.buy.toLocaleString('en-IN')}</b>
                        <div className="grid grid-cols-2 gap-1.5 mt-2">
                          <button onClick={() => setAddTo(addTo === p.id ? null : p.id)}
                            className="text-[11.5px] font-bold border border-black/12 rounded-lg py-1.5 hover:border-black transition inline-flex items-center justify-center gap-1">
                            <Plus size={12} /> Look
                          </button>
                          <button onClick={() => toggleSave(p.id)}
                            className="text-[11.5px] font-bold border border-black/12 rounded-lg py-1.5 hover:border-rose-500 hover:text-rose-600 transition inline-flex items-center justify-center gap-1">
                            <X size={12} /> Remove
                          </button>
                        </div>
                        {/* Add-to-outfit quick menu */}
                        {addTo === p.id && (
                          <div className="mt-2 rounded-xl border border-[#c9a44a]/40 bg-[#fffdf6] p-2">
                            <p className="text-[10.5px] font-black uppercase tracking-wide text-black/50 mb-1.5">Add to look</p>
                            {outfits.length === 0 && <p className="text-[11.5px] text-black/50">No looks yet — create one below.</p>}
                            {outfits.map((o) => (
                              <button key={o.id} onClick={() => { addToOutfit(o.id, p.id); setAddTo(null); }}
                                className="block w-full text-left text-[12.5px] font-bold px-2 py-1.5 rounded-lg hover:bg-black/5 transition">
                                {o.name} <span className="text-black/40 font-normal">({outfitCount(o.items)})</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── Outfits / looks ── */}
            <section className="mt-10">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-[#641629]" />
                <h2 className="font-display font-black text-lg sm:text-xl">My looks</h2>
                <button onClick={() => setCreating((v) => !v)}
                  className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] font-bold bg-[#1c0d12] text-white rounded-full px-4 py-2 hover:brightness-125 transition">
                  <Plus size={14} /> New look
                </button>
              </div>

              {creating && (
                <div className="mt-3 flex gap-2 max-w-md">
                  <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && submitNew()}
                    placeholder="Look name — Casual, Party, Office…"
                    className="flex-1 min-w-0 border border-black/15 rounded-xl px-3.5 py-2.5 text-[14px] outline-none focus:border-[#641629]" />
                  <button onClick={submitNew} disabled={!newName.trim()} className="btn-primary !py-2.5 !text-[13px] disabled:opacity-40">Create</button>
                </div>
              )}

              {outfits.length === 0 && !creating ? (
                <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-white p-7 text-center">
                  <p className="font-display font-semibold text-[16px]">No looks yet</p>
                  <p className="text-[13px] text-black/55 mt-1">Group saved pieces into a look — then preview it on the 3D model instantly.</p>
                  <button onClick={() => setCreating(true)} className="btn-outline-dark mt-4 !py-2.5 !text-[13px]"><Plus size={14} /> Create your first look</button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  {outfits.map((o) => {
                    const items = o.items.map((id) => products.find((p) => p.id === id)).filter(Boolean);
                    return (
                      <div key={o.id} className="rounded-[1.25rem] bg-white ring-1 ring-black/10 overflow-hidden hover:ring-[#c9a44a]/70 transition">
                        <div className="flex gap-1.5 p-3 bg-gradient-to-b from-[#fbf6ec] to-white min-h-[86px] items-center">
                          {items.length === 0 && <p className="text-[12.5px] text-black/45 px-1">Empty look — add saved pieces.</p>}
                          {items.slice(0, 4).map((p) => p && (
                            <img key={p.id} src={p.img} alt={p.name} loading="lazy" className="w-14 h-[68px] object-cover rounded-lg ring-1 ring-black/10 bg-[#f4f1ea]" />
                          ))}
                          {items.length > 4 && <span className="text-[12px] font-bold text-black/50">+{items.length - 4}</span>}
                        </div>
                        <div className="p-3.5">
                          <div className="flex items-center gap-2">
                            <b className="font-display text-[16px] truncate">{o.name}</b>
                            <span className="text-[11.5px] font-bold text-black/45">{items.length} item{items.length === 1 ? '' : 's'}</span>
                            <button onClick={() => deleteOutfit(o.id)} aria-label={`Delete ${o.name}`}
                              className="ml-auto w-8 h-8 grid place-items-center rounded-full hover:bg-rose-50 text-black/40 hover:text-rose-600 transition"><Trash2 size={14} /></button>
                          </div>

                          {/* item chips + remove */}
                          {items.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {items.map((p) => p && (
                                <span key={p.id} className="inline-flex items-center gap-1 bg-black/[.05] border border-black/[.07] rounded-full pl-2.5 pr-1.5 py-1 text-[11.5px] font-semibold max-w-full">
                                  <span className="truncate">{p.name}</span>
                                  <button onClick={() => removeFromOutfit(o.id, p.id)} aria-label={`Remove ${p.name}`} className="w-4 h-4 grid place-items-center rounded-full bg-black/10 hover:bg-black hover:text-white transition"><X size={9} /></button>
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2 mt-3">
                            <button onClick={() => navigate(`/tryon?outfit=${o.id}`)} disabled={items.length === 0}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-bold bg-[#1c0d12] text-white disabled:opacity-40 hover:brightness-125 transition">
                              <Eye size={14} /> Preview in 3D
                            </button>
                            <button onClick={() => { setAddTo(null); navigate('/#shop'); }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-bold border border-black/15 hover:border-black transition">
                              <Plus size={14} /> Add pieces
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>
      <Footer />
      <Toasts />
      <QuickView />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
