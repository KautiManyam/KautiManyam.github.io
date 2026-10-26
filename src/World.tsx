import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, PerformanceMonitor, Sparkles, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO } from '@react-three/postprocessing';
import * as THREE from 'three';
import { content } from './content';

type Vec3 = [number, number, number];
type Block = { p: Vec3; s: Vec3; color: string; material: string; terrain?: boolean };
type WorldProps = { progress: MutableRefObject<number>; night: boolean; place: boolean; easter: boolean; onReady: () => void; onFail: () => void };
const tempObject = new THREE.Object3D();
const tempColor = new THREE.Color();
const box = new THREE.BoxGeometry(1, 1, 1);
function random(seed: number) { let a = seed | 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const colors: Record<string, string> = { grass: '#86a950', dirt: '#927354', stone: '#a3a89a', wood: '#76563d', leaf: '#5b8b47', brick: '#ad7857', roof: '#b56e49', snow: '#dfedf0', ice: '#8ac9d6', glass: '#a3d9ce', metal: '#58686b', light: '#f4ce76', white: '#eee7ce' };

function makeTexture(seed: number) {
  const canvas = document.createElement('canvas'); canvas.width = 32; canvas.height = 32;
  const context = canvas.getContext('2d')!; const rng = random(seed);
  context.fillStyle = '#ededdf'; context.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 110; i++) { const value = 215 + Math.floor(rng() * 40); context.fillStyle = `rgb(${value},${value},${value})`; context.fillRect(Math.floor(rng() * 16) * 2, Math.floor(rng() * 16) * 2, 2, 2); }
  const texture = new THREE.CanvasTexture(canvas); texture.magFilter = THREE.NearestFilter; texture.minFilter = THREE.NearestFilter; texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildIsland(index: number) {
  const blocks: Block[] = []; const rng = random(717 + index * 71);
  const add = (p: Vec3, s: Vec3, material: string, color?: string, terrain = false) => blocks.push({ p, s, material, color: color ?? colors[material], terrain });
  const ground = index === 4 ? 'snow' : 'grass';
  for (let x = -8; x <= 8; x++) for (let z = -7; z <= 7; z++) {
    const distance = (x / 8) ** 2 + (z / 7) ** 2;
    if (distance > 1 + rng() * .1) continue;
    const h = rng() > .87 && distance > .65 ? .35 : 0;
    add([x, h, z], [.99, .65, .99], ground, new THREE.Color(colors[ground]).multiplyScalar(.9 + rng() * .23).getStyle(), true);
    const depth = Math.ceil((1 - distance) * 4 + rng() * 2 + .5);
    for (let y = 1; y <= depth; y++) add([x, -y * .75, z], [.99, .84, .99], y > 2 ? 'stone' : 'dirt', undefined, true);
    if (distance > .55 && rng() > .82) { add([x, h + .5, z], [.13, .55, .13], 'leaf', '#658348'); if (rng() > .45) add([x, h + .8, z], [.3, .22, .3], 'white', ['#efb76b', '#eddba0', '#d7b1b6'][Math.floor(rng() * 3)]); }
  }
  const tree = (x: number, z: number, height: number, tint = '#6b914f') => {
    add([x, height / 2, z], [.65, height, .65], 'wood');
    add([x, height + .3, z], [3.5, 1.4, 3.1], 'leaf', tint);
    add([x - .3, height + 1.5, z], [2.6, 1.1, 2.6], 'leaf', new THREE.Color(tint).multiplyScalar(1.12).getStyle());
    add([x + .4, height + 2.2, z + .2], [1.7, .6, 1.8], 'leaf', tint);
    add([x - 1.5, height - .1, z + .3], [1.3, 1.1, 1.7], 'leaf', tint);
    add([x + .6, height - 1.3, z], [1.4, .4, .4], 'wood');
  };
  const path = (x: number, z: number, w: number, d: number) => add([x, .37, z], [w, .12, d], 'white', '#d0c5a0');
  const lamp = (x: number, z: number) => { add([x, 1.2, z], [.15, 1.8, .15], 'wood'); add([x, 2.2, z], [.5, .6, .5], 'light'); add([x, 2.55, z], [.7, .15, .7], 'metal'); };
  const house = (x: number, z: number, tint: string) => {
    add([x, 1.75, z], [3.8, 2.9, 3.6], 'white', '#eee0bb');
    for (let j = 0; j < 4; j++) add([x, 3.35 + j * .45, z], [4.7 - j * .9, .5, 4.2], 'roof', tint);
    add([x, 1.3, z + 1.84], [.8, 1.9, .15], 'wood');
    [-1.3, 1.3].forEach(dx => { add([x + dx, 2, z + 1.85], [.75, .8, .1], 'light'); add([x + dx, 1.5, z + 2], [1, .15, .4], 'wood'); });
    add([x + 1.1, 4.7, z - 1], [.6, 1.8, .6], 'brick');
  };
  if (index === 0) {
    tree(-4, -2, 4.7); tree(5, 3, 2.6, '#8a9e56'); tree(-5, 3.5, 2.5);
    for (let z = -5; z < 6; z++) path(1 + Math.sin(z * .4), z, 1.8, .97);
    add([3.5, 4, -3.8], [2.4, 7.3, 2.5], 'brick');
    add([3.5, 8.1, -3.8], [3, 1.1, 3], 'white');
    add([3.5, 9.1, -3.8], [2.2, 1, 2.2], 'brick');
    add([3.5, 10, -3.8], [2.7, .6, 2.7], 'metal', '#577066');
    add([3.5, 10.6, -3.8], [1.5, .65, 1.5], 'metal', '#577066');
    add([3.5, 11.15, -3.8], [.7, .55, .7], 'metal');
    for (let y = 1; y < 7; y += 1.4) { add([3.5, y, -2.52], [.65, .8, .08], 'metal', '#52625a'); add([4.72, y, -3.8], [.08, .8, .65], 'metal', '#52625a'); }
    add([3.5, 8.1, -2.23], [.85, .85, .08], 'white'); add([3.5, 8.17, -2.15], [.06, .34, .03], 'metal'); add([3.64, 8.01, -2.14], [.32, .06, .03], 'metal');
    lamp(-1.1, 3); lamp(3.1, 1.7);
    add([-1.7, .85, 2.4], [2, .2, .7], 'wood'); add([-2.4, .6, 2.4], [.2, .6, .5], 'metal'); add([-1, .6, 2.4], [.2, .6, .5], 'metal');
    add([-1.7, 1.4, 2.1], [2, .7, .15], 'wood');
  } else if (index === 1) {
    add([0, .65, -1], [8, .5, 6], 'white');
    for (const x of [-3.7, 3.7]) for (const z of [-3.7, 1.7]) add([x, 2.6, z], [.3, 4, .3], 'metal');
    add([0, 4.6, -1], [8.3, .15, 6.3], 'glass');
    for (const z of [-4, 2]) add([0, 4.7, z], [8.3, .2, .25], 'white');
    for (const x of [-4, 4]) add([x, 4.7, -1], [.25, .2, 6.3], 'white');
    add([0, 2.7, -3.8], [7.5, 3.8, .15], 'glass'); add([-3.8, 2.7, -1], [.15, 3.8, 5.6], 'glass');
    add([1.2, 1.7, -1], [4, .25, 1.5], 'white');
    add([1.2, 2.7, -1.4], [2.8, 1.8, .2], 'metal');
    add([1.2, 2.7, -1.25], [2.5, 1.5, .05], 'light', '#80d4b6');
    for (let j = 0; j < 8; j++) { add([-3 + j * .8, 5.9 + Math.sin(j * .7) * .6 + j * .09, -.8], [.5, .18, .25], 'light', '#97e8ae'); add([-3 + j * .8, 5.4 + Math.cos(j) * .3, -.8], [.3, .13, .2], 'light', '#eab27e'); }
    tree(-5, -2, 3); tree(5, -2, 3.1); lamp(3, 4);
    for (let j = 0; j < 8; j++) add([-6 + j * .7, .4, 3.8 + Math.sin(j) * .4], [.3, .9, .3], 'leaf');
    path(0, 3.6, 2, 4);
  } else if (index === 2) {
    house(-3, -2, '#bd7a4e'); house(3, -2.5, '#6b8a77'); house(-4, 3, '#b7955d');
    // An open-front family room keeps both callers visible in the village.
    add([1.2, .5, 1.2], [4.4, .2, 3.8], 'wood');
    add([1.2, 1.9, -.6], [4.4, 2.8, .2], 'white');
    add([-.9, 1.9, 1.2], [.2, 2.8, 3.8], 'white');
    add([3.3, 1.9, -.1], [.2, 2.8, 1.1], 'white');
    add([1.2, 3.4, -.2], [4.8, .3, 1.4], 'roof', '#b88d5e');
    path(.4, 2, 2.8, 8); path(0, -.3, 9, 1.3);
    tree(5, -4.7, 3); tree(-6, -3.7, 3);
    add([2.4, 2.1, 2.3], [2.4, 2.1, .25], 'metal'); add([2.4, 2.1, 2.5], [2.1, 1.8, .08], 'light', '#c6e2be');
    add([2.4, .9, 2.3], [.2, 1.1, .3], 'metal'); add([2.4, .4, 2.3], [1.3, .15, .7], 'metal'); lamp(0, 4);
  } else if (index === 3) {
    add([0, .6, 0], [12, .5, 8], 'metal');
    for (const x of [-5.5, 5.5]) for (const z of [-3.4, 3.4]) { add([x, 3.1, z], [.5, 5, .5], 'metal'); add([x, 5.6, z], [.8, .3, .8], 'light', '#e5ad62'); }
    add([0, 5.6, -3.4], [11.5, .35, .4], 'metal'); add([0, 5.6, 3.4], [11.5, .35, .4], 'metal');
    add([0, 1, 0], [12, .3, 1.8], 'stone', '#333c3b');
    for (let i = -5; i < 6; i++) add([i, 1.18, 0], [.15, .1, 1.8], 'metal');
    for (let j = 0; j < 16; j++) { const angle = j / 16 * Math.PI * 2; add([Math.cos(angle) * 2.3, 3.4 + Math.sin(angle) * 2.3, 0], [.5, .5, .5], 'light', j % 2 ? '#e7b26a' : '#87d7a5'); }
    add([0, 2, 0], [1.5, 1.5, 1.5], 'metal'); add([0, 2.1, .8], [1, .7, .1], 'light', '#a4decc');
    lamp(-5, 5); lamp(5, 5);
  } else if (index === 4) {
    for (let i = 0; i < 10; i++) { const angle = i / 10 * Math.PI * 2; const h = 3 + rng() * 5; add([Math.cos(angle) * 4, h / 2, Math.sin(angle) * 3 - 1.5], [.8 + rng(), h, .8 + rng()], 'ice'); add([Math.cos(angle) * 4, h + .2, Math.sin(angle) * 3 - 1.5], [.6, .4, .6], 'light', '#b5e8ef'); }
    add([0, 1.25, 0], [2.7, 1.7, 2], 'wood', '#65818b'); add([0, 2.3, 0], [2.9, .5, 2.2], 'metal'); add([0, 1.7, 1.06], [.45, .7, .16], 'light');
    for (const x of [-2, 2]) add([x, 2.2, 3], [.4, 3.8, .4], 'metal'); add([0, 4.2, 3], [4.4, .4, .4], 'light', '#a4e4d5');
    add([-4, 1.8, 2.7], [1.3, 3, 1.3], 'ice'); path(0, 4, 3, 5);
  } else if (index === 5) {
    for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; add([Math.cos(a) * 5.5, .45, Math.sin(a) * 3.9], [1.2, .16, 1.2], 'metal', '#54625b'); if (i % 4 === 0) add([Math.cos(a) * 5.5, .55, Math.sin(a) * 3.9], [.45, .04, .18], 'white'); }
    add([0, .55, 3.9], [1.5, .05, 1.5], 'white'); for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if ((x + z) % 2 === 0) add([x * .5 - .5, .6, z * .5 + 3.4], [.49, .04, .49], 'metal');
    add([0, 1.2, -1], [3.6, .25, 1.5], 'wood'); for (const x of [-1.5, 1.5]) add([x, .7, -1], [.2, 1, 1.1], 'metal');
    add([0, 1.45, -1], [1.2, .15, .8], 'leaf', '#276b4e'); add([0, 1.6, -1], [.4, .1, .35], 'metal');
    for (let x = -.5; x <= .5; x += .2) add([x, 1.6, -.65], [.06, .16, .1], 'light');
    add([0, 3.7, -4.6], [5, 2.2, .2], 'metal'); add([0, 3.7, -4.44], [4.5, 1.7, .1], 'light', '#bfd7a1');
    lamp(-6, 1); lamp(6, 1);
  } else if (index === 6) {
    house(-3.8, -2.5, '#a77854'); house(3.8, -2.5, '#8a9771'); path(0, 1.5, 12, 2); path(0, 0, 2.5, 12);
    for (let i = 0; i < 5; i++) { const x = -5 + i * 2.5; add([x, 3, 2.5], [.12, 5.4, .12], 'wood'); add([x + .65, 5, 2.5], [1.3, 1, .1], 'white', ['#bd9365', '#769668', '#75a7ac', '#b88a92', '#c4ae73'][i]); }
    tree(-5.5, -1, 3); tree(5.5, 3.5, 3); lamp(0, -2);
  } else if (index === 7) {
    add([0, 2.1, 0], [6, .65, 4.8], 'wood'); for (const x of [-2.3, 2.3]) for (const z of [-1.7, 1.7]) add([x, 1.1, z], [.6, 2, .6], 'wood');
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { add([x * 1.4, 2.5, z * 1.2], [1.2, .12, 1], 'metal'); add([x * 1.4, 2.65, z * 1.2], [.55, .2, .5], 'light', ['#e0be75', '#b9a7d0', '#a5ceb3'][x + 1]); }
    add([0, 4.6, -2.8], [5.8, 3.2, .3], 'wood'); for (let x = -2; x <= 2; x++) for (let y = 0; y < 2; y++) add([x, 4 + y * 1.1, -2.55], [.65, .7, .2], 'light', '#bad4a6');
    tree(-5, 1, 3.2); tree(5, -3, 4); lamp(-3.5, 3); lamp(3.5, 3);
  } else {
    for (const x of [-2.4, 2.4]) { add([x, 3.5, 0], [.9, 6.5, 1], 'stone', '#adc7b9'); add([x, 3.5, .55], [.3, 6, .15], 'light', '#9ed9bd'); }
    add([0, 6.8, 0], [5.8, .8, 1], 'stone', '#adc7b9'); add([0, 7.4, 0], [3.5, .4, .8], 'light', '#c8df9f');
    for (let i = 0; i < 4; i++) add([0, .3 + i * .2, 3.5 - i], [5 - i * .3, .3, 1.2], 'white');
    tree(-5, -2, 4, '#829969'); tree(5, -3, 4.5, '#839c73'); lamp(-3, 3); lamp(3, 3);
  }
  return blocks;
}

function InstanceBatch({ blocks, material, place, onBurst }: { blocks: Block[]; material: string; place: boolean; onBurst: (p: Vec3) => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const [removed, setRemoved] = useState<Set<number>>(() => new Set());
  const [added, setAdded] = useState<Block[]>([]);
  const texture = useMemo(() => makeTexture(38), []);
  useEffect(() => () => texture.dispose(), [texture]);
  const all = useMemo(() => [...blocks, ...added], [blocks, added]);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    all.forEach((b, i) => {
      tempObject.position.set(...b.p); tempObject.scale.set(...(removed.has(i) ? [0, 0, 0] as Vec3 : b.s)); tempObject.updateMatrix();
      mesh.current!.setMatrixAt(i, tempObject.matrix); mesh.current!.setColorAt(i, tempColor.set(b.color));
    });
    mesh.current.count = all.length; mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [all, removed]);
  const edit = (e: ThreeEvent<MouseEvent>) => {
    if (e.instanceId === undefined) return;
    const b = all[e.instanceId]; if (!b.terrain) return;
    e.stopPropagation();
    if (place) {
      if (added.length >= 60) return;
      const normal = e.face?.normal ?? new THREE.Vector3(0, 1, 0);
      setAdded(a => [...a, { ...b, p: [b.p[0] + normal.x, b.p[1] + normal.y * .7, b.p[2] + normal.z], s: [.95, .65, .95] }]);
    } else { setRemoved(old => new Set([...old, e.instanceId!])); onBurst(b.p); }
    window.dispatchEvent(new Event('kauti-block'));
  };
  return <instancedMesh ref={mesh} args={[box, undefined, blocks.length + 60]} castShadow receiveShadow onClick={edit}>
    <meshStandardMaterial map={texture} roughness={.94} transparent={material === 'glass'} opacity={material === 'glass' ? .25 : 1} emissive={material === 'light' ? '#d4f0b7' : '#000000'} emissiveIntensity={material === 'light' ? .55 : 0} metalness={material === 'metal' ? .35 : .02} />
  </instancedMesh>;
}
function Cube({ p = [0, 0, 0], s = [1, 1, 1], color = '#fff', glow = 0 }: { p?: Vec3; s?: Vec3; color?: string; glow?: number }) {
  return <mesh position={p} scale={s} geometry={box} castShadow receiveShadow><meshStandardMaterial color={color} roughness={.85} emissive={color} emissiveIntensity={glow} /></mesh>;
}
function Avatar({ position = [0, .4, 2] as Vec3, elder = false, scale = 1 }: { position?: Vec3; elder?: boolean; scale?: number }) {
  const group = useRef<THREE.Group>(null), head = useRef<THREE.Group>(null);
  useFrame(({ clock, pointer }) => { if (group.current) group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * .035; if (head.current) { head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, pointer.x * .3, .04); head.current.rotation.x = pointer.y * -.08; } });
  return <group ref={group} position={position} scale={scale} rotation={[0, .25, 0]}>
    <Cube p={[-.23, .42, 0]} s={[.35, .85, .4]} color="#3a4c58" /><Cube p={[.23, .42, 0]} s={[.35, .85, .4]} color="#3a4c58" />
    <Cube p={[-.23, .08, .1]} s={[.4, .2, .6]} color="#e3dbc0" /><Cube p={[.23, .08, .1]} s={[.4, .2, .6]} color="#e3dbc0" />
    <Cube p={[0, 1.25, 0]} s={[.86, .9, .5]} color={elder ? '#c2b393' : '#283f43'} />
    <Cube p={[0, 1.2, .26]} s={[.05, .8, .04]} color="#adab8a" />
    <Cube p={[-.58, 1.22, 0]} s={[.3, .85, .4]} color={elder ? '#c2b393' : '#283f43'} /><Cube p={[.58, 1.22, 0]} s={[.3, .85, .4]} color={elder ? '#c2b393' : '#283f43'} />
    <Cube p={[-.58, .76, 0]} s={[.3, .25, .35]} color="#b8805b" /><Cube p={[.58, .76, 0]} s={[.3, .25, .35]} color="#b8805b" />
    <group ref={head} position={[0, 2.05, 0]}><Cube s={[.83, .75, .72]} color="#ba865e" /><Cube p={[0, .4, -.04]} s={[.9, .28, .8]} color={elder ? '#d9d5c4' : '#2b302b'} /><Cube p={[0, .17, -.33]} s={[.88, .55, .15]} color={elder ? '#d9d5c4' : '#2b302b'} /><Cube p={[-.2, .02, .37]} s={[.1, .1, .03]} color="#26382f" /><Cube p={[.2, .02, .37]} s={[.1, .1, .03]} color="#26382f" /><Cube p={[0, -.23, .37]} s={[.22, .04, .03]} color="#80553e" /></group>
    <Cube p={[0, 1.23, -.45]} s={[.8, .85, .35]} color="#a48c59" /><Cube p={[0, 1.28, -.64]} s={[.35, .23, .03]} color="#dce4ce" /><Cube p={[0, 1.3, -.66]} s={[.25, .12, .02]} color="#50796e" />
  </group>;
}

function FloatingLabel({ position, children }: { position: Vec3; children: React.ReactNode }) {
  return <Html position={position} center distanceFactor={30} style={{ pointerEvents: 'none' }} zIndexRange={[4, 0]}><div style={{ whiteSpace: 'nowrap', fontFamily: 'Silkscreen, monospace', fontSize: 10, color: '#2c503b', background: '#f7f5e6ed', border: '1px solid #809273', padding: '8px 11px', boxShadow: '3px 3px 0 #2f593c25' }}>{children}</div></Html>;
}

function AnimatedDetails({ index, night }: { index: number; night: boolean }) {
  const car = useRef<THREE.Group>(null), flow = useRef<THREE.Group>(null), portal = useRef<THREE.Mesh>(null), queryBlock = useRef<THREE.Group>(null), chart = useRef<THREE.Group>(null);
  const mosquitos = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false), [translationStep, setTranslationStep] = useState(0), [rate, setRate] = useState('0');
  const portalMaterial = useMemo(() => new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { time: { value: 0 }, hover: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform float time;uniform float hover;void main(){vec2 p=vUv-.5;float a=atan(p.y,p.x);float r=length(p);float wave=sin(r*32.-time*(1.+hover*2.)+a*3.);vec3 c=mix(vec3(.26,.58,.53),vec3(.76,.87,.55),wave*.5+.5);gl_FragColor=vec4(c,.72);}' }), []);
  useEffect(() => () => portalMaterial.dispose(), [portalMaterial]);
  useEffect(() => { if (index !== 2 && index !== 3) return; let tick = 0; const timer = setInterval(() => { tick++; setTranslationStep(Math.floor(tick / 2) % 3); setRate(Math.min(185, tick * 37).toString()); }, 700); return () => clearInterval(timer); }, [index]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (car.current) { car.current.position.set(Math.cos(t * .45) * 5.5, .6, Math.sin(t * .45) * 3.9); car.current.rotation.y = -t * .45 + Math.PI / 2; }
    if (flow.current) flow.current.children.forEach((child, i) => { child.position.x = ((t * 1.4 + i * 2) % 10) - 5; child.scale.setScalar(Math.abs(child.position.x) < .8 ? .3 : .6); });
    if (queryBlock.current) { queryBlock.current.position.z = 7 - (t * .8 % 8); queryBlock.current.rotation.y = Math.sin(t) * .12; }
    if (chart.current) chart.current.children.forEach((child, i) => { child.scale.y = .75 + Math.sin(t * .7 + i * .6) * .25; });
    if (portal.current) { portalMaterial.uniforms.time.value = t; portalMaterial.uniforms.hover.value = hover ? 1 : 0; }
    if (mosquitos.current) mosquitos.current.children.forEach((child, i) => { child.position.x = Math.sin(t * .6 + i * 8) * 3; child.position.y = 1.4 + Math.cos(t + i) * .4; child.position.z = 4 + Math.sin(t + i * 2); });
  });
  return <>
    {index === 0 && <><Avatar position={[-.2, .45, 2.8]} scale={1.25} /><FloatingLabel position={[-.2, 4.6, 2.8]}>{content.ui.avatarGreeting} 👋</FloatingLabel></>}
    {index === 1 && <><FloatingLabel position={[0, 8.7, -1]}>{content.ui.sceneLabels.forecast}</FloatingLabel><FloatingLabel position={[0, 7.7, -1]}>{content.ui.sceneLabels.rmse}</FloatingLabel><group ref={chart} position={[0, 5.2, 1]}>{Array.from({length: 7},(_,i)=><group key={i} position={[-2.4+i*.8,0,0]}><Cube p={[0,(i+1)*.11,0]} s={[.45,(i+1)*.22,.45]} color="#3d9379" glow={.15} /></group>)}</group><group ref={mosquitos}>{Array.from({ length: 5 }, (_, i) => <group key={i}><Cube s={[.13, .1, .2]} color="#4a4f40" /><Cube p={[.1, .05, 0]} s={[.25, .02, .13]} color="#e2e8d3" /></group>)}</group></>}
    {index === 2 && <><Avatar position={[.1, .5, 1.1]} elder /><Avatar position={[2.4, 1.3, 2.6]} scale={.5} /><FloatingLabel position={[.5, 5.9, 1]}>{content.ui.translationSteps[translationStep]}</FloatingLabel><FloatingLabel position={[2.4, 4.1, 2.3]}>{content.ui.sceneLabels.timer}</FloatingLabel></>}
    {index === 3 && <><group ref={flow}>{Array.from({ length: 5 }, (_, i) => <group key={i} position={[0, 1.65, 0]}><Cube color={i % 2 ? '#d58a67' : '#8dbb9b'} glow={.25} /></group>)}</group><FloatingLabel position={[0, 7, 0]}>{rate === '185' ? content.ui.sceneLabels.engine : `${rate}K orders/sec`}</FloatingLabel><FloatingLabel position={[0, 6, 0]}>{content.ui.sceneLabels.latency}</FloatingLabel></>}
    {index === 4 && <><FloatingLabel position={[0, 5, 3]}>{content.ui.sceneLabels.query}</FloatingLabel><FloatingLabel position={[-4, 4.5, 2.7]}>{content.ui.sceneLabels.cache}</FloatingLabel><group ref={queryBlock} position={[0,2.4,6]}><Cube s={[1.2,.9,.1]} color="#e9e3bc" /><Cube p={[0,.2,.07]} s={[.8,.07,.03]} color="#4d7961" /><Cube p={[-.1,0,.07]} s={[.6,.07,.03]} color="#4d7961" /><Cube p={[0,-.2,.07]} s={[.8,.07,.03]} color="#4d7961" /></group></>}
    {index === 5 && <><group ref={car}><Cube p={[0, .3, 0]} s={[1.8, .35, .9]} color="#c9a85d" /><Cube p={[.5, .5, 0]} s={[.7, .3, .65]} color="#e0c785" /><Cube p={[-.3, .58, 0]} s={[.5, .4, .5]} color="#354e49" /><Cube p={[.95, .22, 0]} s={[.3, .16, 1.4]} color="#e0c785" /><Cube p={[-1, .7, 0]} s={[.3, .2, 1.2]} color="#e0c785" />{[-.6, .6].flatMap(x => [-.55, .55].map(z => <Cube key={`${x}-${z}`} p={[x, .3, z]} s={[.45, .5, .3]} color="#303a35" />))}</group><FloatingLabel position={[0, 5.4, -4.6]}>{content.ui.sceneLabels.telemetry}</FloatingLabel></>}
    {index === 6 && content.ui.banners.map((b, i) => <FloatingLabel key={b} position={[-5 + i * 2.5, 5.9 + (i % 2) * 1.4, 2.5]}>{b}</FloatingLabel>)}
    {index === 7 && <><FloatingLabel position={[0, 7, 0]}>{content.ui.sceneLabels.craft}</FloatingLabel><Sparkles count={15} scale={[5, 3, 3]} position={[0, 4, 0]} size={3} speed={.3} color="#e5c184" /></>}
    {index === 8 && <><mesh ref={portal} position={[0, 3.6, 0]} material={portalMaterial} onPointerOver={() => { setHover(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }} onClick={() => { window.location.href = `mailto:${content.email}`; }}><planeGeometry args={[4, 5.6]} /></mesh><FloatingLabel position={[0, 8.5, 0]}>{content.ui.sceneLabels.portal} ↗</FloatingLabel></>}
    {night && <Sparkles count={25} scale={[16, 7, 13]} position={[0, 3, 0]} size={3} speed={.25} color="#e9e3a3" />}
  </>;
}

function Particles({ position, onDone }: { position: Vec3; onDone: () => void }) {
  const group = useRef<THREE.Group>(null); const age = useRef(0);
  useFrame((_, delta) => { age.current += delta; if (age.current > .7) { onDone(); return; } group.current?.children.forEach((c, i) => { const a = i / 8 * Math.PI * 2; c.position.set(Math.cos(a) * age.current * 3, age.current * (2 + i % 3) - age.current ** 2 * 8, Math.sin(a) * age.current * 3); c.scale.setScalar(.22 * (1 - age.current)); c.rotation.x += delta * 4; }); });
  return <group ref={group} position={position}>{Array.from({ length: 8 }, (_, i) => <Cube key={i} color={i % 2 ? '#bfa078' : '#8aad59'} />)}</group>;
}

function Signature() {
  const letters = ['1001010101100101010010010', '0110010010100101111010010', '1001010010100101001001100', '1111100100001000010000100', '1111100100001000010011111'];
  return <group position={[-6.5, 3, 4.7]}>{letters.flatMap((letter, j) => [...letter].map((bit, i) => bit === '1' && <Cube key={`${j}-${i}`} p={[j * 2.8 + i % 5 * .43, (4 - Math.floor(i / 5)) * .43, 0]} s={[.4, .4, .4]} color="#e8c378" glow={.4} />))}</group>;
}
function Island({ index, night, place, easter }: { index: number; night: boolean; place: boolean; easter: boolean }) {
  const blocks = useMemo(() => buildIsland(index), [index]);
  const groups = useMemo(() => Object.entries(blocks.reduce<Record<string, Block[]>>((a, b) => { (a[b.material] ??= []).push(b); return a; }, {})), [blocks]);
  const [burst, setBurst] = useState<{ p: Vec3; key: number } | null>(null);
  return <group position={[index * 44, 0, 0]}>
    {groups.map(([material, group]) => <InstanceBatch key={material} blocks={group} material={material} place={place} onBurst={p => setBurst({ p, key: Date.now() })} />)}
    <AnimatedDetails index={index} night={night} />
    {burst && <Particles key={burst.key} position={burst.p} onDone={() => setBurst(null)} />}
    {index === 0 && easter && <Signature />}
    {night && <pointLight position={[0, 5, 1]} color="#ffe5ab" intensity={40} distance={20} decay={2} />}
  </group>;
}

function Water({ progress, night }: { progress: MutableRefObject<number>; night: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(() => new THREE.ShaderMaterial({ transparent: true, uniforms: { time: { value: 0 }, night: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vUv;uniform float time;uniform float night;void main(){vec2 grid=floor(vUv*220.);float a=sin(grid.x*.7+time*.25)*cos(grid.y*.9+time*.3);vec3 c=mix(vec3(.49,.69,.63),vec3(.65,.78,.68),a*.5+.5);c=mix(c,vec3(.07,.19,.23)+a*.02,night);float edge=smoothstep(.5,.12,distance(vUv,vec2(.5)));gl_FragColor=vec4(c,edge*.65);}' }), []);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ clock }) => { material.uniforms.time.value = clock.elapsedTime; material.uniforms.night.value = THREE.MathUtils.lerp(material.uniforms.night.value, night ? 1 : 0, .03); if (mesh.current) mesh.current.position.x = progress.current * 44; });
  return <mesh ref={mesh} position={[0, -8, 0]} rotation={[-Math.PI / 2, 0, 0]} material={material}><planeGeometry args={[180, 150]} /></mesh>;
}

function Clouds({ progress }: { progress: MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null); const blocks = useMemo(() => { const rng = random(302); return Array.from({ length: 14 }, () => ({ x: (rng() - .5) * 90, y: rng() * 10 + 13, z: -12 - rng() * 35, scale: rng() * 2 + 2 })); }, []);
  useFrame(({ clock }) => { if (group.current) group.current.position.x = progress.current * 44 + Math.sin(clock.elapsedTime * .015) * 4; });
  return <group ref={group}>{blocks.map((b, i) => <group key={i} position={[b.x, b.y, b.z]}><Cube s={[b.scale * 2.3, .7, b.scale]} color="#f4edda" /><Cube p={[-.5, .6, 0]} s={[b.scale * 1.3, .9, b.scale * .7]} color="#f8f1df" /></group>)}</group>;
}

function SkyLight({ progress, night }: { progress: MutableRefObject<number>; night: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => { if (group.current) group.current.position.x = progress.current * 44; });
  return <group ref={group}>
    <group position={[-10, 15, -32]} rotation={[0, .65, 0]}>
      <mesh><planeGeometry args={[4, 4]} /><meshBasicMaterial color={night ? '#dce5c4' : '#f3cc89'} transparent opacity={night ? .8 : .5} fog={false} /></mesh>
      {night && <mesh position={[1.2, .8, .05]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial color="#172a39" fog={false} /></mesh>}
    </group>
    {!night && [-1.4, 0, 1.8].map((x, i) => <mesh key={x} position={[-10 + x, 2, -26 + i]} rotation={[0, .65, -.25]}><planeGeometry args={[1.1 + i, 28]} /><meshBasicMaterial color="#fff2cb" transparent opacity={.025} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
  </group>;
}

function Rig({ progress, night, onReady, onFail, quality }: Pick<WorldProps, 'progress' | 'night' | 'onReady' | 'onFail'> & { quality: boolean }) {
  const { camera, scene, gl, size } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null), sunTarget = useMemo(() => new THREE.Object3D(), []);
  const current = useRef(0); const color = useMemo(() => new THREE.Color('#f0e4ca'), []);
  const mobile = size.width < 760;
  useEffect(() => { onReady(); const lose = (e: Event) => { e.preventDefault(); onFail(); }; gl.domElement.addEventListener('webglcontextlost', lose); return () => gl.domElement.removeEventListener('webglcontextlost', lose); }, [gl, onReady, onFail]);
  useEffect(() => { scene.add(sunTarget); return () => { scene.remove(sunTarget); }; }, [scene, sunTarget]);
  useFrame((_, delta) => {
    current.current = THREE.MathUtils.damp(current.current, progress.current, 3, delta);
    const value = current.current, center = value * 44;
    const stage = Math.floor(value), blend = THREE.MathUtils.smoothstep(value - stage, .2, .9);
    const side = THREE.MathUtils.lerp(stage === 0 || stage % 2 ? -1 : 1, (stage + 1) % 2 ? -1 : 1, blend);
    const shift = mobile ? -1 : side * 7.5;
    const factor = mobile ? 1.65 : 1;
    camera.position.set(center + 24 * factor + shift * .8, 20 * factor, 28 * factor - shift * .6);
    camera.lookAt(center + shift * .8, mobile ? 4.5 : 2.1, -shift * .6);
    if (camera instanceof THREE.PerspectiveCamera) { if (mobile) camera.setViewOffset(size.width, size.height, 0, -size.height * .18, size.width, size.height); else camera.clearViewOffset(); }
    color.lerp(tempColor.set(night ? '#172a39' : '#f0e4ca'), .04); scene.background = color; (scene.fog as THREE.Fog).color.copy(color);
    if (sun.current) { sun.current.position.set(center - 12, 30, 15); sunTarget.position.set(center, 0, 0); sun.current.intensity = THREE.MathUtils.lerp(sun.current.intensity, night ? .7 : 2.7, .03); }
  });
  return <><ambientLight intensity={night ? .7 : 1.1} /><hemisphereLight args={[night ? '#97c7ec' : '#fff2cf', '#70866a', night ? 1.2 : 1.6]} /><directionalLight ref={sun} target={sunTarget} castShadow={quality} color={night ? '#abc6e5' : '#fff0cb'} shadow-mapSize={[1024, 1024]} shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-bias={-.001} shadow-normalBias={.08} /></>;
}
function Scene(props: WorldProps & { quality: boolean; setQuality: (q: boolean) => void }) {
  const [near, setNear] = useState(0);
  useFrame(() => { const next = Math.round(props.progress.current); if (next !== near) setNear(next); });
  const mobile = useThree(s => s.size.width < 760);
  return <>
    <fog attach="fog" args={['#f0e4ca', 55, 155]} />
    <Rig {...props} />
    <PerformanceMonitor onDecline={() => props.setQuality(false)} flipflops={2} onFallback={() => props.setQuality(false)} />
    {content.biomes.map((_, i) => Math.abs(i - near) <= 1 && <Island key={i} index={i} night={props.night} place={props.place} easter={props.easter} />)}
    <Water progress={props.progress} night={props.night} /><Clouds progress={props.progress} /><SkyLight progress={props.progress} night={props.night} />
    {props.night && <Stars radius={100} depth={40} count={mobile ? 500 : 1500} factor={2} saturation={.1} fade speed={.1} />}
    {!props.night && <Sparkles count={mobile ? 10 : 35} scale={[25, 12, 20]} position={[near * 44, 6, 0]} size={2} speed={.2} color="#fdf3cc" />}
    {props.quality && !mobile && <EffectComposer multisampling={0}><N8AO aoRadius={1.4} intensity={1.2} quality="low" /><Bloom intensity={.18} luminanceThreshold={1} mipmapBlur /></EffectComposer>}
  </>;
}
export default function World(props: WorldProps) {
  const [quality, setQuality] = useState(true);
  return <Canvas shadows={quality ? 'soft' : false} dpr={[1, quality ? 1.5 : 1]} camera={{ position: [18, 20, 32], fov: 38, near: .1, far: 240 }} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1; }}><Scene {...props} quality={quality} setQuality={setQuality} /></Canvas>;
}
