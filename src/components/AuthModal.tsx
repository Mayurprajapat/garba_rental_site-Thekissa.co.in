import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Loader2, LogOut, Mail, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isValidHandle, normalizeHandle, resendCooldownLeft, shortName, useAuth, type AuthChannel } from '../lib/auth';

/**
 * OTP login modal — Phone/Email → 6-digit code → session.
 * 6 boxes auto-focus + paste support + backspace navigation,
 * resend 30s countdown, validation states, smooth open/close.
 */
export default function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, ticket, busy, error, sendOtp, resendOtp, verify, logout, setError, setBusy } = useAuth();
  const [channel, setChannel] = useState<AuthChannel>('phone');
  const [handle, setHandle] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [stage, setStage] = useState<'identify' | 'code'>('identify');
  const [cooldown, setCooldown] = useState(0);
  const [ok, setOk] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  // Resend countdown tick
  useEffect(() => {
    if (stage !== 'code') return;
    const tick = () => setCooldown(resendCooldownLeft());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [stage]);

  // Modal open/close — body scroll lock + Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    setTimeout(() => refs.current[0]?.focus(), 120);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  // Logged-in ho to modal me profile + logout
  useEffect(() => { if (user && open) setStage('identify'); }, [user, open]);

  const validIdent = useMemo(() => isValidHandle(channel, normalizeHandle(channel, handle)), [channel, handle]);
  const codeStr = otp.join('');

  const send = async () => {
    if (!validIdent || busy) return;
    const sent = await sendOtp(channel, handle);
    if (sent) { setStage('code'); setOtp(['', '', '', '', '', '']); setCooldown(resendCooldownLeft()); setTimeout(() => refs.current[0]?.focus(), 150); }
  };

  const resend = async () => {
    if (cooldown > 0 || busy) return;
    await resendOtp();
    setOtp(['', '', '', '', '', '']);
    setCooldown(resendCooldownLeft());
    setTimeout(() => refs.current[0]?.focus(), 100);
  };

  const onDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[i] = d;
    setOtp(next);
    setError('');
    if (d && i < 5) refs.current[i + 1]?.focus();
    // Aakhri digit tak pahunchte hi auto-verify
    if (d && i === 5 && next.every(Boolean)) void submit(next.join(''));
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < 5) refs.current[i + 1]?.focus();
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const txt = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!txt) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''].map((_, i) => txt[i] ?? '');
    setOtp(next);
    refs.current[Math.min(txt.length, 5)]?.focus();
    if (txt.length === 6) void submit(txt);
  };

  const submit = async (code: string) => {
    if (busy || code.length !== 6) return;
    const done = await verify(code);
    if (done) {
      setOk(true);
      setTimeout(() => { setOk(false); onClose(); }, 850);
    }
  };

  const reset = () => { setStage('identify'); setOtp(['', '', '', '', '', '']); setError(''); setBusy(false); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: 28, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            role="dialog" aria-modal="true" aria-label="Sign in"
            className="relative w-full max-w-[400px] bg-white rounded-[1.5rem] ring-1 ring-black/10 shadow-[0_50px_100px_-40px_rgba(0,0,0,.6)] overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#c9a44a] to-transparent" />
            <button onClick={onClose} aria-label="Close" className="absolute top-3.5 right-3.5 w-9 h-9 grid place-items-center rounded-full bg-black/5 hover:bg-black hover:text-white transition z-10"><X size={15} /></button>

            {ok ? (
              <div className="p-9 text-center">
                <span className="mx-auto w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 grid place-items-center"><ShieldCheck size={26} className="text-emerald-600" /></span>
                <p className="font-display font-black text-xl mt-4">Signed in ✓</p>
                <p className="text-[13px] text-black/55 mt-1">Welcome to the studio.</p>
              </div>
            ) : user ? (
              <div className="p-6">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-[#641629] text-white grid place-items-center font-display font-black text-lg">{shortName(user).slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0">
                    <b className="block text-[15px] truncate">{shortName(user)}</b>
                    <span className="block text-[12px] text-black/50 truncate">{user.handle}</span>
                  </div>
                </div>
                <p className="text-[12.5px] text-black/55 bg-[#faf8f6] border border-black/10 rounded-xl px-3.5 py-2.5 mt-4">
                  You&apos;re signed in — saved items, outfits and orders stay synced on this device.
                </p>
                <button onClick={() => { logout(); onClose(); }} className="mt-4 w-full inline-flex items-center justify-center gap-2 border border-black/15 rounded-full py-3 text-[13.5px] font-bold hover:bg-black hover:text-white transition">
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            ) : stage === 'identify' ? (
              <div className="p-6">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black tracking-[0.14em] uppercase text-[#641629] bg-[#641629]/[.06] border border-[#641629]/15 rounded-full px-3 py-1"><KeyRound size={11} /> Passwordless login</span>
                <h3 className="font-display font-black text-[22px] leading-tight mt-3">Sign in with a code</h3>
                <p className="text-[13px] text-black/55 mt-1">No password needed — we send a 6-digit OTP.</p>

                <div className="grid grid-cols-2 gap-1.5 bg-black/[.04] rounded-full p-1 mt-5">
                  {([['phone', 'Phone', Smartphone], ['email', 'Email', Mail]] as const).map(([c, label, Icon]) => (
                    <button key={c} onClick={() => { setChannel(c); setError(''); }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-[13px] font-bold transition ${channel === c ? 'bg-white shadow-[0_6px_16px_-10px_rgba(0,0,0,.5)] text-black' : 'text-black/50 hover:text-black'}`}>
                      <Icon size={14} /> {label}
                    </button>
                  ))}
                </div>

                <label className="block text-[11px] font-bold tracking-wide mt-4">
                  {channel === 'phone' ? 'MOBILE NUMBER' : 'EMAIL ADDRESS'}
                  <div className="flex items-center gap-2 mt-1.5">
                    {channel === 'phone' && <span className="text-[14px] font-bold text-black/60 bg-black/[.05] rounded-xl px-3 py-2.5 border border-black/10">+91</span>}
                    <input
                      value={handle} autoFocus
                      onChange={(e) => { setHandle(e.target.value); setError(''); }}
                      onKeyDown={(e) => e.key === 'Enter' && send()}
                      inputMode={channel === 'phone' ? 'numeric' : 'email'}
                      placeholder={channel === 'phone' ? '98765 43210' : 'you@example.com'}
                      className="flex-1 min-w-0 border border-black/15 rounded-xl px-3.5 py-2.5 text-[15px] outline-none focus:border-[#641629] focus:ring-2 focus:ring-[#641629]/15 transition"
                    />
                  </div>
                </label>

                {error && <p className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-3">{error}</p>}

                <button onClick={send} disabled={!validIdent || busy}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#1c0d12] text-white rounded-full py-3.5 text-[14px] font-bold disabled:opacity-45 transition hover:brightness-125">
                  {busy ? <><Loader2 size={16} className="animate-spin" /> Sending code…</> : 'Send OTP'}
                </button>
                <p className="text-[11px] text-black/45 text-center mt-3 flex items-center justify-center gap-1"><ShieldCheck size={12} /> Your number stays private — no spam calls</p>
              </div>
            ) : (
              <div className="p-6">
                <h3 className="font-display font-black text-[22px] leading-tight">Enter your code</h3>
                <p className="text-[13px] text-black/55 mt-1">
                  Sent to <b className="text-black">{channel === 'phone' ? `+91 ${normalizeHandle('phone', ticket?.handle ?? handle)}` : ticket?.handle ?? handle}</b>{' '}
                  <button onClick={reset} className="text-[#641629] font-bold underline underline-offset-2">change</button>
                </p>

                <div className="grid grid-cols-6 gap-2 mt-5" onPaste={onPaste}>
                  {otp.map((d, i) => (
                    <input
                      key={i} ref={(el) => { refs.current[i] = el; }}
                      value={d} autoFocus={i === 0}
                      onChange={(e) => onDigit(i, e.target.value)}
                      onKeyDown={(e) => onKey(i, e)}
                      inputMode="numeric" maxLength={1} autoComplete={i === 0 ? 'one-time-code' : 'off'}
                      aria-label={`Digit ${i + 1}`}
                      className={`h-14 min-w-0 text-center text-[20px] font-black rounded-xl border-2 outline-none transition bg-white
                        ${d ? 'border-[#641629] text-[#641629] bg-[#641629]/[.04]' : 'border-black/15 focus:border-[#641629]'} ${error ? 'border-rose-400' : ''}`}
                    />
                  ))}
                </div>

                {/* Mock OTP hint — REAL API aane par ye hata dena */}
                {ticket?.devCode && (
                  <p className="text-[11.5px] text-center text-black/50 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3">
                    Demo mode — your code is <b className="text-amber-800 tracking-[0.2em]">{ticket.devCode}</b>
                  </p>
                )}

                {error && <p className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-3">{error}</p>}

                <button onClick={() => submit(codeStr)} disabled={codeStr.length !== 6 || busy}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#1c0d12] text-white rounded-full py-3.5 text-[14px] font-bold disabled:opacity-45 transition hover:brightness-125">
                  {busy ? <><Loader2 size={16} className="animate-spin" /> Verifying…</> : 'Verify & sign in'}
                </button>

                <div className="flex items-center justify-between mt-4 text-[12.5px]">
                  <button onClick={reset} className="font-semibold text-black/55 hover:text-black">← Change details</button>
                  <button onClick={resend} disabled={cooldown > 0 || busy} className="font-bold text-[#641629] disabled:text-black/35 disabled:cursor-not-allowed">
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
