"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Preload } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FlowerPetal } from "./FlowerPetal";

function seededRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function Flower() {
  const flower = useRef<THREE.Group>(null);
  const stemGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -3.2, 0),
      new THREE.Vector3(0.02, -2.35, 0.02),
      new THREE.Vector3(0.12, -1.35, -0.02),
      new THREE.Vector3(0, 0.95, 0),
    ]);
    return new THREE.TubeGeometry(curve, 56, 0.055, 12, false);
  }, []);

  useFrame((state) => {
    if (!flower.current) return;
    const zoom = THREE.MathUtils.smoothstep(state.clock.elapsedTime - 2.2, 0, 4);
    flower.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.18) * 0.12;
    flower.current.position.y = THREE.MathUtils.lerp(-0.2, 0.35, zoom);
  });

  const outerPetals = Array.from({ length: 12 }, (_, index) => (
    <FlowerPetal key={`outer-${index}`} angle={(index / 12) * Math.PI * 2} ring={0} index={index} />
  ));
  const middlePetals = Array.from({ length: 10 }, (_, index) => (
    <FlowerPetal key={`middle-${index}`} angle={(index / 10) * Math.PI * 2 + 0.16} ring={1} index={index} />
  ));
  const innerPetals = Array.from({ length: 8 }, (_, index) => (
    <FlowerPetal key={`inner-${index}`} angle={(index / 8) * Math.PI * 2 + 0.42} ring={2} index={index} />
  ));

  return (
    <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.12}>
      <group ref={flower} position={[0, -0.45, 0]} rotation={[0.2, 0, 0]}>
        <mesh geometry={stemGeometry}>
          <meshPhysicalMaterial color="#3f805d" roughness={0.48} clearcoat={0.08} />
        </mesh>
        {[0, 1].map((side) => (
          <mesh
            key={side}
            position={[side === 0 ? -0.28 : 0.28, -1.75, side === 0 ? 0.02 : -0.02]}
            rotation={[side === 0 ? -0.12 : 0.12, side === 0 ? -0.35 : 0.35, side === 0 ? -0.58 : 0.58]}
            scale={[0.14, 0.6, 0.26]}
          >
            <sphereGeometry args={[1, 18, 10]} />
            <meshPhysicalMaterial color="#568c68" roughness={0.52} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <group position={[0, 0.95, 0]} scale={0.88}>
          {outerPetals}
          {middlePetals}
          {innerPetals}
          <mesh position={[0, 0.08, 0.14]} scale={[0.18, 0.14, 0.12]}>
            <sphereGeometry args={[1, 28, 20]} />
            <meshPhysicalMaterial color="#ffd179" roughness={0.4} clearcoat={0.16} />
          </mesh>
          {Array.from({ length: 7 }, (_, index) => {
            const angle = (index / 7) * Math.PI * 2;
            return (
              <mesh key={`stamen-${index}`} position={[Math.cos(angle) * 0.13, 0.08 + Math.sin(angle) * 0.11, 0.25]}>
                <sphereGeometry args={[0.027, 10, 8]} />
                <meshStandardMaterial color="#fff0b0" roughness={0.45} />
              </mesh>
            );
          })}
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
      const radius = 2.2 + seededRandom(i * 3) * 4;
      const angle = seededRandom(i * 3 + 1) * Math.PI * 2;
      const vertical = seededRandom(i * 3 + 2) - 0.5;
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
      <pointsMaterial color="#a6d9ff" size={0.035} transparent opacity={0.62} sizeAttenuation />
    </points>
  );
}

function ResponsiveCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.position.set(0, 0.55, size.width < 480 ? 11.2 : size.width < 768 ? 9.4 : 8.4);
    camera.updateProjectionMatrix();
  }, [camera, size.width]);

  return null;
}

export default function FlowerScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.55, 8.4], fov: 42 }}
    >
      <ResponsiveCamera />
      <color attach="background" args={["#050509"]} />
      <fog attach="fog" args={["#050509", 7, 12]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 4]} intensity={2.8} color="#eaf4ff" />
      <pointLight position={[-3, 1, 3]} intensity={18} distance={7} color="#52aaff" />
      <pointLight position={[3, -1, 2]} intensity={8} distance={6} color="#8278ff" />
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
