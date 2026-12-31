// Procedural 3D models with studio lighting, clearcoat physical materials, orbital depth, and pointer parallax.
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SceneKind } from '..';

const TEAL = '#0E7C6B';
const TEAL_BRIGHT = '#2CE0C3';
const TEAL_DARK = '#084740';
const PALE = '#E6EEEC';
const RED = '#C93B2B';
const RED_SOFT = '#FF6B5C';
const INK = '#0D1F1C';

const Mat = ({
  color = TEAL,
  flat = false,
  metal = 0.08,
  rough = 0.22,
  clearcoat = 0.85,
  emissive = '#000000',
  emissiveIntensity = 0,
}: {
  color?: string;
  flat?: boolean;
  metal?: number;
  rough?: number;
  clearcoat?: number;
  emissive?: string;
  emissiveIntensity?: number;
}) => (
  <meshPhysicalMaterial
    color={color}
    roughness={rough}
    metalness={metal}
    clearcoat={clearcoat}
    clearcoatRoughness={0.14}
    sheen={0.35}
    sheenColor="#ffffff"
    flatShading={flat}
    emissive={emissive}
    emissiveIntensity={emissiveIntensity}
  />
);

/** Runs `fn` every frame with the group and elapsed seconds. */
function useMotion(fn: (g: THREE.Group, t: number) => void) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) fn(ref.current, clock.elapsedTime);
  });
  return ref;
}

const extrude = (shape: THREE.Shape, depth: number) => {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 8,
    curveSegments: 40,
  });
  g.center();
  return g;
};

function useGeometry<T extends THREE.BufferGeometry>(make: () => T) {
  const g = useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => g.dispose(), [g]);
  return g;
}

const dropGeometry = () => {
  const p: THREE.Vector2[] = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI;
    p.push(new THREE.Vector2(Math.sin(a) * Math.sin(a / 2) * 1.05, Math.cos(a) * 1.25));
  }
  return new THREE.LatheGeometry(p, 48);
};

function OrbitNodes({ radius = 1.85, color = TEAL_BRIGHT, count = 4 }: { radius?: number; color?: string; count?: number }) {
  const ring = useMotion((g, t) => {
    g.rotation.z = t * 0.28;
    g.rotation.x = 1.15 + Math.sin(t * 0.4) * 0.12;
  });
  return (
    <group ref={ring}>
      <mesh>
        <torusGeometry args={[radius, 0.024, 16, 80]} />
        <Mat color={TEAL_DARK} rough={0.35} clearcoat={0.4} />
      </mesh>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
            <sphereGeometry args={[0.085, 20, 20]} />
            <Mat color={color} emissive={color} emissiveIntensity={0.22} />
          </mesh>
        );
      })}
    </group>
  );
}

function ShadowDisc({ y = -1.55, scale = 1.3 }: { y?: number; scale?: number }) {
  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[scale, scale * 0.55, 1]}>
      <circleGeometry args={[1, 32]} />
      <meshBasicMaterial color="#0b2420" transparent opacity={0.14} />
    </mesh>
  );
}

function Heart() {
  // A softly sculpted myocardial form: broad upper chambers, a tapered ventricular
  // apex, and subtle surface variation. This is an illustrative visual, not anatomy data.
  const body = useGeometry(() => {
    const geometry = new THREE.SphereGeometry(1, 128, 96);
    const position = geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      const lower = Math.max(0, -y);
      const upper = Math.exp(-(((y - 0.28) / 0.52) ** 2));
      const lobe = 0.13 * Math.exp(-(
        (((Math.abs(x) - 0.48) / 0.23) ** 2) +
        (((y - 0.38) / 0.3) ** 2)
      ));
      const notch = 0.14 * Math.exp(-(
        ((x / 0.16) ** 2) + (((y - 0.82) / 0.19) ** 2)
      ));
      const surface = 0.009 * Math.sin(x * 17 + y * 11) * Math.sin(z * 13 - y * 8);
      const width = 0.77 + 0.12 * upper - 0.22 * lower + lobe + surface;
      const px = x * width - 0.13 * lower ** 1.35;
      const py = y * 1.2 - notch * 0.12;
      const pz = z * (0.56 + 0.045 * upper + 0.035 * lower) * (1 + surface * 0.6);
      position.setXYZ(i, px, py, pz);
    }
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  });

  const makeTube = (points: [number, number, number][], radius: number, segments = 52) =>
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z))),
      segments,
      radius,
      14,
      false,
    );

  // Aortic arch and its three superior branches.
  const aorta = useGeometry(() => makeTube([
    [-0.18, 0.78, 0.04], [-0.22, 1.12, 0.02], [-0.12, 1.42, 0.01],
    [0.12, 1.53, 0.0], [0.38, 1.43, -0.01], [0.49, 1.16, 0.0],
    [0.43, 0.91, 0.04],
  ], 0.135, 72));
  const archLeft = useGeometry(() => makeTube([
    [-0.13, 1.39, 0], [-0.24, 1.65, -0.02], [-0.32, 1.82, -0.02],
  ], 0.061, 28));
  const archCentre = useGeometry(() => makeTube([
    [0.05, 1.48, 0], [0.06, 1.76, -0.02], [0.08, 1.9, -0.02],
  ], 0.06, 28));
  const archRight = useGeometry(() => makeTube([
    [0.25, 1.47, 0], [0.38, 1.69, -0.02], [0.44, 1.82, -0.02],
  ], 0.057, 28));

  // Pulmonary trunk, superior vena cava and inferior vena cava.
  const pulmonary = useGeometry(() => makeTube([
    [0.12, 0.72, 0.38], [0.26, 0.98, 0.48], [0.5, 1.13, 0.4],
    [0.79, 1.08, 0.27], [0.96, 0.91, 0.2],
  ], 0.105, 54));
  const venaSuperior = useGeometry(() => makeTube([
    [0.62, 1.56, -0.04], [0.64, 1.2, -0.02], [0.61, 0.9, 0.02],
  ], 0.105, 36));
  const venaInferior = useGeometry(() => makeTube([
    [0.49, -1.36, -0.02], [0.5, -1.03, -0.02], [0.52, -0.65, 0.02],
  ], 0.105, 36));

  // Coronary arteries follow the front contour of the ventricles.
  const coronaryLad = useGeometry(() => makeTube([
    [-0.04, 0.48, 0.51], [-0.17, 0.2, 0.57], [-0.2, -0.14, 0.56],
    [-0.28, -0.48, 0.49], [-0.34, -0.73, 0.38],
  ], 0.034, 48));
  const coronaryCircumflex = useGeometry(() => makeTube([
    [-0.05, 0.47, 0.51], [0.18, 0.37, 0.55], [0.43, 0.17, 0.49],
    [0.57, -0.1, 0.39], [0.55, -0.36, 0.31],
  ], 0.032, 48));
  const coronaryBranch = useGeometry(() => makeTube([
    [-0.18, 0.16, 0.56], [-0.43, 0.02, 0.5], [-0.6, -0.23, 0.4],
  ], 0.024, 32));
  const coronaryRight = useGeometry(() => makeTube([
    [0.1, 0.36, 0.55], [0.32, 0.1, 0.51], [0.39, -0.2, 0.43],
  ], 0.022, 32));

  const heartMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const ref = useMotion((group, elapsed) => {
    // Visible, restrained lub-dub contraction at a steady illustrative rhythm.
    const phase = (elapsed % 0.88) / 0.88;
    const lub = Math.exp(-(((phase - 0.13) / 0.052) ** 2));
    const dub = 0.72 * Math.exp(-(((phase - 0.31) / 0.046) ** 2));
    const beat = Math.min(1, lub + dub);
    group.scale.set(
      1 + beat * 0.055,
      1 + beat * 0.062,
      1 + beat * 0.045,
    );
    group.rotation.y = Math.sin(elapsed * 0.29) * 0.095;
    group.rotation.x = Math.sin(elapsed * 0.23) * 0.026;
    group.rotation.z = -0.035 + Math.sin(elapsed * 0.18) * 0.018;
    group.position.y = Math.sin(elapsed * 0.7) * 0.035;
    if (heartMat.current) heartMat.current.emissiveIntensity = 0.018 + beat * 0.075;
  });

  return (
    <group>
      <group ref={ref}>
        <mesh geometry={body} castShadow receiveShadow rotation={[0, 0, -0.035]}>
          <meshPhysicalMaterial
            ref={heartMat}
            color="#971D2C"
            emissive="#4A0712"
            emissiveIntensity={0.02}
            roughness={0.3}
            metalness={0.015}
            clearcoat={0.72}
            clearcoatRoughness={0.2}
            sheen={0.3}
            sheenColor="#F2A0A2"
          />
        </mesh>
        <mesh geometry={aorta} castShadow><Mat color="#7C1727" rough={0.25} clearcoat={0.72} metal={0.02} /></mesh>
        <mesh geometry={archLeft} castShadow><Mat color="#81202E" rough={0.28} clearcoat={0.65} /></mesh>
        <mesh geometry={archCentre} castShadow><Mat color="#81202E" rough={0.28} clearcoat={0.65} /></mesh>
        <mesh geometry={archRight} castShadow><Mat color="#81202E" rough={0.28} clearcoat={0.65} /></mesh>
        <mesh geometry={pulmonary} castShadow><Mat color="#AD3340" rough={0.24} clearcoat={0.75} /></mesh>
        <mesh geometry={venaSuperior} castShadow><Mat color="#741827" rough={0.3} clearcoat={0.58} /></mesh>
        <mesh geometry={venaInferior} castShadow><Mat color="#741827" rough={0.3} clearcoat={0.58} /></mesh>
        <mesh geometry={coronaryLad}><Mat color="#D36A70" rough={0.34} clearcoat={0.48} /></mesh>
        <mesh geometry={coronaryCircumflex}><Mat color="#D36A70" rough={0.34} clearcoat={0.48} /></mesh>
        <mesh geometry={coronaryBranch}><Mat color="#C85A64" rough={0.35} clearcoat={0.45} /></mesh>
        <mesh geometry={coronaryRight}><Mat color="#C85A64" rough={0.35} clearcoat={0.45} /></mesh>
      </group>
    </group>
  );
}
function Drop() {
  const geo = useGeometry(dropGeometry);
  const ring = useRef<THREE.Mesh>(null);
  const ref = useMotion((g, t) => {
    const p = (t % 2.6) / 2.6;
    g.position.y = p < 0.55 ? 1 - (p / 0.55) ** 2 * 1.2 : -0.2 + Math.sin(((p - 0.55) / 0.45) * Math.PI) * 0.35;
    g.scale.y = p > 0.52 && p < 0.62 ? 0.82 : 1;
    g.rotation.y = t * 0.45;
    if (ring.current) {
      const q = Math.max(0, (p - 0.55) / 0.45);
      ring.current.scale.setScalar(0.4 + q * 1.8);
      (ring.current.material as THREE.MeshStandardMaterial).opacity = q ? 1 - q : 0;
    }
  });
  return (
    <group>
      <group ref={ref}>
        <mesh geometry={geo} scale={0.85}>
          <Mat color={TEAL_BRIGHT} rough={0.12} clearcoat={1} />
        </mesh>
      </group>
      <mesh ref={ring} position-y={-1.35} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.75, 0.05, 12, 48]} />
        <meshStandardMaterial color={TEAL} transparent />
      </mesh>
      <ShadowDisc y={-1.5} scale={1.1} />
    </group>
  );
}

function Capsule() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const ref = useMotion((g, t) => {
    g.rotation.x = t * 0.65;
    g.rotation.z = -0.68;
    g.rotation.y = Math.sin(t * 0.5) * 0.35;
    const gap = Math.max(0, Math.sin(t * 1.1)) * 0.32;
    if (a.current) a.current.position.y = gap;
    if (b.current) b.current.position.y = -gap;
  });
  const half = (top: boolean, color: string) => (
    <>
      <mesh position-y={top ? 0.45 : -0.45}>
        <cylinderGeometry args={[0.64, 0.64, 0.9, 48]} />
        <Mat color={color} rough={0.16} clearcoat={0.95} />
      </mesh>
      <mesh position-y={top ? 0.9 : -0.9} rotation-x={top ? 0 : Math.PI}>
        <sphereGeometry args={[0.64, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Mat color={color} rough={0.16} clearcoat={0.95} />
      </mesh>
    </>
  );
  return (
    <group>
      <group ref={ref}>
        <group ref={a}>{half(true, TEAL)}</group>
        <group ref={b}>{half(false, PALE)}</group>
      </group>
      <OrbitNodes radius={1.9} color={TEAL_BRIGHT} count={2} />
      <ShadowDisc y={-1.65} />
    </group>
  );
}

function Moon() {
  const geo = useGeometry(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 1.25, Math.PI * 0.34, Math.PI * 1.66, false);
    s.quadraticCurveTo(-0.55, 0, 1.25 * Math.cos(Math.PI * 0.34), 1.25 * Math.sin(Math.PI * 0.34));
    return extrude(s, 0.42);
  });
  const ref = useMotion((g, t) => {
    g.rotation.z = -0.25 + Math.sin(t * 0.55) * 0.22;
    g.position.y = Math.sin(t * 0.4) * 0.15;
    g.rotation.y = Math.sin(t * 0.3) * 0.45;
  });
  const stars = useMotion((g, t) =>
    g.children.forEach((c, i) => {
      c.scale.setScalar(0.75 + 0.45 * Math.abs(Math.sin(t * 0.8 + i * 2)));
      c.rotation.y = t + i;
    })
  );
  return (
    <group>
      <group ref={ref}>
        <mesh geometry={geo}>
          <Mat color={TEAL} />
        </mesh>
      </group>
      <group ref={stars}>
        {[
          [1.5, 0.9],
          [1.2, -0.8],
          [1.9, 0.1],
        ].map(([x, y], i) => (
          <mesh key={i} position={[x, y, -0.35]}>
            <octahedronGeometry args={[0.15]} />
            <Mat color={PALE} emissive={TEAL_BRIGHT} emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      <ShadowDisc y={-1.6} />
    </group>
  );
}

function Lungs() {
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);
  const ref = useMotion((g, t) => {
    const air = (1 - Math.cos((t * Math.PI * 2) / 8)) / 2;
    for (const m of [left.current, right.current]) m?.scale.set(0.62 + air * 0.16, 1.05 + air * 0.14, 0.52 + air * 0.16);
    g.rotation.y = Math.sin(t * 0.35) * 0.45;
  });
  return (
    <group>
      <group ref={ref}>
        <mesh ref={left} position={[-0.72, -0.15, 0]} rotation-z={-0.18}>
          <sphereGeometry args={[1, 36, 36]} />
          <Mat color={TEAL} />
        </mesh>
        <mesh ref={right} position={[0.72, -0.15, 0]} rotation-z={0.18}>
          <sphereGeometry args={[1, 36, 36]} />
          <Mat color={TEAL} />
        </mesh>
        <mesh position-y={0.95}>
          <cylinderGeometry args={[0.13, 0.13, 1.1, 20]} />
          <Mat color={PALE} />
        </mesh>
        {[-1, 1].map(s => (
          <mesh key={s} position={[s * 0.24, 0.3, 0]} rotation-z={s * 0.9}>
            <cylinderGeometry args={[0.09, 0.09, 0.6, 16]} />
            <Mat color={PALE} />
          </mesh>
        ))}
      </group>
      <ShadowDisc y={-1.55} />
    </group>
  );
}

function Brain() {
  const geo = useGeometry(() => {
    const g = new THREE.SphereGeometry(1, 64, 48);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      v.multiplyScalar(1 + 0.075 * Math.sin(v.x * 11 + Math.sin(v.y * 7)) * Math.sin(v.y * 9 + Math.sin(v.z * 8)) + 0.05 * Math.sin(v.z * 13));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  });
  const ref = useMotion((g, t) => {
    g.rotation.y = t * 0.38;
    g.rotation.x = 0.22 + Math.sin(t * 0.6) * 0.14;
  });
  return (
    <group>
      <group ref={ref}>
        {[-1, 1].map(s => (
          <mesh key={s} geometry={geo} position-x={s * 0.55} scale={[0.6, 1.02, 1.28]}>
            <Mat color={TEAL} />
          </mesh>
        ))}
      </group>
      <OrbitNodes radius={1.9} color={TEAL_BRIGHT} count={4} />
      <ShadowDisc y={-1.6} />
    </group>
  );
}

function Hospital() {
  const floors = useRef<THREE.Group>(null);
  const ref = useMotion((g, t) => {
    g.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.5;
    g.rotation.x = 0.14;
    const p = t % 7;
    floors.current?.children.forEach((c, i) => {
      const k = Math.min(1, Math.max(0, p * 1.8 - i));
      c.position.y = -0.85 + i * 0.62 + (1 - k) ** 3 * 1.6;
      c.visible = k > 0;
    });
  });
  return (
    <group>
      <group ref={ref}>
        <group ref={floors}>
          {[0, 1, 2].map(i => (
            <group key={i}>
              <mesh>
                <boxGeometry args={[2.05, 0.56, 1.15]} />
                <Mat color={PALE} rough={0.3} />
              </mesh>
              {[-0.65, 0, 0.65].map(x => (
                <mesh key={x} position={[x, 0, 0.58]}>
                  <boxGeometry args={[0.32, 0.3, 0.05]} />
                  <Mat color={TEAL_DARK} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        <group position={[0, 1.18, 0]}>
          <mesh>
            <boxGeometry args={[0.66, 0.22, 0.24]} />
            <Mat color={RED} emissive={RED} emissiveIntensity={0.2} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.22, 0.66, 0.24]} />
            <Mat color={RED} emissive={RED} emissiveIntensity={0.2} />
          </mesh>
        </group>
      </group>
      <ShadowDisc y={-1.55} scale={1.45} />
    </group>
  );
}

function Blood() {
  const geo = useGeometry(dropGeometry);
  const cells = useMotion((g, t) => {
    g.rotation.y = t * 0.9;
    g.children.forEach((c, i) => {
      c.rotation.x = t * 1.4 + i;
      c.position.y = Math.sin(t * 1.5 + i * 1.3) * 0.35;
    });
  });
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.7) * 0.55;
    g.scale.setScalar(1 + Math.sin(t * 2.2) * 0.035);
  });
  return (
    <group>
      <group ref={ref}>
        <mesh geometry={geo}>
          <Mat color={RED} clearcoat={1} rough={0.14} />
        </mesh>
      </group>
      <group ref={cells}>
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.65, 0, Math.sin(a) * 1.65]} scale={[1, 0.45, 1]}>
              <torusGeometry args={[0.17, 0.1, 14, 28]} />
              <Mat color={RED_SOFT} />
            </mesh>
          );
        })}
      </group>
      <ShadowDisc y={-1.55} />
    </group>
  );
}

function Watch() {
  const hand = useRef<THREE.Group>(null);
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.6) * 0.75;
    g.rotation.x = -0.18;
    if (hand.current) hand.current.rotation.z = -Math.floor(t * 4) * (Math.PI / 120);
  });
  return (
    <group>
      <group ref={ref}>
        <mesh position-z={-0.8} rotation-y={Math.PI / 2} scale={[0.55, 1.05, 1]}>
          <torusGeometry args={[1.35, 0.2, 16, 64]} />
          <Mat color={INK} rough={0.35} />
        </mesh>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.92, 0.92, 0.38, 48]} />
          <Mat color={TEAL} metal={0.2} />
        </mesh>
        <mesh position-z={0.21}>
          <circleGeometry args={[0.74, 48]} />
          <Mat color={PALE} />
        </mesh>
        <group ref={hand} position-z={0.25}>
          <mesh position-y={0.28}>
            <boxGeometry args={[0.07, 0.56, 0.03]} />
            <Mat color={RED} />
          </mesh>
        </group>
        <mesh position={[0.17, 0, 0.24]}>
          <boxGeometry args={[0.34, 0.09, 0.03]} />
          <Mat color={INK} />
        </mesh>
        <mesh position={[1, 0.15, 0]}>
          <boxGeometry args={[0.2, 0.32, 0.2]} />
          <Mat color={PALE} metal={0.3} />
        </mesh>
      </group>
      <ShadowDisc y={-1.65} />
    </group>
  );
}

function Cycle() {
  const marker = useRef<THREE.Mesh>(null);
  const ref = useMotion((g, t) => {
    g.rotation.x = -0.58 + Math.sin(t * 0.4) * 0.14;
    g.rotation.z = t * 0.08;
    const a = ((Math.floor(t * 2.5) % 28) / 28) * Math.PI * 2;
    marker.current?.position.set(Math.sin(a) * 1.35, Math.cos(a) * 1.35, 0.12);
  });
  return (
    <group>
      <group ref={ref}>
        {Array.from({ length: 28 }, (_, i) => {
          const a = (i / 28) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.sin(a) * 1.35, Math.cos(a) * 1.35, 0]}>
              <sphereGeometry args={[0.11, 18, 18]} />
              <Mat color={PALE} />
            </mesh>
          );
        })}
        <mesh ref={marker}>
          <sphereGeometry args={[0.25, 28, 28]} />
          <Mat color={TEAL} emissive={TEAL_DARK} emissiveIntensity={0.2} />
        </mesh>
      </group>
      <ShadowDisc y={-1.6} />
    </group>
  );
}


function Dumbbell() {
  const ref = useMotion((g, t) => {
    g.rotation.z = Math.sin(t * 0.42) * 0.18;
    g.rotation.y = Math.sin(t * 0.55) * 0.46;
    g.position.y = Math.sin(t * 1.1) * 0.07;
  });
  return (
    <group ref={ref}>
      <mesh rotation-z={-Math.PI / 2}>
        <cylinderGeometry args={[0.075, 0.075, 1.65, 32]} />
        <Mat color="#BFC9C6" metal={0.72} rough={0.22} clearcoat={0.9} />
      </mesh>
      {[-1, 1].map(side => (
        <group key={side} position-x={side * 0.76}>
          <mesh rotation-z={-Math.PI / 2}>
            <cylinderGeometry args={[0.34, 0.34, 0.2, 48]} />
            <Mat color="#243C39" metal={0.42} rough={0.28} clearcoat={0.85} />
          </mesh>
          <mesh position-x={side * 0.13} rotation-z={-Math.PI / 2}>
            <cylinderGeometry args={[0.25, 0.25, 0.09, 48]} />
            <Mat color="#0E7C6B" metal={0.25} rough={0.24} clearcoat={0.95} />
          </mesh>
        </group>
      ))}
      <ShadowDisc y={-0.62} scale={1.55} />
    </group>
  );
}

function Flame() {
  const outer = useGeometry(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.05);
    s.bezierCurveTo(-0.7, -0.82, -0.86, -0.12, -0.45, 0.42);
    s.bezierCurveTo(-0.5, 0.04, -0.2, 0.24, -0.08, 0.78);
    s.bezierCurveTo(0.02, 0.34, 0.6, 0.28, 0.42, 1.12);
    s.bezierCurveTo(1.08, 0.58, 0.9, -0.56, 0, -1.05);
    return extrude(s, 0.22);
  });
  const inner = useGeometry(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.76);
    s.bezierCurveTo(-0.32, -0.58, -0.33, -0.15, -0.09, 0.18);
    s.bezierCurveTo(-0.06, -0.02, 0.21, 0.16, 0.18, 0.64);
    s.bezierCurveTo(0.56, 0.18, 0.36, -0.48, 0, -0.76);
    return extrude(s, 0.12);
  });
  const ref = useMotion((g, t) => {
    const pulse = 1 + Math.sin(t * 3.2) * 0.035;
    g.scale.set(pulse, 1 + Math.sin(t * 2.6) * 0.045, pulse);
    g.rotation.y = Math.sin(t * 0.48) * 0.16;
  });
  return (
    <group ref={ref}>
      <mesh geometry={outer} castShadow>
        <Mat color="#C93B2B" rough={0.2} clearcoat={0.85} emissive="#7E170F" emissiveIntensity={0.12} />
      </mesh>
      <mesh geometry={inner} position={[0, -0.12, 0.2]}>
        <Mat color="#FFC06B" rough={0.2} clearcoat={0.8} emissive="#FF7A24" emissiveIntensity={0.16} />
      </mesh>
      <ShadowDisc y={-1.1} />
    </group>
  );
}

function Report() {
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.42) * 0.22;
    g.rotation.x = -0.08 + Math.sin(t * 0.35) * 0.05;
    g.position.y = Math.sin(t * 0.9) * 0.06;
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[1.72, 2.25, 0.16]} />
        <Mat color="#F6F3EA" rough={0.43} clearcoat={0.22} />
      </mesh>
      <mesh position={[0, 0.82, 0.035]}>
        <boxGeometry args={[1.72, 0.42, 0.035]} />
        <Mat color="#A92330" rough={0.32} clearcoat={0.5} />
      </mesh>
      {[-0.52, -0.28, -0.04].map((y, i) => (
        <mesh key={y} position={[-0.17, y, 0.055]}>
          <boxGeometry args={[0.92 - i * 0.12, 0.055, 0.035]} />
          <Mat color="#A8B6B0" rough={0.55} clearcoat={0.1} />
        </mesh>
      ))}
      <mesh position={[0.48, -0.42, 0.07]}>
        <boxGeometry args={[0.52, 0.58, 0.04]} />
        <Mat color="#E5ECE8" rough={0.48} clearcoat={0.2} />
      </mesh>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[0.34 + i * 0.1, -0.58 + i * 0.07, 0.1]}>
          <boxGeometry args={[0.045, 0.2 + i * 0.09, 0.035]} />
          <Mat color={i === 3 ? "#A92330" : "#2B806D"} rough={0.35} clearcoat={0.5} />
        </mesh>
      ))}
      <mesh position={[-0.58, 0.82, 0.08]}>
        <boxGeometry args={[0.17, 0.17, 0.04]} />
        <Mat color="#FFF4F1" rough={0.3} />
      </mesh>
      <mesh position={[-0.58, 0.82, 0.11]}>
        <boxGeometry args={[0.1, 0.025, 0.02]} />
        <Mat color="#A92330" />
      </mesh>
      <mesh position={[-0.58, 0.82, 0.11]}>
        <boxGeometry args={[0.025, 0.1, 0.02]} />
        <Mat color="#A92330" />
      </mesh>
      <ShadowDisc y={-1.38} scale={1.1} />
    </group>
  );
}

function Emergency() {
  const ref = useMotion((g, t) => {
    const p = (t % 1.15) / 1.15;
    const beat = Math.exp(-(((p - 0.14) / 0.07) ** 2)) + 0.5 * Math.exp(-(((p - 0.33) / 0.06) ** 2));
    g.scale.setScalar(1 + beat * 0.045);
    g.rotation.y = Math.sin(t * 0.45) * 0.14;
  });
  return (
    <group>
      <group ref={ref}>
        <mesh castShadow>
          <boxGeometry args={[1.72, 1.25, 0.72]} />
          <Mat color="#F5F0E8" rough={0.24} clearcoat={0.72} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.78, 0.22, 0.78]} />
          <Mat color="#D9E2DC" metal={0.12} rough={0.25} />
        </mesh>
        <mesh position={[0, 0.15, 0.38]}>
          <boxGeometry args={[0.82, 0.2, 0.08]} />
          <Mat color="#A92330" rough={0.22} clearcoat={0.9} emissive="#8C1325" emissiveIntensity={0.18} />
        </mesh>
        <mesh position={[0, 0.15, 0.44]}>
          <boxGeometry args={[0.2, 0.82, 0.08]} />
          <Mat color="#A92330" rough={0.22} clearcoat={0.9} emissive="#8C1325" emissiveIntensity={0.18} />
        </mesh>
      </group>
      <ShadowDisc y={-1.1} scale={1.2} />
    </group>
  );
}

function Calendar() {
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.38) * 0.2;
    g.rotation.x = Math.sin(t * 0.3) * 0.055;
    g.position.y = Math.sin(t * 0.82) * 0.055;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[1.82, 1.85, 0.18]} />
        <Mat color="#F4F2EA" rough={0.34} clearcoat={0.42} />
      </mesh>
      <mesh position={[0, 0.66, 0.12]}>
        <boxGeometry args={[1.84, 0.48, 0.08]} />
        <Mat color="#0E7C6B" rough={0.25} clearcoat={0.72} />
      </mesh>
      {[-0.55, -0.2, 0.15, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 1.0, 0.08]}>
          <torusGeometry args={[0.105, 0.035, 10, 24]} />
          <Mat color="#B7C6BE" metal={0.62} rough={0.2} />
        </mesh>
      ))}
      {[-0.42, -0.05, 0.32].flatMap((y, row) =>
        [-0.56, -0.19, 0.18, 0.55].map((x, col) => (
          <mesh key={String(row)+":"+String(col)} position={[x, y, 0.13]}>
            <cylinderGeometry args={[0.065, 0.065, 0.035, 18]} />
            <Mat color={row === 1 && col === 2 ? "#A92330" : "#7F978D"} rough={0.3} clearcoat={0.35} />
          </mesh>
        ))
      )}
      <ShadowDisc y={-1.18} scale={1.1} />
    </group>
  );
}

function Trophy() {
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.48) * 0.28;
    g.rotation.z = Math.sin(t * 0.34) * 0.045;
    g.position.y = Math.sin(t * 0.9) * 0.055;
  });
  const cup = useGeometry(() => new THREE.LatheGeometry([
    new THREE.Vector2(0.18, -0.72), new THREE.Vector2(0.28, -0.56),
    new THREE.Vector2(0.46, -0.08), new THREE.Vector2(0.52, 0.43),
    new THREE.Vector2(0.48, 0.55), new THREE.Vector2(0.35, 0.5),
    new THREE.Vector2(0.25, 0.0), new THREE.Vector2(0.18, -0.35),
  ], 48));
  return (
    <group ref={ref}>
      <mesh geometry={cup} position-y={0.42} castShadow>
        <Mat color="#D9A94F" metal={0.72} rough={0.2} clearcoat={0.95} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[s * 0.55, 0.65, 0]} rotation-z={s * 0.18}>
          <torusGeometry args={[0.25, 0.065, 16, 40, Math.PI]} />
          <Mat color="#E9C16A" metal={0.68} rough={0.22} clearcoat={0.9} />
        </mesh>
      ))}
      <mesh position-y={-0.38}>
        <cylinderGeometry args={[0.12, 0.16, 0.48, 32]} />
        <Mat color="#C18D37" metal={0.72} rough={0.22} />
      </mesh>
      <mesh position-y={-0.7}>
        <cylinderGeometry args={[0.48, 0.48, 0.17, 40]} />
        <Mat color="#B98532" metal={0.7} rough={0.2} clearcoat={0.95} />
      </mesh>
      <mesh position={[0, 0.48, 0.51]}>
        <dodecahedronGeometry args={[0.18, 0]} />
        <Mat color="#FFF0BD" metal={0.35} rough={0.16} emissive="#D7A13A" emissiveIntensity={0.15} />
      </mesh>
      <ShadowDisc y={-0.86} />
    </group>
  );
}

function Shield() {
  const geo = useGeometry(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.08);
    s.bezierCurveTo(0.42, 0.82, 0.76, 0.75, 0.9, 0.72);
    s.lineTo(0.82, -0.06);
    s.bezierCurveTo(0.74, -0.6, 0.3, -0.98, 0, -1.16);
    s.bezierCurveTo(-0.3, -0.98, -0.74, -0.6, -0.82, -0.06);
    s.lineTo(-0.9, 0.72);
    s.bezierCurveTo(-0.76, 0.75, -0.42, 0.82, 0, 1.08);
    return extrude(s, 0.25);
  });
  const ref = useMotion((g, t) => {
    g.rotation.y = Math.sin(t * 0.4) * 0.2;
    g.rotation.x = Math.sin(t * 0.33) * 0.06;
    g.position.y = Math.sin(t * 0.88) * 0.05;
  });
  return (
    <group ref={ref}>
      <mesh geometry={geo} castShadow>
        <Mat color="#0E7C6B" rough={0.22} clearcoat={0.88} metal={0.12} />
      </mesh>
      <mesh position={[0, 0.08, 0.18]}>
        <torusGeometry args={[0.42, 0.035, 12, 48]} />
        <Mat color="#BDE8D6" metal={0.25} rough={0.22} clearcoat={0.8} />
      </mesh>
      <mesh position={[0, 0.02, 0.2]}>
        <boxGeometry args={[0.09, 0.55, 0.06]} />
        <Mat color="#F2F6ED" rough={0.24} />
      </mesh>
      <mesh position={[0, 0.02, 0.2]}>
        <boxGeometry args={[0.55, 0.09, 0.06]} />
        <Mat color="#F2F6ED" rough={0.24} />
      </mesh>
      <ShadowDisc y={-1.38} />
    </group>
  );
}


function Globe() {
  const ref = useMotion((g, t) => {
    g.rotation.y = t * 0.24;
    g.rotation.x = 0.18 + Math.sin(t * 0.32) * 0.07;
    g.position.y = Math.sin(t * 0.72) * 0.055;
  });
  return (
    <group ref={ref}>
      <mesh castShadow>
        <sphereGeometry args={[0.92, 64, 48]} />
        <Mat color="#176B78" metal={0.2} rough={0.25} clearcoat={0.95} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.94, 0.018, 12, 80]} />
        <Mat color="#B4D9D1" metal={0.34} rough={0.3} clearcoat={0.8} />
      </mesh>
      <mesh rotation-y={Math.PI / 2}>
        <torusGeometry args={[0.94, 0.018, 12, 80]} />
        <Mat color="#B4D9D1" metal={0.34} rough={0.3} clearcoat={0.8} />
      </mesh>
      <mesh rotation={[0.55, 0.3, 0.2]}>
        <torusGeometry args={[0.94, 0.014, 10, 80]} />
        <Mat color="#D3EAE1" metal={0.3} rough={0.3} clearcoat={0.8} />
      </mesh>
      {[[-0.48,0.3,0.72],[0.38,-0.12,0.82],[0.08,0.68,0.58]].map(([x,y,z],i)=>(
        <mesh key={i} position={[x,y,z]}>
          <sphereGeometry args={[0.07,20,20]} />
          <Mat color="#E6F4E9" emissive="#B6F4DE" emissiveIntensity={0.12} />
        </mesh>
      ))}
      <ShadowDisc y={-1.18} scale={1.1} />
    </group>
  );
}

const models: Record<SceneKind, () => JSX.Element> = {
  heart: Heart,
  drop: Drop,
  capsule: Capsule,
  moon: Moon,
  lungs: Lungs,
  brain: Brain,
  hospital: Hospital,
  blood: Blood,
  watch: Watch,
  cycle: Cycle,
  dumbbell: Dumbbell,
  flame: Flame,
  report: Report,
  emergency: Emergency,
  calendar: Calendar,
  trophy: Trophy,
  shield: Shield,
  globe: Globe,
};

/** Combines scroll rotation and pointer parallax so the 3D scene responds naturally to movement. */
function InteractiveRig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (!ref.current) return;
    const targetY = Math.sin(window.scrollY / 760) * 0.16 + pointer.x * 0.13;
    const targetX = -pointer.y * 0.09 + 0.025;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, targetY, 0.08);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, targetX, 0.08);
  });
  return <group ref={ref}>{children}</group>;
}

export default function Scene3D({ kind }: { kind: SceneKind }) {
  const Model = models[kind];
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const f = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop={hidden ? 'never' : 'always'}
      camera={{ position: [0, 0.12, 5.15], fov: 34 }}
      shadows
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <ambientLight intensity={0.48} />
      <hemisphereLight args={['#fff2ee', '#2a0c14', 1.35]} />
      <directionalLight position={[3.5, 5, 5]} intensity={2.6} color="#fff0ed" castShadow />
      <pointLight position={[-3.5, 2.4, 3]} intensity={1.35} color="#ffc0bb" />
      <pointLight position={[3, -2.5, 2.5]} intensity={0.85} color="#A92330" />
      <spotLight position={[0, 4.5, -2]} intensity={1.7} angle={0.48} penumbra={0.8} color="#ffffff" />
      <InteractiveRig>
        <Model key={kind} />
      </InteractiveRig>
    </Canvas>
  );
}
