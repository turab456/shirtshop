import { useEffect, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { fetchProducts } from '../services/api';

export function useProducts() {
  const [products, setProducts] = useState(PRODUCTS);

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((list) => {
      if (!cancelled && Array.isArray(list) && list.length > 0) {
        setProducts(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return products;
}
