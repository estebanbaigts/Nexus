import { Suspense, useState, type MutableRefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import * as THREE from 'three';
import { Starfield } from './Starfield';
import { CameraRig } from './CameraRig';
import { IntroWorld } from './IntroWorld';
import { UniverseWorld } from './UniverseWorld';
import { TechWorld } from './TechWorld';
import { ExperimentsWorld } from './ExperimentsWorld';
import { ContactWorld } from './ContactWorld';
import { Effects } from './Effects';
import { SceneReady } from './SceneReady';
import { WorldGate } from './WorldGate';
import { live, setUI } from '../lib/store';

/** One persistent canvas; all five worlds live in the same space along −Z. */
/**
 * eventSource: the app root. Pointer events are read there instead of on the canvas,
 * so the HTML layer on top (pointer-events: none) never blocks 3D hover and clicks.
 */
export function Experience({ eventSource }: { eventSource: MutableRefObject<HTMLElement> }) {
  const high = live.tier === 'high';
  const [dpr, setDpr] = useState<number>(high ? Math.min(window.devicePixelRatio, 1.75) : Math.min(window.devicePixelRatio, 1.25));
  const [fx, setFx] = useState(high);

  return (
    <Canvas
      className="webgl"
      eventSource={eventSource}
      eventPrefix="client"
      dpr={dpr}
      gl={{ antialias: !high, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 45, near: 0.1, far: 320, position: [0, 3, 30] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
      onPointerMissed={(e) => {
        if (e.target instanceof HTMLCanvasElement) setUI({ focus: null });
      }}
    >
      <color attach="background" args={['#050609']} />
      <fog attach="fog" args={['#050609', 26, 70]} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr((d) => Math.max(1, d - 0.25));
          setFx(false);
        }}
      />
      <AdaptiveDpr pixelated={false} />

      <ambientLight intensity={0.12} />
      <directionalLight position={[-6, 9, 4]} intensity={1.1} color="#cfdcff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3} color="#3d7dff" position={[-5, 3, -5]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#7b5cff" position={[5, -2, 5]} scale={[8, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[0, 8, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Starfield count={high ? 9000 : 3500} />
        <WorldGate k={0}><IntroWorld /></WorldGate>
        <WorldGate k={1}><UniverseWorld /></WorldGate>
        <WorldGate k={2}><TechWorld /></WorldGate>
        <WorldGate k={3}><ExperimentsWorld /></WorldGate>
        <WorldGate k={4}><ContactWorld /></WorldGate>
        <CameraRig />
        <SceneReady />
      </Suspense>
      {fx && <Effects />}
    </Canvas>
  );
}
