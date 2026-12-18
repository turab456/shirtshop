import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import gsap from 'gsap';
import { formatPrice } from '../../data/products';
import { useAuth } from '../../hooks/useAuth';
import { useCategories } from '../../hooks/useCategories';
import { useProducts } from '../../hooks/useProducts';
import { prefersReducedMotion } from '../../utils/animations';
import { IconButton } from '../common/IconButton';
import styles from './MenuOverlay.module.css';

export function MenuOverlay({ isOpen, onClose }) {
  const { user } = useAuth();
  const categories = useCategories();
  const products = useProducts();
  const overlayRef = useRef(null);
  const linksRef = useRef([]);

  const menuLinks = [
    { label: 'New Collection', href: '/collection/new-collection' },
    ...categories
      .filter((c) => c.show_in_menu !== false)
      .map((c) => ({ label: c.name, href: `/collection/${c.slug}` })),
    { label: 'About', href: '/about' },
    {
      label: user ? 'My Account' : 'Sign In',
      href: user ? '/account' : '/login',
    },
    ...(user ? [{ label: 'My Orders', href: '/account?tab=orders' }] : []),
  ];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    if (!prefersReducedMotion() && overlayRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          overlayRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
        gsap.fromTo(
          linksRef.current.filter(Boolean),
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.055,
            ease: 'power3.out',
            delay: 0.06,
          }
        );
      }, overlayRef);

      return () => {
        ctx.revert();
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      id="site-menu-overlay"
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div className={styles.topBar}>
        <span className={styles.brandLabel}>THE SHIRT SHOP</span>
        <IconButton label="Close navigation menu" onClick={onClose}>
          <X size={24} strokeWidth={1.6} aria-hidden="true" />
        </IconButton>
      </div>

      <div className={styles.scrollArea}>
        <nav className={styles.nav} aria-label="Main categories">
          <ul className={styles.linkList}>
            {menuLinks.map((link, index) => (
              <li
                key={link.label}
                ref={(el) => {
                  linksRef.current[index] = el;
                }}
                className={styles.linkItem}
              >
                <Link
                  to={link.href}
                  className={styles.link}
                  onClick={onClose}
                >
                  <span className={styles.index}>0{index + 1}</span>
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.featuredSection}>
          <span className={styles.featuredEyebrow}>Featured Pieces</span>
          <div className={styles.featuredGrid}>
            {products.slice(0, 2).map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                className={styles.featuredCard}
                onClick={onClose}
              >
                <div className={styles.featuredImgWrap}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className={styles.featuredImg}
                  />
                </div>
                <span className={styles.featuredName}>{item.name}</span>
                <span className={styles.featuredPrice}>
                  {formatPrice(item.price, item.currency)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <Link to="/shipping-returns" className={styles.footerLink} onClick={onClose}>
          Shipping & Returns
        </Link>
        <Link to="/about" className={styles.footerLink} onClick={onClose}>
          Contact & Store Info
        </Link>
      </div>
    </div>
  );
}
