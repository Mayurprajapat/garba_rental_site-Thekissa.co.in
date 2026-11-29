import AiAssistant from '../components/AiAssistant';
import Hero from '../components/Hero';
import Navbar from '../components/Navbar';
import { CartDrawer, QuickView, Toasts, TrackFloat } from '../components/Overlays';
import { Faq, FeatureBanner, Footer, Looks, MobileBar, Process } from '../components/Sections';
import Shop from '../components/Shop';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#fbf8f3]">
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
