'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { scenes, type SceneId, type RoomId } from '@/lib/scenes';

export type AnimValues = { light: number; shade: number; audio: number; day: number };

const damp = (cur: number, target: number, lambda: number, dt: number) =>
  THREE.MathUtils.damp(cur, target, lambda, dt);

type Theme = 'dark' | 'light';
const pal = (t: Theme) => t === 'light'
  ? { wall: '#D9CFBE', side: '#CDC2AF', ceil: '#EFE8DA', floor: '#7C6247', rug: '#C1B5A1', bg: '#E4DCCC', cove: '#C9BFA9', amb: 0.34 }
  : { wall: '#23233F', side: '#1D1D38', ceil: '#14142C', floor: '#3A2F26', rug: '#33334F', bg: '#0B0B18', cove: '#2A2A4A', amb: 0.06 };

const C = {
  wall: '#23233F',
  floor: '#3A2F26',
  rug: '#33334F',
  sofa: '#7B7367',
  sofaDark: '#605950',
  wood: '#4A3A2C',
  metal: '#2B2B42',
  shade: '#E6DAC4',
  dark: '#101024',
};

function Controls({ lowPower }: { lowPower: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.target.set(0, 1.0, -0.15);
    c.enablePan = false;
    c.enableZoom = false;
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.minPolarAngle = 1.2;
    c.maxPolarAngle = 1.5;
    c.minAzimuthAngle = -0.66;
    c.maxAzimuthAngle = 0.66;
    c.rotateSpeed = 0.4;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.autoRotate = !lowPower && !reduced;
    c.autoRotateSpeed = 0.3;
    ref.current = c;
    let idle = Date.now();
    const stop = () => { c.autoRotate = false; idle = Date.now(); };
    gl.domElement.addEventListener('pointerdown', stop);
    gl.domElement.addEventListener('touchstart', stop, { passive: true });
    const t = window.setInterval(() => {
      if (!c.autoRotate && !lowPower && !reduced && Date.now() - idle > 9000) c.autoRotate = true;
      invalidate();
    }, 600);
    return () => {
      window.clearInterval(t);
      gl.domElement.removeEventListener('pointerdown', stop);
      gl.domElement.removeEventListener('touchstart', stop);
      c.dispose();
    };
  }, [camera, gl, invalidate, lowPower]);
  useFrame(() => ref.current?.update());
  return null;
}

/* ---------------- window + blinds ---------------- */
function Blinds({ v, width, height, top, z }: { v: React.RefObject<AnimValues>; width: number; height: number; top: number; z: number }) {
  const n = 14;
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const step = height / n;
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const closed = v.current?.shade ?? 1;
    const count = Math.round(closed * n);
    for (let i = 0; i < n; i++) {
      const m = refs.current[i];
      if (!m) continue;
      const target = i < count ? top - 0.03 - i * step : top + 0.03;
      m.position.y = damp(m.position.y, target, 7, d);
      m.visible = Math.abs(m.position.y - (top + 0.03)) > 0.004;
    }
  });
  return (
    <group position={[0, 0, z]}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} ref={(m) => { refs.current[i] = m; }} position={[0, top + 0.03, 0]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[width, step - 0.008, 0.014]} />
          <meshStandardMaterial color={C.shade} roughness={0.8} transparent opacity={0.95} />
        </mesh>
      ))}
      <mesh position={[0, top + 0.05, 0]}><boxGeometry args={[width + 0.04, 0.06, 0.07]} /><meshStandardMaterial color="#CFC3AC" roughness={0.6} /></mesh>
    </group>
  );
}

function WindowWall({ v, sky, theme }: { v: React.RefObject<AnimValues>; sky: [string, string]; theme: Theme }) {
  const p = pal(theme);
  const skyTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 8; c.height = 256;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, sky[0]);
    g.addColorStop(0.66, sky[1]);
    g.addColorStop(1, sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [sky]);

  return (
    <group position={[0, 0, -2.3]}>
      <mesh position={[-1.925, 1.5, 0]} receiveShadow><boxGeometry args={[2.15, 3, 0.12]} /><meshStandardMaterial color={p.wall} roughness={0.95} /></mesh>
      <mesh position={[2.275, 1.5, 0]} receiveShadow><boxGeometry args={[1.45, 3, 0.12]} /><meshStandardMaterial color={p.wall} roughness={0.95} /></mesh>
      <mesh position={[0.35, 0.475, 0]} receiveShadow><boxGeometry args={[2.4, 0.95, 0.12]} /><meshStandardMaterial color={p.wall} roughness={0.95} /></mesh>
      <mesh position={[0.35, 2.725, 0]} receiveShadow><boxGeometry args={[2.4, 0.55, 0.12]} /><meshStandardMaterial color={p.wall} roughness={0.95} /></mesh>

      <mesh position={[0.35, 1.9, -0.95]}>
        <planeGeometry args={[10, 6]} />
        <meshBasicMaterial map={skyTex} toneMapped={false} />
      </mesh>
      <group position={[0.35, 0, -0.8]}>
        <mesh position={[-0.95, 1.16, 0]}><boxGeometry args={[0.72, 0.46, 0.02]} /><meshBasicMaterial color="#151021" /></mesh>
        <mesh position={[0.95, 1.08, 0]}><boxGeometry args={[0.9, 0.3, 0.02]} /><meshBasicMaterial color="#151021" /></mesh>
        <mesh position={[0.05, 1.0, 0]}><boxGeometry args={[1.3, 0.12, 0.02]} /><meshBasicMaterial color="#1C1529" /></mesh>
      </group>

      <mesh position={[0.35, 0.93, 0.02]}><boxGeometry args={[2.5, 0.05, 0.12]} /><meshStandardMaterial color="#2C2C4C" roughness={0.6} /></mesh>
      <mesh position={[0.35, 2.47, 0.02]}><boxGeometry args={[2.5, 0.05, 0.12]} /><meshStandardMaterial color="#2C2C4C" roughness={0.6} /></mesh>
      <mesh position={[-0.87, 1.7, 0.02]}><boxGeometry args={[0.05, 1.6, 0.12]} /><meshStandardMaterial color="#2C2C4C" roughness={0.6} /></mesh>
      <mesh position={[1.57, 1.7, 0.02]}><boxGeometry args={[0.05, 1.6, 0.12]} /><meshStandardMaterial color="#2C2C4C" roughness={0.6} /></mesh>
      <mesh position={[0.35, 1.7, 0.02]}><boxGeometry args={[0.04, 1.58, 0.09]} /><meshStandardMaterial color="#2C2C4C" roughness={0.6} /></mesh>

      <mesh position={[0.35, 1.7, 0.038]}>
        <planeGeometry args={[2.36, 1.46]} />
        <meshStandardMaterial color="#CFE0EA" transparent opacity={0.1} roughness={0.05} metalness={0.35} depthWrite={false} />
      </mesh>
      <mesh position={[0.35, 1.7, 0.05]} rotation={[0, 0, -0.62]}>
        <planeGeometry args={[0.3, 2.2]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>

      <group position={[0.35, 0, 0.02]}>
        <Blinds v={v} width={2.34} height={1.44} top={2.42} z={0.05} />
      </group>
    </group>
  );
}

function Shell({ v, sky, theme, children }: { v: React.RefObject<AnimValues>; sky: [string, string]; theme: Theme; children?: React.ReactNode }) {
  const p = pal(theme);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 4.6]} /><meshStandardMaterial color={p.floor} roughness={0.85} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.005, 0.25]} receiveShadow><planeGeometry args={[3.7, 2.7]} /><meshStandardMaterial color={p.rug} roughness={1} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]}><planeGeometry args={[6, 4.6]} /><meshStandardMaterial color={p.ceil} roughness={1} /></mesh>
      <WindowWall v={v} sky={sky} theme={theme} />
      <mesh position={[-3, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[4.6, 3, 0.12]} /><meshStandardMaterial color={p.side} roughness={0.95} /></mesh>
      <mesh position={[3, 1.5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><boxGeometry args={[4.6, 3, 0.12]} /><meshStandardMaterial color={p.side} roughness={0.95} /></mesh>
      <mesh position={[0, 2.87, 0]}><boxGeometry args={[6, 0.05, 4.6]} /><meshStandardMaterial color={p.cove} roughness={0.9} /></mesh>
      {children}
    </>
  );
}

/* ---------------- lights ---------------- */
function CeilingSpots({ v }: { v: React.RefObject<AnimValues> }) {
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const halos = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const p1 = useRef<THREE.PointLight>(null);
  const p2 = useRef<THREE.PointLight>(null);
  const spots: [number, number][] = [[-1.4, -0.9], [1.5, -0.9], [-1.4, 1.1], [1.5, 1.1]];
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const l = v.current?.light ?? 0;
    mats.current.forEach((m) => { if (m) m.emissiveIntensity = damp(m.emissiveIntensity, 0.08 + l * 7, 5, d); });
    halos.current.forEach((m) => { if (m) m.opacity = damp(m.opacity, l * 0.42, 5, d); });
    if (p1.current) p1.current.intensity = damp(p1.current.intensity, l * 30, 5, d);
    if (p2.current) p2.current.intensity = damp(p2.current.intensity, l * 22, 5, d);
  });
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 2.94, z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.13, 18]} />
            <meshStandardMaterial ref={(m) => { mats.current[i] = m; }} color="#1E160C" emissive="#FFDCAE" emissiveIntensity={0.1} toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.05, 0.34, 0.26, 16, 1, true]} />
            <meshBasicMaterial ref={(m) => { halos.current[i] = m; }} color="#FFE7C4" transparent opacity={0} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <pointLight ref={p1} position={[-0.4, 2.6, 0]} color="#FFD2A0" intensity={0} distance={7} decay={2} />
      <pointLight ref={p2} position={[1.6, 2.6, 0.6]} color="#FFC489" intensity={0} distance={6} decay={2} visible={false} />
    </group>
  );
}

function FloorLamp({ v, x, z, scale = 1 }: { v: React.RefObject<AnimValues>; x: number; z: number; scale?: number }) {
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const l = v.current?.light ?? 0;
    if (shade.current) shade.current.emissiveIntensity = damp(shade.current.emissiveIntensity, 0.04 + l * 3.4, 5, d);
    if (light.current) light.current.intensity = damp(light.current.intensity, l * 22, 5, d);
  });
  return (
    <group position={[x, 0, z]} scale={scale}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.15, 0.17, 0.04, 16]} /><meshStandardMaterial color={C.metal} roughness={0.5} metalness={0.6} /></mesh>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.015, 0.015, 1.36, 8]} /><meshStandardMaterial color={C.metal} roughness={0.4} metalness={0.7} /></mesh>
      <mesh position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.17, 0.22, 0.24, 20, 1, true]} />
        <meshStandardMaterial ref={shade} color="#F3E6D0" emissive="#FFB870" emissiveIntensity={0.05} side={THREE.DoubleSide} roughness={0.85} />
      </mesh>
      <pointLight ref={light} color="#FFC489" intensity={0} distance={5.5} decay={2} position={[0, 1.4, 0]} />
    </group>
  );
}

/* ---------------- furniture ---------------- */
function Sofa() {
  return (
    <group position={[0.4, 0, 0.9]} rotation={[0, 0.06, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 0.34, 0.95]} /><meshStandardMaterial color={C.sofa} roughness={0.97} /></mesh>
      <mesh position={[0, 0.54, -0.37]} castShadow><boxGeometry args={[2.4, 0.54, 0.2]} /><meshStandardMaterial color={C.sofaDark} roughness={0.97} /></mesh>
      <mesh position={[-1.11, 0.46, 0]} castShadow><boxGeometry args={[0.18, 0.36, 0.95]} /><meshStandardMaterial color={C.sofaDark} roughness={0.97} /></mesh>
      <mesh position={[1.11, 0.46, 0]} castShadow><boxGeometry args={[0.18, 0.36, 0.95]} /><meshStandardMaterial color={C.sofaDark} roughness={0.97} /></mesh>
      <mesh position={[-0.54, 0.41, -0.17]} castShadow><boxGeometry args={[0.64, 0.1, 0.62]} /><meshStandardMaterial color="#8B8276" roughness={1} /></mesh>
      <mesh position={[0.54, 0.41, -0.17]} castShadow><boxGeometry args={[0.64, 0.1, 0.62]} /><meshStandardMaterial color="#8B8276" roughness={1} /></mesh>
      <mesh position={[-0.98, 0.47, -0.1]} rotation={[0, 0, 0.22]} castShadow><boxGeometry args={[0.32, 0.3, 0.32]} /><meshStandardMaterial color="#8E8579" roughness={1} /></mesh>
    </group>
  );
}

function CoffeeTable() {
  return (
    <group position={[0.35, 0, -0.5]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.055, 0.68]} /><meshStandardMaterial color={C.wood} roughness={0.55} /></mesh>
      {[[-0.58, -0.27], [0.58, -0.27], [-0.58, 0.27], [0.58, 0.27]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.2, z]} castShadow><boxGeometry args={[0.045, 0.4, 0.045]} /><meshStandardMaterial color="#3A2C21" roughness={0.6} /></mesh>
      ))}
      <mesh position={[0.26, 0.47, 0.02]} castShadow><boxGeometry args={[0.2, 0.03, 0.28]} /><meshStandardMaterial color="#8B8377" roughness={0.9} /></mesh>
    </group>
  );
}

function Plant({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.17, 0.14, 0.32, 14]} /><meshStandardMaterial color="#6B5A48" roughness={0.9} /></mesh>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.02, 0.024, 0.4, 6]} /><meshStandardMaterial color="#4A5A3C" roughness={0.9} /></mesh>
      <mesh position={[0.07, 0.76, 0]} rotation={[0, 0, -0.5]}><sphereGeometry args={[0.21, 9, 7]} /><meshStandardMaterial color="#4E6340" roughness={1} /></mesh>
      <mesh position={[-0.09, 0.88, 0.05]} rotation={[0.2, 0, 0.4]}><sphereGeometry args={[0.16, 9, 7]} /><meshStandardMaterial color="#586E47" roughness={1} /></mesh>
    </group>
  );
}

function TV({ v, on }: { v: React.RefObject<AnimValues>; on: boolean }) {
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const t = on ? 1 : 0.02;
    if (screen.current) screen.current.emissiveIntensity = damp(screen.current.emissiveIntensity, t * 0.75, 3.5, d);
    if (glow.current) glow.current.intensity = damp(glow.current.intensity, t * 2.4, 3.5, d);
  });
  return (
    <group position={[-1.85, 1.5, -2.2]}>
      <mesh castShadow><boxGeometry args={[1.55, 0.9, 0.05]} /><meshStandardMaterial color="#07070C" roughness={0.4} metalness={0.35} /></mesh>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.44, 0.8]} /><meshStandardMaterial ref={screen} color="#0A1024" emissive="#88ADFF" emissiveIntensity={0.02} toneMapped={false} /></mesh>
      <pointLight ref={glow} color="#8FB2FF" intensity={0} distance={5} decay={2} position={[0, 0, 0.6]} />
    </group>
  );
}

function LightPatch({ v }: { v: React.RefObject<AnimValues> }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 148);
    g.addColorStop(0, 'rgba(255,231,192,0.95)');
    g.addColorStop(0.5, 'rgba(255,216,164,0.42)');
    g.addColorStop(1, 'rgba(255,208,150,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const m = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (m.current) m.current.opacity = damp(m.current.opacity, (v.current?.day ?? 0) * 0.6, 3, d);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.024, 0.75]} scale={[3.4, 2.7, 1]}>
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
    g.addColorStop(0, 'rgba(255,205,150,0.85)');
    g.addColorStop(0.55, 'rgba(255,190,130,0.3)');
    g.addColorStop(1, 'rgba(255,180,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const m = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (m.current) m.current.opacity = damp(m.current.opacity, (v.current?.light ?? 0) * 0.55, 4, d);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]} scale={[2.2, 2.2, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial ref={m} map={tex} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Art() {
  return (
    <group position={[-1.85, 2.42, -2.235]}>
      <mesh><boxGeometry args={[1.25, 0.78, 0.05]} /><meshStandardMaterial color="#14142A" roughness={0.7} /></mesh>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.15, 0.68]} /><meshStandardMaterial color="#3A3550" roughness={0.9} /></mesh>
      <mesh position={[0.18, -0.05, 0.04]}><planeGeometry args={[0.5, 0.4]} /><meshStandardMaterial color="#8A5A2E" roughness={0.9} /></mesh>
    </group>
  );
}

function Bed({ v }: { v: React.RefObject<AnimValues> }) {
  return (
    <group position={[0.15, 0, 0.7]}>
      <mesh position={[0, 0.78, -0.82]} castShadow><boxGeometry args={[2.05, 0.95, 0.1]} /><meshStandardMaterial color="#3B3B5C" roughness={0.9} /></mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow><boxGeometry args={[2.0, 0.34, 1.65]} /><meshStandardMaterial color="#4A3A2C" roughness={0.8} /></mesh>
      <mesh position={[0, 0.47, 0]} castShadow><boxGeometry args={[1.94, 0.18, 1.6]} /><meshStandardMaterial color="#D9D2C4" roughness={0.95} /></mesh>
      <mesh position={[0, 0.6, 0.35]} castShadow><boxGeometry args={[1.98, 0.1, 0.95]} /><meshStandardMaterial color="#3F4A63" roughness={1} /></mesh>
      <mesh position={[-0.45, 0.62, -0.55]} rotation={[0.1, 0, 0]} castShadow><boxGeometry args={[0.75, 0.14, 0.4]} /><meshStandardMaterial color="#EDE7DA" roughness={1} /></mesh>
      <mesh position={[0.45, 0.62, -0.55]} rotation={[0.1, 0, 0]} castShadow><boxGeometry args={[0.75, 0.14, 0.4]} /><meshStandardMaterial color="#EDE7DA" roughness={1} /></mesh>
      {[-1.25, 1.25].map((x, i) => (
        <group key={i} position={[x, 0, -0.45]}>
          <mesh position={[0, 0.24, 0]} castShadow><boxGeometry args={[0.44, 0.48, 0.44]} /><meshStandardMaterial color={C.wood} roughness={0.7} /></mesh>
          <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[0.12, 0.14, 0.16, 14, 1, true]} /><meshStandardMaterial color="#F3E6D0" emissive="#FFB870" emissiveIntensity={0.05} side={THREE.DoubleSide} roughness={0.85} /></mesh>
        </group>
      ))}
      <mesh position={[2.05, 1.0, -1.4]} castShadow><boxGeometry args={[1.1, 2.0, 0.55]} /><meshStandardMaterial color="#2E2E4E" roughness={0.9} /></mesh>
    </group>
  );
}

function Kitchen() {
  const island = (
    <group position={[0.45, 0, 0.55]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[1.7, 0.9, 0.85]} /><meshStandardMaterial color="#2B2B48" roughness={0.85} /></mesh>
      <mesh position={[0, 0.93, 0]} castShadow><boxGeometry args={[1.78, 0.06, 0.92]} /><meshStandardMaterial color="#8B8377" roughness={0.4} metalness={0.1} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh position={[-0.2, 0.45, -1.95]} castShadow receiveShadow><boxGeometry args={[3.2, 0.9, 0.62]} /><meshStandardMaterial color="#2B2B48" roughness={0.85} /></mesh>
      <mesh position={[-0.2, 0.93, -1.95]} castShadow><boxGeometry args={[3.3, 0.06, 0.66]} /><meshStandardMaterial color="#8B8377" roughness={0.4} /></mesh>
      <mesh position={[-0.2, 2.05, -2.15]} castShadow><boxGeometry args={[2.6, 0.7, 0.34]} /><meshStandardMaterial color="#232342" roughness={0.9} /></mesh>
      <mesh position={[2.3, 1.0, -1.8]} castShadow><boxGeometry args={[0.75, 2.0, 0.75]} /><meshStandardMaterial color="#3A3A5C" roughness={0.6} metalness={0.3} /></mesh>
      {island}
      {[-0.3, 0.45, 1.2].map((x, i) => (
        <group key={i} position={[x, 0, 0.55]}>
          <mesh position={[0, 2.1, 0]}><cylinderGeometry args={[0.008, 0.008, 0.7, 6]} /><meshStandardMaterial color="#2B2B42" /></mesh>
          <mesh position={[0, 1.72, 0]}><cylinderGeometry args={[0.11, 0.07, 0.16, 16, 1, true]} /><meshStandardMaterial color="#F3E6D0" emissive="#FFC489" emissiveIntensity={0.5} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Terrace({ v }: { v: React.RefObject<AnimValues> }) {
  const slats = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!slats.current) return;
    const s = v.current?.shade ?? 0.5;
    slats.current.scale.x = damp(slats.current.scale.x, 0.25 + s * 0.75, 4, Math.min(dt, 0.05));
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 4.6]} /><meshStandardMaterial color="#4A3C2E" roughness={0.95} /></mesh>
      {[-2.7, 2.7].map((x, i) => (
        <mesh key={i} position={[x, 1.35, -2]} castShadow><boxGeometry args={[0.1, 2.7, 0.1]} /><meshStandardMaterial color="#2E2E48" roughness={0.8} /></mesh>
      ))}
      <mesh position={[0, 2.7, -2]}><boxGeometry args={[5.6, 0.1, 0.1]} /><meshStandardMaterial color="#2E2E48" roughness={0.8} /></mesh>
      <group ref={slats} position={[0, 2.62, -2]}>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[-2.55 + i * 0.4, 0, 0]}><boxGeometry args={[0.16, 0.06, 4]} /><meshStandardMaterial color="#3A3A5E" roughness={0.85} /></mesh>
        ))}
      </group>
      <group position={[0.2, 0, 0.8]}>
        <mesh position={[0, 0.32, 0]} castShadow><boxGeometry args={[1.9, 0.16, 0.8]} /><meshStandardMaterial color="#6E6656" roughness={1} /></mesh>
        <mesh position={[0, 0.55, -0.32]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[1.9, 0.5, 0.12]} /><meshStandardMaterial color="#6E6656" roughness={1} /></mesh>
        {[-0.8, 0.8].map((x, i) => <mesh key={i} position={[x, 0.16, 0]}><boxGeometry args={[0.1, 0.32, 0.7]} /><meshStandardMaterial color="#2E2E48" /></mesh>)}
      </group>
      <group position={[-1.9, 0, 0.4]}>
        <mesh position={[0, 0.26, 0]} castShadow><boxGeometry args={[0.42, 0.52, 0.42]} /><meshStandardMaterial color="#2E2E48" /></mesh>
        <mesh position={[0, 0.62, 0]}><sphereGeometry args={[0.26, 10, 8]} /><meshStandardMaterial color="#4E6340" roughness={1} /></mesh>
      </group>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-2.2 + i * 0.62, 2.2 - Math.sin(i / 7 * Math.PI) * 0.25, -1.2]}>
          <sphereGeometry args={[0.045, 8, 6]} />
          <meshStandardMaterial color="#FFD9A8" emissive="#FFC489" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      ))}
      <Plant x={2.4} z={1.6} s={1.2} />
    </group>
  );
}

function Room({ room, scene, v, lowPower, theme }: { room: RoomId; scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme }) {
  const s = scenes[scene];
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunCol = useMemo(() => new THREE.Color(s.sky2), [s.sky2]);
  const bg = useMemo(() => new THREE.Color(room === 'terrace' ? s.sky2 : pal(theme).bg), [room, s.sky2, theme]);
  const { scene: three, gl } = useThree();
  useEffect(() => { three.background = bg; }, [bg, three]);
  useEffect(() => { gl.shadowMap.needsUpdate = true; }, [gl, room, scene, theme]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const day = v.current?.day ?? 0;
    const light = v.current?.light ?? 0;
    if (ambient.current) ambient.current.intensity = damp(ambient.current.intensity, pal(theme).amb + day * 0.95 + light * 0.62, 3, d);
    if (sun.current) {
      sun.current.intensity = damp(sun.current.intensity, day * 5.4, 3, d);
      sun.current.color.lerp(sunCol, Math.min(1, d * 3));
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.5} />
      <hemisphereLight args={[s.sky2, theme === 'light' ? '#8A7A66' : '#2A221A', theme === 'light' ? 0.9 : 0.6]} />
      <directionalLight
        ref={sun}
        position={[0.35, 2.6, -5.6]}
        intensity={2}
        color={s.sky2}
        castShadow={!lowPower}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-bias={-0.0015}
      />
      {room === 'terrace' ? <Terrace v={v} /> : (
        <Shell v={v} sky={[s.sky1, s.sky2]} theme={theme}>
          {room === 'living' && (<><LightPatch v={v} /><LampPool v={v} x={-1.85} z={1.75} /><Sofa /><CoffeeTable /><TV v={v} on={scene === 'cinema'} /><FloorLamp v={v} x={-1.85} z={1.75} /><Plant x={2.35} z={-1.5} s={1.15} /><Plant x={-2.55} z={-1.7} s={0.9} /><CeilingSpots v={v} /><Art /></>)}
          {room === 'bedroom' && (<><LightPatch v={v} /><LampPool v={v} x={-2.1} z={1.7} /><Bed v={v} /><FloorLamp v={v} x={-2.1} z={1.7} scale={0.9} /><Plant x={2.5} z={1.7} s={1} /><CeilingSpots v={v} /></>)}
          {room === 'kitchen' && (<><LightPatch v={v} /><LampPool v={v} x={-2.35} z={0.9} /><Kitchen /><FloorLamp v={v} x={-2.35} z={0.9} scale={0.85} /><CeilingSpots v={v} /></>)}
        </Shell>
      )}
    </>
  );
}

export default function Room3D({ room, scene, v, lowPower, theme }: { room: RoomId; scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme }) {
  return (
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? [1, 1.05] : [1, 1.4]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      camera={{ position: [2.5, 1.78, 3.35], fov: 46, near: 0.1, far: 40 }}
      onCreated={({ gl }) => { gl.toneMappingExposure = theme === 'light' ? 1.05 : 1.22; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; }}
      style={{ touchAction: 'pan-y' }}
    >
      <Room room={room} scene={scene} v={v} lowPower={lowPower} theme={theme} />
      <Controls lowPower={lowPower} />
    </Canvas>
  );
}
