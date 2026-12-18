import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { formatPrice } from '../../data/products';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import styles from './WishlistDrawer.module.css';

export function WishlistDrawer() {
  const {
    wishlistProducts,
    totalSaved,
    isWishlistOpen,
    removeFromWishlist,
    closeWishlist,
  } = useWishlist();
  const { addToCart, openCart } = useCart();

  useEffect(() => {
    if (!isWishlistOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeWishlist();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isWishlistOpen, closeWishlist]);

  if (!isWishlistOpen) return null;

  const handleMoveToBag = (product) => {
    addToCart(product, product.defaultSize || product.sizes?.[0] || 'M');
    removeFromWishlist(product.id);
    closeWishlist();
    openCart();
  };

  return (
    <div className={styles.backdrop} onClick={closeWishlist}>
      <aside
        id="site-wishlist-drawer"
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Saved items"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>Saved</h2>
            <span className={styles.count}>
              {totalSaved} {totalSaved === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeWishlist}
            aria-label="Close saved items"
          >
            <X size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.body}>
          {wishlistProducts.length === 0 ? (
            <div className={styles.empty}>
              <Heart size={32} strokeWidth={1.4} className={styles.emptyIcon} aria-hidden="true" />
              <p className={styles.emptyTitle}>No saved items yet</p>
              <p className={styles.emptyText}>
                Tap the heart icon on any product to save it for later.
              </p>
            </div>
          ) : (
            <ul className={styles.list}>
              {wishlistProducts.map((item) => (
                <li key={item.id} className={styles.item}>
                  <Link
                    to={`/product/${item.id}`}
                    className={styles.thumbWrap}
                    onClick={closeWishlist}
                  >
                    <img src={item.image} alt={item.name} className={styles.thumb} />
                  </Link>

                  <div className={styles.itemInfo}>
                    <div className={styles.itemTop}>
                      <div>
                        <span className={styles.category}>{item.category}</span>
                        <h3 className={styles.itemName}>
                          <Link to={`/product/${item.id}`} onClick={closeWishlist}>
                            {item.name}
                          </Link>
                        </h3>
                      </div>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeFromWishlist(item.id)}
                        aria-label={`Remove ${item.name} from saved items`}
                      >
                        <Trash2 size={15} strokeWidth={1.7} aria-hidden="true" />
                      </button>
                    </div>

                    <div className={styles.itemBottom}>
                      <span className={styles.price}>
                        {formatPrice(item.price, item.currency)}
                      </span>
                      <button
                        type="button"
                        className={styles.moveBtn}
                        onClick={() => handleMoveToBag(item)}
                      >
                        <ShoppingCart size={13} strokeWidth={1.8} aria-hidden="true" />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
