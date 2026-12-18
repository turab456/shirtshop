import { Component, Suspense, forwardRef, lazy, useEffect, useState } from 'react';
import { ProductImageFallback } from './ProductImageFallback';
import { ProductTurntable } from './ProductTurntable';
import styles from './ProductViewer.module.css';

const LazyProductModel = lazy(() => import('./ProductModel'));

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const ProductViewer = forwardRef(function ProductViewer(
  { modelPath, image, rotationFrames, alt, className = '' },
  ref
) {
  const [validModelPath, setValidModelPath] = useState(null);

  useEffect(() => {
    if (!modelPath) return undefined;

    let isCancelled = false;
    const controller = new AbortController();

    async function verifyModel() {
      try {
        const response = await fetch(modelPath, {
          method: 'HEAD',
          signal: controller.signal,
        });
        const contentType = response.headers.get('content-type') || '';
        const isBinaryModel =
          response.ok &&
          !contentType.includes('text/html') &&
          !contentType.includes('text/plain');

        if (!isCancelled && isBinaryModel) {
          setValidModelPath(modelPath);
        }
      } catch {
        // Gracefully fall back when no .glb model is available
      }
    }

    verifyModel();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [modelPath]);

  const hasValidModel = Boolean(modelPath) && validModelPath === modelPath;
  const hasRotationFrames = Array.isArray(rotationFrames) && rotationFrames.length > 1;

  const fallbackNode = hasRotationFrames ? (
    <ProductTurntable frames={rotationFrames} alt={alt} />
  ) : (
    <ProductImageFallback src={image} alt={alt} />
  );

  return (
    <div ref={ref} className={`${styles.viewer} ${className}`}>
      {hasValidModel ? (
        <ModelErrorBoundary fallback={fallbackNode}>
          <Suspense fallback={fallbackNode}>
            <LazyProductModel modelPath={modelPath} />
          </Suspense>
        </ModelErrorBoundary>
      ) : (
        fallbackNode
      )}
    </div>
  );
});
