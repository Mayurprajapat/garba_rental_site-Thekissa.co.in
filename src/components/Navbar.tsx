import { Heart, MessageCircle, PackageSearch, Phone, Search, ShoppingBasket, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { waLink } from '../data/products';
import { STORE } from '../data/store';
import AuthModal from './AuthModal';
import { useAuth } from '../lib/auth';
import { getMyOrders, OPEN_ORDERS_EVENT, subscribeMyOrders } from '../lib/myOrders';
import { getSiteContent, useSiteVersion } from '../lib/siteContent';
import { useStore } from '../store/useStore';
import Logo from './Logo';

export default function Navbar() {
  const cart = useStore((s) => s.cart);
  const wishlist = useStore((s) => s.wishlist);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const wishOnly = useStore((s) => s.wishOnly);
  const setWishOnly = useStore((s) => s.setWishOnly);
  const setSearch = useStore((s) => s.setSearch);
  const setActiveCat = useStore((s) => s.setActiveCat);
  const pushToast = useStore((s) => s.pushToast);
  const user = useAuth((s) => s.user);
  const passwordRecovery = useAuth((s) => s.passwordRecovery);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const count = cart.reduce((a, c) => a + c.qty, 0);
  useSiteVersion();
  const site = getSiteContent();
  const [orderCount, setOrderCount] = useState(() => {
    try { return getMyOrders().length; } catch { return 0; }
  });

  useEffect(() => {
    const refresh = () => {
      try { setOrderCount(getMyOrders().length); } catch { /* ignore */ }
    };
    refresh();
    return subscribeMyOrders(refresh);
  }, []);

  useEffect(() => {
    if (!passwordRecovery) return;
    const timer = window.setTimeout(() => setAuthOpen(true), 0);
    return () => window.clearTimeout(timer);
  }, [passwordRecovery]);

  const openOrders = () => window.dispatchEvent(new Event(OPEN_ORDERS_EVENT));

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  const toggleWishlist = () => {
    if (!wishlist.length) {
      pushToast('Wishlist is empty — tap ♥ on an item to save it');
      return;
    }
    const next = !wishOnly;
    setWishOnly(next);
    if (next) {
      setSearch('');
      setActiveCat(null);
      pushToast(`${wishlist.length} item${wishlist.length === 1 ? '' : 's'} in your wishlist`);
    }
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  const links: [string, string][] = [
    ['Shop', '#shop'],
    ['Our approach', '#process'],
    ['Contact', '#contact'],
  ];

  return (
    <>
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled ? 'shadow-[0_14px_36px_-24px_rgba(48,34,27,.28)]' : ''}`}>
      {site.announcement.show && (
        <div className="bg-[#f0ebe3] text-[#3c302b]">
            <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 px-3 text-center">
              <span className="inline-flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.17em] text-[#5b2030] sm:text-[10px]">
                <span className="h-1 w-1 rounded-full bg-[#9b8160]" /> {site.announcement.badge}
            </span>
              <p className="text-[10px] font-medium leading-snug text-[#6b5d55] sm:text-[11px]">{site.announcement.msg}</p>
          </div>
        </div>
      )}

        <div className="border-b border-[#e7ded2] bg-[#fbf8f3]/95 backdrop-blur-xl">
          <div className="container-x grid h-[62px] grid-cols-[1fr_auto] items-center gap-2 sm:h-[72px] sm:gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <a href="#top" className="flex items-center gap-1.5 sm:gap-2 group min-w-0">
              <span className="transition group-hover:scale-[1.03] shrink-0"><Logo className="w-8 h-8 min-[400px]:w-9 min-[400px]:h-9 sm:w-10 sm:h-10" /></span>
            <span className="leading-tight min-w-0 shrink-0">
                <b className="block whitespace-nowrap font-display text-[15px] font-semibold tracking-tight text-[#3c1722] min-[400px]:text-[19px] sm:text-[21px]">{STORE.brand}</b>
                <small className="hidden text-[8px] font-semibold tracking-[0.18em] text-[#8a6d1f] min-[400px]:block sm:text-[8.5px]">CLOTHING & STYLE</small>
            </span>
          </a>

            <nav className="hidden items-center gap-7 text-[12px] font-semibold text-[#6d5f5a] lg:flex">
            {links.map(([l, h]) => (
                <a key={l} href={h} className="relative transition-colors after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-[#641629] after:transition-all hover:text-[#641629] hover:after:w-full">{l}</a>
            ))}
          </nav>

            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2 lg:justify-self-end">
              <a href={STORE.phoneHref} className="hidden items-center gap-1.5 rounded-full border border-[#e8dfd2] px-3 py-2 text-[12px] font-semibold text-[#3c1722] transition hover:border-[#641629]/40 xl:flex">
              <Phone size={14} /> {STORE.phoneShort}
            </a>
            <a href={waLink('Hi TheKissa.co! I need help with a product or order.')} target="_blank"
                rel="noreferrer" className="hidden items-center gap-1.5 rounded-full border border-[#d6e5d8] bg-[#f4faf4] px-3.5 py-2.5 text-[11px] font-bold text-[#22613d] transition hover:bg-[#eaf5eb] md:inline-flex">
                <MessageCircle size={14} /> WhatsApp
            </a>
            {/* Navbar search — chhote phones (<380px) par hidden: Hero + filter bar me search pehle se hai,
                isse 320px screen par buttons kat-te nahi */}
            <button onClick={() => {
                document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => document.getElementById('shop-search')?.focus({ preventScroll: true }), 500);
              }}
              className="hidden h-9 w-9 place-items-center rounded-full border border-[#e8dfd2] bg-white text-[#3c1722] transition hover:border-[#641629]/50 sm:h-10 sm:w-10 min-[380px]:grid" title="Search collection" aria-label="Search collection">
              <Search size={16} />
            </button>
            <button onClick={toggleWishlist} title={wishOnly ? 'Show all styles' : 'Show wishlist only'} aria-label="Wishlist"
              className={`relative grid h-9 w-9 place-items-center rounded-full border bg-white transition sm:h-10 sm:w-10 ${wishOnly ? 'border-[#641629] bg-[#641629] text-white' : 'border-[#e8dfd2] text-[#3c1722] hover:border-[#641629]/50'}`}>
              <Heart size={16} className={wishOnly ? 'fill-white text-white' : wishlist.length ? 'fill-black text-black' : 'text-black'} />
              {wishlist.length > 0 && <span className={`absolute -top-1 -right-1 text-[10px] font-bold min-w-5 h-5 px-1 grid place-items-center rounded-full ${wishOnly ? 'bg-white text-black' : 'bg-black text-white'}`}>{wishlist.length}</span>}
            </button>
            <button onClick={() => setAuthOpen(true)} title={user ? 'Customer account' : 'Customer login'}
              aria-label={user ? 'Customer account' : 'Customer login'} aria-haspopup="dialog"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[#e8dfd2] bg-white px-2.5 text-[#3c1722] transition hover:border-[#641629]/50 sm:h-10 sm:px-3">
              <UserRound size={16} />
              <span className="hidden text-[12px] font-semibold sm:inline">{user ? 'Account' : 'Sign in'}</span>
            </button>
            <button onClick={() => setCartOpen(true)} className="flex items-center gap-1.5 rounded-full bg-[#5b2030] py-1.5 pl-3 pr-1.5 text-[12px] font-semibold text-[#fffaf1] transition hover:bg-[#481825] sm:gap-2 sm:pl-4 sm:text-[13px]">
              <ShoppingBasket size={15} />
              <span className="hidden sm:inline">Cart</span>
              <span className="grid h-7 min-w-7 place-items-center rounded-full bg-[#efe5d5] px-1.5 text-xs font-bold text-[#4b2730]">{count}</span>
            </button>
            <button onClick={openOrders} title="View your orders" aria-label="My Orders"
              className="relative grid h-9 w-9 place-items-center rounded-full border border-[#e8dfd2] bg-white text-[#3c1722] transition hover:border-[#641629]/50 sm:h-10 sm:w-10">
              <PackageSearch size={16} />
              {orderCount > 0 && <span className="absolute -top-1 -right-1 text-[10px] font-bold min-w-5 h-5 px-1 grid place-items-center rounded-full bg-emerald-600 text-white">{orderCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
    <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
