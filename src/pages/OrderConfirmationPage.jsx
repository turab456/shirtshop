import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, PackageCheck } from 'lucide-react';
import { formatPrice } from '../data/products';
import styles from './OrderConfirmationPage.module.css';

const ORDERS_STORAGE_KEY = 'tss_orders_v1';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const order = useMemo(() => {
    if (location.state?.order) return location.state.order;
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.find((o) => o.id === orderId) || null : null;
    } catch {
      return null;
    }
  }, [location.state, orderId]);

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <Link to="/" className={styles.brand}>
          THE SHIRT SHOP
        </Link>
      </header>

      <div className={styles.container}>
        <div className={styles.statusHeader}>
          <CheckCircle2 size={44} strokeWidth={1.6} className={styles.checkIcon} />
          <span className={styles.orderTag}>Order #{orderId}</span>
          <h1 className={styles.title}>Thank you for your order</h1>
          <p className={styles.subtitle}>
            Your order is confirmed and will be dispatched within 24–48 hours.
          </p>
        </div>

        {order && (
          <div className={styles.card}>
            <div className={styles.metaGrid}>
              <div>
                <span className={styles.metaLabel}>Deliver To</span>
                <p className={styles.metaVal}>{order.shippingAddress.fullName}</p>
                <p className={styles.metaSub}>
                  {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state} – {order.shippingAddress.pincode}
                </p>
                <p className={styles.metaSub}>{order.shippingAddress.phone}</p>
              </div>
              <div>
                <span className={styles.metaLabel}>Estimated Delivery</span>
                <p className={styles.metaVal}>3 – 5 Business Days</p>
                <p className={styles.metaSub}>
                  Payment: {order.paymentMethod.toUpperCase()}
                </p>
              </div>
            </div>

            <div className={styles.divider} />

            <ul className={styles.itemList}>
              {order.items.map((item) => (
                <li key={`${item.id}-${item.size}`} className={styles.itemRow}>
                  <img src={item.image} alt={item.name} className={styles.thumb} />
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName}>{item.name}</p>
                    <p className={styles.itemMeta}>
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className={styles.itemPrice}>
                    {formatPrice(item.price * item.quantity, item.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className={styles.totalRow}>
              <span>Total Paid / Payable</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          <Link to="/" className={styles.homeBtn}>
            <PackageCheck size={16} strokeWidth={1.8} />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
