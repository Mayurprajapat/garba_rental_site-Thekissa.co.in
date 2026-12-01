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

  // Westside-style navbar links
  const links: [string, string][] = [
    ['New In', '#shop'],
    ['Woman', '#shop'],
    ['Man', '#shop'],
  ];

  return (
    <>
    <header className="header sticky top-0 z-40 transition-all duration-300 bg-white px-4 sm:px-20 pt-2 sm:pt-0 pb-2 md:pb-0 border-b border-[#e8e8e7]">
      <div className="flex justify-between items-center w-full min-h-[40px]">
        <div className="relative flex items-center">
          <div data-discover="true" className="flex w-auto md:w-auto md:justify-start mx-auto justify-center">
            <div id="header-logo-wrapper" className="transition-opacity duration-300" style={{ opacity: 1, visibility: 'visible' }}>
              <div id="actual-header-logo">
                <a href="/" className="z-30 flex h-full w-full items-center justify-center lg:h-fit lg:w-fit">
                  <div className="relative h-full">
                    <img 
                      alt="TheKissa.co logo" 
                      decoding="async" 
                      src="/favicon.svg" 
                      className="main-logo h-6 md:h-8 max-w-full object-contain transition-opacity duration-300 ease-in group-hover/header:opacity-100"
                    />
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Mobile menu button */}
          <button type="button" aria-label="Menu" className="lg:hidden flex h-8 w-8 items-center justify-center mr-4">
            <svg width="24" height="24" viewBox="0 0 25 24" fill="none" stroke="#1E1C12" strokeWidth="1.2" className="icon icon-hamburger">
              <path d="M0 5H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
              <path d="M0 12.0156H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
              <path d="M0 19.0312H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
            </svg>
          </button>
        </div>

        {/* Desktop navigation */}
        <nav className="navbar-nav hidden md:flex items-center gap-8">
          {links.map(([label, href]) => (
            <a key={label} href={href} className="text-[12px] font-medium text-[#1E1C1A] transition hover:text-[#C6512C]" data-discover="true">
              {label}
            </a>
          ))}
        </nav>

        {/* CTA Right side */}
        <div className="flex items-center gap-4">
          {/* Wishlist */}
          <button 
            onClick={toggleWishlist} 
            title={wishOnly ? 'Show all styles' : 'Show wishlist only'} 
            aria-label="Wishlist"
            className={`relative grid h-8 w-8 place-items-center rounded-full border transition ${wishOnly ? 'border-[#1E1C1A] bg-[#1E1C1A] text-[#FFFFFF]' : 'border-[#E8E8E7] bg-[#FAFAF9] text-[#88847F] hover:border-[#1E1C1A]'}`}
          >
            <Heart size={16} className={wishOnly ? 'fill-[#FFFFFF] text-[#FFFFFF]' : wishlist.length ? 'fill-[#88847F] text-[#88847F]' : 'text-[#E2E0DE]'}/>
            {wishlist.length > 0 && <span className={`absolute -top-1 -right-1 text-[8px] font-bold min-w-5 h-5 px-1 grid place-items-center rounded-full ${wishOnly ? 'bg-[#FFFFFF] text-[#88847F]' : 'bg-[#1E1C1A] text-[#FFFFFF]'}`}>{wishlist.length}</span>}
          </button>

          {/* Cart */}
          <button onClick={() => setCartOpen(true)} className="relative grid h-8 w-8 place-items-center rounded-full bg-[#FAFAF9] border border-[#E8E8E7] transition hover:border-[#1E1C1A]">
            <ShoppingBasket size={15} className="shrink-0"/>
            <span className="grid h-7 min-w-7 place-items-center rounded-full bg-[#1E1C1A] text-[#FFFFFF] text-xs font-bold">{count}</span>
          </button>

          {/* Login/Sign in */}
          <button onClick={() => setAuthOpen(true)} className="flex h-8 items-center justify-center rounded-full border border-[#E8E8E7] bg-[#FAFAF9] px-3 text-[12px] font-medium text-[#1E1C1A] transition hover:border-[#1E1C1A]">
            {user ? 'Account' : 'Sign in'}
            <UserRound size={14} className="shrink-0 mr-1"/>
          </button>

          {/* WhatsApp */}
          <a href={waLink('Hi TheKissa.co! I need help with a product or order.')} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-[#E8E8E7] bg-[#FAFAF4] px-3.5 py-2.5 text-[11px] font-bold text-[#22613d] transition hover:bg-[#EAEFEB]">
            <MessageCircle size={14} className="shrink-0"/>
            WhatsApp
          </a>

          {/* Search mobile button */}
          <button onClick={() => {
            document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => document.getElementById('shop-search')?.focus({ preventScroll: true }), 500);
          }}
            className="hidden h-8 w-8 place-items-center rounded-full border border-[#E8E8E7] bg-[#FAFAF9] text-[#88847F] transition hover:border-[#1E1C1A] sm:h-9 sm:w-9 sm:gap-1.5" title="Search collection" aria-label="Search collection">
            <Search size={16} className="shrink-0"/>
          </button>
        </div>
      </div>
    </header>

    <nav className="retail-category-nav hidden border-b border-[#e8e8e7] bg-white lg:block">
      <div className="container-x flex h-[38px] items-center justify-center gap-8 overflow-hidden">
        {links.map(([label, href]) => (
          <a key={label} href={href} className="whitespace-nowrap text-[13px] font-medium text-[#3b3834] transition hover:text-black">
            {label}
          </a>
        ))}
      </div>
    </nav>

    <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}