// components/AccessoryBeads3D.tsx
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";

function BeadRing() {
  const groupRef = useRef<THREE.Group>(null);

  const beadCount = 27;
  const radius = 1.6;

  const beads = useMemo(() => {
    return Array.from({ length: beadCount }).map((_, i) => {
      const angle = (i / beadCount) * Math.PI * 2;
      return {
        position: [Math.cos(angle) * radius, Math.sin(angle) * radius, 0] as [number, number, number],
        isDivider: i % 9 === 0,
      };
    });
  }, []);

  useFrame(() => {
    if (!groupRef.current) return;
    // Purely time-based idle motion — no pointer input at all
    groupRef.current.rotation.y = Date.now() * 0.00025;
    groupRef.current.position.y = Math.sin(Date.now() * 0.0004) * 0.08;
  });

  return (
    <group ref={groupRef} rotation={[0.3, 0, 0.15]}>
      {beads.map((bead, i) => (
        <mesh key={i} position={bead.position}>
          <sphereGeometry args={[bead.isDivider ? 0.15 : 0.11, 32, 32]} />
          <meshPhysicalMaterial
            color={bead.isDivider ? "#9c8b4e" : "#2a2015"}
            roughness={bead.isDivider ? 0.25 : 0.4}
            metalness={bead.isDivider ? 0.6 : 0.1}
            clearcoat={0.8}
          />
        </mesh>
      ))}

      <mesh>
        <torusGeometry args={[radius, 0.015, 16, 100]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
      </mesh>

      <mesh position={[0, -radius - 0.45, 0]}>
        <coneGeometry args={[0.18, 0.9, 16]} />
        <meshStandardMaterial color="#9c8b4e" roughness={0.6} />
      </mesh>
      <mesh position={[0, -radius - 0.02, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 16]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}

export default function AccessoryBeads3D() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 42 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 4]} intensity={1.3} color="#ffffff" />
      <pointLight position={[-3, -1, 2]} intensity={0.6} color="#9c8b4e" />
      <BeadRing />
    </Canvas>
  );
}