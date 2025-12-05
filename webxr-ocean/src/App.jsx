import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { XR, XRButton } from '@react-three/xr';
import { Sky, Environment } from '@react-three/drei';
import Ocean from './components/Ocean';
import OceanFloor from './components/OceanFloor';
import MarineLife from './components/MarineLife';
import UI from './components/UI';
import './styles.css';

function Experience() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.8} color="#5599cc" />
      <directionalLight
        position={[30, 50, 20]}
        intensity={2.0}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <hemisphereLight args={['#aaccff', '#3a7ca5', 1.0]} />

      {/* Environment */}
      <Sky
        distance={450000}
        sunPosition={[30, 50, 20]}
        inclination={0.6}
        azimuth={0.25}
      />
      <Environment preset="sunset" />

      {/* Ocean Components */}
      <Suspense fallback={null}>
        <Ocean />
        <OceanFloor />
        <MarineLife />
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <div id="app-container">
      {/* VR Enter Button */}
      <XRButton
        mode="immersive-vr"
        sessionInit={{
          requiredFeatures: ['local-floor', 'hand-tracking'],
          optionalFeatures: ['bounded-floor']
        }}
      />

      {/* 2D UI Overlay */}
      <UI />

      {/* Three.js Canvas with XR */}
      <Canvas
        shadows
        camera={{ position: [0, 10, 20], fov: 60 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      >
        <XR>
          <Experience />
        </XR>
      </Canvas>
    </div>
  );
}
