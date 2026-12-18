import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, ChevronLeft, CreditCard, Lock, Smartphone, Tag } from 'lucide-react';
import { formatPrice } from '../data/products';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { createOrderApi, validateCouponApi } from '../services/api';
import styles from './CheckoutPage.module.css';

const ORDERS_STORAGE_KEY = 'tss_orders_v1';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    fetch('/api/auth/addresses', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.addresses)) {
          setSavedAddresses(data.addresses);
          const def = data.addresses.find((a) => a.is_default) || data.addresses[0];
          if (def) {
            setForm((prev) => ({
              ...prev,
              fullName: def.full_name || prev.fullName,
              phone: def.phone || prev.phone,
              address: def.address_line || prev.address,
              city: def.city || prev.city,
              state: def.state || prev.state,
              pincode: def.pincode || prev.pincode,
            }));
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token]);

  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const res = await validateCouponApi(code, subtotal);
      setAppliedCoupon(res.code);
      setDiscountAmount(res.discountAmount);
      setCouponMsg(`${res.code} applied (−${formatPrice(res.discountAmount)})`);
    } catch (err) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponMsg(err.message || 'Invalid code.');
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Enter your full name';
    if (!/^\d{10}$/.test(form.phone.trim())) next.phone = 'Enter a 10-digit mobile number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email';
    if (!form.address.trim()) next.address = 'Enter your street address';
    if (!form.city.trim()) next.city = 'Enter city';
    if (!form.state.trim()) next.state = 'Enter state';
    if (!/^\d{6}$/.test(form.pincode.trim())) next.pincode = 'Enter a 6-digit pincode';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    if (items.length === 0 || !validate() || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    try {
      const orderRecord = await createOrderApi({
        items,
        shippingAddress: form,
        paymentMethod,
        couponCode: appliedCoupon,
      });

      try {
        const existingRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : [];
        const updated = Array.isArray(existing) ? [orderRecord, ...existing] : [orderRecord];
        window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage write failure
      }

      clearCart();
      navigate(`/order/${orderRecord.id}`, { state: { order: orderRecord } });
    } catch (err) {
      setSubmitError(err.message || 'Could not place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className={styles.page}>
        <header className={styles.topBar}>
          <Link to="/" className={styles.backBtn} aria-label="Back to shop">
            <ChevronLeft size={20} strokeWidth={1.8} />
            <span>Shop</span>
          </Link>
          <span className={styles.brand}>THE SHIRT SHOP</span>
          <span className={styles.secureTag}>
            <Lock size={14} strokeWidth={1.8} />
            <span>Checkout</span>
          </span>
        </header>

        <div className={styles.emptyBox}>
          <h1 className={styles.emptyTitle}>Your bag is empty</h1>
          <p className={styles.emptyText}>Add a product before proceeding to checkout.</p>
          <Link to="/" className={styles.continueBtn}>
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ChevronLeft size={20} strokeWidth={1.8} />
          <span>Back</span>
        </button>
        <Link to="/" className={styles.brand}>
          THE SHIRT SHOP
        </Link>
        <span className={styles.secureTag}>
          <Lock size={14} strokeWidth={1.8} />
          <span>Secure</span>
        </span>
      </header>

      <form className={styles.layout} onSubmit={handlePlaceOrder} noValidate>
        <div className={styles.formColumn}>
          <section className={styles.card}>
            <div className={styles.addrTitleRow}>
              <h1 className={styles.sectionTitle}>Delivery Address</h1>
              {!user && (
                <Link to="/login?redirect=/checkout" className={styles.signInHint}>
                  Already have an account? Sign in
                </Link>
              )}
            </div>

            {savedAddresses.length > 0 && (
              <div className={styles.savedAddrRow}>
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    className={styles.savedAddrBtn}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        fullName: addr.full_name,
                        phone: addr.phone,
                        address: addr.address_line,
                        city: addr.city,
                        state: addr.state,
                        pincode: addr.pincode,
                      }))
                    }
                  >
                    <strong>{addr.label}</strong>
                    <span>
                      {addr.address_line}, {addr.city}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className={styles.fieldGrid}>
              <div className={styles.fieldFull}>
                <label className={styles.label} htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  className={styles.input}
                  value={form.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="Aarav Sharma"
                />
                {errors.fullName && <span className={styles.error}>{errors.fullName}</span>}
              </div>

              <div>
                <label className={styles.label} htmlFor="phone">Mobile Number</label>
                <input
                  id="phone"
                  type="tel"
                  className={styles.input}
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder="9876543210"
                />
                {errors.phone && <span className={styles.error}>{errors.phone}</span>}
              </div>

              <div>
                <label className={styles.label} htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  className={styles.input}
                  value={form.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  placeholder="aarav@example.com"
                />
                {errors.email && <span className={styles.error}>{errors.email}</span>}
              </div>

              <div className={styles.fieldFull}>
                <label className={styles.label} htmlFor="address">Address (House No, Street, Area)</label>
                <input
                  id="address"
                  type="text"
                  className={styles.input}
                  value={form.address}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  placeholder="42 Indiranagar 100 Feet Road"
                />
                {errors.address && <span className={styles.error}>{errors.address}</span>}
              </div>

              <div>
                <label className={styles.label} htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  className={styles.input}
                  value={form.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  placeholder="Bengaluru"
                />
                {errors.city && <span className={styles.error}>{errors.city}</span>}
              </div>

              <div>
                <label className={styles.label} htmlFor="state">State</label>
                <input
                  id="state"
                  type="text"
                  className={styles.input}
                  value={form.state}
                  onChange={(e) => handleFieldChange('state', e.target.value)}
                  placeholder="Karnataka"
                />
                {errors.state && <span className={styles.error}>{errors.state}</span>}
              </div>

              <div>
                <label className={styles.label} htmlFor="pincode">Pincode</label>
                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  className={styles.input}
                  value={form.pincode}
                  onChange={(e) => handleFieldChange('pincode', e.target.value)}
                  placeholder="560038"
                />
                {errors.pincode && <span className={styles.error}>{errors.pincode}</span>}
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Payment Method</h2>
            <div className={styles.paymentList} role="radiogroup" aria-label="Payment method">
              <label
                className={`${styles.paymentOption} ${
                  paymentMethod === 'cod' ? styles.paymentActive : ''
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <Banknote size={18} strokeWidth={1.7} />
                <div>
                  <span className={styles.payTitle}>Cash on Delivery (COD)</span>
                  <span className={styles.paySub}>Pay in cash or UPI upon delivery</span>
                </div>
              </label>

              <label
                className={`${styles.paymentOption} ${
                  paymentMethod === 'upi' ? styles.paymentActive : ''
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                />
                <Smartphone size={18} strokeWidth={1.7} />
                <div>
                  <span className={styles.payTitle}>UPI (GPay / PhonePe / Paytm)</span>
                  <span className={styles.paySub}>Gateway connected in backend phase</span>
                </div>
              </label>

              <label
                className={`${styles.paymentOption} ${
                  paymentMethod === 'card' ? styles.paymentActive : ''
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                />
                <CreditCard size={18} strokeWidth={1.7} />
                <div>
                  <span className={styles.payTitle}>Credit / Debit Card</span>
                  <span className={styles.paySub}>Visa, Mastercard, RuPay</span>
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className={styles.summaryColumn}>
          <div className={styles.summaryCard}>
            <h2 className={styles.sectionTitle}>Order Summary</h2>

            <ul className={styles.itemList}>
              {items.map((item) => (
                <li key={`${item.id}-${item.size}`} className={styles.summaryItem}>
                  <div className={styles.thumbWrap}>
                    <img src={item.image} alt={item.name} className={styles.thumb} />
                  </div>
                  <div className={styles.itemText}>
                    <p className={styles.itemName}>{item.name}</p>
                    <p className={styles.itemMeta}>
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className={styles.itemTotal}>
                    {formatPrice(item.price * item.quantity, item.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className={styles.couponBox}>
              <div className={styles.couponRow}>
                <div className={styles.couponInputWrap}>
                  <Tag size={14} strokeWidth={1.8} className={styles.couponIcon} />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (try SHIRT10)"
                    className={styles.couponInput}
                    aria-label="Promo code"
                  />
                </div>
                <button
                  type="button"
                  className={styles.applyBtn}
                  onClick={handleApplyCoupon}
                >
                  Apply
                </button>
              </div>
              {couponMsg && <p className={styles.couponMsg}>{couponMsg}</p>}
            </div>

            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className={`${styles.totalRow} ${styles.discountRow}`}>
                  <span>Discount ({appliedCoupon})</span>
                  <span>−{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className={styles.totalRow}>
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}</span>
              </div>
              <div className={`${styles.totalRow} ${styles.grandRow}`}>
                <span>Total (incl. taxes)</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {submitError && <p className={styles.error}>{submitError}</p>}

            <button
              type="submit"
              className={styles.placeOrderBtn}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Placing Order...'
                : `Place Order · ${formatPrice(grandTotal)}`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
