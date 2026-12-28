import React from 'react';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {EASE, lerp, mulberry32, progress} from '../core/easing.ts';

function useStaticTexture(path: string, srgb = true): THREE.Texture | null {
  const [tex, setTex] = React.useState<THREE.Texture | null>(null);

  React.useEffect(() => {
    let active = true;
    let created: THREE.Texture | null = null;
    const handle = delayRender(`Loading 3D texture ${path}`);
    const loader = new THREE.TextureLoader();
    loader.load(
      staticFile(path),
      (loadedTex) => {
        loadedTex.wrapS = THREE.RepeatWrapping;
        loadedTex.wrapT = THREE.ClampToEdgeWrapping;
        loadedTex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        loadedTex.anisotropy = 4;
        loadedTex.needsUpdate = true;
        if (active) {
          created = loadedTex;
          setTex(loadedTex);
        } else {
          loadedTex.dispose();
        }
        continueRender(handle);
      },
      undefined,
      (err) => {
        console.warn(`[ShortStudio V3] 3D texture failed: ${path}`, err);
        continueRender(handle);
      },
    );
    return () => {
      active = false;
      created?.dispose();
    };
  }, [path, srgb]);

  return tex;
}

const ATMOSPHERE_VERT = `
varying vec3 vNormal;
varying vec3 vWorldPos;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const ATMOSPHERE_FRAG = `
uniform vec3 uColor;
uniform vec3 uSunDir;
varying vec3 vNormal;
varying vec3 vWorldPos;
void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float rim = pow(clamp(1.0 - max(dot(vNormal, viewDir), 0.0), 0.0, 1.0), 2.8);
  float sunSide = clamp(dot(vNormal, normalize(uSunDir)) * 0.65 + 0.55, 0.15, 1.0);
  gl_FragColor = vec4(uColor, rim * sunSide * 0.85);
}
`;

const NIGHT_LIGHTS_VERT = `
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  vUv = uv;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const NIGHT_LIGHTS_FRAG = `
uniform sampler2D uNightTex;
uniform vec3 uSunDir;
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  float ndl = dot(normalize(vWorldNormal), normalize(uSunDir));
  float nightMask = smoothstep(0.12, -0.22, ndl);
  vec3 col = texture2D(uNightTex, vUv).rgb * vec3(1.15, 0.92, 0.65);
  gl_FragColor = vec4(col * nightMask * 1.15, nightMask * 0.92);
}
`;

export const TexturedPlanet: React.FC<{
  radius?: number;
  position?: [number, number, number];
  rotationSpeed?: number;
  cloudSpeed?: number;
  sunDirection?: [number, number, number];
  dayTexture?: string;
  specularTexture?: string;
  cloudsTexture?: string;
  lightsTexture?: string;
  atmosphereColor?: string;
  initialRotationY?: number;
  tiltDeg?: number;
}> = ({
  radius = 1.65,
  position = [0, 0, 0],
  rotationSpeed = 0.0045,
  cloudSpeed = 0.0062,
  sunDirection = [5, 2.2, 4],
  dayTexture = 'studio/textures/earth-day.jpg',
  specularTexture = 'studio/textures/earth-specular.jpg',
  cloudsTexture = 'studio/textures/earth-clouds.png',
  lightsTexture = 'studio/textures/earth-lights.png',
  atmosphereColor = '#6BC4FF',
  initialRotationY = -1.6,
  tiltDeg = 23.4,
}) => {
  const frame = useCurrentFrame();
  const day = useStaticTexture(dayTexture, true);
  const spec = useStaticTexture(specularTexture, false);
  const clouds = useStaticTexture(cloudsTexture, true);
  const lights = useStaticTexture(lightsTexture, true);

  const sunVec = React.useMemo(() => new THREE.Vector3(...sunDirection).normalize(), [sunDirection]);
  const atmoUniforms = React.useMemo(
    () => ({
      uColor: {value: new THREE.Color(atmosphereColor)},
      uSunDir: {value: sunVec},
    }),
    [atmosphereColor, sunVec],
  );
  const nightUniforms = React.useMemo(
    () => ({
      uNightTex: {value: lights},
      uSunDir: {value: sunVec},
    }),
    [lights, sunVec],
  );

  const rotY = initialRotationY + frame * rotationSpeed;
  const cloudRotY = initialRotationY + frame * cloudSpeed;

  return (
    <group position={position} rotation={[0, 0, (tiltDeg * Math.PI) / 180]}>
      {/* Earth surface */}
      {day && (
        <mesh rotation={[0, rotY, 0]}>
          <sphereGeometry args={[radius, 64, 48]} />
          <meshPhongMaterial
            map={day}
            specularMap={spec ?? undefined}
            specular={new THREE.Color('#4B799E')}
            shininess={22}
          />
        </mesh>
      )}
      {/* City lights blended strictly onto night side */}
      {lights && (
        <mesh rotation={[0, rotY, 0]}>
          <sphereGeometry args={[radius * 1.003, 48, 36]} />
          <shaderMaterial
            vertexShader={NIGHT_LIGHTS_VERT}
            fragmentShader={NIGHT_LIGHTS_FRAG}
            uniforms={nightUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* Cloud shell rotating independently */}
      {clouds && (
        <mesh rotation={[0, cloudRotY, 0]}>
          <sphereGeometry args={[radius * 1.018, 48, 36]} />
          <meshPhongMaterial map={clouds} transparent opacity={0.58} depthWrite={false} />
        </mesh>
      )}
      {/* Fresnel atmosphere rim */}
      <mesh>
        <sphereGeometry args={[radius * 1.065, 48, 36]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERT}
          fragmentShader={ATMOSPHERE_FRAG}
          uniforms={atmoUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
};

export const MoonBody: React.FC<{
  radius?: number;
  position?: [number, number, number];
  rotationSpeed?: number;
  texture?: string;
  initialRotationY?: number;
}> = ({
  radius = 0.45,
  position = [2.4, 0.75, -0.8],
  rotationSpeed = 0.0022,
  texture = 'studio/textures/moon-color-1k.jpg',
  initialRotationY = 0.6,
}) => {
  const frame = useCurrentFrame();
  const map = useStaticTexture(texture, true);
  if (!map) return null;
  return (
    <mesh position={position} rotation={[0, initialRotationY + frame * rotationSpeed, 0]}>
      <sphereGeometry args={[radius, 48, 36]} />
      <meshStandardMaterial map={map} roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

export const Starfield3D: React.FC<{count?: number; radius?: number; seed?: number}> = ({
  count = 900,
  radius = 48,
  seed = 9001,
}) => {
  const positions = React.useMemo(() => {
    const rng = mulberry32(seed);
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = rng() * 2 - 1;
      const theta = rng() * Math.PI * 2;
      const r = radius * (0.65 + rng() * 0.35);
      const s = Math.sqrt(1 - u * u);
      arr[i * 3] = r * s * Math.cos(theta);
      arr[i * 3 + 1] = r * u;
      arr[i * 3 + 2] = r * s * Math.sin(theta);
    }
    return arr;
  }, [count, radius, seed]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.14} color="#E6EEF7" sizeAttenuation transparent opacity={0.85} />
    </points>
  );
};

export const OrbitPath: React.FC<{
  semiMajor?: number;
  eccentricity?: number;
  segments?: number;
  color?: string;
  opacity?: number;
  rotation?: [number, number, number];
}> = ({
  semiMajor = 2.6,
  eccentricity = 0.055,
  segments = 96,
  color = '#9CE4FA',
  opacity = 0.52,
  rotation = [0, 0, 0],
}) => {
  const line = React.useMemo(() => {
    const b = semiMajor * Math.sqrt(1 - eccentricity * eccentricity);
    const c = semiMajor * eccentricity;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const th = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(th) * semiMajor - c, 0, Math.sin(th) * b));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({color, transparent: true, opacity});
    return new THREE.Line(geo, mat);
  }, [semiMajor, eccentricity, segments, color, opacity]);

  React.useEffect(() => {
    return () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    };
  }, [line]);

  return <primitive object={line} rotation={rotation} />;
};

/**
 * Deterministic frame-driven camera rig for orbital moves or `three-d-camera` fly-throughs.
 */
export const OrbitRig: React.FC<{
  fromAzimuthDeg?: number;
  toAzimuthDeg?: number;
  fromDistance?: number;
  toDistance?: number;
  elevationDeg?: number;
  lookAt?: [number, number, number];
  durationFrames?: number;
}> = ({
  fromAzimuthDeg = -18,
  toAzimuthDeg = 22,
  fromDistance = 6.2,
  toDistance = 5.4,
  elevationDeg = 8,
  lookAt = [0, 0, 0],
  durationFrames = 210,
}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const p = progress(frame, 0, durationFrames, EASE.editorialInOut);
  const az = (lerp(fromAzimuthDeg, toAzimuthDeg, p) * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const d = lerp(fromDistance, toDistance, p);

  camera.position.set(
    lookAt[0] + d * Math.cos(el) * Math.sin(az),
    lookAt[1] + d * Math.sin(el),
    lookAt[2] + d * Math.cos(el) * Math.cos(az),
  );
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  return null;
};
