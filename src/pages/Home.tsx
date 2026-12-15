import { MapPin, PackageSearch, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AiAssistant from '../components/AiAssistant';
import Hero from '../components/Hero';
import Navbar from '../components/Navbar';
import { CartDrawer, QuickView, Toasts, TrackFloat } from '../components/Overlays';
import { Footer, MobileBar } from '../components/Sections';
import Shop from '../components/Shop';
import SizeChart from '../components/SizeChart';
import RentSection from '../components/RentSection';
import FeaturedRentSection from '../components/FeaturedRentSection';
import { STORE } from '../data/store';
import { OPEN_ORDERS_EVENT } from '../lib/myOrders';

function StoreNotice() {
  return (
    <div className="store-notice">
      <span className="store-notice-location"><MapPin size={11} /> {STORE.city}</span>
      <span className="store-notice-shipping"><Truck size={12} /> Thoughtful festive style, delivered to your door</span>
      <div className="store-notice-links">
        <Link to="/contact">Contact us</Link>
        <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_ORDERS_EVENT))}>
          <PackageSearch size={12} /> Track order
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="luxury-storefront min-h-screen">
      <StoreNotice />
      <Navbar />
      <Hero />
      <main>
        <Shop />
        <SizeChart />
        <RentSection />
        <FeaturedRentSection />
      </main>
      <Footer />
      <div className="h-24 sm:hidden" />
      <MobileBar />
      <QuickView />
      <CartDrawer />
      <Toasts />
      <AiAssistant />
      <TrackFloat />
    </div>
  );
}
