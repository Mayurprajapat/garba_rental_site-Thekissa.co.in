import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ADMIN_PATH } from './lib/localAdmin';
import { ProductsProvider } from './lib/ProductsContext';
import { initAuthSync } from './lib/auth';
import { initSiteContentSync } from './lib/siteContent';
import { initCategoriesSync } from './lib/categories';
import Home from './pages/Home';

const Admin = lazy(() => import('./pages/Admin'));
const AgentDeliver = lazy(() => import('./pages/AgentDeliver'));
const CustomerTrack = lazy(() => import('./pages/CustomerTrack'));
const AboutPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.ContactPage })));
const TermsPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.TermsPage })));
const PrivacyPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.PrivacyPage })));
const RefundsPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.RefundsPage })));
const TrackPage = lazy(() => import('./pages/Legal').then((m) => ({ default: m.TrackPage })));
const TryOnPage = lazy(() => import('./pages/TryOn'));
const WardrobePage = lazy(() => import('./pages/Wardrobe'));

function PageLoader() {
  return (
    <div className="min-h-screen grid place-items-center bg-[#fbf8f3] p-6 text-center">
      <div>
        <p className="font-display font-black text-2xl">TheKissa.co…</p>
        <p className="text-sm text-black/50 mt-1">Loading…</p>
      </div>
    </div>
  );
}

export default function App() {
  // Purane vercel.app links (duplicate URL / SEO issue) → main domain par bhejo.
  // Path + Order ID + admin path sab same rehta hai, sirf domain badalta hai.
  // Admin bhi ab thekissa.co.in/{secret-path} par khulega — wahi cloud data, sab same.
  useEffect(() => {
    try {
      const h = window.location.hostname;
      if (h.endsWith('.vercel.app') && h.startsWith('garba-rental-website')) {
        window.location.replace(
          `https://thekissa.co.in${window.location.pathname}${window.location.search}${window.location.hash}`
        );
      }
    } catch { /* ignore */ }
  }, []);
  // Website text/photos (Admin → Website) + category tiles cloud se turant sync — sab devices par live
  useEffect(() => {
    initSiteContentSync();
    initCategoriesSync();
  }, []);
  useEffect(() => initAuthSync(), []);
  return (
    <BrowserRouter>
      <ProductsProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            {/* Admin only on the secret path — opening /admin shows a 404 */}
            <Route path={`/${ADMIN_PATH}`} element={<Admin />} />
            <Route path="/d/:code" element={<AgentDeliver />} />
            <Route path="/t/:code" element={<CustomerTrack />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/refunds" element={<RefundsPage />} />
            <Route path="/track" element={<TrackPage />} />
            <Route path="/tryon" element={<TryOnPage />} />
            <Route path="/wardrobe" element={<WardrobePage />} />
          <Route path="*" element={
            <div className="min-h-screen grid place-items-center bg-[#fbf8f3] p-6 text-center">
              <div>
                <h1 className="font-display font-black text-3xl">404 — Page not found</h1>
                <Link to="/" className="underline font-bold">Go home</Link>
              </div>
            </div>
          } />
        </Routes>
        </Suspense>
      </ProductsProvider>
    </BrowserRouter>
  );
}
