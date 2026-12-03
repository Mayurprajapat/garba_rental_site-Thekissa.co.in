import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { askAssistant, type ChatProduct } from '../lib/ai';
import { useStore } from '../store/useStore';
import { useProducts } from '../lib/ProductsContext';

interface Msg {
  from: 'bot' | 'user';
  text: string;
  products?: ChatProduct[];
}

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: 'bot', text: 'Hello! Tell me your budget + occasion — e.g. "white look under 1500, size M". I will suggest the best 3 dresses.' },
  ]);
  const boxRef = useRef<HTMLDivElement>(null);
  const setQuickView = useStore((s) => s.setQuickView);
  const { products } = useProducts();
  const navigate = useNavigate();

  const scrollDown = () => {
    setTimeout(() => boxRef.current?.scrollTo({ top: 99999, behavior: 'smooth' }), 50);
  };

  const send = async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setInput('');
    setMsgs((m) => [...m, { from: 'user', text: q }]);
    setBusy(true);
    scrollDown();
    const r = await askAssistant(q);
    setMsgs((m) => [...m, { from: 'bot', text: (r.live ? '' : '[Demo] ') + r.text, products: r.products }]);
    setBusy(false);
    scrollDown();
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="AI assistant"
        aria-expanded={open}
        title={open ? 'Close assistant' : 'Ask AI for outfit help'}
        className="fixed bottom-[5.5rem] right-4 sm:bottom-24 sm:right-5 z-40 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1E1C1A] to-[#C6512C] text-[#FAFAF9] shadow-[0_16px_36px_-12px_rgba(0,0,0,.7)] ring-1 ring-[#1E1C1A]/55 hover:scale-[1.04] active:scale-95 transition h-13 w-13 sm:h-auto sm:w-auto sm:px-4 sm:py-2.5"
      >
        <span className="relative grid place-items-center shrink-0">
          {open ? <X size={20} /> : <Bot size={20} />}
          {!open && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-[#1E1C1A] pulse-dot" />}
        </span>
        {!open && (
          <span className="hidden sm:flex flex-col items-start leading-tight text-left pr-0.5">
            <span className="text-[13px] font-bold leading-none">AI Help</span>
            <span className="text-[10.5px] text-white/70 font-medium leading-none mt-1">Outfit finder</span>
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            className="fixed bottom-[13.5rem] sm:bottom-40 right-4 sm:right-5 z-50 w-[92vw] max-w-sm bg-white rounded-3xl border border-black/10 shadow-2xl overflow-hidden flex flex-col"
            style={{ height: 'min(480px, calc(100dvh - 16rem))' }}
          >
            <div className="bg-gradient-to-r from-[#FAFAF9] to-[#E8E8E7] text-[#1E1C1A] px-5 py-4 flex items-center gap-3 border-b border-[#E8E8E7]/35">
              <span className="w-9 h-9 rounded-full bg-white text-black grid place-items-center"><Sparkles size={16} /></span>
              <div className="flex-1">
                <b className="text-sm block">TheKissa.co Assistant</b>
                <span className="text-[11px] text-[#6d7368]">Demo AI · suggests from our catalog only</span>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-[#6d7368] transition hover:text-[#a45c3c]"><X size={17} /></button>
            </div>

            <div ref={boxRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${m.from === 'user' ? 'bg-[#1E1C1A] text-[#FFFFFF] rounded-br-md' : 'bg-[#FAFAF9] border border-[#E8E8E7]/10 rounded-bl-md'}`}>
                    {m.text}
                    {!!m.products?.length && (
                      <div className="mt-2 space-y-1.5">
                        {m.products.map((p) => {
                          const full = products.find((x) => x.id === p.id);
                          return (
                            <button
                              key={p.id}
                              onClick={() => { setQuickView(p.id); setOpen(false); navigate('/#shop'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}
                              className="w-full text-left bg-[#FAFAF9] hover:bg-[#1E1C1A] hover:text-[#FFFFFF] transition rounded-xl px-3 py-2"
                            >
                              <b className="block text-[12.5px]">{p.name}</b>
                              <span className="text-[11.5px] opacity-70">{p.id} · ₹{p.price.toLocaleString('en-IN')} · {full?.sizes?.slice(0, 4).join(', ')}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && <p className="text-xs text-black/40">Thinking…</p>}
            </div>

            <div className="p-3 border-t border-black/10 bg-white">
              <div className="flex gap-1.5 flex-wrap mb-2">
                {['Women’s styles', 'Men’s collection', 'Help me choose a size', 'Track an order'].map((s) => (
                  <button key={s} onClick={() => send(s)} className="text-[11px] font-semibold border border-black/10 rounded-full px-2.5 py-1 hover:bg-[#c9a44a] hover:border-[#c9a44a] hover:text-[#11100e] transition">{s}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 min-w-0">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type budget, size, colour…"
                  className="flex-1 min-w-0 border border-black/15 rounded-full px-4 py-2.5 text-sm outline-none focus:border-black"
                />
                <button aria-label="Send" className="w-10 h-10 grid place-items-center rounded-full bg-[#c9a44a] text-[#11100e] shrink-0"><Send size={15} /></button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
