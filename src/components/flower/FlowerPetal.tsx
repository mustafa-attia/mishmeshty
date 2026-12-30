"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type FlowerPetalProps = {
  angle: number;
  ring: number;
  index: number;
};

function seededRandom(seed: number) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return value - Math.floor(value);
}

const PETAL_RINGS = [
  { length: 1.62, width: 0.54, color: "#397be8" },
  { length: 1.34, width: 0.46, color: "#62aaff" },
  { length: 1.08, width: 0.39, color: "#a6d9ff" },
] as const;

function createPetalGeometry(length: number, width: number) {
  const segmentsAcross = 20;
  const segmentsLength = 28;
  const layerSize = (segmentsAcross + 1) * (segmentsLength + 1);
  const positions = new Float32Array(layerSize * 2 * 3);
  const indices: number[] = [];

  for (let layer = 0; layer < 2; layer++) {
    for (let row = 0; row <= segmentsLength; row++) {
      const t = row / segmentsLength;
      const profile = Math.pow(Math.sin(Math.PI * t), 0.68) * (0.72 + 0.34 * t);
      const halfWidth = width * profile;

      for (let column = 0; column <= segmentsAcross; column++) {
        const u = (column / segmentsAcross) * 2 - 1;
        const index = layer * layerSize + row * (segmentsAcross + 1) + column;
        const cup = 0.16 * u * u * profile - 0.065 * Math.sin(Math.PI * t);
        const thickness = layer === 0 ? 0.025 * Math.sin(Math.PI * t) : -0.025 * Math.sin(Math.PI * t);
        positions[index * 3] = u * halfWidth;
        positions[index * 3 + 1] = t * length;
        positions[index * 3 + 2] = cup + thickness;
      }
    }
  }

  for (let row = 0; row < segmentsLength; row++) {
    for (let column = 0; column < segmentsAcross; column++) {
      const a = row * (segmentsAcross + 1) + column;
      const b = a + segmentsAcross + 1;
      const backA = a + layerSize;
      const backB = b + layerSize;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
      indices.push(backA, backB, backA + 1, backB, backB + 1, backA + 1);
    }
  }

  const edgePairs: number[][] = [];
  for (let column = 0; column < segmentsAcross; column++) {
    edgePairs.push([column, column + 1]);
    edgePairs.push([segmentsLength * (segmentsAcross + 1) + column + 1, segmentsLength * (segmentsAcross + 1) + column]);
  }
  for (let row = 0; row < segmentsLength; row++) {
    edgePairs.push([row * (segmentsAcross + 1), (row + 1) * (segmentsAcross + 1)]);
    edgePairs.push([(row + 1) * (segmentsAcross + 1) + segmentsAcross, row * (segmentsAcross + 1) + segmentsAcross]);
  }
  for (const [start, end] of edgePairs) {
    const backStart = start + layerSize;
    const backEnd = end + layerSize;
    indices.push(start, backStart, end, end, backStart, backEnd);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function FlowerPetal({ angle, ring, index }: FlowerPetalProps) {
  const group = useRef<THREE.Group>(null);
  const viewport = useThree((state) => state.viewport);
  const config = PETAL_RINGS[ring];
  const geometry = useMemo(
    () => createPetalGeometry(config.length, config.width),
    [config.length, config.width],
  );
  const flight = useMemo(() => {
    const seed = ring * 100 + index * 7;
    const side = Math.floor(seededRandom(seed) * 4);
    const horizontal = (seededRandom(seed + 1) - 0.5) * viewport.width * 1.1;
    const vertical = (seededRandom(seed + 2) - 0.5) * viewport.height * 1.1;
    const edgeX = viewport.width * 0.56;
    const edgeY = viewport.height * 0.56;
    const start: [number, number, number] = [
      side === 0 ? -edgeX : side === 1 ? edgeX : horizontal,
      side === 2 ? -edgeY : side === 3 ? edgeY : vertical,
      0.2 + seededRandom(seed + 3) * 0.7,
    ];

    return {
      start,
      delay: seededRandom(seed + 4) * 1.8,
      rotation: (seededRandom(seed + 5) - 0.5) * Math.PI * 4,
      arc: 0.3 + seededRandom(seed + 6) * 0.65,
      arcAngle: seededRandom(seed + 7) * Math.PI * 2,
    };
  }, [index, ring, viewport.height, viewport.width]);

  useFrame((state) => {
    if (!group.current) return;
    const progress = THREE.MathUtils.smoothstep(state.clock.elapsedTime - flight.delay, 0.2, 3.8);
    const flutter = Math.sin(state.clock.elapsedTime * 0.7 + index * 1.7) * 0.012 * progress;
    const arc = Math.sin(progress * Math.PI) * flight.arc;
    group.current.position.set(
      THREE.MathUtils.lerp(flight.start[0], 0, progress) + Math.cos(flight.arcAngle) * arc,
      THREE.MathUtils.lerp(flight.start[1], ring * 0.035, progress) + Math.sin(flight.arcAngle) * arc,
      THREE.MathUtils.lerp(flight.start[2], ring * 0.04 - 0.04, progress),
    );
    group.current.rotation.z = THREE.MathUtils.lerp(flight.rotation, angle, progress) + flutter;
    group.current.rotation.y = Math.sin(index * 2.4 + ring) * 0.11 * progress;
    const naturalScale = 1 + Math.sin(index * 1.9 + ring) * 0.045;
    const appear = THREE.MathUtils.smoothstep(state.clock.elapsedTime - flight.delay, 0, 0.5);
    group.current.scale.setScalar(THREE.MathUtils.lerp(0.22, naturalScale, progress) * appear);
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={config.color}
          roughness={0.46}
          metalness={0}
          clearcoat={0.18}
          clearcoatRoughness={0.34}
        />
      </mesh>
    </group>
  );
}
