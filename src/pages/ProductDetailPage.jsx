import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BadgeCheck,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { formatPrice } from '../data/products';
import { useCart } from '../hooks/useCart';
import { useProducts } from '../hooks/useProducts';
import { useWishlist } from '../hooks/useWishlist';
import { SizeGuideModal } from '../components/product/SizeGuideModal';
import styles from './ProductDetailPage.module.css';

export function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailContent key={id || 'default'} id={id} />;
}

function ProductDetailContent({ id }) {
  const navigate = useNavigate();
  const products = useProducts();
  const product = products.find((item) => item.id === id) || products[0];
  const frames = product.rotationFrames?.length
    ? product.rotationFrames
    : [product.image];

  const [activeFrame, setActiveFrame] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.defaultSize || product.sizes?.[0] || 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [showDescription, setShowDescription] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const { addToCart, totalItems, openCart } = useCart();
  const { isWishlisted: checkWishlisted, toggleWishlist } = useWishlist();
  const isWishlisted = checkWishlisted(product.id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = setTimeout(() => setJustAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i += 1) {
      addToCart(product, selectedSize);
    }
    setJustAdded(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          url: window.location.href,
        });
      } catch {
        // User cancelled share sheet
      }
    }
  };

  const otherProducts = products.filter((item) => item.id !== product.id);
  const ratingValue = (product.rating || 4.8).toFixed(2);

  return (
    <>
      <div className={styles.page}>
        {/* Sticky Top Bar */}
        <header className={styles.topBar}>
          <button
            type="button"
            className={styles.topIconBtn}
            onClick={() => navigate('/')}
            aria-label="Back to home"
          >
            <ChevronLeft size={22} strokeWidth={1.8} aria-hidden="true" />
          </button>

          <Link to="/" className={styles.brandTitle}>
            THE SHIRT SHOP
          </Link>

          <div className={styles.topActions}>
            <button
              type="button"
              className={styles.topIconBtn}
              onClick={openCart}
              aria-label={`Open cart, ${totalItems} items`}
            >
              <ShoppingCart size={20} strokeWidth={1.7} aria-hidden="true" />
              {totalItems > 0 && <span className={styles.cartBadge}>{totalItems}</span>}
            </button>
            <button
              type="button"
              className={styles.topIconBtn}
              onClick={handleShare}
              aria-label="Share product"
            >
              <Share2 size={19} strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className={styles.mainLayout}>
          {/* Left / Top: Multi-angle Gallery */}
          <div className={styles.galleryColumn}>
            <div className={styles.galleryStage}>
              <img
                src={frames[activeFrame]}
                alt={`${product.name} — view ${activeFrame + 1}`}
                className={styles.galleryImage}
              />

              {frames.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${styles.galleryArrow} ${styles.galleryArrowLeft}`}
                    onClick={() =>
                      setActiveFrame((prev) => (prev - 1 + frames.length) % frames.length)
                    }
                    aria-label="Previous angle"
                  >
                    <ChevronLeft size={18} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={`${styles.galleryArrow} ${styles.galleryArrowRight}`}
                    onClick={() => setActiveFrame((prev) => (prev + 1) % frames.length)}
                    aria-label="Next angle"
                  >
                    <ChevronRight size={18} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <span className={styles.frameCounter}>
                    {activeFrame + 1} / {frames.length}
                  </span>
                </>
              )}
            </div>

            {frames.length > 1 && (
              <div className={styles.thumbStrip}>
                {frames.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    className={`${styles.thumbBtn} ${
                      idx === activeFrame ? styles.thumbBtnActive : ''
                    }`}
                    onClick={() => setActiveFrame(idx)}
                    aria-label={`View angle ${idx + 1}`}
                  >
                    <img src={src} alt="" className={styles.thumbImg} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right / Bottom: Product Info & Details */}
          <div className={styles.infoColumn}>
            <div className={styles.priceBlock}>
              <span className={styles.price}>
                {formatPrice(product.price, product.currency)}
              </span>
              <span className={styles.taxNote}>Price inclusive of all taxes</span>
            </div>

            <div className={styles.titleRow}>
              <h1 className={styles.title}>{product.name}</h1>
              <div className={styles.ratingPill}>
                <Star size={13} fill="#F5A623" color="#F5A623" aria-hidden="true" />
                <span>
                  {product.rating || 4.8} ({product.reviews || 42})
                </span>
              </div>
            </div>

            {/* Color / Edition Switcher */}
            <div className={styles.sectionBlock}>
              <span className={styles.blockLabel}>
                Color: <strong>{product.color || product.category}</strong>
              </span>
              <div className={styles.variantRow}>
                {products.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className={`${styles.variantCard} ${
                      item.id === product.id ? styles.variantCardActive : ''
                    }`}
                    aria-label={item.name}
                  >
                    <img src={item.image} alt={item.name} className={styles.variantImg} />
                  </Link>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className={styles.sectionBlock}>
              <div className={styles.sizeHeader}>
                <span className={styles.blockLabel}>Size</span>
                <button
                  type="button"
                  className={styles.sizeGuide}
                  onClick={() => setIsSizeGuideOpen(true)}
                >
                  <Ruler size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className={styles.sizePills} role="radiogroup" aria-label="Select size">
                {product.sizes.map((size) => {
                  const isSelected = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`${styles.sizePill} ${
                        isSelected ? styles.sizePillActive : ''
                      }`}
                      onClick={() => setSelectedSize(size)}
                    >
                      <span>{size}</span>
                      {size === 'L' && (
                        <span className={styles.lowStock}>Almost sold out!</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className={styles.qtyRow}>
              <span className={styles.blockLabel}>Qty</span>
              <div className={styles.qtyControl}>
                <button
                  type="button"
                  className={styles.qtyBtn}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} strokeWidth={2} aria-hidden="true" />
                </button>
                <span className={styles.qtyVal}>{quantity}</span>
                <button
                  type="button"
                  className={styles.qtyBtn}
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Desktop Add to Cart CTA */}
            <div className={styles.desktopCtaRow}>
              <button
                type="button"
                className={`${styles.wishIconBtn} ${
                  isWishlisted ? styles.wishIconActive : ''
                }`}
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
              >
                <Heart
                  size={20}
                  strokeWidth={1.7}
                  fill={isWishlisted ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                className={styles.addToCartBtn}
                onClick={handleAddToCart}
              >
                {justAdded ? (
                  <>
                    <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                    <span>Added To Cart</span>
                  </>
                ) : (
                  <span>Add To Cart</span>
                )}
              </button>
            </div>

            {/* Trust Badges */}
            <div className={styles.trustGrid}>
              <div className={styles.trustItem}>
                <BadgeCheck size={22} strokeWidth={1.5} aria-hidden="true" />
                <span>Assured Quality</span>
              </div>
              <div className={styles.trustItem}>
                <RotateCcw size={22} strokeWidth={1.5} aria-hidden="true" />
                <span>Easy Returns</span>
              </div>
              <div className={styles.trustItem}>
                <Truck size={22} strokeWidth={1.5} aria-hidden="true" />
                <span>Free Shipping</span>
              </div>
            </div>

            {/* Delivery & Return Details */}
            <div className={styles.detailCard}>
              <h2 className={styles.subHeading}>Delivery & Return Details</h2>
              <div className={styles.policyRow}>
                <RotateCcw size={18} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <p className={styles.policyTitle}>10 day Return and Exchange</p>
                  <p className={styles.policySub}>Complimentary pickup on all orders</p>
                </div>
              </div>
              <div className={styles.policyRow}>
                <Banknote size={18} strokeWidth={1.6} aria-hidden="true" />
                <p className={styles.policyTitle}>Cash on Delivery Available</p>
              </div>
            </div>

            {/* Description Accordion */}
            <div className={styles.detailCard}>
              <button
                type="button"
                className={styles.accordionBtn}
                onClick={() => setShowDescription((prev) => !prev)}
                aria-expanded={showDescription}
              >
                <span className={styles.subHeading}>Description</span>
                <ChevronRight
                  size={16}
                  strokeWidth={1.8}
                  className={showDescription ? styles.chevronOpen : ''}
                  aria-hidden="true"
                />
              </button>
              {showDescription && (
                <p className={styles.descriptionText}>{product.description}</p>
              )}
            </div>

            {/* Reviews & Fit Summary */}
            <div className={styles.detailCard}>
              <div className={styles.reviewsHeader}>
                <h2 className={styles.subHeading}>
                  Reviews ({product.reviews || 42})
                </h2>
                <div className={styles.reviewScore}>
                  <span className={styles.scoreNum}>{ratingValue}</span>
                  <div className={styles.scoreStars} aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        fill="#F5A623"
                        color="#F5A623"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.fitBox}>
                <p className={styles.fitLabel}>Size and Fit</p>
                <div className={styles.fitBars}>
                  <div className={styles.fitStat}>
                    <span>Perfect</span>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ width: '78%' }} />
                    </div>
                    <span>78%</span>
                  </div>
                  <div className={styles.fitStat}>
                    <span>Loose</span>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ width: '16%' }} />
                    </div>
                    <span>16%</span>
                  </div>
                  <div className={styles.fitStat}>
                    <span>Tight</span>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ width: '6%' }} />
                    </div>
                    <span>6%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* You May Also Like */}
            {otherProducts.length > 0 && (
              <div className={styles.alsoLike}>
                <h2 className={styles.subHeading}>You May Also Like</h2>
                <div className={styles.alsoGrid}>
                  {otherProducts.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.id}`}
                      className={styles.alsoCard}
                    >
                      <div className={styles.alsoImgWrap}>
                        <img
                          src={item.image}
                          alt={item.name}
                          className={styles.alsoImg}
                        />
                      </div>
                      <span className={styles.alsoName}>{item.name}</span>
                      <span className={styles.alsoPrice}>
                        {formatPrice(item.price, item.currency)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Mobile Bottom Bar */}
        <div className={styles.mobileStickyBar}>
          <button
            type="button"
            className={`${styles.wishIconBtn} ${
              isWishlisted ? styles.wishIconActive : ''
            }`}
            onClick={() => toggleWishlist(product.id)}
            aria-label="Save to wishlist"
          >
            <Heart
              size={20}
              strokeWidth={1.7}
              fill={isWishlisted ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            className={styles.addToCartBtn}
            onClick={handleAddToCart}
          >
            {justAdded ? (
              <>
                <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                <span>Added To Cart</span>
              </>
            ) : (
              <span>Add To Cart</span>
            )}
          </button>
        </div>
      </div>

      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
        productName={product.name}
      />
    </>
  );
}
