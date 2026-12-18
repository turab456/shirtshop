import { useCallback, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { WishlistContext } from './wishlistContextObject';

const WISHLIST_STORAGE_KEY = 'tss_wishlist_v1';

function loadInitialWishlist() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [savedIds, setSavedIds] = useState(loadInitialWishlist);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const toggleWishlist = useCallback((productId) => {
    setSavedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const removeFromWishlist = useCallback((productId) => {
    setSavedIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const isWishlisted = useCallback(
    (productId) => savedIds.includes(productId),
    [savedIds]
  );

  const openWishlist = useCallback(() => setIsWishlistOpen(true), []);
  const closeWishlist = useCallback(() => setIsWishlistOpen(false), []);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((product) => savedIds.includes(product.id)),
    [savedIds]
  );

  const value = useMemo(
    () => ({
      savedIds,
      wishlistProducts,
      totalSaved: wishlistProducts.length,
      isWishlistOpen,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      openWishlist,
      closeWishlist,
    }),
    [
      savedIds,
      wishlistProducts,
      isWishlistOpen,
      toggleWishlist,
      removeFromWishlist,
      isWishlisted,
      openWishlist,
      closeWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}
