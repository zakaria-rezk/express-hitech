'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, ContactShadows, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { scenes, type SceneId, type RoomId } from '@/lib/scenes';

export type AnimValues = { light: number; shade: number; audio: number; day: number; screen: number; climate: number };
export type Part = 'lamp' | 'blinds' | 'tv' | 'ac';

const damp = (c: number, t: number, l: number, dt: number) => THREE.MathUtils.damp(c, t, l, dt);
type Theme = 'dark' | 'light';

const ZONES: { id: RoomId; x: number; z: number; w: number; d: number }[] = [
  { id: 'living', x: -2.1, z: -1.6, w: 4.2, d: 3.6 },
  { id: 'kitchen', x: 2.1, z: -1.6, w: 4.2, d: 3.6 },
  { id: 'bedroom', x: -2.1, z: 1.7, w: 4.2, d: 3.0 },
  { id: 'terrace', x: 2.1, z: 1.7, w: 4.2, d: 3.0 },
];

const SCENE_ZONES: Record<SceneId, Record<RoomId, number>> = {
  morning: { living: 0, kitchen: 0.12, bedroom: 0, terrace: 0 },
  away: { living: 0, kitchen: 0, bedroom: 0, terrace: 0 },
  evening: { living: 0.85, kitchen: 0.62, bedroom: 0.4, terrace: 0.55 },
  cinema: { living: 0.1, kitchen: 0.05, bedroom: 0.05, terrace: 0.12 },
};

function useRoomTextures() {
  const t = useTexture([
    '/tex/wood_diff.jpg', '/tex/wood_nor_gl.jpg', '/tex/wood_rough.jpg',
    '/tex/plaster_diff.jpg', '/tex/plaster_nor_gl.jpg', '/tex/plaster_rough.jpg',
    '/tex/linen_diff.jpg', '/tex/linen_nor_gl.jpg', '/tex/linen_rough.jpg',
    '/tex/woodtable_diff.jpg', '/tex/woodtable_nor_gl.jpg', '/tex/woodtable_rough.jpg',
  ]) as THREE.Texture[];
  return useMemo(() => {
    const [wd, wn, wr, pd, pn, pr, ld, ln, lr, td, tn, tr] = t;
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
      floor: { map: prep(wd, 2.6, 2.2, true), normalMap: prep(wn, 2.6, 2.2), roughnessMap: prep(wr, 2.6, 2.2) },
      wall: { map: prep(pd, 1.6, 1.0, true), normalMap: prep(pn, 1.6, 1.0), roughnessMap: prep(pr, 1.6, 1.0) },
      fabric: { map: prep(ld, 2.4, 2.4, true), normalMap: prep(ln, 2.4, 2.4), roughnessMap: prep(lr, 2.4, 2.4) },
      wood: { map: prep(td, 1.2, 1.2, true), normalMap: prep(tn, 1.2, 1.2), roughnessMap: prep(tr, 1.2, 1.2) },
    };
  }, [t]);
}
type Mats = ReturnType<typeof useRoomTextures>;

function Controls({ lowPower }: { lowPower: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const ref = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    c.target.set(0, 0.9, 0);
    c.enablePan = false;
    c.enableZoom = false;
    c.enableDamping = true;
    c.dampingFactor = 0.06;
    c.minPolarAngle = 0.62;
    c.maxPolarAngle = 1.12;
    c.minAzimuthAngle = -0.95;
    c.maxAzimuthAngle = 0.95;
    c.rotateSpeed = 0.35;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    c.autoRotate = !lowPower && !reduced;
    c.autoRotateSpeed = 0.22;
    ref.current = c;
    let idle = Date.now();
    const stop = () => { c.autoRotate = false; idle = Date.now(); };
    gl.domElement.addEventListener('pointerdown', stop);
    const t = window.setInterval(() => {
      if (!c.autoRotate && !lowPower && !reduced && Date.now() - idle > 8000) c.autoRotate = true;
      invalidate();
    }, 700);
    return () => { window.clearInterval(t); gl.domElement.removeEventListener('pointerdown', stop); c.dispose(); };
  }, [camera, gl, invalidate, lowPower]);
  useFrame(() => ref.current?.update());
  return null;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,224,180,0.95)');
  g.addColorStop(0.5, 'rgba(255,205,150,0.32)');
  g.addColorStop(1, 'rgba(255,200,140,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Zone({ zone, level, mats, theme, focus, onZone }: { zone: (typeof ZONES)[number]; level: number; mats: Mats; theme: Theme; focus: RoomId; onZone?: (r: RoomId) => void }) {
  const glow = useMemo(glowTexture, []);
  const pool = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const lampMat = useRef<THREE.MeshStandardMaterial>(null);
  const [hover, setHover] = useState(false);
  const isFocus = focus === zone.id;
  const open = zone.id === 'terrace';
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    if (pool.current) pool.current.opacity = damp(pool.current.opacity, level * 1.15, 4, d);
    if (light.current) light.current.intensity = damp(light.current.intensity, level * 12, 4, d);
    if (lampMat.current) lampMat.current.emissiveIntensity = damp(lampMat.current.emissiveIntensity, 0.05 + level * 3.4, 4, d);
  });
  const wallCol = theme === 'light' ? '#EFE7DA' : '#3A3852';
  const cutCol = theme === 'light' ? '#CFC4B2' : '#262440';

  return (
    <group
      position={[zone.x, 0, zone.z]}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
      onClick={(e) => { e.stopPropagation(); onZone?.(zone.id); }}
    >
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <planeGeometry args={[zone.w - 0.1, zone.d - 0.1]} />
        {open
          ? <meshStandardMaterial {...mats.wood} color="#7A5C3E" roughness={0.8} />
          : <meshStandardMaterial {...mats.floor} color={zone.id === 'kitchen' ? '#A9A093' : '#8A7156'} roughness={0.62} />}
      </mesh>
      {/* focus ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[Math.max(zone.w, zone.d) * 0.52, Math.max(zone.w, zone.d) * 0.535, 4, 1, Math.PI / 4]} />
        <meshBasicMaterial color="#EE8F2B" transparent opacity={isFocus ? 0.5 : hover ? 0.22 : 0} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* perimeter walls (low cutaway) */}
      <group position={[0, 0, 0]}>
        <mesh position={[-zone.w / 2, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[0.1, 1.1, zone.d]} /><meshStandardMaterial {...mats.wall} color={wallCol} roughness={0.95} /></mesh>
        <mesh position={[zone.w / 2, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[0.1, 1.1, zone.d]} /><meshStandardMaterial {...mats.wall} color={wallCol} roughness={0.95} /></mesh>
        <mesh position={[0, 0.55, -zone.d / 2]} castShadow receiveShadow><boxGeometry args={[zone.w, 1.1, 0.1]} /><meshStandardMaterial {...mats.wall} color={wallCol} roughness={0.95} /></mesh>
        {open ? (
          <group>
            {[-1.4, 0, 1.4].map((x, i) => (
              <mesh key={i} position={[x, 0.55, zone.d / 2]} castShadow><boxGeometry args={[0.08, 1.1, 0.08]} /><meshStandardMaterial color={cutCol} roughness={0.8} /></mesh>
            ))}
            <mesh position={[0, 1.08, zone.d / 2]}><boxGeometry args={[zone.w, 0.06, 0.08]} /><meshStandardMaterial color={cutCol} roughness={0.8} /></mesh>
            {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
              <mesh key={`s${i}`} position={[x, 1.05, zone.d / 2 - 0.1]} rotation={[0, 0, 0]}><boxGeometry args={[0.16, 0.04, 1.4]} /><meshStandardMaterial color={cutCol} roughness={0.85} /></mesh>
            ))}
          </group>
        ) : (
          <mesh position={[0, 0.55, zone.d / 2]} castShadow receiveShadow><boxGeometry args={[zone.w, 1.1, 0.1]} /><meshStandardMaterial {...mats.wall} color={wallCol} roughness={0.95} /></mesh>
        )}
        {/* cut edge caps */}
        {[[-zone.w / 2, 0], [zone.w / 2, 0]].map(([x], i) => (
          <mesh key={`c${i}`} position={[x, 1.105, 0]}><boxGeometry args={[0.12, 0.012, zone.d]} /><meshStandardMaterial color={cutCol} roughness={0.7} /></mesh>
        ))}
        <mesh position={[0, 1.105, -zone.d / 2]}><boxGeometry args={[zone.w, 0.012, 0.12]} /><meshStandardMaterial color={cutCol} roughness={0.7} /></mesh>
      </group>

      {/* ceiling light fitting + pool */}
      <group position={[0, 1.02, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.14, 20]} />
          <meshStandardMaterial ref={lampMat} color="#241B12" emissive="#FFD9A8" emissiveIntensity={0.1} toneMapped={false} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[Math.min(zone.w, zone.d) * 0.95, Math.min(zone.w, zone.d) * 0.95, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={pool} map={glow} transparent opacity={0} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.95, 0]} color="#FFC98A" intensity={0} distance={5.5} decay={2} />

      <Furniture id={zone.id} mats={mats} level={level} />
    </group>
  );
}

function Furniture({ id, mats, level }: { id: RoomId; mats: Mats; level: number }) {
  if (id === 'living') {
    return (
      <group>
        <RoundedBox args={[2.1, 0.32, 0.85]} radius={0.06} smoothness={3} position={[-0.2, 0.2, 0.65]} castShadow receiveShadow><meshStandardMaterial {...mats.fabric} color="#8C8377" roughness={0.97} /></RoundedBox>
        <RoundedBox args={[2.1, 0.5, 0.18]} radius={0.06} smoothness={3} position={[-0.2, 0.58, 0.32]} castShadow><meshStandardMaterial {...mats.fabric} color="#7C7469" roughness={0.98} /></RoundedBox>
        <RoundedBox args={[0.9, 0.1, 0.6]} radius={0.03} smoothness={3} position={[-0.2, 0.42, -0.15]} castShadow><meshStandardMaterial {...mats.wood} color="#6B4F38" roughness={0.5} /></RoundedBox>
        {[[-0.58, -0.42], [0.18, -0.42], [-0.58, 0.12], [0.18, 0.12]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.21, z]}><cylinderGeometry args={[0.02, 0.02, 0.42, 10]} /><meshStandardMaterial color="#2A2118" roughness={0.4} metalness={0.3} /></mesh>
        ))}
        <mesh position={[0.05, 0.62, -1.62]}><boxGeometry args={[1.5, 0.85, 0.05]} /><meshStandardMaterial color="#0B0B12" roughness={0.4} /></mesh>
        <mesh position={[0.05, 0.62, -1.59]}><planeGeometry args={[1.4, 0.76]} /><meshStandardMaterial color="#0B1226" emissive="#9FC0FF" emissiveIntensity={0.02 + level * 0.25} toneMapped={false} /></mesh>
        <mesh position={[1.55, 0.62, 0.5]}><cylinderGeometry args={[0.02, 0.02, 1.2, 8]} /><meshStandardMaterial color="#2A2622" metalness={0.6} roughness={0.3} /></mesh>
        <mesh position={[1.55, 1.24, 0.5]}><cylinderGeometry args={[0.16, 0.2, 0.2, 18, 1, true]} /><meshStandardMaterial color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.1 + level * 1.6} side={THREE.DoubleSide} transparent opacity={0.95} /></mesh>
      </group>
    );
  }
  if (id === 'kitchen') {
    return (
      <group>
        <RoundedBox args={[3.4, 0.85, 0.6]} radius={0.02} smoothness={2} position={[0, 0.43, -1.35]} castShadow receiveShadow><meshStandardMaterial {...mats.wood} color="#7A5C3E" roughness={0.7} /></RoundedBox>
        <mesh position={[0, 0.88, -1.35]}><boxGeometry args={[3.5, 0.05, 0.64]} /><meshStandardMaterial color="#B8B2A6" roughness={0.35} metalness={0.15} /></mesh>
        <RoundedBox args={[1.5, 0.8, 0.7]} radius={0.02} smoothness={2} position={[0.1, 0.42, 0.35]} castShadow><meshStandardMaterial {...mats.wood} color="#7A5C3E" roughness={0.7} /></RoundedBox>
        <mesh position={[0.1, 0.86, 0.35]}><boxGeometry args={[1.58, 0.05, 0.78]} /><meshStandardMaterial color="#B8B2A6" roughness={0.35} metalness={0.15} /></mesh>
        {[-0.35, 0.55].map((x, i) => (
          <mesh key={i} position={[x, 0.24, 1.0]}><cylinderGeometry args={[0.14, 0.14, 0.48, 14]} /><meshStandardMaterial color="#3A3550" roughness={0.7} /></mesh>
        ))}
        <mesh position={[0, 0.98, -1.35]}><cylinderGeometry args={[0.012, 0.012, 0.6, 8]} /><meshStandardMaterial color="#2A2622" /></mesh>
        <mesh position={[0, 0.7, -1.35]}><cylinderGeometry args={[0.1, 0.07, 0.14, 16, 1, true]} /><meshStandardMaterial color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.1 + level * 1.8} side={THREE.DoubleSide} /></mesh>
      </group>
    );
  }
  if (id === 'bedroom') {
    return (
      <group>
        <RoundedBox args={[1.9, 0.34, 1.6]} radius={0.04} smoothness={3} position={[0.3, 0.2, 0.15]} castShadow receiveShadow><meshStandardMaterial {...mats.fabric} color="#5A5872" roughness={0.97} /></RoundedBox>
        <RoundedBox args={[1.9, 0.18, 1.55]} radius={0.06} smoothness={3} position={[0.3, 0.45, 0.15]} castShadow><meshStandardMaterial {...mats.fabric} color="#E4DCCD" roughness={0.98} /></RoundedBox>
        <RoundedBox args={[1.95, 0.8, 0.12]} radius={0.05} smoothness={3} position={[0.3, 0.5, -0.72]} castShadow><meshStandardMaterial {...mats.fabric} color="#4A4763" roughness={0.95} /></RoundedBox>
        <RoundedBox args={[1.86, 0.1, 0.9]} radius={0.04} smoothness={3} position={[0.3, 0.56, 0.42]} castShadow><meshStandardMaterial {...mats.fabric} color="#7C6A52" roughness={1} /></RoundedBox>
        {[-0.55, 0.85].map((x, i) => (
          <group key={i} position={[x, 0, -0.55]}>
            <RoundedBox args={[0.42, 0.44, 0.42]} radius={0.02} smoothness={2} position={[0, 0.22, 0]} castShadow><meshStandardMaterial {...mats.wood} color="#5A4632" roughness={0.7} /></RoundedBox>
            <mesh position={[0, 0.52, 0]}><cylinderGeometry args={[0.11, 0.13, 0.14, 14, 1, true]} /><meshStandardMaterial color="#F6EBD8" emissive="#FFC489" emissiveIntensity={0.1 + level * 1.8} side={THREE.DoubleSide} /></mesh>
          </group>
        ))}
      </group>
    );
  }
  return (
    <group>
      <RoundedBox args={[1.6, 0.14, 0.7]} radius={0.05} smoothness={3} position={[0, 0.32, 0.5]} castShadow><meshStandardMaterial {...mats.fabric} color="#7E7462" roughness={1} /></RoundedBox>
      <RoundedBox args={[1.6, 0.42, 0.12]} radius={0.05} smoothness={3} position={[0, 0.56, 0.2]} rotation={[-0.3, 0, 0]} castShadow><meshStandardMaterial {...mats.fabric} color="#7E7462" roughness={1} /></RoundedBox>
      {[[-1.5, -0.9], [1.5, -0.9]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]} castShadow><cylinderGeometry args={[0.22, 0.18, 0.6, 14]} /><meshStandardMaterial color="#6E5B48" roughness={0.9} /></mesh>
      ))}
      {[[-1.5, -0.9], [1.5, -0.9]].map(([x, z], i) => (
        <mesh key={`p${i}`} position={[x, 0.72, z]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#4A6B42" roughness={0.9} /></mesh>
      ))}
      {[-1.0, -0.3, 0.4, 1.1].map((x, i) => (
        <mesh key={`l${i}`} position={[x, 1.18, 0.6]}><sphereGeometry args={[0.045, 8, 6]} /><meshStandardMaterial color="#FFE2B8" emissive="#FFC489" emissiveIntensity={0.2 + level * 2.4} toneMapped={false} /></mesh>
      ))}
    </group>
  );
}

const CAM_POS = new THREE.CatmullRomCurve3([
  new THREE.Vector3(10.4, 3.6, 12.6),
  new THREE.Vector3(6.2, 2.5, 8.0),
  new THREE.Vector3(2.6, 1.75, 4.4),
  new THREE.Vector3(-0.4, 1.6, 1.2),
  new THREE.Vector3(-2.2, 1.55, 0.4),
  new THREE.Vector3(-2.6, 1.55, 2.8),
  new THREE.Vector3(1.4, 1.7, 3.6),
  new THREE.Vector3(6.6, 3.4, 7.2),
  new THREE.Vector3(10.2, 5.6, 12.2),
], false, 'catmullrom', 0.35);
const CAM_TGT = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1.0, 0),
  new THREE.Vector3(1.6, 1.0, 1.4),
  new THREE.Vector3(1.4, 0.9, 0.2),
  new THREE.Vector3(-1.0, 0.8, -1.2),
  new THREE.Vector3(-2.4, 0.7, -1.4),
  new THREE.Vector3(-2.2, 0.7, 1.8),
  new THREE.Vector3(2.4, 0.7, 1.6),
  new THREE.Vector3(0.5, 0.8, 0.5),
  new THREE.Vector3(0, 0.8, 0),
], false, 'catmullrom', 0.35);

function CameraPath({ progress }: { progress: React.RefObject<number> }) {
  const { camera } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const p = Math.min(1, Math.max(0, progress.current ?? 0));
    CAM_POS.getPointAt(p, pos);
    CAM_TGT.getPointAt(p, tgt);
    camera.position.lerp(pos, 0.18);
    camera.lookAt(tgt);
  });
  return null;
}

function House({ scene, v, lowPower, theme, focus, onZone, lit }: { scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme; focus: RoomId; onZone?: (r: RoomId) => void; lit: Record<RoomId, number> }) {
  const mats = useRoomTextures();
  const s = scenes[scene];
  const ambient = useRef<THREE.AmbientLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunCol = useMemo(() => new THREE.Color(s.sky2), [s.sky2]);
  const bg = useMemo(() => new THREE.Color(theme === 'light' ? '#E9E2D4' : '#0B0B18'), [theme]);
  const { scene: three, gl } = useThree();
  useEffect(() => { three.background = bg; }, [bg, three]);
  useEffect(() => { gl.shadowMap.needsUpdate = true; }, [gl, scene, theme]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const day = v.current?.day ?? 0;
    if (ambient.current) ambient.current.intensity = damp(ambient.current.intensity, (theme === 'light' ? 0.5 : 0.12) + day * 0.5, 3, d);
    if (sun.current) {
      sun.current.intensity = damp(sun.current.intensity, day * 2.4, 3, d);
      sun.current.color.lerp(sunCol, Math.min(1, d * 3));
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={0.4} />
      <hemisphereLight args={[s.sky2, theme === 'light' ? '#9A8A74' : '#221B16', theme === 'light' ? 0.8 : 0.5]} />
      <directionalLight
        ref={sun}
        position={[6, 9, 5]}
        intensity={2}
        color={s.sky2}
        castShadow={!lowPower}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-radius={5}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0012}
      />
      <spotLight position={[-7, 7, -6]} angle={0.7} penumbra={1} intensity={theme === 'light' ? 12 : 26} color={theme === 'light' ? '#FFF3E0' : '#8FA6C8'} distance={30} />
      {/* plinth */}
      <RoundedBox args={[9.0, 0.34, 7.6]} radius={0.03} smoothness={2} position={[0, -0.18, 0]} receiveShadow>
        <meshStandardMaterial color={theme === 'light' ? '#D8CFBE' : '#141322'} roughness={0.85} />
      </RoundedBox>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.352, 0]}>
        <planeGeometry args={[9.0, 7.6]} />
        <meshBasicMaterial color={theme === 'light' ? '#C9BFA9' : '#23223A'} />
      </mesh>
      {ZONES.map((z) => (
        <Zone key={z.id} zone={z} level={lit[z.id] ?? 0} mats={mats} theme={theme} focus={focus} onZone={onZone} />
      ))}
      {!lowPower && <ContactShadows key={`${theme}`} position={[0, 0.002, 0]} scale={11} blur={2.8} opacity={0.5} far={1.6} resolution={512} color="#08060C" frames={1} />}
    </>
  );
}

export default function House3D({ scene, v, lowPower, theme, focus, onZone, lit, progress, journey }: { scene: SceneId; v: React.RefObject<AnimValues>; lowPower: boolean; theme: Theme; focus: RoomId; onZone?: (r: RoomId) => void; lit: Record<RoomId, number>; progress?: React.RefObject<number>; journey?: boolean }) {
  return (
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? [1, 1.05] : [1, 1.35]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, toneMapping: THREE.ACESFilmicToneMapping }}
      camera={{ position: [7.6, 8.0, 10.6], fov: 30, near: 0.5, far: 60 }}
      onCreated={({ gl }) => { gl.toneMappingExposure = theme === 'light' ? 1.0 : 1.1; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; }}
      style={{ touchAction: 'pan-y' }}
    >
      <Suspense fallback={null}>
        <House scene={scene} v={v} lowPower={lowPower} theme={theme} focus={focus} onZone={onZone} lit={lit} />
      </Suspense>
      {journey && progress ? <CameraPath progress={progress} /> : <Controls lowPower={lowPower} />}
    </Canvas>
  );
}
