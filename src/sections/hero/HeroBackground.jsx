import styles from './HeroBackground.module.css';

export function HeroBackground({ products, activeIndex }) {
  return (
    <div className={styles.background} aria-hidden="true">
      {products.map((item, index) => {
        const {
          top = '#54171D',
          mid = '#762C3D',
          bottom = '#B66C89',
        } = item.backgroundGradient || {};

        return (
          <div
            key={item.id}
            className={`${styles.layer} ${index === activeIndex ? styles.active : ''}`}
            style={{
              background: `linear-gradient(180deg, ${top} 0%, ${mid} 52%, ${bottom} 100%)`,
            }}
          />
        );
      })}
      <div className={styles.studioGlow} />
    </div>
  );
}
