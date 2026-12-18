import { forwardRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, ShoppingCart } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { IconButton } from '../common/IconButton';
import styles from './Header.module.css';

export const Header = forwardRef(function Header(
  { isMenuOpen, onOpenMenu, enableScrollFix = false, forceSolid = false },
  ref
) {
  const { totalItems, openCart, isCartOpen } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (!enableScrollFix) return undefined;

    const handleScroll = () => {
      const collectionEl = document.getElementById('collection');
      if (collectionEl) {
        const rect = collectionEl.getBoundingClientRect();
        setIsScrolled(rect.top <= 96);
      } else {
        setIsScrolled(window.scrollY > window.innerHeight * 0.75);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [enableScrollFix]);

  const showSolidBar = forceSolid || (enableScrollFix && isScrolled);

  return (
    <header
      ref={ref}
      className={`${styles.header} ${showSolidBar ? styles.scrolled : ''} ${
        forceSolid ? styles.stickySolid : ''
      }`}
    >
      <div className={styles.left}>
        <IconButton
          label="Open navigation menu"
          onClick={onOpenMenu}
          ariaExpanded={isMenuOpen}
          ariaControls="site-menu-overlay"
          className={styles.navIcon}
        >
          <Menu size={22} strokeWidth={1.6} aria-hidden="true" />
        </IconButton>
      </div>

      <Link to="/" className={styles.brand} aria-label="THE SHIRT SHOP Home">
        THE SHIRT SHOP
      </Link>

      <div className={styles.right}>
        <IconButton
          label={`Open shopping cart, ${totalItems} ${totalItems === 1 ? 'item' : 'items'}`}
          onClick={openCart}
          badgeCount={totalItems}
          ariaExpanded={isCartOpen}
          ariaControls="site-cart-drawer"
          className={styles.navIcon}
        >
          <ShoppingCart size={21} strokeWidth={1.6} aria-hidden="true" />
        </IconButton>
      </div>
    </header>
  );
});
