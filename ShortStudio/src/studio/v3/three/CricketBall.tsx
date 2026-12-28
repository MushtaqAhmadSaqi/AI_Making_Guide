import React from 'react';
import * as THREE from 'three';
import {mulberry32} from '../core/easing.ts';

function buildLeatherTextures(): {albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture} {
  const size = 512;
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctx = cColor.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const btx = cBump.getContext('2d')!;

  // Rich crimson leather base with subtle darkening near poles
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#6B0F17');
  grad.addColorStop(0.5, '#A31B24');
  grad.addColorStop(1, '#5D0C14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  btx.fillStyle = '#808080';
  btx.fillRect(0, 0, size, size);

  // Seeded leather pebble grain
  const rng = mulberry32(1992);
  for (let i = 0; i < 4200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.8 + rng() * 2.1;
    const shade = rng() > 0.5 ? 'rgba(255,120,110,0.08)' : 'rgba(25,0,0,0.14)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const bv = Math.round(108 + rng() * 44);
    btx.fillStyle = `rgb(${bv},${bv},${bv})`;
    btx.beginPath();
    btx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    btx.fill();
  }

  // Fine equatorial stitched seam band (classic 6-row white cotton stitching)
  const midY = size / 2;
  ctx.fillStyle = '#4B080F';
  ctx.fillRect(0, midY - 14, size, 28);
  btx.fillStyle = '#555555';
  btx.fillRect(0, midY - 14, size, 28);

  const stitchRows = [-10, -5, 5, 10];
  for (const offset of stitchRows) {
    for (let x = 2; x < size; x += 10) {
      ctx.fillStyle = '#F7F4ED';
      ctx.fillRect(x, midY + offset - 1.2, 5.5, 2.4);
      btx.fillStyle = '#EFEFEF';
      btx.fillRect(x, midY + offset - 1.4, 5.5, 2.8);
    }
  }
  // Center seam ridge
  ctx.fillStyle = '#C9BEAC';
  ctx.fillRect(0, midY - 1.4, size, 2.8);
  btx.fillStyle = '#FFFFFF';
  btx.fillRect(0, midY - 2, size, 4);

  const albedo = new THREE.CanvasTexture(cColor);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.anisotropy = 4;

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = THREE.RepeatWrapping;
  bump.anisotropy = 4;

  return {albedo, bump};
}

export interface CricketBallProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  squashY?: number;
}

/**
 * Reusable procedural 3D red leather cricket ball with raised white stitched seam,
 * pebbled leather bump map, specular clearcoat shine, and zero external texture dependency.
 */
export const CricketBall: React.FC<CricketBallProps> = ({
  position = [0, 0, 0],
  rotation = [0.22, 0.35, 0.16],
  radius = 0.56,
  squashY = 1.0,
}) => {
  const {albedo, bump} = React.useMemo(() => buildLeatherTextures(), []);
  React.useEffect(() => {
    return () => {
      albedo.dispose();
      bump.dispose();
    };
  }, [albedo, bump]);

  const scaleXZ = squashY < 1 ? 1 + (1 - squashY) * 0.55 : 1;

  return (
    <group position={position} rotation={rotation} scale={[scaleXZ, squashY, scaleXZ]}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, 64, 48]} />
        <meshPhysicalMaterial
          map={albedo}
          bumpMap={bump}
          bumpScale={0.018}
          roughness={0.34}
          metalness={0.04}
          clearcoat={0.55}
          clearcoatRoughness={0.28}
        />
      </mesh>
      {/* Subtle 3D raised equatorial seam cord catching key light */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.003, radius * 0.013, 10, 72]} />
        <meshStandardMaterial color="#E9E0CF" roughness={0.62} />
      </mesh>
      <mesh position={[0, radius * 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.998, radius * 0.008, 8, 72]} />
        <meshStandardMaterial color="#F7F4ED" roughness={0.58} />
      </mesh>
      <mesh position={[0, -radius * 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.998, radius * 0.008, 8, 72]} />
        <meshStandardMaterial color="#F7F4ED" roughness={0.58} />
      </mesh>
    </group>
  );
};

/** Physical contact shadow ellipse tightening and darkening as ball approaches y = 0. */
export const GroundContactShadow: React.FC<{
  heightM: number;
  floorY?: number;
  baseRadius?: number;
  x?: number;
  z?: number;
}> = ({heightM, floorY = 0, baseRadius = 0.42, x = 0, z = 0}) => {
  const factor = Math.max(0, Math.min(1, 1 - heightM / 1.45));
  const r = baseRadius * (1.85 - factor * 0.95);
  const opacity = 0.14 + factor * factor * 0.56;
  return (
    <mesh position={[x, floorY + 0.002, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 48]} />
      <meshBasicMaterial color="#020406" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};
