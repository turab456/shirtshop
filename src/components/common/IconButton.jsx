import styles from './IconButton.module.css';

export function IconButton({
  children,
  label,
  onClick,
  className = '',
  badgeCount = 0,
  ariaExpanded,
  ariaControls,
  type = 'button',
}) {
  return (
    <button
      type={type}
      className={`${styles.iconButton} ${className}`}
      onClick={onClick}
      aria-label={label}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
    >
      {children}
      {badgeCount > 0 && (
        <span className={styles.badge} aria-hidden="true">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </button>
  );
}
