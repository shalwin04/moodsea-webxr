import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useOceanStore } from '../store/oceanStore';

export default function Ocean() {
  const meshRef = useRef();
  const ripples = useRef([]);
  const { addPurity } = useOceanStore();

  // Water shader material
  const waterMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        waterColor: { value: new THREE.Color(0x1a8fb5) },
        deepWaterColor: { value: new THREE.Color(0x0d5f7f) },
        transparency: { value: 0.75 }
      },
      vertexShader: `
        uniform float time;
        varying vec3 vPosition;
        varying vec3 vNormal;
        varying float vHeight;

        // Gerstner Wave
        vec3 gerstnerWave(vec2 pos, float amplitude, float wavelength, float speed, vec2 direction, float steepness) {
          float k = 2.0 * 3.14159 / wavelength;
          float c = sqrt(9.8 / k);
          vec2 d = normalize(direction);
          float f = k * (dot(d, pos) - c * speed * time);
          float a = steepness * amplitude;

          return vec3(
            d.x * a * cos(f),
            a * sin(f),
            d.y * a * cos(f)
          );
        }

        void main() {
          vPosition = position;
          vec3 pos = position;

          // Multiple waves for realistic ocean
          pos += gerstnerWave(position.xy, 0.6, 15.0, 0.5, vec2(1.0, 0.3), 0.5);
          pos += gerstnerWave(position.xy, 0.4, 10.0, 0.7, vec2(0.7, 0.7), 0.4);
          pos += gerstnerWave(position.xy, 0.3, 6.0, 1.0, vec2(0.4, 0.9), 0.3);
          pos += gerstnerWave(position.xy, 0.2, 4.0, 1.4, vec2(-0.6, 0.7), 0.25);

          vHeight = pos.y;
          vNormal = normal;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 waterColor;
        uniform vec3 deepWaterColor;
        uniform float transparency;
        uniform float time;
        varying vec3 vPosition;
        varying vec3 vNormal;
        varying float vHeight;

        void main() {
          vec3 normal = normalize(vNormal);
          vec3 lightDir = normalize(vec3(30.0, 50.0, 20.0) - vPosition);

          // Fresnel effect
          vec3 viewDir = normalize(cameraPosition - vPosition);
          float fresnel = 0.1 + 0.9 * pow(1.0 - dot(viewDir, normal), 2.0);

          // Lighting
          float diffuse = max(dot(normal, lightDir), 0.0);
          vec3 halfDir = normalize(lightDir + viewDir);
          float specular = pow(max(dot(normal, halfDir), 0.0), 128.0);

          // Color mixing
          vec3 color = mix(waterColor, deepWaterColor, fresnel * 0.7);
          color += vec3(specular * 0.8);
          color += vec3(diffuse * 0.3);

          // Shimmer
          float shimmer = sin(vPosition.x * 2.0 + time * 2.0) * cos(vPosition.z * 2.0 + time * 1.5) * 0.05;
          color += vec3(shimmer);

          gl_FragColor = vec4(color, transparency);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide
    });
  }, []);

  // Handle click/touch interaction (simplified for now)
  const handleClick = (event) => {
    const point = event.point;

    // Add ripple at interaction point
    ripples.current.push({
      x: point.x,
      z: point.z,
      time: 0,
      strength: 1.5
    });

    // Add small purity for interaction
    addPurity(0.5);
  };

  // Animation loop
  useFrame((state, delta) => {
    if (waterMaterial) {
      waterMaterial.uniforms.time.value = state.clock.elapsedTime;
    }

    // Update ripples
    if (meshRef.current && meshRef.current.geometry) {
      const positionAttribute = meshRef.current.geometry.attributes.position;
      const vertex = new THREE.Vector3();

      // Apply ripple effects
      ripples.current = ripples.current.filter((ripple) => {
        ripple.time += delta;
        const radius = ripple.time * 8.0;

        if (radius > 15) return false; // Remove old ripples

        // Modify vertices for ripple effect
        for (let i = 0; i < positionAttribute.count; i++) {
          vertex.fromBufferAttribute(positionAttribute, i);
          const dx = vertex.x - ripple.x;
          const dz = vertex.z - ripple.z;
          const dist = Math.sqrt(dx * dx + dz * dz);

          if (dist < radius && dist > radius - 2) {
            const wave = Math.sin((radius - dist) * 2.0) * ripple.strength * 0.8;
            const falloff = 1.0 - (ripple.time / (15 / 8.0));
            vertex.y += wave * falloff * delta * 10;
            positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
          }
        }

        return true;
      });

      positionAttribute.needsUpdate = true;
      meshRef.current.geometry.computeVertexNormals();
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      receiveShadow
      onClick={handleClick}
      onPointerDown={handleClick}
    >
      <planeGeometry args={[200, 200, 128, 128]} />
      <primitive object={waterMaterial} />
    </mesh>
  );
}
