import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/animations';
import styles from './ProductTurntable.module.css';

function mod(n, m) {
  return ((n % m) + m) % m;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Multi-angle image turntable viewer.
 * Provides continuous 1:1 drag/swipe rotation with subtle perspective turn
 * between discrete camera angles (e.g. 4 frames) and scales seamlessly to
 * 12, 24, or 36+ frame sequences.
 */
export function ProductTurntable({ frames, alt }) {
  const frameCount = frames.length;
  const isDiscreteSequence = frameCount < 12;

  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const rafRef = useRef(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    intent: null, // 'horizontal' | 'vertical' | null
  });

  // Preload and decode all rotation frames to prevent flickering
  useEffect(() => {
    const preloaded = frames.map((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Ignore decode errors; standard img loading still handles display
        });
      }
      return img;
    });

    return () => {
      preloaded.length = 0;
    };
  }, [frames]);

  const stopInertia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const updateProgress = useCallback(
    (nextProgress) => {
      const wrapped = mod(nextProgress, frameCount);
      progressRef.current = wrapped;
      setProgress(wrapped);
    },
    [frameCount]
  );

  // Pixels required for a full 360-degree turn
  const pixelsPerFullTurn = useMemo(() => {
    if (typeof window === 'undefined') return 420;
    return Math.max(300, Math.min(540, window.innerWidth * 0.7));
  }, []);

  // Smoothly glide with inertia and settle onto the nearest clean frame
  const startInertia = useCallback(() => {
    stopInertia();
    if (prefersReducedMotion()) {
      updateProgress(Math.round(progressRef.current));
      return;
    }

    const step = () => {
      if (Math.abs(velocityRef.current) > 0.0025) {
        velocityRef.current *= 0.92;
        updateProgress(progressRef.current + velocityRef.current);
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      // Gently magnetize to the nearest exact camera angle so it rests crisply
      velocityRef.current = 0;
      const target = Math.round(progressRef.current);
      const diff = target - progressRef.current;

      if (Math.abs(diff) < 0.004) {
        updateProgress(target);
        rafRef.current = null;
        return;
      }

      updateProgress(progressRef.current + diff * 0.18);
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  }, [stopInertia, updateProgress]);

  const applyHorizontalDelta = useCallback(
    (deltaX, dt) => {
      const frameDelta = (deltaX / pixelsPerFullTurn) * frameCount;
      updateProgress(progressRef.current + frameDelta);

      if (dt > 0) {
        const instantVel = frameDelta * (16 / Math.max(8, dt));
        velocityRef.current = velocityRef.current * 0.45 + instantVel * 0.55;
      }
    },
    [frameCount, pixelsPerFullTurn, updateProgress]
  );

  // Desktop mouse drag
  useEffect(() => {
    const handleMouseMove = (event) => {
      const drag = dragStateRef.current;
      if (!drag.active) return;

      const now = performance.now();
      const deltaX = event.clientX - drag.lastX;
      const dt = now - drag.lastTime;
      drag.lastX = event.clientX;
      drag.lastTime = now;

      applyHorizontalDelta(deltaX, dt);
    };

    const handleMouseUp = () => {
      const drag = dragStateRef.current;
      if (!drag.active) return;
      drag.active = false;
      setIsDragging(false);
      startInertia();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', handleMouseUp);
    };
  }, [applyHorizontalDelta, startInertia]);

  // Mobile touch drag with vertical-scroll preservation
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const handleTouchStart = (event) => {
      if (event.touches.length !== 1) return;
      stopInertia();
      const touch = event.touches[0];
      const now = performance.now();
      dragStateRef.current = {
        active: true,
        startX: touch.clientX,
        startY: touch.clientY,
        lastX: touch.clientX,
        lastTime: now,
        intent: null,
      };
      velocityRef.current = 0;
    };

    const handleTouchMove = (event) => {
      const drag = dragStateRef.current;
      if (!drag.active || event.touches.length !== 1) return;

      const touch = event.touches[0];
      if (drag.intent === null) {
        const dx = Math.abs(touch.clientX - drag.startX);
        const dy = Math.abs(touch.clientY - drag.startY);
        if (dx + dy > 6) {
          drag.intent = dx > dy * 1.1 ? 'horizontal' : 'vertical';
          if (drag.intent === 'horizontal') {
            setIsDragging(true);
          }
        }
      }

      if (drag.intent === 'horizontal') {
        event.preventDefault();
        const now = performance.now();
        const deltaX = touch.clientX - drag.lastX;
        const dt = now - drag.lastTime;
        drag.lastX = touch.clientX;
        drag.lastTime = now;
        applyHorizontalDelta(deltaX, dt);
      }
    };

    const handleTouchEnd = () => {
      const drag = dragStateRef.current;
      if (!drag.active) return;
      const wasHorizontal = drag.intent === 'horizontal';
      drag.active = false;
      drag.intent = null;
      setIsDragging(false);
      if (wasHorizontal) {
        startInertia();
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [applyHorizontalDelta, startInertia, stopInertia]);

  // Cleanup any running rAF on unmount
  useEffect(() => stopInertia, [stopInertia]);

  const handleMouseDown = (event) => {
    if (event.button !== 0) return;
    stopInertia();
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: now,
      intent: 'horizontal',
    };
    velocityRef.current = 0;
    setIsDragging(true);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateProgress(Math.round(progressRef.current) + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateProgress(Math.round(progressRef.current) - 1);
    }
  };

  const reducedMotion = prefersReducedMotion();
  const baseIndex = mod(Math.floor(progress), frameCount);
  const nextIndex = mod(baseIndex + 1, frameCount);
  const frac = progress - Math.floor(progress);
  const nearestIndex = mod(Math.round(progress), frameCount);

  return (
    <div
      ref={containerRef}
      className={`${styles.turntable} ${isDragging ? styles.grabbing : ''}`}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      role="region"
      aria-label={`${alt} — drag horizontally or use left/right arrow keys to rotate`}
      tabIndex={0}
    >
      <div className={styles.frameStack}>
        {frames.map((src, index) => {
          let opacity = 0;
          let transform = 'none';

          if (!isDiscreteSequence || reducedMotion) {
            opacity = index === nearestIndex ? 1 : 0;
          } else if (index === baseIndex) {
            const fade = 1 - smoothstep(0.18, 0.82, frac);
            const deg = frac * 18;
            const scale = 1 - frac * 0.03;
            opacity = fade;
            transform = `perspective(1200px) rotateY(${deg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          } else if (index === nextIndex) {
            const fade = smoothstep(0.18, 0.82, frac);
            const deg = (frac - 1) * 18;
            const scale = 1 - (1 - frac) * 0.03;
            opacity = fade;
            transform = `perspective(1200px) rotateY(${deg.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          }

          return (
            <img
              key={src}
              src={src}
              alt={index === 0 ? alt : ''}
              aria-hidden={index !== nearestIndex}
              draggable={false}
              loading="eager"
              decoding="async"
              fetchPriority={index === 0 ? 'high' : 'auto'}
              className={styles.frameImage}
              style={{ opacity, transform }}
            />
          );
        })}
      </div>
    </div>
  );
}
