import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { PRODUCTS } from '../../data/products';
import { prefersReducedMotion, runHeroEntrance } from '../../utils/animations';
import { Header } from '../../components/navigation/Header';
import { MenuOverlay } from '../../components/navigation/MenuOverlay';
import { ProductViewer } from '../../components/product/ProductViewer';
import { HeroBackground } from './HeroBackground';
import { HeroTypography } from './HeroTypography';
import styles from './HeroSection.module.css';

export function HeroSection({ products = PRODUCTS }) {
  const heroProducts = products.filter((item) => item.isFeaturedHero !== false);
  const slides = heroProducts.length > 0 ? heroProducts : products;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const typographyRef = useRef(null);
  const productSlotRef = useRef(null);
  const productRef = useRef(null);
  const infoRef = useRef(null);
  const hasMountedRef = useRef(false);

  const totalSlides = slides.length;
  const safeIndex = activeIndex % Math.max(1, totalSlides);
  const product = slides[safeIndex] || slides[0];

  const goToSlide = useCallback(
    (nextIndex) => {
      setActiveIndex(((nextIndex % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  const handlePrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  const handleNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    const cleanup = runHeroEntrance(sectionRef, {
      header: headerRef,
      typography: typographyRef,
      product: productRef,
      info: infoRef,
    });
    return cleanup;
  }, []);

  // Smooth transition when sliding to another product
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (typographyRef.current) {
        gsap.fromTo(
          typographyRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.55, ease: 'power3.out' }
        );
      }
      if (productRef.current) {
        gsap.fromTo(
          productRef.current,
          { opacity: 0, y: 14, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }
        );
      }
      if (infoRef.current) {
        gsap.fromTo(
          infoRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex]);

  return (
    <>
      <section
        id="top"
        ref={sectionRef}
        className={styles.hero}
        aria-label={`${product.name} Campaign`}
      >
        <HeroBackground products={slides} activeIndex={safeIndex} />

        <Header
          ref={headerRef}
          isMenuOpen={isMenuOpen}
          onOpenMenu={() => setIsMenuOpen(true)}
          enableScrollFix
        />

        <HeroTypography
          ref={typographyRef}
          text={product.typographyText}
          productSlotRef={productSlotRef}
        />

        <div className={styles.stage}>
          <div ref={productSlotRef} className={styles.productSlot}>
            <ProductViewer
              key={product.id}
              ref={productRef}
              modelPath={product.modelPath}
              image={product.image}
              rotationFrames={product.rotationFrames}
              alt={`${product.name} — interactive product view`}
            />
          </div>
        </div>

        <div className={styles.bottomBar}>
          {totalSlides > 1 && (
            <div className={styles.sliderControls}>
              <button
                type="button"
                className={styles.arrowBtn}
                onClick={handlePrev}
                aria-label="Previous product"
              >
                <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>

              <div className={styles.dots} role="tablist" aria-label="Featured products">
                {slides.map((item, index) => {
                  const isActive = index === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View ${item.name}`}
                      className={`${styles.dot} ${isActive ? styles.dotActive : ''}`}
                      onClick={() => goToSlide(index)}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                className={styles.arrowBtn}
                onClick={handleNext}
                aria-label="Next product"
              >
                <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
          )}

          <div ref={infoRef} className={styles.ctaWrap}>
            <Link
              to={`/product/${product.id}`}
              className={styles.viewProductBtn}
              aria-label={`View ${product.name}`}
            >
              <span>{product.name}</span>
              <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <MenuOverlay isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}
