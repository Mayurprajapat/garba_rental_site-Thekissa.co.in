import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCategories, categoriesEvent, type ShopCategory } from '../lib/categories';
import { DEFAULT_CONTENT, getSiteContent, useSiteVersion } from '../lib/siteContent';
import { useStore } from '../store/useStore';
import ManagedImage from './ManagedImage';

function CategoryRail({ categories }: { categories: ShopCategory[] }) {
  const setActiveCat = useStore((state) => state.setActiveCat);
  const setOutfitCollection = useStore((state) => state.setOutfitCollection);
  const setSearch = useStore((state) => state.setSearch);
  const setWishOnly = useStore((state) => state.setWishOnly);

  const selectCategory = (category: ShopCategory) => {
    setOutfitCollection('all');
    setActiveCat({
      id: category.id,
      label: category.label,
      kind: category.kind,
      query: category.query,
      cats: category.cats,
    });
    setSearch('');
    setWishOnly(false);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!categories.length) return null;

  return (
    <section className="store-category-rail" aria-label="Shop by category">
      <div className="store-category-grid">
        {categories.slice(0, 5).map((category) => (
          <button key={category.id} type="button" onClick={() => selectCategory(category)} className="store-category-card">
            <ManagedImage src={category.img} alt="" fit="cover" loading="lazy" className="store-category-image" />
            <span className="store-category-shade" />
            <span className="store-category-copy">
              <strong>{category.label}</strong>
              <small>SHOP NOW <ArrowRight size={11} /></small>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Hero() {
  useSiteVersion();
  const [categories, setCategories] = useState<ShopCategory[]>(() => getCategories());
  const hero = getSiteContent().hero;
  const image = hero.imgs?.[0] || DEFAULT_CONTENT.hero.imgs[0];

  useEffect(() => {
    const refresh = () => setCategories(getCategories());
    const eventName = categoriesEvent();
    window.addEventListener(eventName, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(eventName, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <>
      <section id="top" className="store-hero bg-noir text-lime-500">
        <ManagedImage src={image} alt="" fit="cover" fetchPriority="high" className="store-hero-image" />
        <div className="store-hero-shade absolute inset-0 bg-[gradient_webkit] from-noir via-noir to-noir" />
        <div className="store-hero-content relative z-10">
          <p className="store-hero-kicker luxury-text uppercase tracking-widest">THEKISSA.CO · THE ACID LIME EDIT</p>
          <h1 className="luxury-text-3xl lg:text-5xl font-display-bold mt-4 mb-3">
            FESTIVE STYLE.<br /><em className="text-lime-500">MADE TO MOVE.</em>
          </h1>
          <p className="store-hero-subtitle text-lime-100 max-w-xl">{hero.subtitle}</p>
          <a className="store-hero-button inline-block px-6 py-3 bg-lime-500 text-noir font-medium rounded-lg hover:bg-lime-400 transition-colors" href="#shop">
            SHOP NEW ARRIVALS <ArrowRight size={15} />
          </a>
          <div className="store-hero-benefits grid grid-cols-3 gap-4 mt-6">
            <span><ShieldCheck size={18} className="text-lime-100" /> Thoughtfully selected</span>
            <span><Truck size={19} className="text-lime-100" /> Delivery across India</span>
            <span><ShieldCheck size={18} className="text-lime-100" /> Secure payments</span>
          </div>
        </div>
        <span className="store-hero-caption relative luxury-text">A little tradition. A lot of movement.</span>
      </section>
      <CategoryRail categories={categories} />
    </>
  );
}
