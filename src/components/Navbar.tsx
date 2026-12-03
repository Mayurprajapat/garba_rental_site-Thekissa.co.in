import { Heart, MessageCircle, PackageSearch, Search, ShoppingBasket, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { waLink } from '../data/products';
import AuthModal from './AuthModal';
import { useAuth } from '../lib/auth';
import { getMyOrders, OPEN_ORDERS_EVENT, subscribeMyOrders } from '../lib/myOrders';
import { useSiteVersion } from '../lib/siteContent';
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
  const setGender = useStore((s) => s.setGender);
  const pushToast = useStore((s) => s.pushToast);
  const user = useAuth((s) => s.user);
  const passwordRecovery = useAuth((s) => s.passwordRecovery);
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const count = cart.reduce((a, c) => a + c.qty, 0);
  useSiteVersion();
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

  const goToSection = (id: string) => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pickCollection = (g: 'women' | 'men' | 'all') => {
    setGender(g === 'all' ? 'women' : g);
    setActiveCat(null);
    setSearch('');
    setWishOnly(false);
    goToSection('shop');
  };

  const goToPage = (path: string) => {
    setMenuOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMyOrders = () => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => window.dispatchEvent(new Event(OPEN_ORDERS_EVENT)), 400);
    } else {
      openOrders();
    }
  };

  const openSearch = () => {
    goToSection('shop');
    window.setTimeout(() => {
      const input = document.getElementById('shop-search');
      if (input) { input.focus({ preventScroll: true }); return; }
      // Men's tab can be a "coming soon" state with no toolbar — search the women's edit instead.
      setGender('women');
      window.setTimeout(() => document.getElementById('shop-search')?.focus({ preventScroll: true }), 300);
    }, 450);
  };

  // Mobile menu: outside click, Escape, scroll-lock and desktop-resize close.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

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

  // Storefront navigation — collection links switch the shop tab before scrolling.
  const links: { label: string; gender: 'women' | 'men' | 'all' }[] = [
    { label: 'New In', gender: 'all' },
    { label: 'Woman', gender: 'women' },
    { label: 'Man', gender: 'men' },
  ];

  return (
    <>
    <header ref={headerRef} className="header sticky top-0 z-40 transition-all duration-300 bg-white px-4 sm:px-8 lg:px-20 pt-2 sm:pt-0 pb-2 md:pb-0 border-b border-[#e8e8e7]">
      <div className="flex justify-between items-center w-full min-h-[40px]">
        <div className="relative flex items-center">
          <div data-discover="true" className="flex w-auto md:w-auto md:justify-start mx-auto justify-center">
            <div id="header-logo-wrapper" className="transition-opacity duration-300" style={{ opacity: 1, visibility: 'visible' }}>
              <div id="actual-header-logo">
                <Link to="/" className="z-30 flex h-full w-full items-center justify-center lg:h-fit lg:w-fit">
                  <div className="relative flex h-full items-center gap-2">
                    <Logo className="h-8 w-8 md:h-9 md:w-9" />
                    <span className="hidden font-display text-xl leading-none tracking-tight text-[#22302a] lg:inline">TheKissa<span className="text-[#a45c3c]">.co</span></span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Mobile menu button */}
          <button type="button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((v) => !v)} className="md:hidden flex h-8 w-8 items-center justify-center mr-2 sm:mr-4">
            {menuOpen ? (
              <X size={20} className="text-[#1E1C12]" />
            ) : (
              <svg width="24" height="24" viewBox="0 0 25 24" fill="none" stroke="#1E1C12" strokeWidth="1.2" className="icon icon-hamburger">
                <path d="M0 5H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
                <path d="M0 12.0156H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
                <path d="M0 19.0312H24.0555" stroke="#1E1C12" strokeWidth="1.2"></path>
              </svg>
            )}
          </button>
        </div>

        {/* Desktop navigation */}
        <nav className="navbar-nav hidden md:flex items-center gap-7 lg:gap-8">
          {links.map((l) => (
            <button key={l.label} type="button" onClick={() => pickCollection(l.gender)} className="text-[12px] font-medium text-[#1E1C1A] transition hover:text-[#C6512C]" data-discover="true">
              {l.label}
            </button>
          ))}
          <button type="button" onClick={() => goToPage('/wardrobe')} className="text-[12px] font-medium text-[#1E1C1A] transition hover:text-[#C6512C]">
            Wardrobe
          </button>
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
            <Heart size={16} className={wishOnly ? 'fill-[#FFFFFF] text-[#FFFFFF]' : wishlist.length ? 'fill-[#88847F] text-[#88847F]' : 'text-[#6f7a6e]'}/>
            {wishlist.length > 0 && <span className={`absolute -top-1 -right-1 text-[8px] font-bold min-w-5 h-5 px-1 grid place-items-center rounded-full ${wishOnly ? 'bg-[#FFFFFF] text-[#88847F]' : 'bg-[#1E1C1A] text-[#FFFFFF]'}`}>{wishlist.length}</span>}
          </button>

          {/* Cart */}
          <button onClick={() => setCartOpen(true)} aria-label={`Cart (${count})`} className="relative grid h-8 w-8 place-items-center rounded-full bg-[#FAFAF9] border border-[#E8E8E7] text-[#1E1C1A] transition hover:border-[#1E1C1A]">
            <ShoppingBasket size={15} className="shrink-0"/>
            <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#1E1C1A] px-1 text-[8px] font-bold leading-none text-[#FFFFFF]">{count}</span>
          </button>

          {/* Login/Sign in */}
          <button onClick={() => setAuthOpen(true)} className="hidden h-8 items-center justify-center gap-1.5 rounded-full border border-[#E8E8E7] bg-[#FAFAF9] px-3 text-[12px] font-medium text-[#1E1C1A] transition hover:border-[#1E1C1A] sm:flex">
            <UserRound size={14} className="shrink-0"/>
            {user ? 'Account' : 'Sign in'}
          </button>

          {/* WhatsApp */}
          <a href={waLink('Hi TheKissa.co! I need help with a product or order.')} target="_blank" rel="noreferrer" className="hidden h-8 items-center gap-1.5 rounded-full border border-[#E8E8E7] bg-[#FAFAF4] px-3 text-[11px] font-bold text-[#22613d] transition hover:bg-[#EAEFEB] md:flex">
            <MessageCircle size={14} className="shrink-0"/>
            WhatsApp
          </a>

          {/* Search */}
          <button onClick={openSearch} type="button"
            className="grid h-8 w-8 place-items-center rounded-full border border-[#E8E8E7] bg-[#FAFAF9] text-[#88847F] transition hover:border-[#1E1C1A] hover:text-[#1E1C1A]" title="Search collection" aria-label="Search collection">
            <Search size={15} className="shrink-0"/>
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full z-50 border-b border-[#E8E8E7] bg-[#F7F6EF] shadow-[0_24px_50px_-30px_rgba(20,39,31,.6)] md:hidden">
          <nav className="container-x flex flex-col gap-1 py-4">
            {links.map((l) => (
              <button key={l.label} type="button" onClick={() => pickCollection(l.gender)} className="rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-[#22302a] hover:bg-[#EDEBDF]">
                {l.label}
              </button>
            ))}
            <button type="button" onClick={() => goToPage('/wardrobe')} className="rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-[#22302a] hover:bg-[#EDEBDF]">
              My wardrobe
            </button>
            <button type="button" onClick={openMyOrders} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-[#22302a] hover:bg-[#EDEBDF]">
              <PackageSearch size={16} className="text-[#a45c3c]" /> My orders
              {orderCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#22302a] px-1.5 text-[10px] font-bold text-white">{orderCount}</span>}
            </button>
            <Link to="/track" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[#22302a] hover:bg-[#EDEBDF]">Track a delivery</Link>
            <button type="button" onClick={() => { setMenuOpen(false); setAuthOpen(true); }} className="rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-[#22302a] hover:bg-[#EDEBDF]">
              {user ? 'My account' : 'Sign in'}
            </button>
            <a href={waLink('Hi TheKissa.co! I need help with a product or order.')} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)} className="mt-1 inline-flex w-fit items-center gap-2 rounded-full bg-[#22613d] px-4 py-2.5 text-[13px] font-bold text-white">
              <MessageCircle size={15} /> WhatsApp us
            </a>
          </nav>
        </div>
      )}
    </header>

    <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}