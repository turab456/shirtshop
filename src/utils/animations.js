import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Orchestrates the initial editorial hero entrance.
 * Returns a GSAP context for clean unmount teardown.
 */
export function runHeroEntrance(scopeRef, refs) {
  if (!scopeRef?.current) return () => {};

  if (prefersReducedMotion()) {
    const targets = [
      refs.header?.current,
      refs.typography?.current,
      refs.product?.current,
      refs.info?.current,
      refs.scroll?.current,
    ].filter(Boolean);
    gsap.set(targets, { opacity: 1, y: 0, scale: 1 });
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
    });

    if (refs.header?.current) {
      tl.fromTo(
        refs.header.current,
        { opacity: 0, y: -14 },
        { opacity: 1, y: 0, duration: 0.7 },
        0
      );
    }

    if (refs.typography?.current) {
      tl.fromTo(
        refs.typography.current,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.95 },
        0.08
      );
    }

    if (refs.product?.current) {
      tl.fromTo(
        refs.product.current,
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 1.0 },
        0.18
      );
    }

    if (refs.info?.current) {
      tl.fromTo(
        refs.info.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75 },
        0.38
      );
    }

    if (refs.scroll?.current) {
      tl.fromTo(
        refs.scroll.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.6 },
        0.52
      );
    }
  }, scopeRef);

  return () => ctx.revert();
}

/**
 * Subtle vertical float for the fallback product image.
 */
export function runSubtleFloat(targetRef) {
  if (!targetRef?.current || prefersReducedMotion()) return () => {};

  const tween = gsap.to(targetRef.current, {
    y: -7,
    duration: 3.4,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
  });

  return () => tween.kill();
}
