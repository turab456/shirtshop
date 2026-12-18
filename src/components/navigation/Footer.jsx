import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brandCol}>
          <Link to="/" className={styles.brand}>
            THE SHIRT SHOP
          </Link>
          <p className={styles.tagline}>
            Refined menswear essentials crafted from combed cotton piqué and heavyweight rugby knit.
          </p>
        </div>

        <div className={styles.linksGrid}>
          <div className={styles.linkCol}>
            <h3 className={styles.colTitle}>Shop</h3>
            <Link to="/collection/new-collection">New Collection</Link>
            <Link to="/collection/polos">Polos</Link>
            <Link to="/collection/knitwear">Knitwear</Link>
            <Link to="/collection/shirts">Shirts</Link>
          </div>

          <div className={styles.linkCol}>
            <h3 className={styles.colTitle}>Customer Care</h3>
            <Link to="/account">My Account</Link>
            <Link to="/account?tab=orders">My Orders</Link>
            <Link to="/shipping-returns">Shipping & Returns</Link>
            <Link to="/about">About Us</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span>© {CURRENT_YEAR} THE SHIRT SHOP. All rights reserved.</span>
      </div>
    </footer>
  );
}
