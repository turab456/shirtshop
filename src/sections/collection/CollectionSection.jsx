import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  Heart,
  Layers,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { PRODUCTS, formatPrice, getDiscountPercent } from '../../data/products';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import styles from './CollectionSection.module.css';

const SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'reviews', label: 'Most Reviewed' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
];

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1500', label: 'Under ₹1,500', min: 0, max: 1499 },
  { id: '1500-2500', label: '₹1,500 – ₹2,500', min: 1500, max: 2500 },
];

const ALL_SIZES = ['S', 'M', 'L', 'XL'];

function ProductCard({ product }) {
  const [showBackView, setShowBackView] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = setTimeout(() => setJustAdded(false), 1400);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const backFrame = product.rotationFrames?.[2] || product.image;
  const displayImage = showBackView ? backFrame : product.image;

  const handleQuickAdd = () => {
    addToCart(product, product.defaultSize || product.sizes?.[0] || 'M');
    setJustAdded(true);
  };

  const fullStars = Math.round(product.rating || 4.8);

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <Link to={`/product/${product.id}`} className={styles.imageLink}>
          <img
            src={displayImage}
            alt={product.name}
            className={styles.image}
            loading="lazy"
          />
        </Link>

        {product.rotationFrames?.length > 1 && (
          <button
            type="button"
            className={`${styles.overlayBtn} ${styles.angleBtn}`}
            onClick={() => setShowBackView((prev) => !prev)}
            aria-label={`Toggle angle for ${product.name}`}
            title="Switch view"
          >
            <Layers size={15} strokeWidth={1.7} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className={`${styles.overlayBtn} ${styles.wishBtn} ${
            wishlisted ? styles.wishActive : ''
          }`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
        >
          <Heart
            size={15}
            strokeWidth={1.8}
            fill={wishlisted ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className={styles.cardBody}>
        <h3 className={styles.productName}>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        <div className={styles.ratingRow} aria-label={`Rated ${product.rating || 4.8} out of 5`}>
          <div className={styles.stars} aria-hidden="true">
            {[1, 2, 3, 4, 5].map((starIndex) => (
              <Star
                key={starIndex}
                size={11}
                strokeWidth={1.5}
                fill={starIndex <= fullStars ? '#F5A623' : 'none'}
                color={starIndex <= fullStars ? '#F5A623' : '#CFCFCF'}
              />
            ))}
          </div>
          <span className={styles.reviewCount}>({product.reviews || 24})</span>
        </div>

        <div className={styles.priceRow}>
          <div className={styles.priceGroup}>
            <span className={styles.price}>
              {formatPrice(product.price, product.currency)}
            </span>
            {getDiscountPercent(product.mrp, product.price) > 0 && (
              <>
                <s className={styles.mrp}>
                  {formatPrice(product.mrp, product.currency)}
                </s>
                <span className={styles.offTag}>
                  {getDiscountPercent(product.mrp, product.price)}% OFF
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            className={`${styles.quickCartBtn} ${justAdded ? styles.quickCartAdded : ''}`}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
          >
            {justAdded ? (
              <Check size={15} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <ShoppingCart size={15} strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function CollectionSection({ products = PRODUCTS }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Active filter state
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [minRating, setMinRating] = useState(0);

  const sortDropdownRef = useRef(null);

  // Close sort dropdown on outside click or Escape
  useEffect(() => {
    if (!isSortMenuOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target)
      ) {
        setIsSortMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsSortMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSortMenuOpen]);

  // Lock body scroll & handle Escape when Filter drawer is open
  useEffect(() => {
    if (!isFilterOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsFilterOpen(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isFilterOpen]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((item) => item.category)));
    return ['All', ...unique, 'New Arrivals'];
  }, [products]);

  const activeFilterCount =
    selectedSizes.length +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0);

  const displayedProducts = useMemo(() => {
    let list = products;

    if (activeCategory === 'New Arrivals') {
      list = list.filter((item) => item.isNew);
    } else if (activeCategory !== 'All') {
      list = list.filter((item) => item.category === activeCategory);
    }

    if (selectedSizes.length > 0) {
      list = list.filter((item) =>
        selectedSizes.some((s) => item.sizes?.includes(s))
      );
    }

    const priceConfig = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
    if (priceConfig && priceConfig.id !== 'all') {
      list = list.filter(
        (item) => item.price >= priceConfig.min && item.price <= priceConfig.max
      );
    }

    if (minRating > 0) {
      list = list.filter((item) => (item.rating || 0) >= minRating);
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'reviews') {
      sorted.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    return sorted;
  }, [products, activeCategory, selectedSizes, selectedPriceRange, minRating, sortBy]);

  const togglePriceSort = () => {
    setIsSortMenuOpen(false);
    setSortBy((prev) => {
      if (prev === 'price-asc') return 'price-desc';
      if (prev === 'price-desc') return 'recommended';
      return 'price-asc';
    });
  };

  const toggleSizeFilter = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const resetAllFilters = () => {
    setActiveCategory('All');
    setSelectedSizes([]);
    setSelectedPriceRange('all');
    setMinRating(0);
    setSortBy('recommended');
  };

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Recommended';

  return (
    <>
      <section
        id="collection"
        className={styles.section}
        aria-label="Shop Collection"
      >
        <div className={styles.container}>
          {/* Primary Category Tabs */}
          <div className={styles.tabsBar} role="tablist" aria-label="Product categories">
            {categories.map((cat) => {
              const isActive = cat === activeCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Secondary Sort / Filter Bar */}
          <div className={styles.sortBar}>
            <div ref={sortDropdownRef} className={styles.sortDropdownWrap}>
              <button
                type="button"
                className={`${styles.sortItem} ${
                  sortBy === 'recommended' || sortBy === 'rating' || sortBy === 'reviews'
                    ? styles.sortActive
                    : ''
                }`}
                onClick={() => setIsSortMenuOpen((prev) => !prev)}
                aria-expanded={isSortMenuOpen}
                aria-haspopup="listbox"
              >
                <span>{sortBy.startsWith('price') ? 'Recommended' : activeSortLabel}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.8}
                  className={isSortMenuOpen ? styles.chevronOpen : ''}
                  aria-hidden="true"
                />
              </button>

              {isSortMenuOpen && (
                <ul
                  className={styles.sortMenu}
                  role="listbox"
                  aria-label="Sort products"
                >
                  {SORT_OPTIONS.map((option) => {
                    const isSelected = option.id === sortBy;
                    return (
                      <li key={option.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`${styles.sortMenuItem} ${
                            isSelected ? styles.sortMenuItemActive : ''
                          }`}
                          onClick={() => {
                            setSortBy(option.id);
                            setIsSortMenuOpen(false);
                          }}
                        >
                          <span>{option.label}</span>
                          {isSelected && <Check size={14} strokeWidth={2} aria-hidden="true" />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button
              type="button"
              className={`${styles.sortItem} ${
                activeCategory === 'New Arrivals' ? styles.sortActive : ''
              }`}
              onClick={() =>
                setActiveCategory((prev) =>
                  prev === 'New Arrivals' ? 'All' : 'New Arrivals'
                )
              }
            >
              <span>New Arrivals</span>
            </button>

            <button
              type="button"
              className={`${styles.sortItem} ${
                sortBy.startsWith('price') ? styles.sortActive : ''
              }`}
              onClick={togglePriceSort}
              aria-label="Sort by price"
            >
              <span>
                {sortBy === 'price-asc'
                  ? 'Price: Low'
                  : sortBy === 'price-desc'
                  ? 'Price: High'
                  : 'Price'}
              </span>
              {sortBy === 'price-asc' ? (
                <ArrowUp size={13} strokeWidth={2} aria-hidden="true" />
              ) : sortBy === 'price-desc' ? (
                <ArrowDown size={13} strokeWidth={2} aria-hidden="true" />
              ) : (
                <ArrowUpDown size={13} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className={`${styles.sortItem} ${
                activeFilterCount > 0 ? styles.sortActive : ''
              }`}
              onClick={() => setIsFilterOpen(true)}
              aria-label="Open product filters"
            >
              <span>Filter</span>
              {activeFilterCount > 0 ? (
                <span className={styles.filterBadge}>{activeFilterCount}</span>
              ) : (
                <SlidersHorizontal size={13} strokeWidth={1.8} aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Grid or Empty State */}
          {displayedProducts.length === 0 ? (
            <div className={styles.emptyBox}>
              <p className={styles.emptyTitle}>No matching products</p>
              <p className={styles.emptyText}>
                Try clearing some filters to see more styles.
              </p>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={resetAllFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {displayedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Filter Drawer */}
      {isFilterOpen && (
        <div
          className={styles.filterBackdrop}
          onClick={() => setIsFilterOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className={styles.filterDrawer}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.filterHeader}>
              <h2 className={styles.filterTitle}>Filter</h2>
              <button
                type="button"
                className={styles.filterCloseBtn}
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.filterBody}>
              <div className={styles.filterGroup}>
                <h3 className={styles.filterLabel}>Category</h3>
                <div className={styles.filterPills}>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`${styles.filterPill} ${
                        activeCategory === cat ? styles.filterPillActive : ''
                      }`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h3 className={styles.filterLabel}>Size</h3>
                <div className={styles.filterPills}>
                  {ALL_SIZES.map((size) => {
                    const isSelected = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        className={`${styles.filterPill} ${
                          isSelected ? styles.filterPillActive : ''
                        }`}
                        onClick={() => toggleSizeFilter(size)}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h3 className={styles.filterLabel}>Price</h3>
                <div className={styles.filterPills}>
                  {PRICE_RANGES.map((range) => (
                    <button
                      key={range.id}
                      type="button"
                      className={`${styles.filterPill} ${
                        selectedPriceRange === range.id
                          ? styles.filterPillActive
                          : ''
                      }`}
                      onClick={() => setSelectedPriceRange(range.id)}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h3 className={styles.filterLabel}>Customer Rating</h3>
                <div className={styles.filterPills}>
                  {[
                    { value: 0, label: 'All' },
                    { value: 4.5, label: '4.5★ & up' },
                    { value: 4.8, label: '4.8★ & up' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${styles.filterPill} ${
                        minRating === opt.value ? styles.filterPillActive : ''
                      }`}
                      onClick={() => setMinRating(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.filterFooter}>
              <button
                type="button"
                className={styles.clearFiltersBtn}
                onClick={resetAllFilters}
              >
                Clear All
              </button>
              <button
                type="button"
                className={styles.applyFiltersBtn}
                onClick={() => setIsFilterOpen(false)}
              >
                Show {displayedProducts.length}{' '}
                {displayedProducts.length === 1 ? 'Item' : 'Items'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
