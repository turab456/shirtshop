import { Suspense, useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { Center, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import { Loader } from '../common/Loader';

function GarmentMesh({ modelPath }) {
  const { scene } = useGLTF(modelPath);

  const { clonedScene, normalizedScale } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const targetSize = 2.25;
    return {
      clonedScene: clone,
      normalizedScale: targetSize / maxDim,
    };
  }, [scene]);

  return (
    <Center>
      <primitive object={clonedScene} scale={normalizedScale} />
    </Center>
  );
}

export default function ProductModel({ modelPath }) {
  return (
    <Canvas
      camera={{ position: [0, 0.05, 3.35], fov: 38 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'grab',
        touchAction: 'pan-y',
      }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 4]} intensity={1.35} castShadow={false} />
      <directionalLight position={[-3, 2, 2]} intensity={0.7} />
      <directionalLight position={[0, 3, -4]} intensity={0.85} color="#f8dfe6" />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 4, 3]}
          scale={[6, 3, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[-4, 1, 2]}
          scale={[3, 4, 1]}
          color="#ffeef2"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[4, 1, 2]}
          scale={[3, 4, 1]}
          color="#ffeef2"
        />
      </Environment>

      <Suspense fallback={null}>
        <GarmentMesh modelPath={modelPath} />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.85}
        zoomSpeed={0.65}
        minDistance={2.1}
        maxDistance={4.8}
        minPolarAngle={Math.PI / 3.5}
        maxPolarAngle={Math.PI / 1.65}
      />
    </Canvas>
  );
}

export function ProductModelFallback() {
  return <Loader label="Loading 3D garment" />;
}
