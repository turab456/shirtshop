import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LogOut,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { formatPrice } from '../data/products';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { Footer } from '../components/navigation/Footer';
import { Header } from '../components/navigation/Header';
import { MenuOverlay } from '../components/navigation/MenuOverlay';
import styles from './AccountPage.module.css';

const ORDER_STEPS = ['Order Placed', 'Packed', 'Shipped', 'Delivered'];

export function AccountPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'orders';

  const { user, token, loading, updateProfile, logout } = useAuth();
  const { addToCart, openCart } = useCart();

  const [activeTab, setActiveTab] = useState(
    ['profile', 'addresses', 'orders'].includes(initialTab) ? initialTab : 'orders'
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Profile & Password
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  // Addresses
  const [addresses, setAddresses] = useState([]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [addrError, setAddrError] = useState('');

  // Orders
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/account');
    }
  }, [loading, user, navigate]);

  const loadAddresses = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/addresses', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (Array.isArray(data.addresses)) setAddresses(data.addresses);
    } catch {
      // Ignore network error
    }
  }, [token]);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/auth/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (Array.isArray(data.orders)) setOrders(data.orders);
    } catch {
      // Ignore network error
    }
  }, [token]);

  useEffect(() => {
    if (!token) return undefined;
    const timer = setTimeout(() => {
      void loadAddresses();
      void loadOrders();
    }, 0);
    return () => clearTimeout(timer);
  }, [token, loadAddresses, loadOrders]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    await updateProfile({
      fullName: fullName || user.fullName,
      phone: phone || user.phone,
    });
    setSavedMsg('Profile details updated.');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordErr('');
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update password');
      setCurrentPassword('');
      setNewPassword('');
      setPasswordMsg('Password updated successfully.');
    } catch (err) {
      setPasswordErr(err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrError('');
    try {
      const res = await fetch('/api/auth/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...addrForm,
          fullName: addrForm.fullName || user.fullName,
          phone: addrForm.phone || user.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save address');
      setShowAddAddress(false);
      setAddrForm({
        label: 'Home',
        fullName: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: false,
      });
      void loadAddresses();
    } catch (err) {
      setAddrError(err.message);
    }
  };

  const handleSetDefaultAddress = async (id) => {
    await fetch(`/api/auth/addresses/${id}/default`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    void loadAddresses();
  };

  const handleDeleteAddress = async (id) => {
    await fetch(`/api/auth/addresses/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    void loadAddresses();
  };

  const handleCancelOrder = async (orderNumber) => {
    const res = await fetch(`/api/auth/orders/${orderNumber}/cancel`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) void loadOrders();
  };

  const handleBuyAgain = (items) => {
    items.forEach((item) => {
      for (let i = 0; i < item.quantity; i += 1) {
        addToCart(
          {
            id: item.id,
            name: item.name,
            price: item.price,
            currency: item.currency || '₹',
            image: item.image,
          },
          item.size
        );
      }
    });
    openCart();
  };

  if (!user) return null;

  return (
    <>
      <div className={styles.page}>
        <Header
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
          forceSolid
        />

        <div className={styles.container}>
          <div className={styles.headerRow}>
            <div>
              <span className={styles.eyebrow}>Member Account</span>
              <h1 className={styles.title}>{user.fullName}</h1>
              <p className={styles.email}>{user.email}</p>
            </div>
            <button
              type="button"
              className={styles.logoutBtn}
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>

          <div className={styles.tabsBar} role="tablist" aria-label="Account sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'orders'}
              className={`${styles.tabBtn} ${
                activeTab === 'orders' ? styles.tabActive : ''
              }`}
              onClick={() => switchTab('orders')}
            >
              <Package size={15} />
              <span>Orders ({orders.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'addresses'}
              className={`${styles.tabBtn} ${
                activeTab === 'addresses' ? styles.tabActive : ''
              }`}
              onClick={() => switchTab('addresses')}
            >
              <MapPin size={15} />
              <span>Addresses ({addresses.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`${styles.tabBtn} ${
                activeTab === 'profile' ? styles.tabActive : ''
              }`}
              onClick={() => switchTab('profile')}
            >
              <User size={15} />
              <span>Profile</span>
            </button>
          </div>

          {/* MY ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className={styles.ordersStack}>
              {orders.length === 0 ? (
                <div className={styles.emptyCard}>
                  <Package size={32} strokeWidth={1.4} />
                  <h2>No orders yet</h2>
                  <p>When you place an order, you can track and manage it here.</p>
                  <Link to="/" className={styles.primaryLink}>
                    Explore Collection
                  </Link>
                </div>
              ) : (
                orders.map((ord) => {
                  const isCancelled = ord.order_status === 'Cancelled';
                  const stepIdx = ORDER_STEPS.indexOf(ord.order_status);
                  const canCancel = ['Order Placed', 'Packed'].includes(
                    ord.order_status
                  );

                  return (
                    <article key={ord.id} className={styles.orderCard}>
                      <div className={styles.orderHeader}>
                        <div>
                          <Link
                            to={`/order/${ord.order_number}`}
                            className={styles.orderNum}
                          >
                            Order #{ord.order_number}
                          </Link>
                          <p className={styles.orderDate}>
                            Placed on{' '}
                            {new Date(ord.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}{' '}
                            · {String(ord.payment_method).toUpperCase()}
                          </p>
                        </div>

                        <div className={styles.orderTotalBlock}>
                          <span className={styles.orderTotal}>
                            {formatPrice(ord.total)}
                          </span>
                          <span
                            className={`${styles.statusPill} ${
                              isCancelled ? styles.statusCancelled : ''
                            }`}
                          >
                            {ord.order_status}
                          </span>
                        </div>
                      </div>

                      {!isCancelled && (
                        <div className={styles.timeline} aria-label="Order progress">
                          {ORDER_STEPS.map((step, idx) => {
                            const reached = idx <= (stepIdx === -1 ? 0 : stepIdx);
                            return (
                              <div
                                key={step}
                                className={`${styles.step} ${
                                  reached ? styles.stepReached : ''
                                }`}
                              >
                                <span className={styles.stepDot} />
                                <span className={styles.stepLabel}>{step}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <ul className={styles.orderItems}>
                        {(ord.items || []).map((item, idx) => (
                          <li key={`${item.id}-${idx}`} className={styles.orderItemRow}>
                            <Link
                              to={`/product/${item.id}`}
                              className={styles.itemThumbWrap}
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className={styles.itemThumb}
                              />
                            </Link>
                            <div className={styles.itemDetails}>
                              <Link
                                to={`/product/${item.id}`}
                                className={styles.itemName}
                              >
                                {item.name}
                              </Link>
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

                      <div className={styles.orderFooter}>
                        <button
                          type="button"
                          className={styles.secondaryBtn}
                          onClick={() => handleBuyAgain(ord.items || [])}
                        >
                          <RotateCcw size={14} />
                          <span>Buy Again</span>
                        </button>

                        {canCancel && (
                          <button
                            type="button"
                            className={styles.cancelOrderBtn}
                            onClick={() => handleCancelOrder(ord.order_number)}
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}

          {/* SAVED ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div className={styles.addressSection}>
              <div className={styles.addressTop}>
                <h2 className={styles.subHeading}>Delivery Addresses</h2>
                <button
                  type="button"
                  className={styles.saveBtn}
                  onClick={() => setShowAddAddress((prev) => !prev)}
                >
                  <Plus size={15} />
                  <span>{showAddAddress ? 'Close Form' : 'Add Address'}</span>
                </button>
              </div>

              {showAddAddress && (
                <form className={styles.card} onSubmit={handleAddAddress}>
                  <div className={styles.formGrid}>
                    <div>
                      <label className={styles.label}>Label</label>
                      <select
                        className={styles.input}
                        value={addrForm.label}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, label: e.target.value }))
                        }
                      >
                        <option value="Home">Home</option>
                        <option value="Work">Work</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className={styles.label}>Full Name</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={addrForm.fullName || user.fullName}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, fullName: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className={styles.label}>Mobile Number</label>
                      <input
                        type="tel"
                        className={styles.input}
                        value={addrForm.phone || user.phone}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, phone: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className={styles.label}>Pincode</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={addrForm.pincode}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, pincode: e.target.value }))
                        }
                        placeholder="560038"
                      />
                    </div>
                    <div className={styles.fullSpan}>
                      <label className={styles.label}>Street Address</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={addrForm.addressLine}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, addressLine: e.target.value }))
                        }
                        placeholder="42 Indiranagar 100 Feet Road"
                      />
                    </div>
                    <div>
                      <label className={styles.label}>City</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={addrForm.city}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, city: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label className={styles.label}>State</label>
                      <input
                        type="text"
                        className={styles.input}
                        value={addrForm.state}
                        onChange={(e) =>
                          setAddrForm((a) => ({ ...a, state: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  {addrError && <p className={styles.errMsg}>{addrError}</p>}
                  <button type="submit" className={styles.saveBtn}>
                    Save Address
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <div className={styles.emptyCard}>
                  <MapPin size={30} strokeWidth={1.4} />
                  <h2>No saved addresses</h2>
                  <p>Save your delivery address for one-click checkout.</p>
                </div>
              ) : (
                <div className={styles.addressGrid}>
                  {addresses.map((addr) => (
                    <div key={addr.id} className={styles.addressCard}>
                      <div className={styles.addressCardTop}>
                        <span className={styles.addressLabel}>{addr.label}</span>
                        {addr.is_default && (
                          <span className={styles.defaultBadge}>Default</span>
                        )}
                      </div>
                      <p className={styles.addrName}>{addr.full_name}</p>
                      <p className={styles.addrText}>
                        {addr.address_line}, {addr.city}, {addr.state} – {addr.pincode}
                      </p>
                      <p className={styles.addrText}>{addr.phone}</p>
                      <div className={styles.addressActions}>
                        {!addr.is_default && (
                          <button
                            type="button"
                            className={styles.textAction}
                            onClick={() => handleSetDefaultAddress(addr.id)}
                          >
                            Set as Default
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.deleteAddrBtn}
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Delete address"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROFILE & SECURITY TAB */}
          {activeTab === 'profile' && (
            <div className={styles.profileGrid}>
              <section className={styles.card}>
                <h2 className={styles.cardTitle}>Profile Details</h2>
                <form className={styles.form} onSubmit={handleSaveProfile}>
                  <div>
                    <label className={styles.label}>Full Name</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={fullName || user.fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className={styles.label}>Email</label>
                    <input
                      type="email"
                      className={styles.input}
                      value={user.email}
                      disabled
                    />
                  </div>
                  <div>
                    <label className={styles.label}>Mobile Number</label>
                    <input
                      type="tel"
                      className={styles.input}
                      value={phone || user.phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  {savedMsg && <p className={styles.savedMsg}>{savedMsg}</p>}
                  <button type="submit" className={styles.saveBtn}>
                    Save Profile
                  </button>
                </form>
              </section>

              <section className={styles.card}>
                <h2 className={styles.cardTitle}>
                  <ShieldCheck size={17} />
                  <span>Change Password</span>
                </h2>
                <form className={styles.form} onSubmit={handleChangePassword}>
                  <div>
                    <label className={styles.label}>Current Password</label>
                    <input
                      type="password"
                      className={styles.input}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className={styles.label}>New Password</label>
                    <input
                      type="password"
                      className={styles.input}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                    />
                  </div>
                  {passwordErr && <p className={styles.errMsg}>{passwordErr}</p>}
                  {passwordMsg && <p className={styles.savedMsg}>{passwordMsg}</p>}
                  <button type="submit" className={styles.saveBtn}>
                    Update Password
                  </button>
                </form>
              </section>
            </div>
          )}
        </div>

        <Footer />
      </div>

      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
