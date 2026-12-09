import AiAssistant from '../components/AiAssistant';
import Hero from '../components/Hero';
import Navbar from '../components/Navbar';
import { CartDrawer, QuickView, Toasts, TrackFloat } from '../components/Overlays';
import { AnnouncementBar, EditorialStory, Faq, FeatureBanner, Footer, Looks, MobileBar, Process } from '../components/Sections';
import Shop from '../components/Shop';

export default function Home() {
  return (
    <div className="storefront editorial-storefront min-h-screen">
      <AnnouncementBar />
      <Navbar />
      <Hero />
      <FeatureBanner />
      <EditorialStory />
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
