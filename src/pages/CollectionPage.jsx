import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { Header } from '../components/navigation/Header';
import { Footer } from '../components/navigation/Footer';
import { MenuOverlay } from '../components/navigation/MenuOverlay';
import { CollectionSection } from '../sections/collection/CollectionSection';
import styles from './CollectionPage.module.css';

const CATEGORY_MAP = {
  'new-collection': { label: 'New Collection', filter: (p) => p.isNew },
  polos: { label: 'Polos', filter: (p) => p.category.toLowerCase() === 'polos' },
  knitwear: {
    label: 'Knitwear',
    filter: (p) => p.category.toLowerCase() === 'knitwear',
  },
  shirts: { label: 'Shirts', filter: (p) => p.category.toLowerCase() === 'shirts' },
};

export function CollectionPage() {
  const { category = 'new-collection' } = useParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const products = useProducts();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [category]);

  const normalizedCat = category.toLowerCase();
  const config = CATEGORY_MAP[normalizedCat] || {
    label: category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    filter: (p) =>
      p.categorySlug?.toLowerCase() === normalizedCat ||
      p.category?.toLowerCase() === normalizedCat,
  };

  const matchedProducts = products.filter(config.filter);

  return (
    <>
      <div className={styles.page}>
        <Header
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
          forceSolid
        />

        <div className={styles.banner}>
          <div className={styles.bannerInner}>
            <span className={styles.breadcrumb}>
              <Link to="/">Home</Link> / {config.label}
            </span>
            <h1 className={styles.title}>{config.label}</h1>
          </div>
        </div>

        {matchedProducts.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Coming Soon</p>
            <p className={styles.emptyText}>
              New {config.label.toLowerCase()} pieces are arriving shortly.
            </p>
            <Link to="/collection/new-collection" className={styles.browseBtn}>
              Browse New Collection
            </Link>
          </div>
        ) : (
          <CollectionSection products={matchedProducts} />
        )}
      </div>

      <Footer />
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
