import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function OceanFloor() {
  const floorRef = useRef();
  const causticsRef = useRef();

  // Generate terrain
  const floorGeometry = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(200, 200, 120, 120);
    const positions = geometry.attributes.position.array;

    // Create natural terrain with multi-octave noise
    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 2];

      const noise1 = Math.sin(x * 0.05) * Math.cos(z * 0.04) * 1.2;
      const noise2 = Math.sin(x * 0.2) * Math.cos(z * 0.15) * 0.5;
      const noise3 = Math.sin(x * 0.8) * Math.cos(z * 0.6) * 0.2;

      positions[i + 1] = noise1 + noise2 + noise3;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.computeVertexNormals();

    return geometry;
  }, []);

  // Caustics shader
  const causticsMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        intensity: { value: 1.2 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        varying vec3 vNormal;

        void main() {
          vUv = uv;
          vPosition = position;
          vNormal = normal;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform float intensity;
        varying vec2 vUv;
        varying vec3 vPosition;
        varying vec3 vNormal;

        float causticPattern(vec2 uv, float t) {
          vec2 p = uv * 3.0;
          float wave1 = sin(p.x * 3.0 + t) * cos(p.y * 2.0 + t * 0.8);
          float wave2 = sin(p.x * 2.0 - t * 0.7) * cos(p.y * 3.0 - t);

          vec2 gradient = vec2(
            cos(p.x * 3.0 + t) * 3.0 - sin(p.x * 2.0 - t * 0.7) * 2.0,
            -sin(p.y * 2.0 + t * 0.8) * 2.0 - cos(p.y * 3.0 - t) * 3.0
          );

          vec2 refracted = p + gradient * 0.3;
          float caustic = 1.0 / (length(fwidth(refracted)) + 0.1);

          return caustic;
        }

        void main() {
          vec2 uv = vUv;

          float caustic1 = causticPattern(uv, time * 0.5);
          float caustic2 = causticPattern(uv * 1.5 + 0.3, time * 0.3);
          float caustic3 = causticPattern(uv * 0.8 - 0.2, time * 0.7);

          float caustic = (caustic1 * 0.5 + caustic2 * 0.3 + caustic3 * 0.2);
          caustic = pow(caustic * 0.15, 1.5) * intensity;

          vec3 lightDir = normalize(vec3(30.0, 50.0, 20.0) - vPosition);
          float lightInfluence = max(dot(vNormal, lightDir), 0.0);
          caustic *= lightInfluence;

          vec3 causticColor = mix(vec3(0.6, 0.9, 1.0), vec3(1.0), caustic);

          gl_FragColor = vec4(causticColor * caustic, 1.0);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }, []);

  useFrame((state) => {
    if (causticsMaterial) {
      causticsMaterial.uniforms.time.value = state.clock.elapsedTime;
    }
  });

  return (
    <group>
      {/* Sand Floor */}
      <mesh
        ref={floorRef}
        geometry={floorGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -10, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#f4e4c1"
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Caustics Overlay */}
      <mesh
        ref={causticsRef}
        geometry={floorGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -9.9, 0]}
      >
        <primitive object={causticsMaterial} />
      </mesh>
    </group>
  );
}
