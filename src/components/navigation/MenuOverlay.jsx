import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import gsap from 'gsap';
import { NAV_LINKS } from '../../data/products';
import { prefersReducedMotion } from '../../utils/animations';
import { IconButton } from '../common/IconButton';
import styles from './MenuOverlay.module.css';

export function MenuOverlay({ isOpen, onClose }) {
  const overlayRef = useRef(null);
  const linksRef = useRef([]);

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

      <nav className={styles.nav} aria-label="Main categories">
        <ul className={styles.linkList}>
          {NAV_LINKS.map((link, index) => (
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

      <div className={styles.footer}>
        <p className={styles.tagline}>Autumn / Winter Campaign — Editorial Menswear</p>
      </div>
    </div>
  );
}
