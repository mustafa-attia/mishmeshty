"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Preload } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { FlowerPetal } from "./FlowerPetal";

function Flower() {
  const flower = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!flower.current) return;
    const zoom = THREE.MathUtils.smoothstep(state.clock.elapsedTime - 2.2, 0, 4);
    flower.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
    flower.current.position.y = THREE.MathUtils.lerp(-0.45, 0.05, zoom);
  });

  const outerPetals = Array.from({ length: 10 }, (_, index) => (
    <FlowerPetal key={`outer-${index}`} angle={(index / 10) * Math.PI * 2} ring={0} index={index} />
  ));
  const innerPetals = Array.from({ length: 8 }, (_, index) => (
    <FlowerPetal key={`inner-${index}`} angle={(index / 8) * Math.PI * 2 + 0.22} ring={1} index={index} />
  ));

  return (
    <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.12}>
      <group ref={flower} position={[0, -0.45, 0]} rotation={[0.2, 0, 0]}>
        <mesh position={[0, -1.75, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 3.2, 14]} />
          <meshPhysicalMaterial color="#3f8f67" roughness={0.4} clearcoat={0.12} />
        </mesh>
        {[0, 1].map((side) => (
          <mesh
            key={side}
            position={[side === 0 ? -0.32 : 0.32, -1.72, 0]}
            rotation={[0, 0, side === 0 ? -0.72 : 0.72]}
            scale={[0.2, 0.9, 0.08]}
          >
            <sphereGeometry args={[1, 18, 10]} />
            <meshPhysicalMaterial color="#63a879" roughness={0.5} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <group position={[0, 0.95, 0]} scale={0.78}>
          {outerPetals}
          {innerPetals}
          <mesh position={[0, 0, 0]} scale={[0.34, 0.34, 0.34]}>
            <sphereGeometry args={[1, 24, 16]} />
            <meshPhysicalMaterial color="#ffc1d6" roughness={0.24} clearcoat={0.5} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function Particles() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const values = new Float32Array(160 * 3);
    for (let i = 0; i < 160; i++) {
      const seed = i * 12.9898;
      const radius = 2.2 + (((seed * 78.233) % 1 + 1) % 1) * 4;
      const angle = ((((seed + 17.17) * 78.233) % 1 + 1) % 1) * Math.PI * 2;
      const vertical = ((((seed + 41.41) * 78.233) % 1 + 1) % 1) - 0.5;
      values[i * 3] = Math.cos(angle) * radius;
      values[i * 3 + 1] = vertical * 6;
      values[i * 3 + 2] = Math.sin(angle) * radius - 1;
    }
    return values;
  }, []);

  useFrame((state) => {
    if (!points.current) return;
    points.current.rotation.y = state.clock.elapsedTime * 0.018;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffc1d6" size={0.025} transparent opacity={0.72} sizeAttenuation />
    </points>
  );
}

export default function FlowerScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.3, 6.2], fov: 38 }}
    >
      <color attach="background" args={["#050509"]} />
      <fog attach="fog" args={["#050509", 7, 12]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={3.2} color="#fff0f5" castShadow />
      <pointLight position={[-3, 1, 3]} intensity={18} distance={7} color="#ff6b9d" />
      <pointLight position={[3, -1, 2]} intensity={8} distance={6} color="#b82958" />
      <Particles />
      <Flower />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.62} luminanceSmoothing={0.75} intensity={0.7} mipmapBlur />
        <Vignette eskil={false} offset={0.16} darkness={0.7} />
      </EffectComposer>
      <Preload all />
    </Canvas>
  );
}
