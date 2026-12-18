import { useEffect, useState } from 'react';

const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Polos', slug: 'polos', show_in_menu: true },
  { id: 2, name: 'Knitwear', slug: 'knitwear', show_in_menu: true },
  { id: 3, name: 'Shirts', slug: 'shirts', show_in_menu: true },
];

export function useCategories() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch(() => {
        // Keep fallback categories if backend is offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return categories;
}
