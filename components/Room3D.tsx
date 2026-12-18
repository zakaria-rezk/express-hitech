'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, RoundedBox, ContactShadows, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { scenes, type SceneId, type RoomId } from '@/lib/scenes';

export type AnimValues = { light: number; shade: number; audio: number; day: number; screen: number; climate: number };
export type Part = 'lamp' | 'blinds' | 'tv' | 'ac';

const damp = (cur: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.damp(cur, target, lambda, dt);

type Theme = 'dark' | 'light';
const pal = (t: Theme) =>
  t === 'light'
    ? { wallTint: '#F3ECE0', sideTint: '#E7DECF', ceil: '#F6F0E6', rugTint: '#D8C9B2', amb: 0.28, bg: '#E6DFD2', frame: '#8A8172' }
    : { wallTint: '#6E6A80', sideTint: '#5C5870', ceil: '#4A4760', rugTint: '#3B3958', amb: 0.05, bg: '#0B0B18', frame: '#2C2C4C' };

function useRoomTextures() {
  const t = useTexture([
    '/tex/wood_diff.jpg', '/tex/wood_nor_gl.jpg', '/tex/wood_rough.jpg',
    '/tex/plaster_diff.jpg', '/tex/plaster_nor_gl.jpg', '/tex/plaster_rough.jpg',
    '/tex/linen_diff.jpg', '/tex/linen_nor_gl.jpg', '/tex/linen_rough.jpg',
    '/tex/woodtable_diff.jpg', '/tex/woodtable_nor_gl.jpg', '/tex/woodtable_rough.jpg',
  ]) as THREE.Texture[];
  return useMemo(() => {
    const [woodD, woodN, woodR, plD, plN, plR, liD, liN, liR, tbD, tbN, tbR] = t;
    const prep = (tex: THREE.Texture, rx: number, ry: number, srgb = false) => {
      const c = tex.clone();
      c.wrapS = c.wrapT = THREE.RepeatWrapping;
      c.repeat.set(rx, ry);
      c.anisotropy = 4;
      if (srgb) c.colorSpace = THREE.SRGBColorSpace;
      c.needsUpdate = true;
      return c;
    };
    return {
      floor: { map: prep(woodD, 3, 2.4, true), normalMap: prep(woodN, 3, 2.4), roughnessMap: prep(woodR, 3, 2.4) },
      wall: { map: prep(plD, 2.2, 1.2, true), normalMap: prep(plN, 2.2, 1.2), roughnessMap: prep(plR, 2.2, 1.2) },
      fabric: { map: prep(liD, 3, 3, true), normalMap: prep(liN, 3, 3), roughnessMap: prep(liR, 3, 3) },
      wood: { map: prep(tbD, 1.4, 1.4, true), normalMap: prep(tbN, 1.4, 1.4), roughnessMap: prep(tbR, 1.4, 1.4) },
    };
  }, [t]);
}

type Mats = ReturnType<typeof useRoomTextures>;

function Controls({ lowPower }: { lowPower: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.target.set(0, 1.05, -0.1);
    c.enablePan = false;
    c.enableZoom = false;
    c.enableDamping = true;
    c.dampingFactor = 0.055;
    c.minPolarAngle = 1.24;
    c.maxPolarAngle = 1.46;
    c.minAzimuthAngle = -0.5;
    c.maxAzimuthAngle = 0.5;
    c.rotateSpeed = 0.32;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.autoRotate = !lowPower && !reduced;
    c.autoRotateSpeed = 0.18;
    ref.current = c;
    let idle = Date.now();
    const stop = () => { c.autoRotate = false; idle = Date.now(); };
    gl.domElement.addEventListener('pointerdown', stop);
    const t = window.setInterval(() => {
      if (!c.autoRotate && !lowPower && !reduced && Date.now() - idle > 8000) c.autoRotate = true;
      invalidate();
    }, 700);
    return () => {
      window.clearInterval(t);
      gl.domElement.removeEventListener('pointerdown', stop);
      c.dispose();
    };
  }, [camera, gl, invalidate, lowPower]);
  useFrame(() => ref.current?.update());
  return null;
}

/* ---------- interactive wrapper ---------- */
function Hot({ children, part, onPart }: { children: React.ReactNode; part: Part; onPart?: (p: Part) => void }) {
  const [hovered, setHovered] = useState(false);
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!g.current) return;
    const s = hovered ? 1.012 : 1;
    const k = damp(g.current.scale.x, s, 12, Math.min(dt, 0.05));
    g.current.scale.setScalar(k);
  });
  return (
    <group
      ref={g}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}
      onClick={(e) => { e.stopPropagation(); onPart?.(part); }}
    >
      {children}
    </group>
  );
}

/* ---------- window ---------- */
function Blinds({ v, width, height, top, z }: { v: React.RefObject<AnimValues>; width: number; height: number; top: number; z: number }) {
  const n = 16;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const step = height / n;
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const closed = v.current?.shade ?? 1;
    const count = Math.round(closed * n);
    for (let i = 0; i < n; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const target = i < count ? top - 0.02 - i * step : top + 0.03;
      m.position.y = damp(m.position.y, target, 7, d);
      m.visible = Math.abs(m.position.y - (top + 0.03)) > 0.004;
    }
  });
  return (
    <group position={[0, 0, z]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} position={[0, top + 0.03, 0]} rotation={[0.1, 0, 0]} castShadow>
          <boxGeometry args={[width, step - 0.004, 0.012]} />
          <meshStandardMaterial color="#EFE6D6" roughness={0.85} transparent opacity={0.97} />
        </mesh>
      ))}
      <mesh position={[0, top + 0.055, 0]}><boxGeometry args={[width + 0.05, 0.055, 0.08]} /><meshStandardMaterial color="#D8CDB8" roughness={0.6} /></mesh>
    </group>
  );
}

function Window({ v, sky, theme, mats, onPart }: { v: React.RefObject<AnimValues>; sky: [string, string]; theme: Theme; mats: Mats; onPart?: (p: Part) => void }) {
  const p = pal(theme);
  const skyTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 8; c.height = 256;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, sky[0]);
    g.addColorStop(0.55, sky[1]);
    g.addColorStop(1, sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [sky]);

  return (
    <group position={[0, 0, -2.3]}>
      <mesh position={[-1.925, 1.5, 0]} receiveShadow castShadow><boxGeometry args={[2.15, 3, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.wallTint} roughness={0.95} /></mesh>
      <mesh position={[2.275, 1.5, 0]} receiveShadow castShadow><boxGeometry args={[1.45, 3, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.wallTint} roughness={0.95} /></mesh>
      <mesh position={[0.35, 0.475, 0]} receiveShadow castShadow><boxGeometry args={[2.4, 0.95, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.wallTint} roughness={0.95} /></mesh>
      <mesh position={[0.35, 2.725, 0]} receiveShadow castShadow><boxGeometry args={[2.4, 0.55, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.wallTint} roughness={0.95} /></mesh>

      <mesh position={[0.35, 1.9, -0.95]}><planeGeometry args={[10, 6]} /><meshBasicMaterial map={skyTex} toneMapped={false} /></mesh>
      <group position={[0.35, 0, -0.8]}>
        <mesh position={[-0.95, 1.16, 0]}><boxGeometry args={[0.72, 0.46, 0.02]} /><meshBasicMaterial color="#171226" /></mesh>
        <mesh position={[0.95, 1.08, 0]}><boxGeometry args={[0.9, 0.3, 0.02]} /><meshBasicMaterial color="#171226" /></mesh>
        <mesh position={[0.05, 1.0, 0]}><boxGeometry args={[1.3, 0.12, 0.02]} /><meshBasicMaterial color="#1E1730" /></mesh>
      </group>

      <mesh position={[0.35, 0.93, 0.02]} castShadow><boxGeometry args={[2.5, 0.05, 0.12]} /><meshStandardMaterial color={p.frame} roughness={0.55} metalness={0.15} /></mesh>
      <mesh position={[0.35, 2.47, 0.02]}><boxGeometry args={[2.5, 0.05, 0.12]} /><meshStandardMaterial color={p.frame} roughness={0.55} metalness={0.15} /></mesh>
      <mesh position={[-0.87, 1.7, 0.02]}><boxGeometry args={[0.05, 1.6, 0.12]} /><meshStandardMaterial color={p.frame} roughness={0.55} metalness={0.15} /></mesh>
      <mesh position={[1.57, 1.7, 0.02]}><boxGeometry args={[0.05, 1.6, 0.12]} /><meshStandardMaterial color={p.frame} roughness={0.55} metalness={0.15} /></mesh>

      <mesh position={[0.35, 1.7, 0.038]}>
        <planeGeometry args={[2.36, 1.46]} />
        <meshPhysicalMaterial color="#DDE9F0" transparent opacity={0.07} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.05} depthWrite={false} />
      </mesh>
      <mesh position={[0.35, 1.7, 0.05]} rotation={[0, 0, -0.62]}>
        <planeGeometry args={[0.26, 2.2]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      <Hot part="blinds" onPart={onPart}>
        <group position={[0.35, 0, 0.02]}>
          <Blinds v={v} width={2.34} height={1.44} top={2.42} z={0.05} />
        </group>
      </Hot>
    </group>
  );
}

/* ---------- furniture ---------- */
function Sofa({ mats }: { mats: Mats }) {
  return (
    <group position={[0.35, 0, 0.95]}>
      <RoundedBox args={[2.45, 0.34, 0.98]} radius={0.05} smoothness={3} position={[0, 0.22, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...mats.fabric} color="#8C8377" roughness={0.96} />
      </RoundedBox>
      <RoundedBox args={[2.45, 0.62, 0.22]} radius={0.08} smoothness={3} position={[0, 0.62, -0.38]} castShadow>
        <meshStandardMaterial {...mats.fabric} color="#7C7469" roughness={0.97} />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.44, 0.98]} radius={0.07} smoothness={3} position={[-1.13, 0.5, 0]} castShadow>
        <meshStandardMaterial {...mats.fabric} color="#7C7469" roughness={0.97} />
      </RoundedBox>
      <RoundedBox args={[0.2, 0.44, 0.98]} radius={0.07} smoothness={3} position={[1.13, 0.5, 0]} castShadow>
        <meshStandardMaterial {...mats.fabric} color="#7C7469" roughness={0.97} />
      </RoundedBox>
      {[-0.56, 0.56].map((x, i) => (
        <RoundedBox key={i} args={[1.0, 0.16, 0.82]} radius={0.06} smoothness={3} position={[x, 0.44, 0.02]} castShadow>
          <meshStandardMaterial {...mats.fabric} color="#948B7E" roughness={0.98} />
        </RoundedBox>
      ))}
      {[-0.56, 0.56].map((x, i) => (
        <RoundedBox key={`b${i}`} args={[0.92, 0.44, 0.16]} radius={0.07} smoothness={3} position={[x, 0.66, -0.24]} rotation={[0.12, 0, 0]} castShadow>
          <meshStandardMaterial {...mats.fabric} color="#8A8175" roughness={0.98} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.5, 0.1, 0.5]} radius={0.04} smoothness={2} position={[-0.86, 0.56, 0.1]} rotation={[0, 0.3, 0]} castShadow>
        <meshStandardMaterial {...mats.fabric} color="#A98F6B" roughness={1} />
      </RoundedBox>
    </group>
  );
}

function CoffeeTable({ mats }: { mats: Mats }) {
  return (
    <group position={[0.3, 0, -0.42]}>
      <RoundedBox args={[1.32, 0.06, 0.7]} radius={0.02} smoothness={3} position={[0, 0.42, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...mats.wood} color="#6B4F38" roughness={0.5} metalness={0.02} />
      </RoundedBox>
      {[[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.4, 12]} />
          <meshStandardMaterial color="#2A2118" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
      <RoundedBox args={[0.26, 0.05, 0.34]} radius={0.01} smoothness={2} position={[0.24, 0.475, 0.02]} castShadow>
        <meshStandardMaterial color="#B8AE9C" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[0.22, 0.04, 0.3]} radius={0.01} smoothness={2} position={[0.26, 0.52, 0.0]} rotation={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial color="#5E6B58" roughness={0.95} />
      </RoundedBox>
    </group>
  );
}

function FloorLamp({ v, mats, x, z, scale = 1, onPart }: { v: React.RefObject<AnimValues>; mats: Mats; x: number; z: number; scale?: number; onPart?: (p: Part) => void }) {
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const l = v.current?.light ?? 0;
    if (shade.current) shade.current.emissiveIntensity = damp(shade.current.emissiveIntensity, 0.05 + l * 2.2, 5, d);
    if (light.current) light.current.intensity = damp(light.current.intensity, l * 14, 5, d);
  });
  return (
    <Hot part="lamp" onPart={onPart}>
      <group position={[x, 0, z]} scale={scale}>
        <mesh position={[0, 0.015, 0]} castShadow><cylinderGeometry args={[0.16, 0.18, 0.03, 24]} /><meshStandardMaterial color="#241F1A" roughness={0.35} metalness={0.6} /></mesh>
        <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.012, 0.012, 1.42, 10]} /><meshStandardMaterial color="#2A2622" roughness={0.3} metalness={0.7} /></mesh>
        <mesh position={[0, 1.5, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 0.26, 32, 1, true]} />
          <meshStandardMaterial ref={shade} color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.08} side={THREE.DoubleSide} roughness={0.9} transparent opacity={0.96} />
        </mesh>
        <mesh position={[0, 1.37, 0]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#FFF1D8" emissive="#FFD9A8" emissiveIntensity={2} toneMapped={false} /></mesh>
        <pointLight ref={light} color="#FFC489" intensity={0} distance={6} decay={2} position={[0, 1.42, 0]} castShadow={false} />
      </group>
    </Hot>
  );
}

function Plant({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow><cylinderGeometry args={[0.19, 0.15, 0.34, 20]} /><meshStandardMaterial color="#6E5B48" roughness={0.85} /></mesh>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.165, 0.165, 0.02, 20]} /><meshStandardMaterial color="#2A2118" roughness={1} /></mesh>
      {[[0.0, 0.62, 0.0, 0.0, 0.0, 0.9], [0.16, 0.72, 0.06, 0.2, 0.5, 0.75], [-0.15, 0.78, -0.04, -0.2, -0.45, 0.7], [0.05, 0.92, -0.1, 0.35, 0.15, 0.6], [-0.08, 0.98, 0.08, -0.3, 0.25, 0.55]].map((a, i) => (
        <mesh key={i} position={[a[0], a[1], a[2]]} rotation={[a[3], a[4], 0]} castShadow>
          <sphereGeometry args={[0.19 * a[5] + 0.06, 12, 10]} />
          <meshStandardMaterial color={i % 2 ? '#3E5B3A' : '#4A6B42'} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function TV({ v, onPart }: { v: React.RefObject<AnimValues>; onPart?: (p: Part) => void }) {
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const s = v.current?.screen ?? 0;
    if (screen.current) screen.current.emissiveIntensity = damp(screen.current.emissiveIntensity, 0.01 + s * 0.9, 3.5, d);
    if (glow.current) glow.current.intensity = damp(glow.current.intensity, s * 2.6, 3.5, d);
  });
  return (
    <Hot part="tv" onPart={onPart}>
      <group position={[-1.85, 1.52, -2.2]}>
        <RoundedBox args={[1.6, 0.94, 0.045]} radius={0.008} smoothness={2} castShadow>
          <meshStandardMaterial color="#0B0B10" roughness={0.35} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[1.5, 0.84]} />
          <meshStandardMaterial ref={screen} color="#0B1226" emissive="#9FC0FF" emissiveIntensity={0.01} toneMapped={false} roughness={0.15} metalness={0.1} />
        </mesh>
        <pointLight ref={glow} color="#9FC0FF" intensity={0} distance={5} decay={2} position={[0, 0, 0.7]} />
      </group>
    </Hot>
  );
}

function AC({ v, onPart }: { v: React.RefObject<AnimValues>; onPart?: (p: Part) => void }) {
  const led = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (led.current) led.current.emissiveIntensity = damp(led.current.emissiveIntensity, (v.current?.climate ?? 0) * 3, 4, d);
  });
  return (
    <Hot part="ac" onPart={onPart}>
      <group position={[2.05, 2.42, -2.22]}>
        <RoundedBox args={[1.05, 0.28, 0.2]} radius={0.03} smoothness={3} castShadow>
          <meshStandardMaterial color="#EDE9E2" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, -0.13, 0.02]}><boxGeometry args={[0.92, 0.02, 0.14]} /><meshStandardMaterial color="#CFCAC2" roughness={0.9} /></mesh>
        <mesh position={[0.42, 0.04, 0.11]}><circleGeometry args={[0.012, 10]} /><meshStandardMaterial ref={led} color="#2A2A2A" emissive="#EE8F2B" emissiveIntensity={0} toneMapped={false} /></mesh>
      </group>
    </Hot>
  );
}

function Art({ theme }: { theme: Theme }) {
  return (
    <group position={[-1.85, 2.44, -2.235]}>
      <mesh castShadow><boxGeometry args={[1.28, 0.8, 0.05]} /><meshStandardMaterial color="#15131C" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.031]}><planeGeometry args={[1.18, 0.7]} /><meshStandardMaterial color={theme === 'light' ? '#D9CBB6' : '#3A3550'} roughness={0.95} /></mesh>
      <mesh position={[0.16, -0.04, 0.033]}><planeGeometry args={[0.52, 0.42]} /><meshStandardMaterial color="#9A6432" roughness={0.95} /></mesh>
    </group>
  );
}

function CeilingSpots({ v }: { v: React.RefObject<AnimValues> }) {
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const halos = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const p1 = useRef<THREE.PointLight>(null);
  const spots: [number, number][] = [[-1.4, -0.9], [1.5, -0.9], [-1.4, 1.1], [1.5, 1.1]];
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const l = v.current?.light ?? 0;
    mats.current.forEach((m) => { if (m) m.emissiveIntensity = damp(m.emissiveIntensity, 0.05 + l * 6, 5, d); });
    halos.current.forEach((m) => { if (m) m.opacity = damp(m.opacity, l * 0.3, 5, d); });
    if (p1.current) p1.current.intensity = damp(p1.current.intensity, l * 22, 5, d);
  });
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 2.93, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.12, 20]} />
            <meshStandardMaterial ref={(m) => { mats.current[i] = m; }} color="#221A10" emissive="#FFE0B4" emissiveIntensity={0.05} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.045, 0.3, 0.24, 18, 1, true]} />
            <meshBasicMaterial ref={(m) => { halos.current[i] = m; }} color="#FFE9C8" transparent opacity={0} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <pointLight ref={p1} position={[0, 2.6, 0]} color="#FFD2A0" intensity={0} distance={8} decay={2} />
    </group>
  );
}

function LightPatch({ v }: { v: React.RefObject<AnimValues> }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 150);
    g.addColorStop(0, 'rgba(255,236,205,0.95)');
    g.addColorStop(0.45, 'rgba(255,222,178,0.4)');
    g.addColorStop(1, 'rgba(255,214,166,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const m = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (m.current) m.current.opacity = damp(m.current.opacity, (v.current?.day ?? 0) * 0.5, 3, d);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.026, 0.85]} scale={[3.6, 2.9, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={m} map={tex} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function LampPool({ v, x, z }: { v: React.RefObject<AnimValues>; x: number; z: number }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,214,164,0.8)');
    g.addColorStop(0.55, 'rgba(255,198,140,0.26)');
    g.addColorStop(1, 'rgba(255,190,130,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const m = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (m.current) m.current.opacity = damp(m.current.opacity, (v.current?.light ?? 0) * 0.5, 4, d);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.022, z]} scale={[2.3, 2.3, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={m} map={tex} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Shell({ v, sky, theme, mats, children, onPart }: { v: React.RefObject<AnimValues>; sky: [string, string]; theme: Theme; mats: Mats; children?: React.ReactNode; onPart?: (p: Part) => void }) {
  const p = pal(theme);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 4.6]} />
        <meshStandardMaterial {...mats.floor} color="#8A7156" roughness={0.62} metalness={0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.008, 0.3]} receiveShadow>
        <planeGeometry args={[3.5, 2.6]} />
        <meshStandardMaterial {...mats.fabric} color={p.rugTint} roughness={1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]}><planeGeometry args={[6, 4.6]} /><meshStandardMaterial color={p.ceil} roughness={1} /></mesh>
      <Window v={v} sky={sky} theme={theme} mats={mats} onPart={onPart} />
      <mesh position={[-3, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[4.6, 3, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.sideTint} roughness={0.95} /></mesh>
      <mesh position={[3, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><boxGeometry args={[4.6, 3, 0.12]} /><meshStandardMaterial {...mats.wall} color={p.sideTint} roughness={0.95} /></mesh>
      <mesh position={[0, 2.88, 0]}><boxGeometry args={[6, 0.04, 4.6]} /><meshStandardMaterial color={p.ceil} roughness={0.95} /></mesh>
      {children}
    </>
  );
}

function Room({ room, scene, v, lowPower, theme, onPart }: { room: RoomId; scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme; onPart?: (p: Part) => void }) {
  const s = scenes[scene];
  const mats = useRoomTextures();
  const p = pal(theme);
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunCol = useMemo(() => new THREE.Color(s.sky2), [s.sky2]);
  const bg = useMemo(() => new THREE.Color(room === 'terrace' ? s.sky2 : p.bg), [room, s.sky2, p.bg]);
  const { scene: three, gl } = useThree();
  useEffect(() => { three.background = bg; }, [bg, three]);
  useEffect(() => { gl.shadowMap.needsUpdate = true; }, [gl, room, scene, theme]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const day = v.current?.day ?? 0;
    const light = v.current?.light ?? 0;
    if (ambient.current) ambient.current.intensity = damp(ambient.current.intensity, p.amb + day * 0.42 + light * 0.5, 3, d);
    if (sun.current) {
      sun.current.intensity = damp(sun.current.intensity, day * 3.6, 3, d);
      sun.current.color.lerp(sunCol, Math.min(1, d * 3));
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.4} />
      <hemisphereLight args={[s.sky2, theme === 'light' ? '#9A8A74' : '#241D18', theme === 'light' ? 0.7 : 0.45]} />
      <Environment files="/tex/env.hdr" background={false} environmentIntensity={theme === 'light' ? 0.5 : 0.35} />
      <directionalLight
        ref={sun}
        position={[0.35, 2.6, -5.6]}
        intensity={3}
        color={s.sky2}
        castShadow={!lowPower}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-radius={4}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-bias={-0.0012}
      />
      {room === 'terrace' ? (
        <Terrace v={v} mats={mats} />
      ) : (
        <Shell v={v} sky={[s.sky1, s.sky2]} theme={theme} mats={mats} onPart={onPart}>
          {room === 'living' && (
            <>
              <LightPatch v={v} />
              <LampPool v={v} x={-1.85} z={1.75} />
              <Sofa mats={mats} />
              <CoffeeTable mats={mats} />
              <TV v={v} onPart={onPart} />
              <FloorLamp v={v} mats={mats} x={-1.85} z={1.75} onPart={onPart} />
              <Plant x={2.35} z={-1.5} s={1.15} />
              <Plant x={-2.55} z={-1.7} s={0.9} />
              <CeilingSpots v={v} />
              <Art theme={theme} />
              <AC v={v} onPart={onPart} />
            </>
          )}
          {room === 'bedroom' && (<><LightPatch v={v} /><Bed v={v} mats={mats} /><FloorLamp v={v} mats={mats} x={-2.1} z={1.7} scale={0.9} onPart={onPart} /><Plant x={2.5} z={1.7} s={1} /><CeilingSpots v={v} /><AC v={v} onPart={onPart} /></>)}
          {room === 'kitchen' && (<><LightPatch v={v} /><Kitchen mats={mats} /><FloorLamp v={v} mats={mats} x={-2.35} z={0.9} scale={0.85} onPart={onPart} /><CeilingSpots v={v} /></>)}
        </Shell>
      )}
      {!lowPower && (
        <ContactShadows key={`${room}-${theme}`} position={[0, 0.014, 0]} scale={9} blur={2.6} opacity={0.55} far={2.4} resolution={512} color="#0A0710" frames={1} />
      )}
    </>
  );
}

function Bed({ v, mats }: { v: React.RefObject<AnimValues>; mats: Mats }) {
  return (
    <group position={[0.15, 0, 0.7]}>
      <RoundedBox args={[2.05, 0.9, 0.12]} radius={0.05} smoothness={3} position={[0, 0.78, -0.82]} castShadow><meshStandardMaterial {...mats.fabric} color="#4A4763" roughness={0.95} /></RoundedBox>
      <RoundedBox args={[2.0, 0.32, 1.65]} radius={0.04} smoothness={3} position={[0, 0.24, 0]} castShadow receiveShadow><meshStandardMaterial {...mats.wood} color="#5A4632" roughness={0.7} /></RoundedBox>
      <RoundedBox args={[1.94, 0.2, 1.6]} radius={0.07} smoothness={3} position={[0, 0.48, 0]} castShadow><meshStandardMaterial {...mats.fabric} color="#E4DCCD" roughness={0.98} /></RoundedBox>
      <RoundedBox args={[1.98, 0.12, 0.98]} radius={0.06} smoothness={3} position={[0, 0.6, 0.32]} castShadow><meshStandardMaterial {...mats.fabric} color="#4C5872" roughness={1} /></RoundedBox>
      {[-0.45, 0.45].map((x, i) => (
        <RoundedBox key={i} args={[0.76, 0.14, 0.4]} radius={0.06} smoothness={3} position={[x, 0.62, -0.55]} rotation={[0.1, 0, 0]} castShadow><meshStandardMaterial {...mats.fabric} color="#F1EBDF" roughness={1} /></RoundedBox>
      ))}
      {[-1.25, 1.25].map((x, i) => (
        <group key={`t${i}`} position={[x, 0, -0.45]}>
          <RoundedBox args={[0.44, 0.48, 0.44]} radius={0.02} smoothness={2} position={[0, 0.24, 0]} castShadow><meshStandardMaterial {...mats.wood} color="#5A4632" roughness={0.7} /></RoundedBox>
          <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[0.12, 0.14, 0.16, 18, 1, true]} /><meshStandardMaterial color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.5} side={THREE.DoubleSide} roughness={0.9} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Kitchen({ mats }: { mats: Mats }) {
  return (
    <group>
      <RoundedBox args={[3.2, 0.9, 0.62]} radius={0.02} smoothness={2} position={[-0.2, 0.45, -1.95]} castShadow receiveShadow><meshStandardMaterial {...mats.wood} color="#2E2A44" roughness={0.75} /></RoundedBox>
      <mesh position={[-0.2, 0.93, -1.95]} castShadow><boxGeometry args={[3.3, 0.06, 0.66]} /><meshStandardMaterial color="#B8B2A6" roughness={0.35} metalness={0.15} /></mesh>
      <RoundedBox args={[2.6, 0.7, 0.34]} radius={0.02} smoothness={2} position={[-0.2, 2.05, -2.15]} castShadow><meshStandardMaterial {...mats.wood} color="#2A2740" roughness={0.8} /></RoundedBox>
      <RoundedBox args={[0.75, 2.0, 0.75]} radius={0.02} smoothness={2} position={[2.3, 1.0, -1.8]} castShadow><meshStandardMaterial color="#8E8A82" roughness={0.35} metalness={0.5} /></RoundedBox>
      <RoundedBox args={[1.7, 0.9, 0.85]} radius={0.02} smoothness={2} position={[0.45, 0.45, 0.55]} castShadow receiveShadow><meshStandardMaterial {...mats.wood} color="#2E2A44" roughness={0.75} /></RoundedBox>
      <mesh position={[0.45, 0.93, 0.55]} castShadow><boxGeometry args={[1.78, 0.06, 0.92]} /><meshStandardMaterial color="#B8B2A6" roughness={0.35} metalness={0.15} /></mesh>
      {[-0.3, 0.45, 1.2].map((x, i) => (
        <group key={i} position={[x, 0, 0.55]}>
          <mesh position={[0, 2.1, 0]}><cylinderGeometry args={[0.006, 0.006, 0.7, 6]} /><meshStandardMaterial color="#2B2B42" /></mesh>
          <mesh position={[0, 1.72, 0]}><cylinderGeometry args={[0.11, 0.07, 0.16, 18, 1, true]} /><meshStandardMaterial color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.6} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Terrace({ v, mats }: { v: React.RefObject<AnimValues>; mats: Mats }) {
  const slats = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!slats.current) return;
    const s = v.current?.shade ?? 0.5;
    slats.current.scale.x = damp(slats.current.scale.x, 0.3 + s * 0.7, 4, Math.min(dt, 0.05));
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 4.6]} /><meshStandardMaterial {...mats.floor} color="#7A5C3E" roughness={0.75} /></mesh>
      {[-2.7, 2.7].map((x, i) => (<mesh key={i} position={[x, 1.35, -2]} castShadow><boxGeometry args={[0.1, 2.7, 0.1]} /><meshStandardMaterial color="#2E2E48" roughness={0.8} /></mesh>))}
      <mesh position={[0, 2.7, -2]}><boxGeometry args={[5.6, 0.1, 0.1]} /><meshStandardMaterial color="#2E2E48" roughness={0.8} /></mesh>
      <group ref={slats} position={[0, 2.62, -2]}>
        {Array.from({ length: 14 }, (_, i) => (<mesh key={i} position={[-2.55 + i * 0.4, 0, 0]} castShadow><boxGeometry args={[0.16, 0.06, 4]} /><meshStandardMaterial {...mats.wood} color="#4A4A6E" roughness={0.85} /></mesh>))}
      </group>
      <group position={[0.2, 0, 0.8]}>
        <RoundedBox args={[1.9, 0.16, 0.8]} radius={0.05} smoothness={3} position={[0, 0.34, 0]} castShadow><meshStandardMaterial {...mats.fabric} color="#7E7462" roughness={1} /></RoundedBox>
        <RoundedBox args={[1.9, 0.5, 0.14]} radius={0.06} smoothness={3} position={[0, 0.58, -0.33]} rotation={[-0.35, 0, 0]} castShadow><meshStandardMaterial {...mats.fabric} color="#7E7462" roughness={1} /></RoundedBox>
      </group>
      <Plant x={-1.9} z={0.4} s={1.1} />
      <Plant x={2.4} z={1.6} s={1.2} />
    </group>
  );
}

export default function Room3D({ room, scene, v, lowPower, theme, onPart }: { room: RoomId; scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme; onPart?: (p: Part) => void }) {
  return (
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? [1, 1.05] : [1, 1.4]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [2.35, 1.62, 3.1], fov: 42, near: 0.1, far: 40 }}
      onCreated={({ gl }) => { gl.toneMappingExposure = theme === 'light' ? 1.02 : 1.08; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; }}
      style={{ touchAction: 'pan-y' }}
    >
      <Suspense fallback={null}>
        <Room room={room} scene={scene} v={v} lowPower={lowPower} theme={theme} onPart={onPart} />
      </Suspense>
      <Controls lowPower={lowPower} />
    </Canvas>
  );
}
