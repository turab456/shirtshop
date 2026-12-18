import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import styles from './SizeGuideModal.module.css';

const MEASUREMENTS_CM = [
  { size: 'S', chest: '96 – 101', shoulder: '44', length: '69' },
  { size: 'M', chest: '102 – 107', shoulder: '46', length: '71' },
  { size: 'L', chest: '108 – 113', shoulder: '48', length: '73' },
  { size: 'XL', chest: '114 – 120', shoulder: '50', length: '75' },
];

const MEASUREMENTS_IN = [
  { size: 'S', chest: '38 – 40', shoulder: '17.3', length: '27.2' },
  { size: 'M', chest: '40 – 42', shoulder: '18.1', length: '28.0' },
  { size: 'L', chest: '42.5 – 44.5', shoulder: '18.9', length: '28.7' },
  { size: 'XL', chest: '45 – 47', shoulder: '19.7', length: '29.5' },
];

export function SizeGuideModal({ isOpen, onClose, productName }) {
  const [unit, setUnit] = useState('cm');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const rows = unit === 'cm' ? MEASUREMENTS_CM : MEASUREMENTS_IN;

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Size guide"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Size Guide</h2>
            {productName && <p className={styles.subtitle}>{productName}</p>}
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close size guide"
          >
            <X size={20} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.unitRow}>
          <span className={styles.unitLabel}>Garment Measurements</span>
          <div className={styles.unitToggle} role="group" aria-label="Measurement unit">
            <button
              type="button"
              className={`${styles.unitBtn} ${unit === 'cm' ? styles.unitActive : ''}`}
              onClick={() => setUnit('cm')}
            >
              CM
            </button>
            <button
              type="button"
              className={`${styles.unitBtn} ${unit === 'in' ? styles.unitActive : ''}`}
              onClick={() => setUnit('in')}
            >
              IN
            </button>
          </div>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Size</th>
                <th>Chest ({unit})</th>
                <th>Shoulder ({unit})</th>
                <th>Length ({unit})</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.size}>
                  <td className={styles.sizeCol}>{row.size}</td>
                  <td>{row.chest}</td>
                  <td>{row.shoulder}</td>
                  <td>{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className={styles.note}>
          Measured flat on the garment. If you are between sizes, choose the larger size for a relaxed fit.
        </p>
      </div>
    </div>
  );
}
