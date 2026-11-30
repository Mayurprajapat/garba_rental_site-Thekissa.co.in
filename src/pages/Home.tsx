import AiAssistant from '../components/AiAssistant';
import Hero from '../components/Hero';
import Navbar from '../components/Navbar';
import { CartDrawer, QuickView, Toasts, TrackFloat } from '../components/Overlays';
import { Faq, FeatureBanner, Footer, Looks, MobileBar, Process } from '../components/Sections';
import Shop from '../components/Shop';

export default function Home() {
  return (
    <div className="storefront min-h-screen bg-[#FAFAF9] text-[#1E1C1A]">
      <Navbar />
      <Hero />
      <FeatureBanner />
      <Shop />
      <Process />
      <Looks />
      <Faq />
      <Footer />
      <div className="h-16 sm:hidden" />
      <MobileBar />
      <QuickView />
      <CartDrawer />
      <Toasts />
      <AiAssistant />
      <TrackFloat />
    </div>
  );
}
