import { useEffect, useState } from 'react';
import { Header } from '../components/navigation/Header';
import { MenuOverlay } from '../components/navigation/MenuOverlay';
import { Footer } from '../components/navigation/Footer';
import styles from './PolicyPage.module.css';

const POLICIES = {
  'shipping-returns': {
    title: 'Shipping & Returns',
    sections: [
      {
        heading: 'Shipping',
        body: 'Orders above ₹999 ship free across India. Standard delivery takes 3–5 business days from dispatch.',
      },
      {
        heading: '10-Day Returns & Exchanges',
        body: 'Unworn garments with original tags can be returned or exchanged within 10 days of delivery with complimentary pickup.',
      },
      {
        heading: 'Cash on Delivery',
        body: 'COD is available on eligible pincodes at checkout.',
      },
    ],
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the contact and shipping details needed to process and deliver your order.',
      },
      {
        heading: 'Local Storage',
        body: 'Your shopping bag, saved items, and order previews are stored locally in your browser until backend accounts are connected.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      {
        heading: 'Pricing & Availability',
        body: 'All listed prices are inclusive of applicable taxes. Product availability is subject to stock.',
      },
      {
        heading: 'Order Acceptance',
        body: 'Orders placed through THE SHIRT SHOP are confirmed once verified for dispatch.',
      },
    ],
  },
};

export function PolicyPage({ type = 'shipping-returns' }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const policy = POLICIES[type] || POLICIES['shipping-returns'];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [type]);

  return (
    <>
      <div className={styles.page}>
        <Header
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
          forceSolid
        />

        <article className={styles.container}>
          <h1 className={styles.title}>{policy.title}</h1>
          <div className={styles.sections}>
            {policy.sections.map((sec) => (
              <section key={sec.heading} className={styles.section}>
                <h2 className={styles.heading}>{sec.heading}</h2>
                <p className={styles.body}>{sec.body}</p>
              </section>
            ))}
          </div>
        </article>

        <Footer />
      </div>

      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
