"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type FlowerPetalProps = {
  angle: number;
  ring: number;
  index: number;
};

function createPetalGeometry(length: number, width: number, thickness: number) {
  const segmentsU = 24;
  const segmentsV = 12;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segmentsV; iy++) {
    const v = iy / segmentsV;
    for (let ix = 0; ix <= segmentsU; ix++) {
      const u = ix / segmentsU * 2 - 1;
      const taper = Math.sin(v * Math.PI);
      const curl = -0.8 * v * v + 0.18 * v;
      const side = u * width * taper;
      const y = v * length;
      const z = curl + thickness * Math.cos(u * Math.PI * 0.5);
      positions.push(side, y, z);
    }
  }

  for (let iy = 0; iy < segmentsV; iy++) {
    for (let ix = 0; ix < segmentsU; ix++) {
      const a = iy * (segmentsU + 1) + ix;
      const b = a + segmentsU + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function FlowerPetal({ angle, ring, index }: FlowerPetalProps) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => createPetalGeometry(
    ring === 0 ? 2.05 : 1.72,
    ring === 0 ? 0.72 : 0.58,
    ring === 0 ? 0.16 : 0.12,
  ), [ring]);

  useFrame((state) => {
    if (!group.current) return;
    const delay = index * 0.055 + ring * 0.32;
    const t = THREE.MathUtils.smoothstep(state.clock.elapsedTime - delay, 0.3, 2.25);
    const open = ring === 0 ? 0.82 : 1.12;
    group.current.rotation.z = -angle;
    group.current.rotation.x = THREE.MathUtils.lerp(-0.78, open, t);
    group.current.scale.setScalar(THREE.MathUtils.lerp(0.05, 1, t));
  });

  return (
    <group ref={group} rotation={[0, 0, angle]} position={[0, 0.15 + ring * 0.06, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={ring === 0 ? "#ff93b8" : "#ff729e"}
          roughness={0.28}
          metalness={0.02}
          clearcoat={0.45}
          clearcoatRoughness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
