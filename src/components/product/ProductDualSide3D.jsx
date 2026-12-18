import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useTexture } from '@react-three/drei';
import { prefersReducedMotion } from '../../utils/animations';

/**
 * Computes a normalized silhouette distance-from-edge map [0..1] from an image
 * so front and back meshes meet cleanly at z = 0 along the garment outline
 * with zero gap at 90-degree side angles.
 */
function buildDepthMap(image, cols, rows) {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, cols, rows);

  const { data } = ctx.getImageData(0, 0, cols, rows);
  const total = cols * rows;
  const dist = new Float32Array(total);
  const INF = 1e6;

  for (let i = 0; i < total; i += 1) {
    const alpha = data[i * 4 + 3];
    dist[i] = alpha > 24 ? INF : 0;
  }

  // Forward pass (2-pass Chamfer distance transform)
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const idx = y * cols + x;
      if (dist[idx] === 0) continue;
      let d = dist[idx];
      if (x > 0) d = Math.min(d, dist[idx - 1] + 1);
      if (y > 0) d = Math.min(d, dist[idx - cols] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[idx - cols - 1] + 1.414);
      if (x < cols - 1 && y > 0) d = Math.min(d, dist[idx - cols + 1] + 1.414);
      dist[idx] = d;
    }
  }

  // Backward pass
  for (let y = rows - 1; y >= 0; y -= 1) {
    for (let x = cols - 1; x >= 0; x -= 1) {
      const idx = y * cols + x;
      if (dist[idx] === 0) continue;
      let d = dist[idx];
      if (x < cols - 1) d = Math.min(d, dist[idx + 1] + 1);
      if (y < rows - 1) d = Math.min(d, dist[idx + cols] + 1);
      if (x < cols - 1 && y < rows - 1) d = Math.min(d, dist[idx + cols + 1] + 1.414);
      if (x > 0 && y < rows - 1) d = Math.min(d, dist[idx + cols - 1] + 1.414);
      dist[idx] = d;
    }
  }

  // Smoothly normalize into [0..1] for rounded garment volume
  const maxRadius = Math.max(cols, rows) * 0.16;
  const normalized = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    const t = Math.min(1, dist[i] / maxRadius);
    // Smoothstep-like dome profile: steep near edge so side view is full, rounded in center
    normalized[i] = Math.pow(t, 0.55);
  }

  return normalized;
}

function createSilhouetteGeometry(width, height, cols, rows, depthMap, maxDepth, mirrorX = false) {
  const geom = new THREE.PlaneGeometry(width, height, cols - 1, rows - 1);
  const pos = geom.attributes.position;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const vertexIdx = row * cols + col;
      const mapCol = mirrorX ? cols - 1 - col : col;
      const d = depthMap[row * cols + mapCol];
      pos.setZ(vertexIdx, d * maxDepth);
    }
  }

  geom.computeVertexNormals();
  return geom;
}

function DualSideGarment({ frontImage, backImage }) {
  const groupRef = useRef(null);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const [frontTex, backTex] = useTexture([frontImage, backImage]);

  useEffect(() => {
    [frontTex, backTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    });
  }, [frontTex, backTex]);

  const { frontGeometry, backGeometry } = useMemo(() => {
    const cols = 96;
    const rows = 120;
    const width = 1.9;
    const height = 2.36;
    const maxDepth = 0.16;

    const depthMap = buildDepthMap(frontTex.image, cols, rows);

    return {
      frontGeometry: createSilhouetteGeometry(width, height, cols, rows, depthMap, maxDepth, false),
      backGeometry: createSilhouetteGeometry(width, height, cols, rows, depthMap, maxDepth, true),
    };
  }, [frontTex]);

  useEffect(() => {
    return () => {
      frontGeometry.dispose();
      backGeometry.dispose();
    };
  }, [frontGeometry, backGeometry]);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.025;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={frontGeometry} position={[0, 0, 0]}>
        <meshBasicMaterial
          map={frontTex}
          transparent
          alphaTest={0.12}
          toneMapped={false}
          side={THREE.FrontSide}
        />
      </mesh>

      <mesh
        geometry={backGeometry}
        position={[0, 0, 0]}
        rotation={[0, Math.PI, 0]}
      >
        <meshBasicMaterial
          map={backTex}
          transparent
          alphaTest={0.12}
          toneMapped={false}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

export default function ProductDualSide3D({ frontImage, backImage }) {
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  return (
    <Canvas
      camera={{ position: [0, 0, 3.65], fov: 38 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'grab',
        touchAction: 'pan-y',
      }}
    >
      <Suspense fallback={null}>
        <DualSideGarment frontImage={frontImage} backImage={backImage} />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.85}
        autoRotate={!reducedMotion}
        autoRotateSpeed={1.05}
        minPolarAngle={Math.PI / 2.25}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  );
}
