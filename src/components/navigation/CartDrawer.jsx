import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatPrice } from '../../data/products';
import { useCart } from '../../hooks/useCart';
import styles from './CartDrawer.module.css';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    isCartOpen,
    totalItems,
    subtotal,
    updateQuantity,
    removeFromCart,
    closeCart,
  } = useCart();

  useEffect(() => {
    if (!isCartOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const handleProceedToCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className={styles.backdrop} onClick={closeCart}>
      <aside
        id="site-cart-drawer"
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>Your Bag</h2>
            <span className={styles.count}>
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={closeCart}
            aria-label="Close shopping cart"
          >
            <X size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <ShoppingBag
                size={34}
                strokeWidth={1.4}
                className={styles.emptyIcon}
                aria-hidden="true"
              />
              <p className={styles.emptyTitle}>Your bag is empty</p>
              <p className={styles.emptyText}>
                Add a polo or knitwear piece to get started.
              </p>
            </div>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <li key={`${item.id}-${item.size}`} className={styles.item}>
                  <div className={styles.thumbWrap}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className={styles.thumb}
                    />
                  </div>

                  <div className={styles.itemInfo}>
                    <div className={styles.itemHeader}>
                      <h3 className={styles.itemName}>{item.name}</h3>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeFromCart(item.id, item.size)}
                        aria-label={`Remove ${item.name} size ${item.size}`}
                      >
                        <Trash2 size={15} strokeWidth={1.7} aria-hidden="true" />
                      </button>
                    </div>

                    <p className={styles.itemMeta}>Size: {item.size}</p>

                    <div className={styles.itemFooter}>
                      <div className={styles.qtyControl}>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateQuantity(item.id, item.size, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus size={13} strokeWidth={2} aria-hidden="true" />
                        </button>
                        <span className={styles.qtyValue}>{item.quantity}</span>
                        <button
                          type="button"
                          className={styles.qtyBtn}
                          onClick={() => updateQuantity(item.id, item.size, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus size={13} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      <span className={styles.itemPrice}>
                        {formatPrice(item.price * item.quantity, item.currency)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.footer}>
          <div className={styles.subtotalRow}>
            <span className={styles.subtotalLabel}>Subtotal</span>
            <span className={styles.subtotalValue}>{formatPrice(subtotal)}</span>
          </div>
          <button
            type="button"
            className={styles.checkoutBtn}
            disabled={items.length === 0}
            onClick={handleProceedToCheckout}
          >
            Proceed to Checkout
          </button>
        </div>
      </aside>
    </div>
  );
}
