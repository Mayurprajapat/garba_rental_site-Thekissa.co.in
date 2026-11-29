import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Loader2, LogOut, Mail, ShieldCheck, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isValidEmail, shortName, useAuth } from '../lib/auth';

type AuthView = 'signin' | 'signup' | 'forgot' | 'recovery';

export default function AuthModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, busy, error, passwordRecovery, signIn, signUp, requestPasswordReset, updatePassword, logout, setError } = useAuth();
  const [view, setView] = useState<AuthView>('signin');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [signedInSuccess, setSignedInSuccess] = useState(false);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const newPasswordRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (view === 'recovery') newPasswordRef.current?.focus();
      else emailRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [open, view]);

  const changeView = (next: AuthView) => {
    setView(next);
    setNotice('');
    setPassword('');
    setConfirmPassword('');
    setError('');
  };

  const recoveryView = passwordRecovery || view === 'recovery';

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setNotice('');

    if (recoveryView) {
      if (password !== confirmPassword) {
        setError('The passwords do not match.');
        return;
      }
      if (await updatePassword(password)) {
        setPassword('');
        setConfirmPassword('');
        setView('signin');
      }
      return;
    }

    if (view === 'signin') {
      if (await signIn(email, password)) {
        setSignedInSuccess(true);
        window.setTimeout(() => {
          setSignedInSuccess(false);
          onClose();
        }, 850);
      }
      return;
    }

    if (view === 'signup') {
      const result = await signUp(email, password, name);
      if (result === 'signed-in') {
        setSignedInSuccess(true);
        window.setTimeout(() => {
          setSignedInSuccess(false);
          onClose();
        }, 850);
      } else if (result === 'confirm-email') {
        setPassword('');
        setNotice('Account created. Check your email for a confirmation link, then sign in with your password.');
        setView('signin');
      }
      return;
    }

    if (view === 'forgot') {
      if (await requestPasswordReset(email)) {
        setNotice('If an account exists for this email, password reset instructions have been sent.');
      }
      return;
    }

  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: 28, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            role="dialog" aria-modal="true" aria-label="Customer account"
            className="relative w-full max-w-[400px] bg-white rounded-[1.5rem] ring-1 ring-black/10 shadow-[0_50px_100px_-40px_rgba(0,0,0,.6)] overflow-hidden"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#c9a44a] to-transparent" />
            <button onClick={onClose} aria-label="Close" className="absolute top-3.5 right-3.5 w-9 h-9 grid place-items-center rounded-full bg-black/5 hover:bg-black hover:text-white transition z-10"><X size={15} /></button>

            {signedInSuccess ? (
              <div className="p-9 text-center">
                <span className="mx-auto w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 grid place-items-center"><ShieldCheck size={26} className="text-emerald-600" /></span>
                <p className="font-display font-black text-xl mt-4">Signed in ✓</p>
                <p className="text-[13px] text-black/55 mt-1">Welcome to the studio.</p>
              </div>
            ) : recoveryView ? (
              <form onSubmit={submit} className="p-6">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black tracking-[0.14em] uppercase text-[#765b20] bg-[#c9a44a]/[.12] border border-[#c9a44a]/35 rounded-full px-3 py-1"><KeyRound size={11} /> Password recovery</span>
                <h3 className="font-display font-black text-[22px] leading-tight mt-3">Choose a new password</h3>
                <p className="text-[13px] text-black/55 mt-1">Set a password with at least 8 characters.</p>
                <label className="block text-[11px] font-bold tracking-wide mt-4">
                  NEW PASSWORD
                  <input
                    ref={newPasswordRef}
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={password}
                    onChange={(event) => { setPassword(event.target.value); setError(''); }}
                    className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-[15px] outline-none focus:border-[#c9a44a] focus:ring-2 focus:ring-[#c9a44a]/20 transition"
                  />
                </label>
                <label className="block text-[11px] font-bold tracking-wide mt-3">
                  CONFIRM PASSWORD
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={confirmPassword}
                    onChange={(event) => { setConfirmPassword(event.target.value); setError(''); }}
                    className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-[15px] outline-none focus:border-[#c9a44a] focus:ring-2 focus:ring-[#c9a44a]/20 transition"
                  />
                </label>
                {error && <p role="alert" className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-3">{error}</p>}
                <button type="submit" disabled={busy || password.length < 8 || !confirmPassword}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#c9a44a] text-[#11100e] rounded-full py-3.5 text-[14px] font-bold disabled:opacity-45 transition hover:brightness-110">
                  {busy ? <><Loader2 size={16} className="animate-spin" /> Updating…</> : 'Update password'}
                </button>
              </form>
            ) : user ? (
              <div className="p-6">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-[#c9a44a] text-[#11100e] grid place-items-center font-display font-black text-lg">{shortName(user).slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0">
                    <b className="block text-[15px] truncate">{shortName(user)}</b>
                    <span className="block text-[12px] text-black/50 truncate">{user.handle}</span>
                  </div>
                </div>
                <p className="text-[12.5px] text-black/55 bg-[#fbf8f3] border border-[#e7ded2] rounded-xl px-3.5 py-2.5 mt-4">
                  You&apos;re signed in — saved items, outfits and orders stay synced on this device.
                </p>
                {error && <p role="alert" className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-3">{error}</p>}
                <button onClick={async () => { if (await logout()) onClose(); }} disabled={busy} className="mt-4 w-full inline-flex items-center justify-center gap-2 border border-black/15 rounded-full py-3 text-[13.5px] font-bold hover:bg-black hover:text-white transition disabled:opacity-50">
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <LogOut size={15} />} Sign out
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="p-6">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black tracking-[0.14em] uppercase text-[#765b20] bg-[#c9a44a]/[.12] border border-[#c9a44a]/35 rounded-full px-3 py-1"><KeyRound size={11} /> Email & password</span>
                <h3 className="font-display font-black text-[22px] leading-tight mt-3">
                  {view === 'signup' ? 'Create your account' : view === 'forgot' ? 'Reset your password' : 'Sign in to your account'}
                </h3>
                <p className="text-[13px] text-black/55 mt-1">
                  {view === 'signup' ? 'Save your favourites and outfits.' : view === 'forgot' ? 'We’ll email you a secure password reset link.' : 'Use your email address and password.'}
                </p>

                {view === 'signup' && (
                  <label className="block text-[11px] font-bold tracking-wide mt-4">
                    NAME <span className="font-normal text-black/45">(optional)</span>
                    <span className="relative block mt-1.5">
                      <UserRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40" />
                      <input
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className="w-full border border-black/15 rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] outline-none focus:border-[#c9a44a] focus:ring-2 focus:ring-[#c9a44a]/20 transition"
                      />
                    </span>
                  </label>
                )}

                <label className="block text-[11px] font-bold tracking-wide mt-4">
                  EMAIL ADDRESS
                  <span className="relative block mt-1.5">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/40" />
                    <input
                      ref={emailRef}
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => { setEmail(event.target.value); setError(''); }}
                      className="w-full border border-black/15 rounded-xl pl-10 pr-3.5 py-2.5 text-[15px] outline-none focus:border-[#c9a44a] focus:ring-2 focus:ring-[#c9a44a]/20 transition"
                    />
                  </span>
                </label>

                {view !== 'forgot' && (
                  <label className="block text-[11px] font-bold tracking-wide mt-3">
                    PASSWORD
                    <input
                      type="password"
                      autoComplete={view === 'signup' ? 'new-password' : 'current-password'}
                      minLength={view === 'signup' ? 8 : undefined}
                      required
                      value={password}
                      onChange={(event) => { setPassword(event.target.value); setError(''); }}
                      className="mt-1.5 w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-[15px] outline-none focus:border-[#c9a44a] focus:ring-2 focus:ring-[#c9a44a]/20 transition"
                    />
                    {view === 'signup' && <span className="block mt-1 text-[11px] font-normal text-black/45">At least 8 characters.</span>}
                  </label>
                )}

                {view === 'signin' && (
                  <button type="button" onClick={() => changeView('forgot')} className="mt-2 text-[12px] font-semibold text-[#8a6d1f] hover:underline">
                    Forgot password?
                  </button>
                )}

                {notice && <p role="status" className="text-[12.5px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 mt-3">{notice}</p>}
                {error && <p role="alert" className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 mt-3">{error}</p>}

                <button type="submit" disabled={busy || !isValidEmail(email) || (view === 'signup' && password.length < 8)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#c9a44a] text-[#11100e] rounded-full py-3.5 text-[14px] font-bold disabled:opacity-45 transition hover:brightness-110">
                  {busy ? <><Loader2 size={16} className="animate-spin" /> Please wait…</> : view === 'signup' ? 'Create account' : view === 'forgot' ? 'Send reset link' : 'Sign in'}
                </button>

                <p className="text-[12px] text-black/55 text-center mt-4">
                  {view === 'signup' ? 'Already have an account?' : view === 'forgot' ? 'Remember your password?' : 'New to TheKissa?'}
                  {' '}
                  <button type="button" onClick={() => changeView(view === 'signup' || view === 'forgot' ? 'signin' : 'signup')} className="font-bold text-[#8a6d1f] hover:underline">
                    {view === 'signup' || view === 'forgot' ? 'Sign in' : 'Create account'}
                  </button>
                </p>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
