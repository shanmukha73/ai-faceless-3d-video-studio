import React, { useMemo } from "react";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { projectFile } from "./lib/edl";

const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: JAKARTA } = loadJakarta("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

export type WordCue = { w: string; start: number; end: number };
export type Top5SkillsV2Props = { words: WordCue[] };

const CREAM = "#F2EDE3";
const FOREST = "#0C291E";
const EMERALD = "#16C96D";
const MINT = "#20E080";
const ORANGE = "#F97316";
const GOLD = "#F5B82E";
const CORAL = "#EF4444";
const SKY = "#38BDF8";
const DARK = "#0E1613";

const MONETIZE_T = 44.96;
const SAVE_T = 45.94;
const COMBINE_HIT_T = 40.32;
const STAMP_HIT_T = 2.78;
const TOTAL_DUR_S = 49.17;

const sp = (frame: number, fps: number, startSec: number, damping = 10, stiffness = 240, mass = 0.7) =>
  spring({ frame: frame - Math.round(startSec * fps), fps, config: { damping, stiffness, mass } });
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// =========================================================================
// REAL HIGH-DETAIL PROCEDURAL 3D GEOMETRY BUILDERS
// =========================================================================
function makeGearGeometry(outerR: number, rootR: number, teeth: number, holeR: number, depth: number) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.2;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.74;
    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function makeRoundedBoxGeo(w: number, h: number, r: number, depth: number) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  g.center();
  return g;
}

function makeFunnelGeo() {
  const pts = [
    new THREE.Vector2(0.32, -1.05),
    new THREE.Vector2(0.38, -0.58),
    new THREE.Vector2(0.56, -0.18),
    new THREE.Vector2(0.88, 0.25),
    new THREE.Vector2(1.28, 0.72),
    new THREE.Vector2(1.52, 1.02),
    new THREE.Vector2(1.56, 1.12),
    new THREE.Vector2(1.42, 1.12),
    new THREE.Vector2(1.2, 0.76),
    new THREE.Vector2(0.78, 0.26),
    new THREE.Vector2(0.46, -0.2),
    new THREE.Vector2(0.28, -0.6),
    new THREE.Vector2(0.24, -1.05),
  ];
  return new THREE.LatheGeometry(pts, 48);
}

function makeUITex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// =========================================================================
// SCENE DEFINITIONS (Exact v2 VO timestamps — 49.17s, consistent titles!)
// =========================================================================
type SceneDef = {
  id: string;
  start: number;
  end: number;
  bg: string;
  kicker: string;
  word: string;
  wordSize?: number;
  wordColor: string;
  kickerColor: string;
  italic?: boolean;
  plateNum?: string;
  plateTitle?: string;
  plateSub?: string;
  plateFrom?: number;
};

const SCENES: SceneDef[] = [
  { id: "s01a", start: 0.0,   end: 0.78,  bg: FOREST, kicker: "WAIT A SECOND",   word: "STOP SCROLLING",     wordSize: 132, wordColor: ORANGE,    kickerColor: CREAM,  italic: true },
  { id: "s01b", start: 0.78,  end: 4.56,  bg: CREAM,  kicker: "2024 SKILLS ARE", word: "OUTDATED",           wordSize: 142, wordColor: CORAL,     kickerColor: DARK },
  { id: "s02",  start: 4.56,  end: 7.86,  bg: FOREST, kicker: "LEVERAGE THESE",  word: "FIVE SKILLS",        wordSize: 140, wordColor: CREAM,     kickerColor: MINT },
  { id: "s03",  start: 7.86,  end: 12.22, bg: CREAM,  kicker: "SKILL 01",        word: "AI AUTOMATION",      wordSize: 134, wordColor: "#0B8A4A", kickerColor: DARK,   plateNum: "1", plateTitle: "AI AUTOMATION",      plateSub: "Agents · 24/7 Workflows" },
  { id: "s04",  start: 12.22, end: 16.42, bg: FOREST, kicker: "SKILL 02",        word: "DATA & AI LITERACY", wordSize: 118, wordColor: MINT,      kickerColor: CREAM,  plateNum: "2", plateTitle: "DATA & AI LITERACY", plateSub: "Raw Data → Profit" },
  { id: "s05",  start: 16.42, end: 22.50, bg: CREAM,  kicker: "SKILL 03",        word: "SALES & PERSUASION", wordSize: 116, wordColor: ORANGE,    kickerColor: DARK,   plateNum: "3", plateTitle: "SALES & PERSUASION", plateSub: "Copy · Negotiate · Close" },
  { id: "s06",  start: 22.50, end: 27.44, bg: MINT,   kicker: "SKILL 04",        word: "PERSONAL BRAND",     wordSize: 128, wordColor: DARK,      kickerColor: FOREST, plateNum: "4", plateTitle: "CONTENT & BRANDING", plateSub: "Attention = Asset" },
  { id: "s07",  start: 27.44, end: 32.00, bg: FOREST, kicker: "SKILL 05",        word: "CYBERSECURITY",      wordSize: 132, wordColor: MINT,      kickerColor: CREAM,  plateNum: "5", plateTitle: "CYBERSECURITY",      plateSub: "Protect Vital Data" },
  { id: "s08",  start: 32.00, end: 38.74, bg: CREAM,  kicker: "WEF 2027 REPORT", word: "53% EMPLOYERS",      wordSize: 134, wordColor: "#0B8A4A", kickerColor: DARK,   plateNum: "★", plateTitle: "AI LITERACY #1",     plateSub: "Essential Core Skill" },
  { id: "s09",  start: 38.74, end: 43.18, bg: FOREST, kicker: "THE REAL SECRET", word: "COMBINE TWO",        wordSize: 138, wordColor: CREAM,     kickerColor: ORANGE, plateNum: "+", plateTitle: "ONE PROBLEM",        plateSub: "Solve & Sell It" },
  { id: "s10",  start: 43.18, end: TOTAL_DUR_S, bg: FOREST, kicker: "REAL WEALTH", word: "NOT ENOUGH",    wordSize: 138, wordColor: CREAM,     kickerColor: MINT,   plateNum: "✓", plateTitle: "SAVE THIS VIDEO",    plateSub: "Your 2027 Playbook", plateFrom: SAVE_T },
];

// Subtle GPU Instanced Floating Diamonds (bursts outward during impacts!)
const InstancedMotes: React.FC<{ t: number; color: string; boost: number }> = ({ t, color, boost }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        ang: (i * 2.399) % (Math.PI * 2),
        r: 2.78 + (i % 5) * 0.34,
        y: -1.0 + ((i * 0.48) % 4.4),
        spd: 0.25 + (i % 4) * 0.08,
        sz: 0.036 + (i % 3) * 0.018,
      })),
    [],
  );
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    seeds.forEach((s, i) => {
      const a = s.ang + t * s.spd;
      const rad = s.r + boost * 0.9;
      dummy.position.set(Math.cos(a) * rad, s.y + Math.sin(t * 1.6 + i) * 0.2, -0.55 + Math.sin(a) * 0.75);
      dummy.rotation.set(t + i, t * 0.9, 0);
      dummy.scale.setScalar(s.sz * (1 + boost * 0.65));
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [t, boost, seeds, dummy]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 40]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2 + boost * 0.8} roughness={0.2} />
    </instancedMesh>
  );
};

// Shockwave Impact Ring — expands outward from pedestal on every collision/slam!
const ShockwaveRing: React.FC<{ progress: number; color: string; y?: number; maxScale?: number }> = ({
  progress,
  color,
  y = -1.25,
  maxScale = 3.2,
}) => {
  if (progress <= 0 || progress >= 1) return null;
  const e = Easing.out(Easing.cubic)(progress);
  const scale = 0.55 + e * maxScale;
  const op = (1 - e) * 0.95;
  return (
    <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[scale, scale, 1]}>
      <torusGeometry args={[1.05, 0.08 * (1 - e * 0.6), 16, 72]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.2} transparent opacity={op} />
    </mesh>
  );
};

// High-craft Circular Studio Pedestal
const Pedestal: React.FC<{ ringColor: string; bounce: number }> = ({ ringColor, bounce }) => (
  <group position={[0, -1.52 - bounce * 0.14, 0]}>
    <mesh position={[0, -0.42, 0]}>
      <cylinderGeometry args={[2.22, 2.34, 0.36, 72]} />
      <meshStandardMaterial color="#F5F0E6" roughness={0.38} metalness={0.08} />
    </mesh>
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[1.7, 1.8, 0.36, 72]} />
      <meshPhysicalMaterial color="#141C19" roughness={0.14} metalness={0.68} clearcoat={1.0} clearcoatRoughness={0.08} />
    </mesh>
    <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.64, 0.062, 24, 80]} />
      <meshStandardMaterial color={ringColor} emissive={ringColor} emissiveIntensity={2.0} roughness={0.15} />
    </mesh>
  </group>
);

// =========================================================================
// HIGH-DETAIL 3D HERO OBJECTS (Larger Readable Text + Pronounced Collisions!)
// =========================================================================
const HeroObjects: React.FC<{ scene: SceneDef; localT: number; dur: number; frame: number; fps: number; t: number }> = ({
  scene,
  localT,
  dur,
  frame,
  fps,
  t,
}) => {
  const geos = useMemo(
    () => ({
      gearMain: makeGearGeometry(0.95, 0.74, 10, 0.28, 0.26),
      gearSmall: makeGearGeometry(0.62, 0.46, 7, 0.18, 0.26),
      monitor: makeRoundedBoxGeo(2.46, 1.54, 0.16, 0.16),
      phone: makeRoundedBoxGeo(1.56, 2.72, 0.22, 0.14),
      card: makeRoundedBoxGeo(0.92, 1.42, 0.1, 0.08),
      cube: makeRoundedBoxGeo(1.08, 1.08, 0.12, 1.0),
      sign: makeRoundedBoxGeo(3.26, 1.62, 0.18, 0.2),
      funnel: makeFunnelGeo(),
    }),
    [],
  );

  // High-DPI CanvasTextures with ENLARGED supporting typography for mobile readability!
  const tex = useMemo(() => {
    const fAnton = "400";
    const fJak = "800";
    return {
      stop: makeUITex(640, 640, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 28;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const x = w / 2 + Math.cos(a) * 268;
          const y = h / 2 + Math.sin(a) * 268;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 200px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("STOP", w / 2, h / 2 + 10);
      }),
      card2024: makeUITex(1024, 660, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#FFFFFF");
        g.addColorStop(1, "#E2E8F0");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#94A3B8";
        ctx.lineWidth = 20;
        ctx.strokeRect(24, 24, w - 48, h - 48);
        ctx.fillStyle = "#475569";
        ctx.font = `${fJak} 58px "${JAKARTA}", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("OLD SKILLSET", w / 2, 134);
        ctx.fillStyle = "#0F172A";
        ctx.font = `${fAnton} 275px "${ANTON}", sans-serif`;
        ctx.fillText("2024", w / 2, 395);
        ctx.fillStyle = "#334155";
        ctx.font = `${fJak} 48px "${JAKARTA}", sans-serif`;
        ctx.fillText("MANUAL · SLOW OUTPUT", w / 2, 550);
      }),
      stamp: makeUITex(800, 240, (ctx, w, h) => {
        ctx.fillStyle = CORAL;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 18;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 156px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("OUTDATED", w / 2, h / 2 + 8);
      }),
      aiMon: makeUITex(1024, 640, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#0F172A");
        g.addColorStop(1, "#090D16");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(0, 0, w, 84);
        ["#EF4444", "#F59E0B", "#22C55E"].forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(48 + i * 38, 42, 12, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = "#CBD5E1";
        ctx.font = `800 38px "${JAKARTA}", sans-serif`;
        ctx.textAlign = "right";
        ctx.fillText("AGENT PIPELINE · LIVE", w - 38, 54);
        ctx.fillStyle = SKY;
        ctx.font = `${fAnton} 175px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("AI AGENT", w / 2, 268);
        ctx.fillStyle = "rgba(22,201,109,0.25)";
        roundRect(ctx, w / 2 - 235, 326, 470, 82, 41);
        ctx.fill();
        ctx.strokeStyle = EMERALD;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = MINT;
        ctx.beginPath();
        ctx.arc(w / 2 - 178, 367, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 44px "${JAKARTA}", sans-serif`;
        ctx.fillText("RUNNING 24/7", w / 2 + 18, 382);
        for (let i = 0; i < 12; i++) {
          const bh = 30 + Math.sin(i * 1.3) * 34 + 34;
          ctx.fillStyle = i > 7 ? MINT : SKY;
          roundRect(ctx, 130 + i * 64, 574 - bh, 40, bh, 8);
          ctx.fill();
        }
      }),
      chartBg: makeUITex(896, 620, (ctx, w, h) => {
        ctx.fillStyle = "#0F241C";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.14)";
        ctx.lineWidth = 3;
        for (let y = 138; y < h - 30; y += 92) {
          ctx.beginPath();
          ctx.moveTo(36, y);
          ctx.lineTo(w - 36, y);
          ctx.stroke();
        }
        ctx.fillStyle = MINT;
        ctx.font = `800 54px "${JAKARTA}", sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText("DECISION ROI  +$240K", 44, 72);
      }),
      phone: makeUITex(760, 1340, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#1E1B4B");
        g.addColorStop(1, "#0B1120");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#05070B";
        roundRect(ctx, w / 2 - 120, 26, 240, 52, 26);
        ctx.fill();
        ctx.fillStyle = CORAL;
        roundRect(ctx, w / 2 - 125, 138, 250, 78, 39);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 46px "${JAKARTA}", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("● VIRAL", w / 2, 193);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 210px "${ANTON}", sans-serif`;
        ctx.fillText("100K+", w / 2, 468);
        ctx.fillStyle = MINT;
        ctx.font = `800 56px "${JAKARTA}", sans-serif`;
        ctx.fillText("AUDIENCE VIEWS", w / 2, 558);
        ctx.strokeStyle = MINT;
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(80, 960);
        ctx.bezierCurveTo(240, 930, 380, 820, 500, 720);
        ctx.lineTo(680, 620);
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        roundRect(ctx, 52, 1074, w - 104, 174, 34);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 52px "${JAKARTA}", sans-serif`;
        ctx.fillText("♥ 18K   ↗ 4.2K   ★ SAVE", w / 2, 1178);
      }),
      lock: makeUITex(512, 440, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#FCD34D");
        g.addColorStop(1, "#D97706");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#FEF3C7";
        ctx.lineWidth = 18;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = "#1C1917";
        ctx.beginPath();
        ctx.arc(w / 2, 140, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w / 2 - 24, 162);
        ctx.lineTo(w / 2 + 24, 162);
        ctx.lineTo(w / 2 + 36, 240);
        ctx.lineTo(w / 2 - 36, 240);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#1C1917";
        ctx.font = `${fAnton} 118px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("AES-256", w / 2, 372);
      }),
      wef: makeUITex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = FOREST;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = MINT;
        ctx.font = `${fAnton} 224px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("53%", w / 2, h / 2 - 28);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 58px "${JAKARTA}", sans-serif`;
        ctx.fillText("EMPLOYERS", w / 2, h / 2 + 114);
      }),
      skA: makeUITex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = "#0284C7";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#BAE6FD";
        ctx.lineWidth = 24;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 150px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("SKILL A", w / 2, h / 2);
      }),
      skB: makeUITex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = "#059669";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#A7F3D0";
        ctx.lineWidth = 24;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 150px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("SKILL B", w / 2, h / 2);
      }),
      coin: makeUITex(512, 512, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 250);
        g.addColorStop(0, "#FEF08A");
        g.addColorStop(1, "#D97706");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#FEF3C7";
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, 210, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#451A03";
        ctx.font = `${fAnton} 295px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", w / 2, h / 2 + 12);
      }),
      mutedSkill: makeUITex(960, 500, (ctx, w, h) => {
        ctx.fillStyle = "#1E293B";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 18;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = "#94A3B8";
        ctx.font = `${fAnton} 165px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("JUST A SKILL", w / 2, 200);
        ctx.fillStyle = "#EF4444";
        ctx.font = `800 58px "${JAKARTA}", sans-serif`;
        ctx.fillText("= $0 LEVERAGE", w / 2, 365);
      }),
      sign: makeUITex(1024, 500, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "#0B291D");
        g.addColorStop(1, "#05140E");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 26;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `${fAnton} 214px "${ANTON}", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("MONETIZE IT", w / 2, 208);
        ctx.fillStyle = GOLD;
        ctx.font = `800 62px "${JAKARTA}", sans-serif`;
        ctx.fillText("TURN SKILLS INTO WEALTH", w / 2, 384);
      }),
      cards: [
        ["#0284C7", "01", "AI AUTO", "AGENTS"],
        ["#059669", "02", "DATA+AI", "LITERACY"],
        ["#D97706", "03", "SALES", "PERSUADE"],
        ["#7C3AED", "04", "BRAND", "CONTENT"],
        ["#DC2626", "05", "CYBER", "SECURITY"],
      ].map(([bg, num, label, sub]) =>
        makeUITex(512, 760, (ctx, w, h) => {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "rgba(255,255,255,0.88)";
          ctx.lineWidth = 22;
          ctx.strokeRect(20, 20, w - 40, h - 40);
          ctx.fillStyle = "#FFFFFF";
          roundRect(ctx, w / 2 - 98, 92, 196, 134, 28);
          ctx.fill();
          ctx.fillStyle = bg;
          ctx.font = `${fAnton} 102px "${ANTON}", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(num, w / 2, 162);
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `${fAnton} 118px "${ANTON}", sans-serif`;
          ctx.fillText(label, w / 2, 430);
          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.font = `800 50px "${JAKARTA}", sans-serif`;
          ctx.fillText(sub, w / 2, 548);
        }),
      ),
    };
  }, []);

  // Strong elastic entrance + pronounced exit physics per scene!
  const enter = sp(frame, fps, scene.start, 8.5, 260, 0.7);
  const exitWindow = scene.id === "s01a" ? 0.22 : 0.36;
  const exitP = clamp01((localT - (dur - exitWindow)) / exitWindow);
  const exitEase = Easing.in(Easing.cubic)(exitP);
  const floatY = Math.sin(localT * 3.5) * 0.08;

  let pos: [number, number, number] = [0, -0.15 + floatY, 0];
  let rot: [number, number, number] = [0, Math.sin(localT * 0.85) * 0.14, 0];
  let sc = Math.max(0.01, enter);

  if (scene.id === "s01a") {
    // Punch straight from camera lens & slam onto pedestal!
    pos = [0, -0.05, (1 - enter) * 4.4 - exitEase * 6.5];
    rot = [0, exitEase * 2.2, (1 - enter) * -0.45];
  } else if (scene.id === "s01b") {
    // Crash down from sky -> push hard LEFT on exit!
    pos = [-exitEase * 8.2, (1 - enter) * 4.2 - 0.08, 0];
    rot = [(1 - enter) * 0.5, 0, -exitEase * 0.55];
  } else if (scene.id === "s02") {
    // Card fan explodes outward toward camera lens on exit!
    pos = [0, -0.1 + floatY, exitEase * 5.8];
    rot = [0, exitEase * 0.9, 0];
  } else if (scene.id === "s03") {
    // Full-screen lens wipe zoom + rapid spin!
    pos = [0, -0.1 + floatY, exitEase * 7.2];
    rot = [0, (1 - enter) * -1.4 + exitEase * Math.PI * 1.6, 0];
  } else if (scene.id === "s04") {
    // Erupts upward through pedestal -> crashes hard LEFT!
    pos = [-exitEase * 8.4, (1 - enter) * -3.6 - 0.1, 0];
    rot = [0, 0, exitEase * 0.42];
  } else if (scene.id === "s05") {
    // Drops from sky with bounce -> flips 360 forward into lens!
    pos = [0, (1 - enter) * 4.0 + floatY, exitEase * 5.4];
    rot = [exitEase * Math.PI * 1.8, Math.sin(localT * 0.9) * 0.16, 0];
  } else if (scene.id === "s06") {
    // Whip-spins in 720 -> zooms off RIGHT!
    pos = [exitEase * 7.8, -0.1 + floatY, 0];
    rot = [0, (1 - enter) * Math.PI * 3.0 + Math.sin(localT * 1.1) * 0.2 + exitEase * Math.PI * 2.2, -exitEase * 0.3];
  } else if (scene.id === "s07") {
    // Drops firmly -> shatters outward!
    pos = [0, (1 - enter) * 3.2 - 0.1, exitEase * 2.2];
    rot = [0, Math.sin(localT * 0.9) * 0.18 + exitEase * 1.2, 0];
  } else if (scene.id === "s08") {
    // Camera dolly-through the 53% donut ring!
    pos = [0, -0.05, exitEase * 7.8];
    sc = Math.max(0.01, enter * (1 + exitEase * 2.2));
  } else if (scene.id === "s09") {
    // Diamond flies straight toward camera morphing into s10!
    pos = [0, -0.06, exitEase * 6.0];
    rot = [0, exitEase * Math.PI * 1.5, 0];
  }

  return (
    <group>
      {/* Entry Shockwave Ring on EVERY scene transition */}
      <ShockwaveRing
        progress={clamp01(localT / 0.42)}
        color={scene.bg === CREAM ? ORANGE : scene.bg === MINT ? DARK : MINT}
        maxScale={2.9}
      />

      <group position={pos} rotation={rot} scale={[sc, sc, sc]}>
        {scene.id === "s01a" && (
          <group position={[0, 0.25, 0.1]}>
            <mesh rotation={[Math.PI / 2, Math.PI / 8, 0]}>
              <cylinderGeometry args={[1.52, 1.52, 0.28, 8]} />
              <meshStandardMaterial color={CORAL} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.148]}>
              <planeGeometry args={[2.76, 2.76]} />
              <meshBasicMaterial map={tex.stop} transparent />
            </mesh>
          </group>
        )}

        {scene.id === "s01b" && (() => {
          const stampSlam = sp(frame, fps, STAMP_HIT_T, 7, 320, 0.6);
          const stamped = t >= STAMP_HIT_T - 0.08;
          const recoil = stamped && t - STAMP_HIT_T < 0.22 ? Math.sin((t - STAMP_HIT_T) * 40) * 0.08 : 0;
          return (
            <group position={[0, 0, recoil]}>
              <mesh position={[-0.22, 0.28, -0.36]} rotation={[0.04, -0.08, -0.06]}>
                <boxGeometry args={[2.8, 1.78, 0.16]} />
                <meshStandardMaterial color="#CBD5E1" roughness={0.4} />
              </mesh>
              <mesh position={[0.04, 0.06, 0]} rotation={[0.02, 0.04, 0.02]}>
                <boxGeometry args={[2.9, 1.84, 0.22]} />
                <meshStandardMaterial map={tex.card2024} roughness={0.28} />
              </mesh>
              {stamped && (
                <>
                  <mesh position={[0.14, -0.22, 0.26 + (1 - stampSlam) * 3.8]} rotation={[0, 0, -0.14]}>
                    <boxGeometry args={[2.32, 0.68, 0.16]} />
                    <meshStandardMaterial map={tex.stamp} roughness={0.24} />
                  </mesh>
                  <ShockwaveRing progress={clamp01((t - STAMP_HIT_T) / 0.42)} color={CORAL} y={-0.1} maxScale={3.4} />
                </>
              )}
            </group>
          );
        })()}

        {scene.id === "s02" && (
          <group>
            {tex.cards.map((ct, i) => {
              const ang = (i - 2) * 0.42;
              const p = sp(frame, fps, 4.72 + i * 0.12, 8, 250);
              const blastZ = exitEase * (2.5 + i * 1.4);
              const blastX = exitEase * (i - 2) * 1.3;
              return (
                <group
                  key={i}
                  position={[
                    Math.sin(ang) * 1.8 * p + blastX,
                    0.24 + Math.cos(ang) * 0.22 + Math.sin(localT * 3.2 + i) * 0.08,
                    Math.cos(ang) * 0.24 - 0.12 + blastZ,
                  ]}
                  rotation={[exitEase * 0.6, -ang * 0.36 + (1 - p) * Math.PI, -ang * 0.18]}
                  scale={[p, p, p]}
                >
                  <mesh geometry={geos.card}>
                    <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                  </mesh>
                  <mesh position={[0, 0, 0.085]}>
                    <planeGeometry args={[0.86, 1.34]} />
                    <meshStandardMaterial map={ct} roughness={0.24} />
                  </mesh>
                </group>
              );
            })}
          </group>
        )}

        {scene.id === "s03" && (() => {
          const leftIn = (1 - enter) * -3.5;
          const rightIn = (1 - enter) * 3.5;
          return (
            <group>
              <mesh geometry={geos.gearMain} position={[-1.08 + leftIn, 0.14, -0.12]} rotation={[0, 0, localT * 1.6]}>
                <meshPhysicalMaterial color={EMERALD} metalness={0.35} roughness={0.22} clearcoat={0.75} />
              </mesh>
              <mesh geometry={geos.gearSmall} position={[-0.16 + leftIn * 0.6, 0.9, -0.12]} rotation={[0, 0, -localT * 2.2 + 0.35]}>
                <meshPhysicalMaterial color={GOLD} metalness={0.48} roughness={0.18} clearcoat={0.8} />
              </mesh>
              <group position={[0.45 + rightIn, 0.16, 0.24]} rotation={[0, -0.12, 0]}>
                <mesh geometry={geos.monitor}>
                  <meshPhysicalMaterial color="#111827" metalness={0.4} roughness={0.22} clearcoat={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.125]}>
                  <planeGeometry args={[2.3, 1.38]} />
                  <meshStandardMaterial map={tex.aiMon} roughness={0.18} />
                </mesh>
              </group>
            </group>
          );
        })()}

        {scene.id === "s04" && (
          <group position={[0, -1.08, 0]}>
            <mesh position={[0, 1.62, -0.62]}>
              <planeGeometry args={[3.9, 2.75]} />
              <meshStandardMaterial map={tex.chartBg} roughness={0.38} />
            </mesh>
            {[0.58, 0.98, 1.38, 1.78, 2.22].map((h, i) => {
              const g = sp(frame, fps, 12.42 + i * 0.15, 8.5, 250);
              const curH = Math.max(0.14, h * g);
              return (
                <mesh key={i} position={[(i - 2) * 0.64, curH / 2, 0]}>
                  <boxGeometry args={[0.5, curH, 0.52]} />
                  <meshPhysicalMaterial color={["#64748B", SKY, "#10B981", MINT, GOLD][i]} roughness={0.2} metalness={0.32} clearcoat={0.75} />
                </mesh>
              );
            })}
            <mesh position={[1.28, 2.72 + floatY, 0]} rotation={[Math.PI / 2, 0, localT * 2.5]}>
              <cylinderGeometry args={[0.44, 0.44, 0.14, 40]} />
              <meshStandardMaterial map={tex.coin} metalness={0.46} roughness={0.2} />
            </mesh>
          </group>
        )}

        {scene.id === "s05" && (() => {
          const drop = (localT * 0.95) % 1;
          const squash = enter < 0.95 ? 1 : 1;
          return (
            <group scale={[squash, 1, squash]}>
              <mesh geometry={geos.funnel} position={[0, 0.1, 0]}>
                <meshPhysicalMaterial color={ORANGE} metalness={0.26} roughness={0.22} clearcoat={0.85} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 1.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.48, 0.085, 20, 64]} />
                <meshStandardMaterial color={GOLD} metalness={0.42} roughness={0.2} />
              </mesh>
              <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.88, 0.065, 20, 64]} />
                <meshStandardMaterial color={EMERALD} emissive={EMERALD} emissiveIntensity={0.55} />
              </mesh>
              {[0, 0.5].map((off, idx) => {
                const dp = (drop + off) % 1;
                return (
                  <mesh key={idx} position={[idx === 0 ? 0.15 : -0.15, interpolate(dp, [0, 1], [2.1, -0.95]), 0.62]} rotation={[Math.PI / 2, 0, localT * 3 + idx]}>
                    <cylinderGeometry args={[0.38, 0.38, 0.12, 36]} />
                    <meshStandardMaterial map={tex.coin} metalness={0.48} roughness={0.2} />
                  </mesh>
                );
              })}
            </group>
          );
        })()}

        {scene.id === "s06" && (
          <group>
            <mesh geometry={geos.phone}>
              <meshPhysicalMaterial color="#111827" metalness={0.5} roughness={0.2} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0, 0.115]}>
              <planeGeometry args={[1.44, 2.56]} />
              <meshStandardMaterial map={tex.phone} roughness={0.18} />
            </mesh>
            {[CORAL, SKY, GOLD].map((col, i) => {
              const a = localT * 2.2 + (i * Math.PI * 2) / 3;
              const spread = 1.58 * enter + exitEase * 1.4;
              return (
                <mesh key={i} position={[Math.cos(a) * spread, Math.sin(a * 1.4) * 0.58, Math.sin(a) * 0.88]} rotation={[a, a, 0]}>
                  <octahedronGeometry args={[0.27, 0]} />
                  <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.65} roughness={0.2} />
                </mesh>
              );
            })}
          </group>
        )}

        {scene.id === "s07" && (() => {
          // Shackle slams DOWN and locks shut at +0.42s!
          const shackleSnap = sp(frame, fps, scene.start + 0.38, 8, 320);
          return (
            <group position={[0, -0.25, 0]}>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[1.44, 1.16, 0.62]} />
                <meshStandardMaterial map={tex.lock} metalness={0.26} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0.82 + (1 - shackleSnap) * 0.65, 0]}>
                <torusGeometry args={[0.44, 0.125, 24, 48, Math.PI]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.75} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0.25, 0]} scale={[1 + exitEase * 1.8, 1 + exitEase * 1.8, 1 + exitEase * 1.8]}>
                <icosahedronGeometry args={[1.66, 1]} />
                <meshStandardMaterial color={MINT} wireframe emissive={MINT} emissiveIntensity={1.2} transparent opacity={Math.max(0, 0.84 - exitEase * 0.8)} />
              </mesh>
              {/* Shards explode outward on exit! */}
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const a = localT * 2.0 + i * (Math.PI / 3);
                const rad = 2.0 + exitEase * 3.8;
                return (
                  <mesh key={i} position={[Math.cos(a) * rad, 0.35 + Math.sin(i * 1.4) * 0.5 + exitEase * (i % 2 ? 2.2 : -1.5), Math.sin(a) * rad * 0.75]} rotation={[a * 2, a, 0]}>
                    <octahedronGeometry args={[0.26, 0]} />
                    <meshStandardMaterial color={i % 2 === 0 ? CORAL : GOLD} emissive={i % 2 === 0 ? CORAL : GOLD} emissiveIntensity={1.0} />
                  </mesh>
                );
              })}
            </group>
          );
        })()}

        {scene.id === "s08" && (() => {
          const pctArc = Math.PI * 2 * (0.53 * clamp01((localT - 0.35) / 1.8));
          return (
            <group>
              <mesh>
                <torusGeometry args={[1.38, 0.28, 28, 72]} />
                <meshStandardMaterial color="#1E293B" roughness={0.44} />
              </mesh>
              {pctArc > 0.05 && (
                <mesh rotation={[0, 0, -Math.PI / 2]}>
                  <torusGeometry args={[1.38, 0.34, 28, 72, pctArc]} />
                  <meshStandardMaterial color={EMERALD} emissive={EMERALD} emissiveIntensity={0.78} roughness={0.18} />
                </mesh>
              )}
              <mesh>
                <circleGeometry args={[1.02, 56]} />
                <meshStandardMaterial map={tex.wef} />
              </mesh>
            </group>
          );
        })()}

        {/* S09: VIOLENT DUAL-CUBE COLLISION -> SHOCKWAVE + SPARK BURST + GIANT GOLD DIAMOND! */}
        {scene.id === "s09" && (() => {
          const preHit = clamp01((t - scene.start) / (COMBINE_HIT_T - scene.start));
          const collided = t >= COMBINE_HIT_T;
          const postT = Math.max(0, t - COMBINE_HIT_T);
          const sep = interpolate(Easing.in(Easing.cubic)(preHit), [0, 1], [2.45, 0.42]);
          const diamondIn = collided ? sp(frame, fps, COMBINE_HIT_T, 7, 290) : 0;

          return !collided ? (
            <group>
              <group position={[-sep, 0.16, 0]} rotation={[0.12, localT * 1.4, -0.1]}>
                <mesh geometry={geos.cube}>
                  <meshStandardMaterial map={tex.skA} roughness={0.22} />
                </mesh>
              </group>
              <group position={[sep, 0.16, 0]} rotation={[0.12, -localT * 1.4, 0.1]}>
                <mesh geometry={geos.cube}>
                  <meshStandardMaterial map={tex.skB} roughness={0.22} />
                </mesh>
              </group>
            </group>
          ) : (
            <group>
              <ShockwaveRing progress={clamp01(postT / 0.5)} color={GOLD} y={0.2} maxScale={3.8} />
              <mesh position={[0, 0.22, 0]} rotation={[0.2, postT * 2.8, 0]} scale={[diamondIn * 1.12, diamondIn * 1.12, diamondIn * 1.12]}>
                <octahedronGeometry args={[1.0, 0]} />
                <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.75} metalness={0.55} roughness={0.16} />
              </mesh>
              {/* 12 explosive collision spark octahedrons flying outward */}
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI * 2) / 12;
                const blast = Easing.out(Easing.cubic)(clamp01(postT / 0.9));
                const r = 0.5 + blast * 2.6;
                return (
                  <mesh key={i} position={[Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.72, Math.sin(i) * 0.9]} rotation={[postT * 5 + i, postT * 4, 0]} scale={[Math.max(0.01, 1 - blast * 0.6), Math.max(0.01, 1 - blast * 0.6), Math.max(0.01, 1 - blast * 0.6)]}>
                    <octahedronGeometry args={[0.22, 0]} />
                    <meshStandardMaterial color={i % 2 === 0 ? MINT : ORANGE} emissive={i % 2 === 0 ? MINT : ORANGE} emissiveIntensity={1.6} />
                  </mesh>
                );
              })}
            </group>
          );
        })()}

        {/* S10: TWO-PHASE CINEMATIC FINALE (Tension Hold -> EXPLOSIVE MONETIZE PAYOFF!) */}
        {scene.id === "s10" && (() => {
          const isPayoff = t >= MONETIZE_T;
          const postPay = Math.max(0, t - MONETIZE_T);
          const signPop = isPayoff ? sp(frame, fps, MONETIZE_T, 7, 290, 0.65) : 1;

          return !isPayoff ? (
            <group position={[0, 0.12, 0]} rotation={[0.04, Math.sin(localT * 2.0) * 0.08, 0]}>
              <mesh geometry={geos.sign} scale={[0.92, 0.92, 0.92]}>
                <meshStandardMaterial color="#0F172A" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.15]}>
                <planeGeometry args={[2.86, 1.4]} />
                <meshStandardMaterial map={tex.mutedSkill} roughness={0.35} />
              </mesh>
            </group>
          ) : (
            <group>
              <ShockwaveRing progress={clamp01(postPay / 0.55)} color={GOLD} y={0.2} maxScale={4.2} />
              <ShockwaveRing progress={clamp01((postPay - 0.12) / 0.55)} color={EMERALD} y={-1.1} maxScale={3.8} />
              {/* Glowing golden diamond crown behind billboard */}
              <mesh position={[0, 1.55, -0.55]} rotation={[0.2, postPay * 2.8, 0]} scale={[signPop * 0.72, signPop * 0.72, signPop * 0.72]}>
                <octahedronGeometry args={[0.95, 0]} />
                <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.1} metalness={0.6} roughness={0.14} />
              </mesh>
              {/* Giant Gold-Trimmed MONETIZE IT Billboard */}
              <group position={[0, 0.34, 0.22]} rotation={[0.03, Math.sin(postPay * 1.8) * 0.12, 0]} scale={[signPop, signPop, signPop]}>
                <mesh geometry={geos.sign}>
                  <meshPhysicalMaterial color={GOLD} metalness={0.55} roughness={0.18} clearcoat={0.9} />
                </mesh>
                <mesh position={[0, 0, 0.155]}>
                  <planeGeometry args={[3.1, 1.48]} />
                  <meshStandardMaterial map={tex.sign} roughness={0.18} />
                </mesh>
              </group>
              {/* Fountain / Halo of 10 Shimmering Gold Coins framing billboard cleanly (NEVER blocks text!) */}
              {Array.from({ length: 10 }, (_, i) => {
                const spread = Easing.out(Easing.cubic)(clamp01(postPay / 0.5));
                const side = i < 5 ? -1 : 1;
                const k = i % 5;
                const x = side * (2.05 + (k % 2) * 0.42 + Math.sin(postPay * 2.4 + i) * 0.12) * spread;
                const y = -0.78 + k * 0.52 + Math.sin(postPay * 3.4 + i * 1.2) * 0.18;
                const z = -0.45 - (k % 2) * 0.25;
                return (
                  <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, postPay * 2.8 + i]}>
                    <cylinderGeometry args={[0.28, 0.28, 0.1, 32]} />
                    <meshStandardMaterial map={tex.coin} metalness={0.55} roughness={0.18} />
                  </mesh>
                );
              })}
            </group>
          );
        })()}
      </group>
    </group>
  );
};

// =========================================================================
// BIGGER READABLE 2–3 WORD ANTON CAPTIONS (72px!)
// =========================================================================
const ViralCaptions: React.FC<{ words: WordCue[]; t: number; bg: string }> = ({ words, t, bg }) => {
  const chunks = useMemo(() => {
    const out: WordCue[][] = [];
    let cur: WordCue[] = [];
    for (const w of words) {
      cur.push(w);
      if (cur.length >= 3 || /[.?!,]$/.test(w.w)) {
        out.push(cur);
        cur = [];
      }
    }
    if (cur.length) out.push(cur);
    return out;
  }, [words]);

  const active = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const end = next ? Math.min(next[0].start, c[c.length - 1].end + 0.38) : c[c.length - 1].end + 0.6;
    return t >= c[0].start && t < end;
  });
  if (!active || t > TOTAL_DUR_S - 0.15) return null;

  const isLightBg = bg === CREAM || bg === MINT;
  let actIdx = -1;
  for (let i = 0; i < active.length; i++) {
    if (t >= active[i].start) actIdx = i;
  }

  return (
    <div style={{ position: "absolute", bottom: 108, left: 42, right: 42, display: "flex", justifyContent: "center", alignItems: "center", gap: "0 18px", flexWrap: "wrap", zIndex: 65 }}>
      {active.map((w, i) => {
        const isAct = i === actIdx;
        const clean = w.w.replace(/[,]/g, "").toUpperCase();
        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              fontFamily: ANTON,
              fontSize: 72,
              lineHeight: 1.0,
              letterSpacing: "0.02em",
              color: isAct ? (bg === MINT ? "#FFFFFF" : ORANGE) : isLightBg ? DARK : CREAM,
              background: isAct ? (bg === MINT ? DARK : "rgba(14,22,19,0.94)") : "transparent",
              padding: isAct ? "10px 22px 12px" : "10px 4px 12px",
              borderRadius: 16,
              transform: isAct ? "scale(1.08)" : "scale(1)",
              textShadow: isAct ? "0 10px 24px rgba(0,0,0,0.4)" : isLightBg ? "none" : "0 6px 18px rgba(0,0,0,0.45)",
              whiteSpace: "nowrap",
            }}
          >
            {clean}
          </span>
        );
      })}
    </div>
  );
};

// =========================================================================
// MAIN COMPOSITION (49.17s — 1080×1920 @ 60fps!)
// =========================================================================
export const Top5SkillsV2: React.FC<Top5SkillsV2Props> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const baseScene = SCENES.find((s) => t >= s.start && t < s.end) ?? SCENES[SCENES.length - 1];
  const localT = t - baseScene.start;
  const dur = baseScene.end - baseScene.start;

  // Dynamic climax switch on s10 right at MONETIZE_T (44.96s)!
  const isPayoff = baseScene.id === "s10" && t >= MONETIZE_T;
  const activeBg = isPayoff ? MINT : baseScene.bg;
  const activeKicker = isPayoff ? "PAYOFF 2027" : baseScene.kicker;
  const activeWord = isPayoff ? "MONETIZE IT" : baseScene.word;
  const activeWordColor = isPayoff ? DARK : baseScene.wordColor;
  const activeKickerColor = isPayoff ? FOREST : baseScene.kickerColor;
  const headStart = isPayoff ? MONETIZE_T : baseScene.start;

  const wordIn = sp(frame, fps, headStart, 8.5, 270);
  const headLocal = Math.max(0, t - headStart);
  const whipX = interpolate(headLocal, [0, 0.18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  // Strong camera shake strictly inside 3D ThreeCanvas (ZERO black edge bars!)
  const hitCombine = t >= COMBINE_HIT_T && t < COMBINE_HIT_T + 0.34 ? Math.sin(frame * 3.8) * (0.34 - (t - COMBINE_HIT_T)) * 1.15 : 0;
  const hitStamp = t >= STAMP_HIT_T && t < STAMP_HIT_T + 0.28 ? Math.sin(frame * 3.6) * (0.28 - (t - STAMP_HIT_T)) * 0.9 : 0;
  const hitMonetize = t >= MONETIZE_T && t < MONETIZE_T + 0.38 ? Math.sin(frame * 4.0) * (0.38 - (t - MONETIZE_T)) * 1.25 : 0;
  const hitEntry = localT < 0.24 ? Math.sin(frame * 3.2) * (0.24 - localT) * 0.72 : 0;
  const camShake = hitEntry + hitStamp + hitCombine + hitMonetize;

  const pedBounce = Math.abs(camShake) * 1.15;
  const flashOp =
    Math.max(
      localT < 0.14 ? (0.14 - localT) / 0.14 * 0.28 : 0,
      t >= COMBINE_HIT_T && t < COMBINE_HIT_T + 0.18 ? (0.18 - (t - COMBINE_HIT_T)) / 0.18 * 0.45 : 0,
      t >= MONETIZE_T && t < MONETIZE_T + 0.22 ? (0.22 - (t - MONETIZE_T)) / 0.22 * 0.52 : 0,
    );

  // Delayed CTA plate (ONLY reveals when voice says "Save"!)
  const showPlate = Boolean(baseScene.plateNum && (baseScene.plateFrom === undefined || t >= baseScene.plateFrom));
  const plateStart = baseScene.plateFrom ?? baseScene.start;
  const isSavePlate = baseScene.id === "s10";

  return (
    <AbsoluteFill style={{ background: activeBg, fontFamily: ANTON, overflow: "hidden" }}>
      <Audio src={projectFile("your_3d_project", "work/audio_v2/mix_v2.wav")} />

      {/* Rotating sunburst rays during explosive MONETIZE climax! */}
      {isPayoff && (
        <AbsoluteFill
          style={{
            background:
              "repeating-conic-gradient(from 0deg at 50% 48%, rgba(255,255,255,0.22) 0deg 14deg, transparent 14deg 30deg)",
            transform: `rotate(${(t - MONETIZE_T) * 28}deg) scale(1.6)`,
            opacity: clamp01((t - MONETIZE_T) / 0.2),
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle volumetric studio light beam */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(740px 640px at 50% 45%, rgba(255,255,255,0.22) 0%, transparent 72%), conic-gradient(from 160deg at 50% -10%, transparent 0deg, rgba(255,255,255,0.12) 22deg, transparent 48deg)",
          pointerEvents: "none",
        }}
      />

      {/* Oversized Condensed Anton Kinetic Header (Enlarged readable kicker!) */}
      <div
        style={{
          position: "absolute",
          top: 108,
          left: 28,
          right: 28,
          textAlign: "center",
          transform: `translateX(${whipX * 320}px) scale(${0.84 + 0.16 * wordIn}, ${0.8 + 0.2 * wordIn})`,
          filter: whipX > 0.15 ? `blur(${whipX * 5}px)` : "none",
          zIndex: 45,
        }}
      >
        <div
          style={{
            fontFamily: JAKARTA,
            fontWeight: 800,
            fontSize: 46,
            letterSpacing: "0.12em",
            color: activeKickerColor,
            marginBottom: 8,
            textTransform: "uppercase",
          }}
        >
          {activeKicker}
        </div>
        <div
          style={{
            fontFamily: ANTON,
            fontStyle: baseScene.italic ? "italic" : "normal",
            fontSize: isPayoff ? 156 : baseScene.wordSize ?? 136,
            lineHeight: 0.92,
            letterSpacing: "0.01em",
            color: activeWordColor,
            textShadow: isPayoff ? "0 16px 36px rgba(0,0,0,0.28)" : "0 14px 28px rgba(0,0,0,0.22)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {activeWord}
        </div>
      </div>

      {/* High-Detail 3D Studio Canvas */}
      <div style={{ position: "absolute", top: 296, left: 0, width: 1080, height: 1294, zIndex: 20 }}>
        <ThreeCanvas width={1080} height={1294} camera={{ position: [Math.sin(t * 0.42) * 0.46 + camShake, 1.32 + camShake * 0.45, 6.5], fov: 44 }}>
          <hemisphereLight args={["#FFFFFF", "#334155", 1.32]} />
          <directionalLight position={[4, 8, 9]} intensity={2.75} color="#FFFFFF" />
          <directionalLight position={[-6, 4, 4]} intensity={1.2} color="#E0F2FE" />
          <pointLight position={[0, 1.4, 5.2]} intensity={isPayoff ? 2.4 : 1.7} color={isPayoff ? "#FEF08A" : "#FFFFFF"} />
          <Pedestal ringColor={isPayoff ? GOLD : activeBg === MINT ? FOREST : EMERALD} bounce={pedBounce} />
          <InstancedMotes t={t} color={isPayoff ? GOLD : activeBg === CREAM ? ORANGE : MINT} boost={isPayoff ? 0.85 : Math.abs(camShake)} />
          <HeroObjects scene={baseScene} localT={localT} dur={dur} frame={frame} fps={fps} t={t} />
        </ThreeCanvas>
      </div>

      {/* Upgraded High-Readability Number Plate (Anton 52px + Jakarta 32px!) */}
      {showPlate && (
        <div
          style={{
            position: "absolute",
            bottom: 274,
            left: "50%",
            transform: `translateX(-50%) scale(${sp(frame, fps, plateStart, 8.5, 290)})`,
            display: "flex",
            alignItems: "center",
            gap: 24,
            background: "#FFFFFF",
            border: isSavePlate ? `6px solid ${GOLD}` : `5px solid ${DARK}`,
            borderRadius: 26,
            padding: "18px 38px 18px 20px",
            boxShadow: isSavePlate
              ? "0 24px 52px rgba(0,0,0,0.42), 0 0 42px rgba(245,184,46,0.55)"
              : "0 22px 44px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            zIndex: 55,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 18,
              background: isSavePlate ? GOLD : activeBg === CREAM ? EMERALD : DARK,
              color: isSavePlate ? DARK : "#FFFFFF",
              fontFamily: ANTON,
              fontSize: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {baseScene.plateNum}
          </div>
          <div>
            <div style={{ fontFamily: ANTON, fontSize: 52, color: DARK, letterSpacing: "0.02em", lineHeight: 0.98 }}>
              {baseScene.plateTitle}
            </div>
            <div style={{ fontFamily: JAKARTA, fontSize: 32, fontWeight: 800, color: "#334155", marginTop: 4 }}>
              {baseScene.plateSub}
            </div>
          </div>
        </div>
      )}

      {/* Bigger Viral 2–3 Word Anton Captions (72px) */}
      <ViralCaptions words={words} t={t} bg={activeBg} />

      {/* Impact Flash Pulse on Collisions & Monetize Climax */}
      {flashOp > 0.01 && (
        <AbsoluteFill
          style={{
            background: isPayoff ? `rgba(254, 240, 138, ${flashOp})` : `rgba(255, 255, 255, ${flashOp})`,
            pointerEvents: "none",
            zIndex: 68,
          }}
        />
      )}

      {/* Subtle Vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 50%, transparent 66%, rgba(0,0,0,0.16) 100%)",
          pointerEvents: "none",
          zIndex: 70,
        }}
      />
    </AbsoluteFill>
  );
};
