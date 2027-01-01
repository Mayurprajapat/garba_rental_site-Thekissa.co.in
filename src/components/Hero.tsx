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
  const image = hero.imgs?.[1] || hero.imgs?.[0] || DEFAULT_CONTENT.hero.imgs[0];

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
      <section id="top" className="store-hero grain">
        <div className="store-hero-layout">
          <div className="store-hero-content">
            <p className="store-hero-kicker"><span>[ 01 ]</span> THEKISSA.CO · THE FESTIVE EDIT</p>
            <h1 className="tighten-xl">
              {hero.titleA}<br />
              <em>{hero.titleB}</em>
            </h1>
            <p className="store-hero-subtitle">{hero.subtitle}</p>
            <a className="store-hero-button" href="#shop">
              EXPLORE THE COLLECTION <ArrowRight size={16} />
            </a>
            <div className="store-hero-benefits">
              <span><ShieldCheck size={16} /> Thoughtfully selected</span>
              <span><Truck size={17} /> Delivery across India</span>
              <span><ShieldCheck size={16} /> Secure payments</span>
            </div>
          </div>
          <figure className="store-hero-frame hardshadow">
            <ManagedImage src={image} alt="A festive look from TheKissa's clothing collection" fit="cover" fetchPriority="high" className="store-hero-image" />
            <figcaption><span>THEKISSA EDIT</span><span>FROM {hero.minPrice} <ArrowRight size={13} /></span></figcaption>
          </figure>
        </div>
        <span className="store-hero-caption">A little tradition. A lot of movement.</span>
      </section>
      <CategoryRail categories={categories} />
      <div className="store-marquee" aria-label="TheKissa festive collection">
        <div className="store-marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <span className="store-marquee-group" key={copy}>
              <span>MADE TO MOVE</span><i>✳</i><span>THE FESTIVE EDIT</span><i>✳</i>
              <span>GARBA NIGHTS</span><i>✳</i><span>RENT OR OWN</span><i>✳</i>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
