import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/navigation/Header';
import { Footer } from '../components/navigation/Footer';
import { MenuOverlay } from '../components/navigation/MenuOverlay';
import styles from './AboutPage.module.css';

export function AboutPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <>
      <div className={styles.page}>
        <Header
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
          forceSolid
        />

        <article className={styles.container}>
          <span className={styles.eyebrow}>Our Story</span>
          <h1 className={styles.title}>THE SHIRT SHOP</h1>
          <p className={styles.lead}>
            Built around one focus: refined menswear essentials engineered with
            combed cotton piqué, structured collars, and timeless silhouettes.
          </p>

          <div className={styles.grid}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Fabric First</h2>
              <p className={styles.cardText}>
                Every polo and rugby knit is crafted from breathable long-staple
                cotton selected for colour depth and everyday durability.
              </p>
            </div>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Tailored Proportion</h2>
              <p className={styles.cardText}>
                Balanced shoulder seams, clean plackets, and ribbed cuffs designed
                to hold their shape wear after wear.
              </p>
            </div>
          </div>

          <Link to="/" className={styles.cta}>
            Explore the Collection
          </Link>
        </article>
      </div>

      <Footer />
      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
