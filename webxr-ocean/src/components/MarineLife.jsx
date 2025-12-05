import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useOceanStore } from '../store/oceanStore';

function Fish({ position, color, userData }) {
  const ref = useRef();

  useFrame((state) => {
    if (ref.current) {
      const { speed, phase, radius, yOffset } = userData;
      const angle = state.clock.elapsedTime * speed + phase;

      ref.current.position.x = Math.cos(angle) * radius;
      ref.current.position.z = Math.sin(angle) * radius;
      ref.current.position.y = yOffset + Math.sin(state.clock.elapsedTime * 0.5 + phase) * 2;

      ref.current.rotation.y = angle + Math.PI / 2;
    }
  });

  return (
    <group ref={ref} position={position}>
      {/* Body */}
      <mesh castShadow>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshStandardMaterial
          color={color}
          metalness={0.7}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
      {/* Tail */}
      <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <coneGeometry args={[0.3, 0.5, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Fins */}
      <mesh position={[0.2, 0.3, 0]} rotation={[0, 0, Math.PI / 4]}>
        <coneGeometry args={[0.15, 0.3, 6]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Coral({ position, onInteract }) {
  const ref = useRef();
  const [restored, setRestored] = useState(false);

  const handleClick = () => {
    if (!restored) {
      setRestored(true);
      onInteract();
    }
  };

  const color = restored ? '#ff6b9d' : '#aaaaaa';

  return (
    <group ref={ref} position={position}>
      <mesh castShadow onClick={handleClick} onPointerDown={handleClick}>
        <sphereGeometry args={[0.8, 16, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.85}
          metalness={0.1}
        />
      </mesh>
    </group>
  );
}

export default function MarineLife() {
  const { purity, addPurity } = useOceanStore();

  // Fish count based on purity
  const fishCount = Math.floor(5 + (purity / 10) * 20);

  const fishColors = ['#ff6b6b', '#ffd93d', '#6bcf7f', '#4d96ff', '#c77dff'];

  return (
    <group>
      {/* Fish */}
      {[...Array(fishCount)].map((_, i) => (
        <Fish
          key={`fish-${i}`}
          position={[(Math.random() - 0.5) * 60, Math.random() * 15 - 5, (Math.random() - 0.5) * 60]}
          color={fishColors[Math.floor(Math.random() * fishColors.length)]}
          userData={{
            speed: 0.3 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
            radius: 10 + Math.random() * 15,
            yOffset: Math.random() * 8
          }}
        />
      ))}

      {/* Coral */}
      {[...Array(15)].map((_, i) => (
        <Coral
          key={`coral-${i}`}
          position={[(Math.random() - 0.5) * 70, -9, (Math.random() - 0.5) * 70]}
          onInteract={() => addPurity(2)}
        />
      ))}
    </group>
  );
}
