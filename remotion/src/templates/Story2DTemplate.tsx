import React, { useMemo } from "react";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { projectFile } from "./lib/edl";

const { fontFamily: SERIF } = loadCormorant("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: SERIF_IT } = loadCormorant("italic", { weights: ["500", "600"], subsets: ["latin"] });
const { fontFamily: JAKARTA } = loadJakarta("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

export type WordCue = { w: string; start: number; end: number };
export type PottersLastLampV3Props = { words: WordCue[] };

const TOTAL_S = 37.135;

const GOLD_WORDS = new Set([
  "hundred",
  "unpainted",
  "plain",
  "celebrations",
  "dark",
  "corner",
  "forgotten",
  "quiet",
  "flame",
  "doorstep",
  "empty",
  "glowed",
  "tearful",
  "smile",
  "smallest",
  "darkness",
  "heart",
  "still",
  "seen",
]);

type TransitionKind = "dissolve" | "flame" | "leaf-wipe" | "pillar-wipe" | "cut";

type Shot = {
  id: string;
  file: string;
  blinkFile?: string;
  blinks?: [number, number][];
  start: number;
  end: number;
  transIn: TransitionKind;
  camFrom: [number, number, number];
  camTo: [number, number, number];
  mood: "golden" | "warm" | "indigo" | "candle" | "finale";
  wheelSheen?: { x: number; y: number; rx: number; ry: number };
  flame?: { x: number; y: number; s: number };
  smokeAt?: { x: number; y: number; s: number };
  sunbeams?: boolean;
  leavesFg?: boolean;
  petals?: boolean;
  windowGlow?: { x: number; y: number; r: number };
  origin?: string;
};

// Snappy, gripping 14-cut edit tightly locked to the 37.135s filmy VO!
const SHOTS: Shot[] = [
  { id: "c01_ecu", file: "s01_ecu_wheel.jpg", start: 0.0, end: 2.8, transIn: "cut", camFrom: [1.06, 0, -2.0], camTo: [1.15, 0, 1.5], mood: "golden", wheelSheen: { x: 46, y: 78, rx: 380, ry: 120 }, sunbeams: true, leavesFg: true },
  { id: "c02_rows", file: "s01_ecu_wheel.jpg", start: 2.8, end: 4.5, transIn: "dissolve", camFrom: [1.55, -14, 16], camTo: [1.42, -6, 12], mood: "golden", sunbeams: true, petals: true },
  { id: "c03_plain", file: "s01_ecu_wheel.jpg", start: 4.5, end: 6.45, transIn: "dissolve", camFrom: [1.32, -2, -5], camTo: [1.47, -4, -7], mood: "golden", wheelSheen: { x: 52, y: 66, rx: 300, ry: 95 } },
  { id: "c04_wheel", file: "s02_wheel.jpg", start: 6.45, end: 8.3, transIn: "leaf-wipe", camFrom: [1.05, 1.5, 0], camTo: [1.13, -1.5, 1.0], mood: "golden", wheelSheen: { x: 56, y: 69, rx: 220, ry: 68 }, sunbeams: true, leavesFg: true },
  { id: "c05_meera", file: "s02_meera_cu.jpg", start: 8.3, end: 12.25, transIn: "cut", camFrom: [1.04, -0.5, 0], camTo: [1.14, -1.5, -1.0], mood: "golden", sunbeams: true },
  { id: "c06_smile", file: "s03_smile.jpg", blinkFile: "s03_blink.jpg", blinks: [[13.0, 13.38]], start: 12.25, end: 14.3, transIn: "flame", camFrom: [1.04, 0, 0.5], camTo: [1.11, 0, -0.8], mood: "warm", flame: { x: 66, y: 72, s: 0.9 }, smokeAt: { x: 66, y: 69, s: 0.85 }, petals: true },
  { id: "c07_raghav_cu", file: "s03_smile.jpg", blinkFile: "s03_blink.jpg", blinks: [[15.18, 15.52]], start: 14.3, end: 16.5, transIn: "dissolve", camFrom: [1.28, 8, 5], camTo: [1.38, 10, 4], mood: "warm", flame: { x: 70, y: 78, s: 1.0 }, smokeAt: { x: 70, y: 74, s: 0.95 } },
  { id: "c08_corner", file: "s04_corner.jpg", start: 16.5, end: 20.38, transIn: "flame", camFrom: [1.04, 0, 0], camTo: [1.18, 4.5, -2.5], mood: "indigo", smokeAt: { x: 35, y: 78, s: 1.2 } },
  { id: "c09_ghats", file: "s05_ghats.jpg", start: 20.38, end: 23.22, transIn: "pillar-wipe", camFrom: [1.05, -1.5, 1.5], camTo: [1.13, 1.5, -1.0], mood: "candle", flame: { x: 38, y: 56, s: 0.85 }, smokeAt: { x: 38, y: 52, s: 0.7 }, petals: true },
  { id: "c10_flame_macro", file: "s05_ghats.jpg", start: 23.22, end: 25.88, transIn: "cut", origin: "38% 58%", camFrom: [1.85, 0, 0], camTo: [2.12, 0, 0], mood: "candle", flame: { x: 38, y: 62, s: 1.45 }, smokeAt: { x: 38, y: 56, s: 1.1 } },
  { id: "c11_doorstep", file: "s06_doorstep.jpg", start: 25.88, end: 28.28, transIn: "flame", camFrom: [1.06, 0, -0.5], camTo: [1.16, 0, 2.0], mood: "candle", flame: { x: 57, y: 71.5, s: 1.05 }, smokeAt: { x: 57, y: 66, s: 1.0 } },
  { id: "c12_window", file: "s06b_window.jpg", blinkFile: "s06b_blink.jpg", blinks: [[29.32, 30.02]], start: 28.28, end: 30.6, transIn: "cut", camFrom: [1.04, 0, 0.5], camTo: [1.14, 0, -1.5], mood: "warm", windowGlow: { x: 50, y: 52, r: 410 } },
  { id: "c13_ledge", file: "s07_finale.jpg", start: 30.6, end: 33.3, transIn: "flame", camFrom: [1.38, -8, -11], camTo: [1.26, -5, -8], mood: "finale", flame: { x: 45, y: 88, s: 1.15 }, smokeAt: { x: 45, y: 84, s: 0.85 }, petals: true },
  { id: "c14_finale", file: "s07_finale.jpg", start: 33.3, end: TOTAL_S, transIn: "dissolve", camFrom: [1.16, 0, 2.2], camTo: [1.03, 0, -1.5], mood: "finale", flame: { x: 45, y: 88, s: 1.0 }, smokeAt: { x: 45, y: 84, s: 0.8 }, petals: true },
];

const AnimatedDiyaFlame: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const pulse = 0.84 + 0.16 * Math.sin(t * 9.5) + 0.08 * Math.sin(t * 17.3);
  const driftX = Math.sin(t * 6.2) * 4;
  const driftY = Math.cos(t * 7.8) * 3;
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px))`, pointerEvents: "none" }}>
      <div
        style={{
          width: 440 * s * pulse,
          height: 440 * s * pulse,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,232,158,0.44) 0%, rgba(255,156,48,0.22) 32%, rgba(255,112,24,0.08) 58%, transparent 76%)",
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

const SmokeRibbon: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => {
  const wave1 = Math.sin(t * 1.3) * 20;
  const wave2 = Math.cos(t * 1.0) * 26;
  return (
    <svg width={180 * s} height={260 * s} viewBox="0 0 180 260" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -95%)", pointerEvents: "none", filter: "blur(12px)", opacity: 0.14 }}>
      <path d={`M90 250 C${90 + wave1} 185, ${90 - wave2} 115, ${90 + wave1 * 0.8} 45 C${90 + wave2 * 0.5} 20, ${90 - wave1} 8, ${90} 0`} stroke="rgba(255,232,196,0.9)" strokeWidth={22} strokeLinecap="round" fill="none" />
    </svg>
  );
};

const WheelSheen: React.FC<{ x: number; y: number; rx: number; ry: number; t: number }> = ({ x, y, rx, ry, t }) => (
  <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: rx * 2, height: ry * 2, transform: "translate(-50%, -50%)", borderRadius: "50%", background: `conic-gradient(from ${(t * 320) % 360}deg, transparent 0deg, rgba(255,224,166,0.22) 28deg, transparent 70deg, rgba(255,214,140,0.16) 195deg, transparent 240deg)`, mixBlendMode: "screen", pointerEvents: "none" }} />
);

const ForegroundLeaves: React.FC<{ t: number }> = ({ t }) => (
  <svg width="420" height="320" viewBox="0 0 420 320" style={{ position: "absolute", top: -28, left: -24, transform: `rotate(${Math.sin(t * 1.0) * 3.0}deg)`, transformOrigin: "0% 0%", opacity: 0.42, filter: "blur(2.5px)", pointerEvents: "none" }}>
    <path d="M0 10 Q140 60 280 18" stroke="#2D1E10" strokeWidth="10" fill="none" />
    {[[60, 32, -28], [105, 52, 24], [152, 42, -32], [195, 62, 26], [240, 36, -22], [28, 76, 40], [82, 92, 52]].map(([cx, cy, r], i) => (
      <ellipse key={i} cx={cx} cy={cy} rx="38" ry="12" fill="#2A2B14" transform={`rotate(${r} ${cx} ${cy})`} />
    ))}
  </svg>
);

const Sunbeams: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(128deg, rgba(255,214,132,0.22) 8%, transparent 28%, rgba(255,204,112,0.16) 44%, transparent 62%)", opacity: 0.72 + 0.28 * Math.sin(t * 0.8), transform: `translateX(${Math.sin(t * 0.32) * 18}px)` }} />
);

const FloatingEmbers: React.FC<{ t: number; intensity?: number; color?: string }> = ({ t, intensity = 1, color = "#FFD27D" }) => {
  const dots = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: ((i * 73.1 + 19) % 94) + 3, y0: (i * 41.7) % 100, sz: 4 + (i % 5) * 2.4, spd: 3.0 + (i % 4) * 1.4, sway: 1.8 + (i % 3) * 1.2, phase: i * 1.17, op: 0.22 + (i % 4) * 0.14 })), []);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {dots.map((d, i) => {
        const y = (((d.y0 - t * d.spd) % 112) + 112) % 112 - 6;
        const x = d.x + Math.sin(t * 1.1 + d.phase) * d.sway;
        const fl = 0.55 + 0.45 * Math.sin(t * 3.4 + d.phase * 2);
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: d.sz, height: d.sz, borderRadius: "50%", background: color, opacity: d.op * fl * intensity, boxShadow: `0 0 ${d.sz * 3}px ${color}` }} />;
      })}
    </AbsoluteFill>
  );
};

const MarigoldPetals: React.FC<{ t: number }> = ({ t }) => {
  const petals = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ x0: ((i * 89 + 11) % 96) + 2, y0: (i * 53) % 100, spd: 5.5 + (i % 4) * 1.6, drift: 4.0 + (i % 3) * 2.0, sz: 12 + (i % 4) * 4, rotSpd: (i % 2 === 0 ? 1 : -1) * (32 + (i % 3) * 16), phase: i * 1.7, hue: i % 3 === 0 ? "#F59E0B" : i % 3 === 1 ? "#EA580C" : "#FBBF24" })), []);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {petals.map((p, i) => {
        const y = ((p.y0 + t * p.spd) % 118) - 9;
        const x = p.x0 + Math.sin(t * 1.0 + p.phase) * p.drift;
        return <div key={i} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: p.sz, height: p.sz * 0.56, background: p.hue, borderRadius: "60% 20% 60% 20%", opacity: 0.58, transform: `rotate(${t * p.rotSpd + i * 35}deg) rotateY(${Math.sin(t * 2.2 + p.phase) * 55}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};

const CinematicTransitions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {SHOTS.map((shot) => {
      const dt = t - shot.start;
      if (shot.transIn === "flame" && dt > -0.26 && dt < 0.34) {
        const e = Math.max(0, 1 - Math.abs((dt - 0.02) / 0.30)) ** 1.6;
        return <AbsoluteFill key={`tr-${shot.id}`} style={{ pointerEvents: "none", background: `radial-gradient(ellipse at 50% 58%, rgba(255,244,196,${e * 0.9}) 0%, rgba(255,168,52,${e * 0.62}) 42%, rgba(168,62,10,${e * 0.32}) 78%, transparent 100%)`, mixBlendMode: "screen", zIndex: 42 }} />;
      }
      if (shot.transIn === "leaf-wipe" && dt > -0.22 && dt < 0.30) {
        const prog = interpolate(dt, [-0.22, 0.30], [-120, 120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <div key={`tr-${shot.id}`} style={{ position: "absolute", top: -40, bottom: -40, width: 440, left: `${prog}%`, background: "linear-gradient(90deg, transparent 0%, rgba(38,44,18,0.92) 32%, rgba(24,28,12,0.95) 62%, transparent 100%)", filter: "blur(18px)", zIndex: 44, pointerEvents: "none" }} />;
      }
      if (shot.transIn === "pillar-wipe" && dt > -0.22 && dt < 0.28) {
        const prog = interpolate(dt, [-0.22, 0.28], [120, -120], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return <div key={`tr-${shot.id}`} style={{ position: "absolute", top: -40, bottom: -40, width: 400, left: `${prog}%`, background: "linear-gradient(90deg, transparent 0%, rgba(24,18,22,0.94) 30%, rgba(16,12,18,0.98) 65%, transparent 100%)", filter: "blur(16px)", zIndex: 44, pointerEvents: "none" }} />;
      }
      return null;
    })}
  </>
);

const StoryCaptionsV3: React.FC<{ words: WordCue[]; t: number }> = ({ words, t }) => {
  const chunks = useMemo(() => {
    const out: WordCue[][] = [];
    let cur: WordCue[] = [];
    for (const w of words) {
      cur.push(w);
      if (cur.length >= 6 || /[.?!—]$/.test(w.w)) {
        out.push(cur);
        cur = [];
      }
    }
    if (cur.length) out.push(cur);
    return out;
  }, [words]);

  const active = chunks.find((c, i) => {
    const next = chunks[i + 1];
    const end = next ? Math.min(next[0].start, c[c.length - 1].end + 0.36) : c[c.length - 1].end + 0.55;
    return t >= c[0].start - 0.05 && t < end;
  });

  if (!active || t > 35.45) return null;

  const op = interpolate(t - active[0].start, [-0.05, 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", bottom: 138, left: 68, right: 68, textAlign: "center", zIndex: 62, opacity: op }}>
      {active.map((w, i) => {
        const clean = w.w.toLowerCase().replace(/[^a-z]/g, "");
        const isGold = GOLD_WORDS.has(clean);
        const spoken = t >= w.start - 0.03;
        return (
          <span
            key={`${w.start}-${i}`}
            style={{
              fontFamily: SERIF,
              fontSize: 56,
              fontWeight: isGold ? 700 : 600,
              lineHeight: 1.18,
              color: !spoken ? "rgba(255,244,222,0.5)" : isGold ? "#FFD27A" : "#FFF8EC",
              textShadow: isGold && spoken ? "0 3px 16px rgba(0,0,0,0.92), 0 0 22px rgba(255,180,65,0.65)" : "0 3px 18px rgba(0,0,0,0.95), 0 1px 4px rgba(0,0,0,0.9)",
              marginRight: 13,
              display: "inline-block",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const PottersLastLampV3: React.FC<PottersLastLampV3Props> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const titleOp = interpolate(t, [0.06, 0.45, 1.95, 2.55], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endOp = interpolate(t, [34.7, 35.35, 36.55, TOTAL_S], [0, 1, 1, 0.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const masterFadeIn = interpolate(t, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const masterFadeOut = interpolate(t, [TOTAL_S - 0.65, TOTAL_S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#140B07", overflow: "hidden" }}>
      <Audio src={projectFile("your_story_project", "work/audio_v3/mix_v3.wav")} />

      {SHOTS.map((shot, idx) => {
        const pre = shot.transIn === "dissolve" ? 0.4 : 0.0;
        const nextShot = SHOTS[idx + 1];
        const post = nextShot && nextShot.transIn === "dissolve" ? 0.4 : 0.0;
        if (t < shot.start - pre || t > shot.end + post) return null;

        const p = Math.max(0, Math.min(1, (t - shot.start) / (shot.end - shot.start)));
        const eased = Easing.inOut(Easing.sin)(p);
        const fadeIn = pre > 0 ? interpolate(t, [shot.start - pre, shot.start + 0.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
        const fadeOut = post > 0 ? interpolate(t, [shot.end - 0.1, shot.end + post], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
        const sc = interpolate(eased, [0, 1], [shot.camFrom[0], shot.camTo[0]]);
        const tx = interpolate(eased, [0, 1], [shot.camFrom[1], shot.camTo[1]]);
        const ty = interpolate(eased, [0, 1], [shot.camFrom[2], shot.camTo[2]]);
        const tf = `scale(${sc}) translate(${tx + Math.sin(t * 0.5 + idx) * 0.35}%, ${ty + Math.cos(t * 0.42 + idx) * 0.3}%)`;

        let blinkMix = 0;
        if (shot.blinkFile && shot.blinks) {
          for (const [b0, b1] of shot.blinks) {
            if (t >= b0 && t <= b1) blinkMix = interpolate(t, [b0, b0 + 0.06, b1 - 0.06, b1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          }
        }
        const flicker = 0.8 + 0.2 * Math.sin(t * 11.4 + idx) + 0.1 * Math.sin(t * 19.7);

        return (
          <AbsoluteFill key={shot.id} style={{ opacity: Math.min(fadeIn, fadeOut), overflow: "hidden" }}>
            <Img src={projectFile("your_story_project", `work/art/${shot.file}`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transformOrigin: shot.origin ?? "50% 50%", transform: tf }} />
            {shot.blinkFile && blinkMix > 0.01 && <Img src={projectFile("your_story_project", `work/art/${shot.blinkFile}`)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transformOrigin: shot.origin ?? "50% 50%", transform: tf, opacity: blinkMix }} />}
            <AbsoluteFill style={{ background: shot.mood === "indigo" ? "radial-gradient(ellipse at 50% 45%, rgba(255,190,110,0.05) 0%, rgba(12,18,46,0.34) 100%)" : shot.mood === "candle" || shot.mood === "finale" ? "radial-gradient(ellipse at 50% 55%, rgba(255,180,82,0.09) 0%, rgba(16,10,24,0.26) 100%)" : "radial-gradient(ellipse at 50% 42%, rgba(255,214,142,0.10) 0%, rgba(44,24,10,0.16) 100%)", pointerEvents: "none" }} />
            {shot.wheelSheen && <WheelSheen {...shot.wheelSheen} t={t} />}
            {shot.sunbeams && <Sunbeams t={t} />}
            {shot.smokeAt && <SmokeRibbon {...shot.smokeAt} t={t + idx * 1.3} />}
            {shot.flame && <AnimatedDiyaFlame {...shot.flame} t={t + idx * 0.7} />}
            {shot.windowGlow && <div style={{ position: "absolute", left: `${shot.windowGlow.x}%`, top: `${shot.windowGlow.y}%`, width: shot.windowGlow.r * 2, height: shot.windowGlow.r * 2, transform: "translate(-50%, -50%)", borderRadius: "50%", background: `radial-gradient(circle, rgba(255,220,145,${0.26 * flicker}) 0%, rgba(255,160,65,0.1) 48%, transparent 74%)`, mixBlendMode: "screen", pointerEvents: "none" }} />}
            {shot.petals && <MarigoldPetals t={t + idx * 2.1} />}
            <FloatingEmbers t={t + idx * 1.6} intensity={shot.mood === "indigo" ? 0.42 : shot.mood === "finale" ? 1.35 : 0.85} color={shot.mood === "indigo" ? "#C7D2FE" : "#FFD584"} />
            {shot.leavesFg && <ForegroundLeaves t={t} />}
          </AbsoluteFill>
        );
      })}

      <CinematicTransitions t={t} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(16,9,5,0.22) 0%, transparent 18%, transparent 70%, rgba(12,7,4,0.72) 100%)", pointerEvents: "none", zIndex: 48 }} />

      {titleOp > 0.01 && (
        <div style={{ position: "absolute", top: 96, left: 56, right: 56, textAlign: "center", opacity: titleOp, zIndex: 56, transform: `translateY(${(1 - titleOp) * 14}px)` }}>
          <div style={{ fontFamily: JAKARTA, fontSize: 25, fontWeight: 600, letterSpacing: "0.28em", color: "#FCD385", textTransform: "uppercase", marginBottom: 14, textShadow: "0 4px 18px rgba(0,0,0,0.8)" }}>An Illustrated Tale</div>
          <div style={{ fontFamily: SERIF, fontSize: 94, fontWeight: 700, lineHeight: 0.96, color: "#FFF7E8", textShadow: "0 8px 34px rgba(0,0,0,0.85), 0 0 42px rgba(255,190,85,0.4)" }}>The Potter&apos;s<br />Last Lamp</div>
        </div>
      )}

      <StoryCaptionsV3 words={words} t={t} />

      {endOp > 0.01 && (
        <div style={{ position: "absolute", top: 244, left: 72, right: 72, textAlign: "center", opacity: endOp, zIndex: 58 }}>
          <div style={{ fontFamily: SERIF_IT, fontSize: 56, fontWeight: 600, lineHeight: 1.24, color: "#FFF3D8", textShadow: "0 6px 26px rgba(0,0,0,0.88), 0 0 36px rgba(255,190,85,0.42)" }}>&ldquo;The smallest lamp reminds<br />a heart it is still seen.&rdquo;</div>
          <div style={{ marginTop: 22, fontFamily: JAKARTA, fontSize: 23, fontWeight: 600, letterSpacing: "0.24em", color: "#FCD385", textTransform: "uppercase", textShadow: "0 4px 16px rgba(0,0,0,0.75)" }}>The Potter&apos;s Last Lamp</div>
        </div>
      )}

      <AbsoluteFill style={{ background: "#140B07", opacity: 1 - Math.min(masterFadeIn, masterFadeOut), pointerEvents: "none", zIndex: 80 }} />
    </AbsoluteFill>
  );
};
