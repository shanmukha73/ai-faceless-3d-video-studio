import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "./motion/theme";

type SceneDef = {
  id: number;
  from: number;
  to: number;
  kicker: string;
  title: string;
  accent: string;
  caption: string;
  stat?: { value: string; label: string };
};

const SCENES: SceneDef[] = [
  {
    id: 0,
    from: 0,
    to: 8,
    kicker: "2026 AI RECAP",
    title: "THE YEAR AI GOT THE KEYS",
    accent: "#38BDF8",
    caption: "In 2026, AI stopped waiting for prompts and started running 24-hour autonomous agents.",
  },
  {
    id: 1,
    from: 8,
    to: 18,
    kicker: "01 // BREAKTHROUGH",
    title: "CHATBOTS → 24/7 AGENTS",
    accent: "#818CF8",
    caption: "Persistent agents wrote code, processed live video, and ran workflows overnight with zero sleep.",
    stat: { value: "24 HR", label: "AUTONOMOUS RUNS" },
  },
  {
    id: 2,
    from: 18,
    to: 30,
    kicker: "02 // BANK & CYBER BREACHES",
    title: "DEEPFAKE HEISTS HIT BANKS",
    accent: "#EF4444",
    caption: "Cloned executive voices moved €95M in fraud, while AI compressed exploit windows from days to minutes.",
    stat: { value: "€95M", label: "SINGLE VOICE FRAUD" },
  },
  {
    id: 3,
    from: 30,
    to: 41,
    kicker: "03 // BACKLASH & RISK",
    title: "NOT SAFE FOR EVERYONE",
    accent: "#F59E0B",
    caption: "A $1B privacy settlement, leaked KYC data, and surging deepfakes pushed public trust to a breaking point.",
    stat: { value: "$1B", label: "PRIVACY SETTLEMENT" },
  },
  {
    id: 4,
    from: 41,
    to: 53,
    kicker: "04 // 2027 OUTLOOK",
    title: "GROWTH MEETS GUARDRAILS",
    accent: "#22C55E",
    caption: "2027 brings world models and agent swarms — alongside federal oversight, liability rules, and agent IDs.",
    stat: { value: "2027", label: "REGULATION & SCALE" },
  },
  {
    id: 5,
    from: 53,
    to: 60,
    kicker: "THE BOTTOM LINE",
    title: "READY FOR 2027?",
    accent: "#38BDF8",
    caption: "The tech is unstoppable. The real question is whether our security and laws catch up in time.",
  },
];

/* ------------------------------------------------------------------ 3D Sub-scenes */

const CoreHookScene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const pop = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 110 } });
  const rot = localFrame * 0.018;
  return (
    <group rotation={[0.25, rot, 0]} scale={Math.max(0.01, pop)}>
      <mesh>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.45} wireframe />
      </mesh>
      <mesh scale={0.68}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial color="#0EA5E9" emissive="#38BDF8" emissiveIntensity={0.9} roughness={0.15} metalness={0.6} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + localFrame * 0.025;
        return (
          <mesh key={i} position={[Math.cos(a) * 2.55, Math.sin(a * 1.5) * 0.55, Math.sin(a) * 2.55]} rotation={[a, a * 0.7, 0]}>
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial color="#818CF8" emissive="#818CF8" emissiveIntensity={0.7} metalness={0.6} roughness={0.2} />
          </mesh>
        );
      })}
    </group>
  );
};

const AgentsPipelineScene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const heights = [1.0, 1.9, 2.9];
  const colors = ["#38BDF8", "#818CF8", "#A78BFA"];
  const rotY = interpolate(localFrame, [0, 300], [-0.4, 0.35]);
  return (
    <group rotation={[0.22, rotY, 0]} position={[0, -0.75, 0]}>
      {heights.map((h, i) => {
        const p = spring({ frame: localFrame - i * 16, fps, config: { damping: 14, stiffness: 120 } });
        const curH = Math.max(0.05, h * p);
        return (
          <group key={i} position={[(i - 1) * 2.25, curH / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.25, curH, 1.25]} />
              <meshStandardMaterial color={colors[i]} emissive={colors[i]} emissiveIntensity={0.32} metalness={0.5} roughness={0.25} />
            </mesh>
            <mesh position={[0, curH / 2 + 0.12, 0]}>
              <boxGeometry args={[1.38, 0.12, 1.38]} />
              <meshStandardMaterial color="#FFFFFF" emissive={colors[i]} emissiveIntensity={0.85} />
            </mesh>
          </group>
        );
      })}
      {/* Animated glowing data pulse */}
      <mesh position={[interpolate((localFrame % 90) / 90, [0, 1], [-2.5, 2.5]), 1.65, 0.9]}>
        <sphereGeometry args={[0.18, 20, 20]} />
        <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
};

const BankBreachScene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const pop = spring({ frame: localFrame, fps, config: { damping: 13, stiffness: 140 } });
  const shake = Math.sin(localFrame * 0.8) * 0.04;
  return (
    <group position={[shake, 0, 0]} rotation={[0.2, localFrame * 0.012, 0]} scale={Math.max(0.01, pop)}>
      {/* Vault cube */}
      <mesh>
        <boxGeometry args={[2.1, 2.1, 2.1]} />
        <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Red alert breach ring */}
      <mesh rotation={[Math.PI / 2, 0, localFrame * 0.04]}>
        <torusGeometry args={[1.95, 0.07, 16, 64]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={1.1} />
      </mesh>
      {/* Attacking red glitch shards */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 - localFrame * 0.045;
        const r = 2.6 + Math.sin(localFrame * 0.1 + i) * 0.35;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.cos(a * 2 + i) * 0.75, Math.sin(a) * r]} rotation={[a, a, 0]}>
            <tetrahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.95} />
          </mesh>
        );
      })}
    </group>
  );
};

const RiskMonolithsScene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const rot = interpolate(localFrame, [0, 330], [-0.35, 0.35]);
  return (
    <group rotation={[0.18, rot, 0]} position={[0, -0.5, 0]}>
      {[0, 1, 2, 3].map((i) => {
        const p = spring({ frame: localFrame - i * 12, fps, config: { damping: 14, stiffness: 120 } });
        const x = (i - 1.5) * 1.75;
        const z = Math.abs(i - 1.5) * -0.55;
        const h = 1.6 + (i % 2) * 0.9;
        return (
          <mesh key={i} position={[x, (h * p) / 2, z]} rotation={[0, 0, Math.sin(localFrame * 0.04 + i) * 0.06]}>
            <boxGeometry args={[1.05, Math.max(0.05, h * p), 0.48]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#F59E0B" : "#D97706"}
              emissive="#F59E0B"
              emissiveIntensity={0.35}
              metalness={0.45}
              roughness={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const Outlook2027Scene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const bars = [
    { h: 1.2, c: "#38BDF8" },
    { h: 1.9, c: "#38BDF8" },
    { h: 2.6, c: "#22C55E" },
    { h: 3.3, c: "#22C55E" },
    { h: 2.1, c: "#818CF8" },
  ];
  const rot = interpolate(localFrame, [0, 360], [-0.42, 0.3]);
  return (
    <group rotation={[0.2, rot, 0]} position={[0, -0.9, 0]}>
      {bars.map((b, i) => {
        const p = spring({ frame: localFrame - i * 10, fps, config: { damping: 13, stiffness: 115 } });
        const curH = Math.max(0.05, b.h * p);
        return (
          <mesh key={i} position={[(i - 2) * 1.25, curH / 2, 0]}>
            <boxGeometry args={[0.85, curH, 0.85]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={0.4} metalness={0.55} roughness={0.22} />
          </mesh>
        );
      })}
    </group>
  );
};

const ShieldOutroScene: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const p = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 100 } });
  return (
    <group rotation={[0.2, localFrame * 0.02, 0]} scale={Math.max(0.01, p)}>
      <mesh>
        <sphereGeometry args={[0.95, 32, 32]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.8} roughness={0.2} metalness={0.6} />
      </mesh>
      <mesh rotation={[0.4, localFrame * -0.015, 0.2]}>
        <dodecahedronGeometry args={[1.95, 0]} />
        <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={0.5} wireframe />
      </mesh>
    </group>
  );
};

/* ------------------------------------------------------------------ Main Composition */

export const AIRecap2026: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;

  const scene = SCENES.find((s) => t >= s.from && t < s.to) ?? SCENES[SCENES.length - 1];
  const localFrame = Math.max(0, frame - Math.round(scene.from * fps));
  const durFrames = Math.round((scene.to - scene.from) * fps);

  const inP = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 180 } });
  const outP = interpolate(localFrame, [durFrames - 12, durFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const uiOpacity = Math.min(1, inP * 1.4) * outP;
  const progress = Math.min(1, t / 60);

  return (
    <AbsoluteFill style={{ background: "#0A0A0C", fontFamily: theme.font, overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height} camera={{ position: [0, 1.35, 9.0], fov: 44 }}>
        <color attach="background" args={["#0A0A0C"]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 6]} intensity={2.2} color="#FFFFFF" />
        <pointLight position={[-4, 2, 4]} intensity={2.0} color={scene.accent} />
        <group position={[0, -0.35, 0]} scale={0.76}>
          <gridHelper args={[24, 24, "#27272A", "#141418"]} position={[0, -1.85, 0]} />

          {scene.id === 0 ? <CoreHookScene localFrame={localFrame} fps={fps} /> : null}
          {scene.id === 1 ? <AgentsPipelineScene localFrame={localFrame} fps={fps} /> : null}
          {scene.id === 2 ? <BankBreachScene localFrame={localFrame} fps={fps} /> : null}
          {scene.id === 3 ? <RiskMonolithsScene localFrame={localFrame} fps={fps} /> : null}
          {scene.id === 4 ? <Outlook2027Scene localFrame={localFrame} fps={fps} /> : null}
          {scene.id === 5 ? <ShieldOutroScene localFrame={localFrame} fps={fps} /> : null}
        </group>
      </ThreeCanvas>

      {/* Top headline */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 80,
          right: 80,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          opacity: uiOpacity,
          transform: `translateY(${(1 - inP) * -22}px)`,
        }}
      >
        <div
          style={{
            fontFamily: theme.mono,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "0.2em",
            color: scene.accent,
            textTransform: "uppercase",
          }}
        >
          {scene.kicker}
        </div>
        <div
          style={{
            fontSize: 70,
            fontWeight: 900,
            letterSpacing: "-0.035em",
            color: "#F8FAFC",
            textAlign: "center",
            textShadow: "0 6px 28px rgba(0,0,0,0.65)",
          }}
        >
          {scene.title}
        </div>
      </div>

      {/* Stat pill (top-right) */}
      {scene.stat ? (
        <div
          style={{
            position: "absolute",
            right: 84,
            bottom: 185,
            padding: "18px 30px",
            borderRadius: 20,
            background: "rgba(15, 16, 20, 0.85)",
            border: `2px solid ${scene.accent}`,
            boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            opacity: uiOpacity,
            transform: `translateX(${(1 - inP) * 32}px)`,
          }}
        >
          <span style={{ fontSize: 54, fontWeight: 900, color: scene.accent, lineHeight: 1.0 }}>{scene.stat.value}</span>
          <span style={{ fontFamily: theme.mono, fontSize: 16, fontWeight: 700, color: theme.muted, letterSpacing: "0.14em", marginTop: 4 }}>
            {scene.stat.label}
          </span>
        </div>
      ) : null}

      {/* Bottom caption bar */}
      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 58,
          display: "flex",
          justifyContent: "center",
          opacity: uiOpacity,
        }}
      >
        <div
          style={{
            padding: "16px 34px",
            borderRadius: 18,
            background: "rgba(10, 10, 12, 0.84)",
            border: "1px solid rgba(255,255,255,0.12)",
            fontSize: 30,
            fontWeight: 600,
            color: "#F8FAFC",
            textAlign: "center",
            lineHeight: 1.3,
            boxShadow: "0 16px 40px rgba(0,0,0,0.55)",
          }}
        >
          {scene.caption}
        </div>
      </div>

      {/* Subtle global progress bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "rgba(255,255,255,0.08)" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, background: scene.accent }} />
      </div>
    </AbsoluteFill>
  );
};
