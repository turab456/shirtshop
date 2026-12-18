import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, runSubtleFloat } from '../../utils/animations';
import styles from './ProductImageFallback.module.css';

export function ProductImageFallback({ src, alt }) {
  const floatRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  useEffect(() => {
    const cleanup = runSubtleFloat(floatRef);
    return cleanup;
  }, []);

  const handlePointerMove = (event) => {
    if (prefersReducedMotion() || event.pointerType !== 'mouse') return;

    const rect = event.currentTarget.getBoundingClientRect();
    const normX = (event.clientX - rect.left) / rect.width - 0.5;
    const normY = (event.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      rotateX: -normY * 6,
      rotateY: normX * 8,
      scale: 1.02,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
  };

  return (
    <div
      className={styles.stage}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={floatRef} className={styles.floatLayer}>
        <img
          src={src}
          alt={alt}
          className={styles.image}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          style={{
            transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
          }}
        />
      </div>
    </div>
  );
}
