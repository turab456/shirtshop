import { forwardRef, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { formatPrice } from '../../data/products';
import { useCart } from '../../hooks/useCart';
import { Button } from '../common/Button';
import { SizeSelector } from './SizeSelector';
import styles from './ProductInfo.module.css';

export const ProductInfo = forwardRef(function ProductInfo({ product }, ref) {
  const [selectedSize, setSelectedSize] = useState(
    product.defaultSize || product.sizes?.[0] || 'M'
  );
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = setTimeout(() => setJustAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [justAdded]);

  const handleAddToCart = () => {
    addToCart(product, selectedSize);
    setJustAdded(true);
  };

  return (
    <div ref={ref} className={styles.container}>
      <div className={styles.meta}>
        <h1 className={styles.name}>{product.name}</h1>
        <span className={styles.price}>
          {formatPrice(product.price, product.currency)}
        </span>
      </div>

      <div className={styles.controls}>
        <SizeSelector
          sizes={product.sizes}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
        />

        <Button
          variant="primary"
          size="md"
          onClick={handleAddToCart}
          className={styles.addBtn}
          aria-live="polite"
        >
          {justAdded ? (
            <>
              <Check size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <span>Add to Cart</span>
          )}
        </Button>
      </div>
    </div>
  );
});
