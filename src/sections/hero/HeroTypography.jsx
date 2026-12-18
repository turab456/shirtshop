import { forwardRef, useEffect, useRef, useState } from 'react';
import styles from './HeroTypography.module.css';

export const HeroTypography = forwardRef(function HeroTypography(
  { text, productSlotRef },
  ref
) {
  const spanRef = useRef(null);
  const [fontSizePx, setFontSizePx] = useState(null);

  useEffect(() => {
    const slotEl = productSlotRef?.current;
    const spanEl = spanRef.current;
    if (!slotEl || !spanEl) return undefined;

    const updateTypographySize = () => {
      const slotRect = slotEl.getBoundingClientRect();
      if (!slotRect.width || !slotRect.height) return;

      // Garment frames have a 4:5 aspect ratio inside the slot
      const productVisualWidth = Math.min(slotRect.width, slotRect.height * 0.8);
      const viewportWidth = window.innerWidth;

      // Target text width proportional to product width so outer letters stay visible
      const targetWidth = Math.min(viewportWidth * 0.94, productVisualWidth * 1.52);

      const currentStyle = window.getComputedStyle(spanEl);
      const currentFontSize = parseFloat(currentStyle.fontSize) || 100;
      const currentWidth = spanEl.getBoundingClientRect().width;

      if (currentWidth > 0) {
        const scaled = currentFontSize * (targetWidth / currentWidth);
        const clamped = Math.max(52, Math.min(280, scaled));
        setFontSizePx(Math.round(clamped));
      }
    };

    // Run after font/layout settle
    const rafId = requestAnimationFrame(updateTypographySize);
    const observer = new ResizeObserver(updateTypographySize);
    observer.observe(slotEl);
    window.addEventListener('resize', updateTypographySize);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', updateTypographySize);
    };
  }, [text, productSlotRef]);

  return (
    <div ref={ref} className={styles.wrapper} aria-hidden="true">
      <span
        ref={spanRef}
        className={styles.text}
        style={fontSizePx ? { fontSize: `${fontSizePx}px` } : undefined}
      >
        {text}
      </span>
    </div>
  );
});
