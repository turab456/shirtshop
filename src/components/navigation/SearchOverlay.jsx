import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PRODUCTS, formatPrice } from '../../data/products';
import styles from './SearchOverlay.module.css';

export function SearchOverlay({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PRODUCTS;
    return PRODUCTS.filter(
      (item) =>
        item.name.toLowerCase().includes(trimmed) ||
        item.category.toLowerCase().includes(trimmed) ||
        item.description.toLowerCase().includes(trimmed)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
    >
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.searchBar}>
          <div className={styles.inputWrap}>
            <Search size={17} strokeWidth={1.8} className={styles.searchIcon} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search polos, knitwear, shirts..."
              className={styles.input}
              aria-label="Search products"
            />
            {query && (
              <button
                type="button"
                className={styles.clearBtn}
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={15} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
          >
            Cancel
          </button>
        </div>

        <div className={styles.resultsArea}>
          <div className={styles.resultsHeader}>
            <span className={styles.resultsLabel}>
              {query.trim()
                ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
                : 'Popular Products'}
            </span>
          </div>

          {results.length === 0 ? (
            <p className={styles.emptyText}>
              No products found matching &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className={styles.grid}>
              {results.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className={styles.card}
                  onClick={onClose}
                >
                  <div className={styles.thumbWrap}>
                    <img src={item.image} alt={item.name} className={styles.thumb} />
                  </div>
                  <span className={styles.itemCategory}>{item.category}</span>
                  <span className={styles.itemName}>{item.name}</span>
                  <span className={styles.itemPrice}>
                    {formatPrice(item.price, item.currency)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
