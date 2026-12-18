import styles from './SizeSelector.module.css';

export function SizeSelector({ sizes, selectedSize, onSelectSize }) {
  return (
    <div
      className={styles.group}
      role="radiogroup"
      aria-label="Select garment size"
    >
      {sizes.map((size) => {
        const isSelected = size === selectedSize;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={`${styles.pill} ${isSelected ? styles.selected : ''}`}
            onClick={() => onSelectSize(size)}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}
