// components/FragranceBottle3D.tsx
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, MutableRefObject } from "react";
import * as THREE from "three";

function Bottle({ pointer }: { pointer: MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    // ease toward the mouse position
    target.current.x += (pointer.current.x - target.current.x) * 0.06;
    target.current.y += (pointer.current.y - target.current.y) * 0.06;

    groupRef.current.rotation.y = target.current.x * 0.6 + Math.sin(Date.now() * 0.0002) * 0.1;
    groupRef.current.rotation.x = target.current.y * 0.3;
    groupRef.current.position.y = Math.sin(Date.now() * 0.0006) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {/* Bottle body — glass */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.9, 1.1, 2.2, 32]} />
        <meshPhysicalMaterial
          color="#f5f3ee"
          transmission={0.92}
          roughness={0.05}
          thickness={0.6}
          ior={1.4}
          clearcoat={1}
        />
      </mesh>

      {/* Liquid inside */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.75, 0.9, 1.5, 32]} />
        <meshPhysicalMaterial
          color="#c8935a"
          transmission={0.6}
          roughness={0.1}
          thickness={0.4}
        />
      </mesh>

      {/* Neck */}
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.28, 0.35, 0.5, 32]} />
        <meshPhysicalMaterial color="#f5f3ee" transmission={0.9} roughness={0.05} />
      </mesh>

      {/* Cap */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.55, 32]} />
        <meshStandardMaterial color="#9c8b4e" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Cap top ring detail */}
      <mesh position={[0, 1.95, 0]}>
        <torusGeometry args={[0.42, 0.03, 16, 32]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function FragranceBottle3D() {
  const pointer = useRef({ x: 0, y: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  }

  return (
    <div
      className="w-full h-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointer.current.x = 0;
        pointer.current.y = 0;
      }}
    >
      <Canvas camera={{ position: [0, 0, 5.5], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 4]} intensity={1.4} color="#ffffff" />
        <pointLight position={[-3, -1, 2]} intensity={0.6} color="#9c8b4e" />
        <Bottle pointer={pointer} />
      </Canvas>
    </div>
  );
}