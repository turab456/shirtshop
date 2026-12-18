import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Heart,
  Link2,
  Mail,
  MessageCircle,
  MessageSquare,
  Minus,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Ruler,
  Share2,
  ShoppingCart,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { formatPrice, getDiscountPercent } from '../data/products';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const products = useProducts();
  const product = products.find((item) => item.id === id) || products[0];

  const colorways =
    Array.isArray(product.colorways) && product.colorways.length > 0
      ? product.colorways
      : [
          {
            id: 'default',
            color: product.color || product.category,
            colorHex: product.colorHex || '#141414',
            image: product.image,
            rotationFrames: product.rotationFrames,
            variants: product.variants || [],
          },
        ];

  const requestedColor = (searchParams.get('color') || '').toLowerCase();
  const requestedSize = (searchParams.get('size') || '').toUpperCase();

  const initialCwIdx = Math.max(
    0,
    colorways.findIndex(
      (cw) => (cw.color || '').toLowerCase() === requestedColor
    )
  );

  const [selectedColorwayIdx, setSelectedColorwayIdx] = useState(initialCwIdx);
  const activeColorway = colorways[selectedColorwayIdx] || colorways[0];

  const frames = activeColorway.rotationFrames?.length
    ? activeColorway.rotationFrames
    : [activeColorway.image || product.image];

  const [activeFrame, setActiveFrame] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.includes(requestedSize)
      ? requestedSize
      : product.defaultSize || product.sizes?.[0] || 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [showDescription, setShowDescription] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showMoreShare, setShowMoreShare] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [justShared, setJustShared] = useState(false);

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

  useEffect(() => {
    if (!justShared) return undefined;
    const timer = setTimeout(() => setJustShared(false), 2000);
    return () => clearTimeout(timer);
  }, [justShared]);

  const activeVariants = activeColorway.variants?.length
    ? activeColorway.variants
    : product.variants || [];
  const selectedVariant = activeVariants.find((v) => v.size === selectedSize);
  const maxStock = selectedVariant ? selectedVariant.stockQty : 10;
  const isOutOfStock = selectedVariant ? selectedVariant.stockQty <= 0 : false;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const itemToAdd = {
      ...product,
      colorwayId: activeColorway.id !== 'default' ? activeColorway.id : undefined,
      image: activeColorway.image || product.image,
      name: activeColorway.color
        ? `${product.name} (${activeColorway.color})`
        : product.name,
    };
    const count = Math.min(quantity, Math.max(1, maxStock));
    for (let i = 0; i < count; i += 1) {
      addToCart(itemToAdd, selectedSize);
    }
    setJustAdded(true);
  };

  const buildShareUrl = () => {
    const url = new URL(
      `${window.location.origin}/api/products/${encodeURIComponent(product.id)}/share-page`
    );
    if (activeColorway?.color) {
      url.searchParams.set('color', activeColorway.color.toLowerCase());
    }
    if (selectedSize) {
      url.searchParams.set('size', selectedSize);
    }
    return url.toString();
  };

  const handleCopyShareLink = async () => {
    const shareUrl = buildShareUrl();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setJustShared(true);
    } catch {
      // Ignore copy failure
    }
  };

  const buildShareCardImageUrl = () => {
    const url = new URL(
      `${window.location.origin}/api/products/${encodeURIComponent(product.id)}/share-card.png`
    );
    if (activeColorway?.color) {
      url.searchParams.set('color', activeColorway.color.toLowerCase());
    }
    return url.toString();
  };

  const buildShareMessage = () => {
    const discountPct = getDiscountPercent(product.mrp, product.price);
    const priceText = formatPrice(product.price, product.currency);
    const discountText =
      discountPct > 0
        ? ` (MRP ${formatPrice(product.mrp, product.currency)} · ${discountPct}% OFF)`
        : '';
    const colorText = activeColorway?.color ? ` (${activeColorway.color})` : '';
    return `THE SHIRT SHOP — ${product.name}${colorText}\n${priceText}${discountText}`;
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      setIsShareOpen(true);
      return;
    }

    const shareUrl = buildShareUrl();
    const shareTitle = `${product.name} — THE SHIRT SHOP`;
    const shareText = buildShareMessage();

    try {
      const cardImgUrl = buildShareCardImageUrl();
      if (cardImgUrl && navigator.canShare) {
        try {
          const response = await fetch(cardImgUrl);
          if (response.ok) {
            const blob = await response.blob();
            const file = new File([blob], `${product.id}-share-card.png`, {
              type: 'image/png',
            });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: shareTitle,
                text: `${shareText}\n${shareUrl}`,
                url: shareUrl,
              });
              setIsShareOpen(false);
              return;
            }
          }
        } catch {
          // Fall through to link-only native share
        }
      }

      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      setIsShareOpen(false);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setIsShareOpen(true);
      }
    }
  };

  const handleShareClick = () => {
    setShowMoreShare(false);
    setIsShareOpen(true);
  };

  const handleMoreShare = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      void handleNativeShare();
    } else {
      setShowMoreShare((prev) => !prev);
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
              onClick={handleShareClick}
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
              {getDiscountPercent(product.mrp, product.price) > 0 && (
                <>
                  <s className={styles.mrp}>
                    {formatPrice(product.mrp, product.currency)}
                  </s>
                  <span className={styles.offBadge}>
                    {getDiscountPercent(product.mrp, product.price)}% OFF
                  </span>
                </>
              )}
              <span className={styles.taxNote}>Inclusive of all taxes</span>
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

            {/* Color / Colorway Photo Switcher */}
            <div className={styles.sectionBlock}>
              <span className={styles.blockLabel}>
                Color: <strong>{activeColorway.color || product.category}</strong>
              </span>
              <div className={styles.variantRow}>
                {colorways.map((cw, idx) => (
                  <button
                    key={cw.id || cw.color}
                    type="button"
                    onClick={() => {
                      setSelectedColorwayIdx(idx);
                      setActiveFrame(0);
                      setSearchParams(
                        {
                          ...(cw.color ? { color: cw.color.toLowerCase() } : {}),
                          size: selectedSize,
                        },
                        { replace: true }
                      );
                    }}
                    className={`${styles.variantCard} ${
                      idx === selectedColorwayIdx ? styles.variantCardActive : ''
                    }`}
                    aria-label={cw.color || product.name}
                  >
                    <img
                      src={cw.image}
                      alt={cw.color || product.name}
                      className={styles.variantImg}
                    />
                  </button>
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
                  const variant = activeVariants.find((v) => v.size === size);
                  const outOfStock = variant ? variant.stockQty <= 0 : false;
                  const lowStock = variant ? variant.stockQty > 0 && variant.stockQty <= 3 : size === 'L';
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={outOfStock}
                      className={`${styles.sizePill} ${
                        isSelected ? styles.sizePillActive : ''
                      }`}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                    >
                      <span>{size}</span>
                      {outOfStock ? (
                        <span className={styles.lowStock}>Out of stock</span>
                      ) : lowStock ? (
                        <span className={styles.lowStock}>Almost sold out!</span>
                      ) : null}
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
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.min(10, maxStock || 10), q + 1))
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              {selectedVariant && selectedVariant.stockQty > 0 && (
                <span className={styles.taxNote}>
                  {selectedVariant.stockQty} left in stock
                </span>
              )}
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
                disabled={isOutOfStock}
              >
                {isOutOfStock ? (
                  <span>Out of Stock</span>
                ) : justAdded ? (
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
            disabled={isOutOfStock}
          >
            {isOutOfStock ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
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

      {isShareOpen && (
        <div
          className={styles.shareBackdrop}
          onClick={() => setIsShareOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Share product"
        >
          <div className={styles.shareSheetWrap} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.shareFloatingClose}
              onClick={() => setIsShareOpen(false)}
              aria-label="Close share sheet"
            >
              <X size={20} strokeWidth={2} />
            </button>

            <div className={styles.shareSheet}>
              <h2 className={styles.shareSheetTitle}>Share this product with friends</h2>

              <div className={styles.shareCardBox}>
                <div className={styles.shareCardTop}>
                  <div className={styles.shareCardInfo}>
                    {getDiscountPercent(product.mrp, product.price) > 0 ? (
                      <span className={styles.shareDealBadge}>
                        {getDiscountPercent(product.mrp, product.price)}% OFF · Limited time deal
                      </span>
                    ) : (
                      <span className={styles.shareBrandBadge}>THE SHIRT SHOP</span>
                    )}

                    <div className={styles.shareCardPriceRow}>
                      <span className={styles.shareCardPrice}>
                        {formatPrice(product.price, product.currency)}
                      </span>
                      {product.mrp > product.price && (
                        <span className={styles.shareCardMrp}>
                          {formatPrice(product.mrp, product.currency)}
                        </span>
                      )}
                    </div>

                    <div className={styles.shareCardRatingRow}>
                      <span className={styles.shareCardRatingVal}>
                        {Number(product.rating || 4.8).toFixed(1)}
                      </span>
                      <span className={styles.shareCardStars} aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <Star
                            key={idx}
                            size={14}
                            fill={
                              idx < Math.round(product.rating || 4.8)
                                ? '#F59E0B'
                                : '#E2E2E2'
                            }
                            stroke="none"
                          />
                        ))}
                      </span>
                      {product.reviews > 0 && (
                        <span className={styles.shareCardReviews}>({product.reviews})</span>
                      )}
                    </div>
                  </div>

                  <div className={styles.shareCardThumbWrap}>
                    <img
                      src={activeColorway.image || product.image}
                      alt={product.name}
                      className={styles.shareCardThumb}
                    />
                  </div>
                </div>

                <div className={styles.shareCardFooter}>
                  <p className={styles.shareCardCaption}>
                    THE SHIRT SHOP · {product.name}
                    {activeColorway?.color ? ` (${activeColorway.color})` : ''} —{' '}
                    {formatPrice(product.price, product.currency)}
                  </p>
                </div>
              </div>

              <div className={styles.shareIconRow}>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${buildShareMessage()}\n${buildShareUrl()}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.shareAppItem}
                >
                  <span className={`${styles.shareAppTile} ${styles.tileWhatsApp}`}>
                    <MessageCircle size={24} color="#FFFFFF" strokeWidth={2} />
                  </span>
                  <span className={styles.shareAppLabel}>WhatsApp</span>
                </a>

                <a
                  href={`sms:?&body=${encodeURIComponent(
                    `${buildShareMessage()}\n${buildShareUrl()}`
                  )}`}
                  className={styles.shareAppItem}
                >
                  <span className={`${styles.shareAppTile} ${styles.tileMessages}`}>
                    <MessageSquare size={24} color="#FFFFFF" strokeWidth={2} />
                  </span>
                  <span className={styles.shareAppLabel}>Messages</span>
                </a>

                <button
                  type="button"
                  className={styles.shareAppItem}
                  onClick={handleCopyShareLink}
                >
                  <span className={styles.shareAppTile}>
                    {justShared ? (
                      <Check size={22} color="#141414" strokeWidth={2.2} />
                    ) : (
                      <Link2 size={22} color="#141414" strokeWidth={2} />
                    )}
                  </span>
                  <span className={styles.shareAppLabel}>
                    {justShared ? 'Copied!' : 'Copy'}
                  </span>
                </button>

                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    `${product.name} — THE SHIRT SHOP`
                  )}&body=${encodeURIComponent(
                    `${buildShareMessage()}\n\n${buildShareUrl()}`
                  )}`}
                  className={styles.shareAppItem}
                >
                  <span className={styles.shareAppTile}>
                    <Mail size={22} color="#141414" strokeWidth={1.9} />
                  </span>
                  <span className={styles.shareAppLabel}>Email</span>
                </a>

                <button
                  type="button"
                  className={styles.shareAppItem}
                  onClick={handleMoreShare}
                >
                  <span className={styles.shareAppTile}>
                    <MoreHorizontal size={22} color="#141414" strokeWidth={2} />
                  </span>
                  <span className={styles.shareAppLabel}>More</span>
                </button>
              </div>

              {showMoreShare && (
                <div className={styles.shareMoreRow}>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                      buildShareUrl()
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.shareOptBtn}
                  >
                    <ExternalLink size={16} />
                    <span>Share on Facebook</span>
                  </a>
                  <a
                    href={buildShareCardImageUrl()}
                    download={`${product.id}-share-card.png`}
                    className={styles.shareOptBtn}
                  >
                    <Download size={16} />
                    <span>Download Product Card</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
