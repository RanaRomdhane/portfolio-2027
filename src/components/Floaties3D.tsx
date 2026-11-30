"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.6);
  s.bezierCurveTo(-0.9, 0.0, -0.7, 0.75, 0, 0.35);
  s.bezierCurveTo(0.7, 0.75, 0.9, 0.0, 0, -0.6);
  return s;
}

function starShape(points = 5, outer = 0.6, inner = 0.27) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

const extrude = { depth: 0.22, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 6, curveSegments: 24 };

type Item = { kind: "heart" | "star" | "carrot" | "ball"; pos: [number, number, number]; color: string; scale: number; speed: number };

const ITEMS: Item[] = [
  { kind: "heart", pos: [-3.2, 1.1, 0], color: "#f48fb1", scale: 0.9, speed: 0.8 },
  { kind: "star", pos: [3.1, 1.3, -0.5], color: "#ffd36e", scale: 0.85, speed: 1.1 },
  { kind: "carrot", pos: [2.4, -1.2, 0.2], color: "#ffab6e", scale: 0.8, speed: 0.9 },
  { kind: "ball", pos: [-2.2, -1.4, -0.4], color: "#cdbdf5", scale: 0.45, speed: 1.3 },
  { kind: "heart", pos: [0.6, 1.9, -1.2], color: "#cdbdf5", scale: 0.5, speed: 1.2 },
  { kind: "ball", pos: [-0.6, -1.9, -0.8], color: "#9fdcc4", scale: 0.32, speed: 1.5 },
  { kind: "star", pos: [-4.1, -0.4, -1], color: "#9fdcc4", scale: 0.5, speed: 1 },
];

function Floatie({ item, index }: { item: Item; index: number }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    if (item.kind === "heart") return new THREE.ExtrudeGeometry(heartShape(), extrude).center();
    if (item.kind === "star") return new THREE.ExtrudeGeometry(starShape(), extrude).center();
    return null;
  }, [item.kind]);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime * item.speed + index;
    const px = state.pointer.x * 4;
    const py = state.pointer.y * 2.5;
    // drift, then lean away from the cursor
    const dx = item.pos[0] - px;
    const dy = item.pos[1] - py;
    const d = Math.max(0.6, Math.hypot(dx, dy));
    const push = Math.min(0.9, 1.4 / (d * d));
    g.position.x += (item.pos[0] + (dx / d) * push - g.position.x) * 0.06;
    g.position.y += (item.pos[1] + Math.sin(t) * 0.18 + (dy / d) * push - g.position.y) * 0.06;
    g.rotation.y = Math.sin(t * 0.6) * 0.6 + state.pointer.x * 0.4;
    g.rotation.z = Math.cos(t * 0.5) * 0.15;
  });

  const mat = (
    <meshPhysicalMaterial color={item.color} roughness={0.25} clearcoat={1} clearcoatRoughness={0.15} sheen={0.4} sheenColor="#ffffff" />
  );

  return (
    <group ref={ref} position={item.pos} scale={item.scale}>
      {geo && <mesh geometry={geo}>{mat}</mesh>}
      {item.kind === "ball" && (
        <mesh>
          <sphereGeometry args={[0.6, 32, 32]} />
          {mat}
        </mesh>
      )}
      {item.kind === "carrot" && (
        <group rotation={[0, 0, -0.5]}>
          <mesh>
            <coneGeometry args={[0.32, 1.3, 24]} />
            <meshPhysicalMaterial color={item.color} roughness={0.35} clearcoat={0.8} />
          </mesh>
          {[-0.25, 0, 0.25].map((r, i) => (
            <mesh key={i} position={[r * 0.4, 0.8, 0]} rotation={[0, 0, r]}>
              <coneGeometry args={[0.09, 0.45, 12]} />
              <meshPhysicalMaterial color="#7fcf9a" roughness={0.4} clearcoat={0.6} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/** A small glossy pastel scene. Loaded lazily, rendered only while on screen. */
export default function Floaties3D({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -2, 2]} intensity={0.5} color="#ffd6e7" />
      {ITEMS.map((it, i) => (
        <Floatie key={i} item={it} index={i} />
      ))}
    </Canvas>
  );
}
