import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './ScrollIndicator.module.css';

export const ScrollIndicator = forwardRef(function ScrollIndicator(_, ref) {
  return (
    <div ref={ref} className={styles.indicator} aria-hidden="true">
      <span className={styles.label}>Scroll</span>
      <ChevronDown size={15} strokeWidth={1.6} className={styles.icon} />
    </div>
  );
});
