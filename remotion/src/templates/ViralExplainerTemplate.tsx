import React, { useMemo } from "react";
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
import { projectFile } from "./lib/edl";
import { ACCENT, ACCENT2, theme } from "./motion/theme";

export type WordCue = {
  w: string;
  start: number;
  end: number;
  src_i?: number;
};

export type AIHiringHumansV3Props = {
  words: WordCue[];
};

const BG = "#0A0A0D";
const CARD_BG = "rgba(18, 20, 26, 0.96)";
const BORDER = "rgba(255, 255, 255, 0.13)";
const ORANGE = "#E07A52";
const ORANGE_DARK = "#B55331";
const ORANGE_LIGHT = "#F29D74";
const BLUE = ACCENT; // #38BDF8
const INDIGO = ACCENT2; // #818CF8
const GREEN = "#22C55E";
const RED = "#EF4444";
const AMBER = "#F59E0B";
const PURPLE = "#A855F7";

const sp = (frame: number, fps: number, startSec: number, damping = 16, stiffness = 210) =>
  spring({
    frame: frame - Math.round(startSec * fps),
    fps,
    config: { damping, stiffness, mass: 0.72 },
  });

const prog = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

// --- Chunky 3D-shaded Orange Mascot Bot (matching reference video silhouette) ---
const MascotBot: React.FC<{
  size?: number;
  style?: React.CSSProperties;
  mood?: "happy" | "shock" | "work" | "wave";
  tilt?: number;
}> = ({ size = 180, style, mood = "happy", tilt = 0 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 10 + tilt) * 4;
  return (
    <svg
      width={size}
      height={size * 0.86}
      viewBox="0 0 180 155"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.55))",
        transform: `translateY(${bob}px) rotate(${tilt}deg)`,
        ...style,
      }}
    >
      {/* Legs */}
      <rect x="34" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="66" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="98" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      <rect x="130" y="122" width="22" height="24" rx="7" fill={ORANGE_DARK} />
      {/* Side ears / arms */}
      <rect x="6" y="54" width="24" height="36" rx="8" fill={ORANGE_DARK} />
      <rect x="150" y="54" width="24" height="36" rx="8" fill={ORANGE_DARK} />
      {/* Top horns / antennae */}
      <rect x="36" y="6" width="20" height="22" rx="6" fill={ORANGE_LIGHT} />
      <rect x="124" y="6" width="20" height="22" rx="6" fill={ORANGE_LIGHT} />
      {/* Body block */}
      <rect x="22" y="22" width="136" height="106" rx="22" fill={ORANGE} />
      {/* Top highlight bevel */}
      <rect x="30" y="28" width="120" height="24" rx="12" fill={ORANGE_LIGHT} opacity="0.48" />
      {/* Bottom shadow bevel */}
      <rect x="22" y="100" width="136" height="28" rx="16" fill={ORANGE_DARK} opacity="0.42" />
      {/* Eyes */}
      {mood === "happy" || mood === "wave" ? (
        <>
          <rect x="52" y="58" width="20" height="26" rx="10" fill="#181210" />
          <rect x="108" y="58" width="20" height="26" rx="10" fill="#181210" />
          <circle cx="58" cy="65" r="4" fill="#FFF" opacity="0.7" />
          <circle cx="114" cy="65" r="4" fill="#FFF" opacity="0.7" />
        </>
      ) : mood === "shock" ? (
        <>
          <circle cx="62" cy="70" r="14" fill="#181210" />
          <circle cx="118" cy="70" r="14" fill="#181210" />
          <circle cx="62" cy="70" r="5" fill={RED} />
          <circle cx="118" cy="70" r="5" fill={RED} />
        </>
      ) : (
        <>
          <rect x="48" y="64" width="26" height="12" rx="6" fill="#181210" />
          <rect x="106" y="64" width="26" height="12" rx="6" fill="#181210" />
        </>
      )}
      {/* Mouth */}
      {mood === "shock" ? (
        <rect x="78" y="92" width="24" height="16" rx="8" fill="#181210" />
      ) : (
        <path
          d="M 74 96 Q 90 108 106 96"
          stroke="#181210"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
};

// --- Crisp Inline SVG Icons (big, clean, high-contrast) ---
const IconSvg: React.FC<{ name: string; size?: number; color?: string }> = ({
  name,
  size = 56,
  color = "#FFF",
}) => {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (name) {
    case "code":
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="3" y="11" width="18" height="11" rx="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case "box":
      return (
        <svg {...common}>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
      );
    case "store":
      return (
        <svg {...common}>
          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
          <path d="M2 7h20" />
        </svg>
      );
    case "camera":
      return (
        <svg {...common}>
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "dollar":
      return (
        <svg {...common}>
          <line x1="12" y1="2" x2="12" y2="22" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "db":
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14a9 3 0 0 0 18 0V5" />
          <path d="M3 12a9 3 0 0 0 18 0" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
  }
};

// --- Top-Center Figma Selection-Box Captions (signature reference style) ---
const TopCaptions: React.FC<{ words: WordCue[]; t: number }> = ({ words, t }) => {
  const chunks = useMemo(() => {
    const out: WordCue[][] = [];
    let cur: WordCue[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      cur.push(w);
      const isEnd = /[.?!,]$/.test(w.w);
      if (cur.length >= 3 || isEnd) {
        out.push(cur);
        cur = [];
      }
    }
    if (cur.length) out.push(cur);
    return out;
  }, [words]);

  const activeChunk =
    chunks.find((c, i) => {
      const next = chunks[i + 1];
      const end = next ? next[0].start : c[c.length - 1].end + 1.0;
      return t >= c[0].start - 0.08 && t < end;
    }) ?? chunks[chunks.length - 1];

  if (!activeChunk || t > 32.6) return null;

  const activeIdx = (() => {
    let best = -1;
    for (let i = 0; i < activeChunk.length; i++) {
      if (t >= activeChunk[i].start - 0.04) best = i;
    }
    return best;
  })();

  return (
    <div
      style={{
        position: "absolute",
        top: 108,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px 20px",
        padding: "0 52px",
        zIndex: 80,
        pointerEvents: "none",
      }}
    >
      {activeChunk.map((item, idx) => {
        const isActive = idx === activeIdx;
        const clean = item.w.replace(/[,]/g, "");
        return (
          <span
            key={`${item.start}-${idx}`}
            style={{
              position: "relative",
              fontFamily: theme.font,
              fontWeight: 800,
              fontSize: 56,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.62)",
              padding: isActive ? "6px 18px 8px" : "6px 2px 8px",
              background: isActive ? "rgba(56, 189, 248, 0.24)" : "transparent",
              border: isActive ? `3px solid ${BLUE}` : "3px solid transparent",
              borderRadius: 6,
              textShadow: "0 6px 22px rgba(0,0,0,0.65)",
              whiteSpace: "nowrap",
            }}
          >
            {clean}
            {isActive && (
              <>
                {[
                  { top: -7, left: -7 },
                  { top: -7, right: -7 },
                  { bottom: -7, left: -7 },
                  { bottom: -7, right: -7 },
                ].map((pos, k) => (
                  <span
                    key={k}
                    style={{
                      position: "absolute",
                      width: 12,
                      height: 12,
                      background: "#FFFFFF",
                      border: `2.5px solid ${BLUE}`,
                      borderRadius: 2,
                      ...pos,
                    }}
                  />
                ))}
              </>
            )}
          </span>
        );
      })}
    </div>
  );
};

// --- Full-width Bottom Prompt Bar (recurring visual anchor from reference) ---
const PromptBar: React.FC<{ command: string; sub?: string }> = ({
  command,
  sub = "human-api · v2.0",
}) => (
  <div
    style={{
      width: 960,
      background: "rgba(22, 24, 31, 0.96)",
      border: `2px solid ${BORDER}`,
      borderRadius: 30,
      padding: "28px 34px 24px",
      boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
      display: "flex",
      flexDirection: "column",
      gap: 18,
    }}
  >
    <div
      style={{
        fontFamily: theme.mono,
        fontSize: 40,
        fontWeight: 600,
        color: "#F8FAFC",
        letterSpacing: "-0.02em",
      }}
    >
      {command}
      <span style={{ color: BLUE }}>▋</span>
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <div
          style={{
            padding: "8px 18px",
            borderRadius: 12,
            background: "rgba(56,189,248,0.16)",
            border: `1.5px solid rgba(56,189,248,0.45)`,
            color: BLUE,
            fontFamily: theme.mono,
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          + Dispatch
        </div>
        <span style={{ fontFamily: theme.mono, fontSize: 22, color: "rgba(255,255,255,0.5)" }}>
          {sub}
        </span>
      </div>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          background: `linear-gradient(135deg, ${ORANGE}, ${ORANGE_LIGHT})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#FFF",
          fontWeight: 800,
          fontSize: 28,
        }}
      >
        ↑
      </div>
    </div>
  </div>
);

// --- 3D Particle Globe (Three.js inside Remotion) ---
const ParticleGlobe3D: React.FC<{ t: number }> = ({ t }) => {
  const positions = useMemo(() => {
    const count = 2400;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.05 + (Math.sin(i * 12.7) * 0.14);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  const rotY = (t - 12.88) * 0.72;
  const barrierScale = prog(t, 14.78, 15.25);

  return (
    <group rotation={[0.18, rotY, 0]}>
      <mesh>
        <sphereGeometry args={[1.92, 48, 48]} />
        <meshStandardMaterial color="#0E1118" roughness={0.55} metalness={0.45} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={positions.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.055} color="#B8D4FF" transparent opacity={0.92} sizeAttenuation />
      </points>
      {barrierScale > 0.01 && (
        <mesh rotation={[Math.PI / 2.2, 0.25, 0]} scale={[barrierScale, barrierScale, barrierScale]}>
          <torusGeometry args={[2.55, 0.055, 16, 96]} />
          <meshStandardMaterial
            color={RED}
            emissive={RED}
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
      )}
    </group>
  );
};

// =========================================================================
// MAIN COMPOSITION
// =========================================================================
export const AIHiringHumansV3: React.FC<AIHiringHumansV3Props> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(900px 900px at 50% 50%, #161923 0%, ${BG} 76%)`,
        fontFamily: theme.font,
        color: "#FFF",
        overflow: "hidden",
      }}
    >
      {/* Real CC0 video-replicate SFX + ducked music + CUDA-aligned VO */}
      <Audio src={projectFile("your_explainer_project", "work/audio_v3/mix_v3.wav")} />

      {/* Subtle architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          opacity: 0.55,
        }}
      />

      {/* ============================================================
          S01 (0.00 -> 1.92): Full-bleed Bento Grid + "REPLACING YOU?"
         ============================================================ */}
      {t < 1.92 && (() => {
        const s = sp(frame, fps, 0.02, 16, 220);
        const cards = [
          { t: "CODER", c: "#3B82F6", m: "-84%" },
          { t: "DESIGNER", c: "#EC4899", m: "-72%" },
          { t: "WRITER", c: "#8B5CF6", m: "-91%" },
          { t: "ANALYST", c: "#06B6D4", m: "-68%" },
          { t: "SUPPORT", c: "#F59E0B", m: "-89%" },
          { t: "LAWYER", c: "#10B981", m: "-45%" },
          { t: "TRADER", c: "#EF4444", m: "-77%" },
          { t: "EDITOR", c: "#6366F1", m: "-63%" },
          { t: "DRIVER", c: "#F97316", m: "???" },
          { t: "COURIER", c: "#22C55E", m: "???" },
          { t: "INSPECTOR", c: "#38BDF8", m: "???" },
          { t: "HUMAN", c: ORANGE, m: "+940%" },
        ];
        return (
          <AbsoluteFill style={{ opacity: 1 }}>
            <div
              style={{
                position: "absolute",
                inset: "220px 28px 60px",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 22,
                transform: `scale(${0.92 + 0.08 * s}) translateY(${-(t * 48)}px)`,
                opacity: 0.55,
              }}
            >
              {cards.map((c, i) => (
                <div
                  key={c.t}
                  style={{
                    background: "rgba(22,25,34,0.92)",
                    border: `2px solid ${BORDER}`,
                    borderRadius: 28,
                    padding: 28,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: `inset 0 0 0 1px ${c.c}22`,
                  }}
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 18,
                      background: `${c.c}26`,
                      border: `2px solid ${c.c}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: theme.mono,
                      fontWeight: 700,
                      fontSize: 28,
                      color: c.c,
                    }}
                  >
                    0{i + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>{c.t}</div>
                    <div style={{ fontFamily: theme.mono, fontSize: 28, color: c.c, fontWeight: 700 }}>
                      {c.m}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Big Center Overlay Card */}
            <AbsoluteFill
              style={{
                alignItems: "center",
                justifyContent: "center",
                paddingTop: 120,
              }}
            >
              <div
                style={{
                  width: 920,
                  background: "rgba(10,12,18,0.94)",
                  border: `3px solid ${RED}`,
                  borderRadius: 42,
                  padding: "66px 50px",
                  textAlign: "center",
                  boxShadow: "0 40px 100px rgba(0,0,0,0.85), 0 0 80px rgba(239,68,68,0.28)",
                  transform: `scale(${0.86 + 0.14 * sp(frame, fps, 0.25, 14, 240)})`,
                }}
              >
                <div
                  style={{
                    fontFamily: theme.mono,
                    fontSize: 30,
                    color: RED,
                    letterSpacing: "0.14em",
                    fontWeight: 700,
                    marginBottom: 18,
                  }}
                >
                  2027 HEADLINES
                </div>
                <div style={{ fontSize: 102, fontWeight: 800, lineHeight: 0.96, letterSpacing: "-0.04em" }}>
                  AI REPLACING
                  <br />
                  <span style={{ color: RED }}>HUMANS?</span>
                </div>
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S02 (1.92 -> 3.94): "NOPE. It's literally HIRING you."
         ============================================================ */}
      {t >= 1.92 && t < 3.94 && (() => {
        const s = sp(frame, fps, 1.92, 13, 250);
        const stamp = sp(frame, fps, 2.95, 12, 280);
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 140,
              gap: 44,
            }}
          >
            <div style={{ position: "relative", transform: `scale(${0.7 + 0.3 * s})` }}>
              <MascotBot size={380} mood="happy" />
              {/* Giant green HIRED stamp */}
              {t >= 2.85 && (
                <div
                  style={{
                    position: "absolute",
                    top: -28,
                    right: -110,
                    background: GREEN,
                    color: "#04130A",
                    fontWeight: 800,
                    fontSize: 54,
                    padding: "16px 34px",
                    borderRadius: 20,
                    border: "5px solid #04130A",
                    transform: `rotate(11deg) scale(${stamp})`,
                    boxShadow: "0 20px 50px rgba(34,197,94,0.45)",
                  }}
                >
                  ✓ HIRING
                </div>
              )}
            </div>
            <div
              style={{
                fontSize: 98,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                textAlign: "center",
                lineHeight: 1.0,
              }}
            >
              NOPE. IT&apos;S
              <br />
              <span style={{ color: GREEN }}>HIRING YOU.</span>
            </div>
            <PromptBar command="Find a human near me →" sub="escrow · live" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S03 (3.94 -> 8.86): Massive Full-Screen 100,000+ Growth Chart
         ============================================================ */}
      {t >= 3.94 && t < 8.86 && (() => {
        const s = sp(frame, fps, 3.94, 17, 200);
        const draw = prog(t, 4.3, 8.1);
        const countVal = Math.round(prog(t, 6.2, 8.1) * 100000);
        const displayCount = countVal.toLocaleString("en-US");
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 140,
            }}
          >
            <div
              style={{
                width: 970,
                height: 1220,
                background: CARD_BG,
                border: `2.5px solid ${BORDER}`,
                borderRadius: 42,
                padding: "56px 52px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
                transform: `scale(${0.92 + 0.08 * s})`,
                boxShadow: "0 40px 100px rgba(0,0,0,0.7)",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 22,
                  }}
                >
                  <span style={{ fontFamily: theme.mono, fontSize: 30, color: "rgba(255,255,255,0.6)" }}>
                    AGENT MARKETPLACES · 2027
                  </span>
                  <span
                    style={{
                      fontFamily: theme.mono,
                      fontSize: 24,
                      color: GREEN,
                      background: "rgba(34,197,94,0.16)",
                      border: `1.5px solid ${GREEN}`,
                      padding: "8px 18px",
                      borderRadius: 99,
                    }}
                  >
                    ● LIVE
                  </span>
                </div>
                <div style={{ fontSize: 126, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1.0 }}>
                  {displayCount}
                  <span style={{ color: BLUE }}>+</span>
                </div>
                <div style={{ fontSize: 40, color: "rgba(255,255,255,0.7)", marginTop: 12, fontWeight: 600 }}>
                  Real human profiles in weeks
                </div>
              </div>

              {/* Giant SVG Growth Curve */}
              <div style={{ position: "relative", width: "100%", height: 580 }}>
                <svg width="100%" height="100%" viewBox="0 0 860 560" style={{ overflow: "visible" }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BLUE} stopOpacity="0.48" />
                      <stop offset="100%" stopColor={BLUE} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  {[120, 240, 360, 480].map((y) => (
                    <line key={y} x1="0" y1={y} x2="860" y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
                  ))}
                  <path
                    d="M 0 510 C 200 500, 360 470, 500 350 C 640 230, 740 120, 840 30 L 840 520 L 0 520 Z"
                    fill="url(#areaGrad)"
                    opacity={draw}
                  />
                  <path
                    d="M 0 510 C 200 500, 360 470, 500 350 C 640 230, 740 120, 840 30"
                    fill="none"
                    stroke={BLUE}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray="1200"
                    strokeDashoffset={1200 * (1 - draw)}
                  />
                  {/* Glowing tip dot */}
                  {draw > 0.05 && (
                    <circle
                      cx={interpolate(draw, [0, 1], [0, 840])}
                      cy={interpolate(draw, [0, 0.5, 1], [510, 400, 30])}
                      r="18"
                      fill="#FFF"
                      stroke={BLUE}
                      strokeWidth="8"
                    />
                  )}
                </svg>

                {/* Tumbling Orange Bots celebrating at top */}
                <MascotBot
                  size={150}
                  tilt={-18}
                  style={{
                    position: "absolute",
                    right: 26,
                    top: -70 - sp(frame, fps, 5.4, 14, 160) * 50,
                  }}
                />
                <MascotBot
                  size={118}
                  tilt={22}
                  style={{
                    position: "absolute",
                    right: 210,
                    top: 30 - sp(frame, fps, 6.2, 14, 160) * 40,
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: theme.mono,
                  fontSize: 28,
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                <span>WEEK 1</span>
                <span>WEEK 2</span>
                <span>WEEK 3</span>
                <span style={{ color: BLUE }}>NOW</span>
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S04 (8.86 -> 12.88): Giant Locked Door / "CAN'T OPEN A DOOR"
         ============================================================ */}
      {t >= 8.86 && t < 12.88 && (() => {
        const s = sp(frame, fps, 8.86, 15, 220);
        const shake = t > 11.0 && t < 12.7 ? Math.sin(frame * 2.1) * 14 : 0;
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 150,
              gap: 36,
            }}
          >
            <div
              style={{
                width: 920,
                height: 1080,
                background: "rgba(26, 12, 14, 0.96)",
                border: `3.5px solid ${RED}`,
                borderRadius: 46,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 44,
                padding: 56,
                boxShadow: "0 40px 120px rgba(239,68,68,0.32)",
                transform: `translateX(${shake}px) scale(${0.86 + 0.14 * s})`,
              }}
            >
              <div
                style={{
                  width: 280,
                  height: 280,
                  borderRadius: 140,
                  background: "rgba(239,68,68,0.16)",
                  border: `5px solid ${RED}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 80px rgba(239,68,68,0.42)",
                }}
              >
                <IconSvg name="lock" size={146} color={RED} />
              </div>

              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 78, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.04 }}>
                  PHYSICAL WALL
                </div>
                <div
                  style={{
                    fontFamily: theme.mono,
                    fontSize: 38,
                    color: RED,
                    fontWeight: 700,
                    marginTop: 18,
                  }}
                >
                  ERROR: NO_HANDS_DETECTED
                </div>
              </div>

              <MascotBot size={220} mood="shock" tilt={-6} />
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S05 (12.88 -> 16.16): MASSIVE 3D Particle Globe + Orbiting App Tiles
         ============================================================ */}
      {t >= 12.88 && t < 16.16 && (() => {
        const tiles = [
          { label: "CODE", icon: "code", bg: "#2563EB", ang: 0 },
          { label: "TRADE", icon: "chart", bg: "#10B981", ang: 60 },
          { label: "EMAIL", icon: "mail", bg: "#A855F7", ang: 120 },
          { label: "DOCS", icon: "box", bg: "#F59E0B", ang: 180 },
          { label: "API", icon: "bolt", bg: "#06B6D4", ang: 240 },
          { label: "DATA", icon: "db", bg: "#EF4444", ang: 300 },
        ];
        const orbitBase = (t - 12.88) * 58;
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 120,
            }}
          >
            {/* Three.js Canvas filling the center */}
            <div style={{ position: "relative", width: 1080, height: 1080 }}>
              <ThreeCanvas width={1080} height={1080} camera={{ position: [0, 0.2, 6.2], fov: 46 }}>
                <ambientLight intensity={0.75} />
                <pointLight position={[6, 8, 8]} intensity={1.8} color="#93C5FD" />
                <pointLight position={[-6, -4, 4]} intensity={1.1} color={ORANGE} />
                <ParticleGlobe3D t={t} />
              </ThreeCanvas>

              {/* Big MascotBot standing on top of the globe */}
              <div style={{ position: "absolute", left: "50%", top: 68, transform: "translateX(-50%)" }}>
                <MascotBot size={210} mood="work" />
              </div>

              {/* 6 HUGE 3D-styled rounded app tiles orbiting the globe */}
              {tiles.map((tile, i) => {
                const rad = ((tile.ang + orbitBase) * Math.PI) / 180;
                const x = 540 + Math.cos(rad) * 355 - 86;
                const y = 540 + Math.sin(rad) * 195 - 86;
                const depth = Math.sin(rad); // -1 back, +1 front
                const scale = 0.78 + ((depth + 1) / 2) * 0.34;
                const show = sp(frame, fps, 13.05 + i * 0.14, 15, 220);
                return (
                  <div
                    key={tile.label}
                    style={{
                      position: "absolute",
                      left: x,
                      top: y,
                      width: 172,
                      height: 172,
                      borderRadius: 38,
                      background: `linear-gradient(155deg, ${tile.bg}, #111827)`,
                      border: "3px solid rgba(255,255,255,0.28)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      transform: `scale(${scale * show})`,
                      zIndex: depth > 0 ? 20 : 2,
                      boxShadow: `0 22px 44px rgba(0,0,0,0.65), inset 0 4px 0 rgba(255,255,255,0.3)`,
                    }}
                  >
                    <IconSvg name={tile.icon} size={64} color="#FFF" />
                    <span style={{ fontFamily: theme.mono, fontSize: 24, fontWeight: 700 }}>
                      {tile.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {t >= 14.78 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 180,
                  background: "rgba(239,68,68,0.2)",
                  border: `3px solid ${RED}`,
                  borderRadius: 24,
                  padding: "20px 44px",
                  fontSize: 44,
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#FFF",
                  transform: `scale(${sp(frame, fps, 14.78, 13, 240)})`,
                }}
              >
                CAN&apos;T TOUCH REALITY
              </div>
            )}
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S06 (16.16 -> 18.26): Giant Repo / "API FOR HUMANS" Card
         ============================================================ */}
      {t >= 16.16 && t < 18.26 && (() => {
        const s = sp(frame, fps, 16.16, 15, 220);
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 140,
              gap: 40,
            }}
          >
            <MascotBot size={220} mood="happy" />
            <div
              style={{
                width: 960,
                background: CARD_BG,
                border: `2.5px solid ${BLUE}`,
                borderRadius: 40,
                padding: "52px 50px",
                boxShadow: "0 36px 90px rgba(0,0,0,0.75), 0 0 70px rgba(56,189,248,0.22)",
                transform: `scale(${0.88 + 0.12 * s})`,
              }}
            >
              <div
                style={{
                  fontFamily: theme.mono,
                  fontSize: 30,
                  color: BLUE,
                  marginBottom: 16,
                  fontWeight: 600,
                }}
              >
                github.com / human-api
              </div>
              <div style={{ fontSize: 82, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05 }}>
                API for <span style={{ color: BLUE }}>Humans</span>
              </div>
              <div
                style={{
                  marginTop: 34,
                  background: "#0B0D12",
                  border: `2px solid ${BORDER}`,
                  borderRadius: 24,
                  padding: "30px 34px",
                  fontFamily: theme.mono,
                  fontSize: 34,
                  lineHeight: 1.55,
                  color: "#E2E8F0",
                }}
              >
                <span style={{ color: GREEN }}>POST</span> /v1/hire-human
                <br />
                <span style={{ color: AMBER }}>&quot;task&quot;</span>: &quot;pick up package&quot;
                <br />
                <span style={{ color: AMBER }}>&quot;bounty&quot;</span>: <span style={{ color: GREEN }}>&quot;$45 USDC&quot;</span>
              </div>
            </div>
            <PromptBar command="Install human-api" sub="MCP ready · 1.2s" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S07 (18.26 -> 20.24): Signature 10-Bot Pyramid + "/hire-humans"
         ============================================================ */}
      {t >= 18.26 && t < 20.24 && (() => {
        const rows = [
          { count: 1, delay: 18.28 },
          { count: 2, delay: 18.42 },
          { count: 3, delay: 18.56 },
          { count: 4, delay: 18.7 },
        ];
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "flex-end",
              paddingBottom: 150,
              gap: 34,
            }}
          >
            <div style={{ fontSize: 80, fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 42 }}>
              <span style={{ color: ORANGE }}>10</span> TASKS AT ONCE
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              {rows.map((r, ri) => (
                <div
                  key={ri}
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 18,
                    marginTop: ri === 0 ? 0 : -14,
                    transform: `scale(${sp(frame, fps, r.delay, 13, 240)})`,
                  }}
                >
                  {Array.from({ length: r.count }).map((_, ci) => (
                    <MascotBot key={ci} size={196} mood="happy" tilt={(ci - (r.count - 1) / 2) * 3} />
                  ))}
                </div>
              ))}
            </div>
            <PromptBar command="/hire-humans --batch 10" sub="10 parallel agents" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S08 (20.24 -> 21.64): Task Card #01 — "PICKS UP PACKAGES"
         ============================================================ */}
      {t >= 20.24 && t < 21.64 && (() => {
        const s = sp(frame, fps, 20.24, 14, 240);
        return (
          <AbsoluteFill
            style={{ alignItems: "center", justifyContent: "center", paddingTop: 150, gap: 40 }}
          >
            <div
              style={{
                width: 960,
                background: CARD_BG,
                border: `3px solid ${AMBER}`,
                borderRadius: 44,
                padding: "64px 52px",
                textAlign: "center",
                boxShadow: "0 40px 100px rgba(245,158,11,0.22)",
                transform: `scale(${0.86 + 0.14 * s})`,
              }}
            >
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: 60,
                  background: `linear-gradient(145deg, ${AMBER}, #B45309)`,
                  margin: "0 auto 40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 24px 60px rgba(245,158,11,0.4)",
                }}
              >
                <IconSvg name="box" size={130} color="#FFF" />
              </div>
              <div style={{ fontFamily: theme.mono, fontSize: 30, color: AMBER, fontWeight: 700 }}>
                TASK #01 · DISPATCHED
              </div>
              <div style={{ fontSize: 82, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 14 }}>
                PACKAGE PICKUP
              </div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: 34,
                  padding: "18px 44px",
                  borderRadius: 99,
                  background: "rgba(34,197,94,0.18)",
                  border: `2.5px solid ${GREEN}`,
                  fontFamily: theme.mono,
                  fontSize: 48,
                  fontWeight: 700,
                  color: GREEN,
                }}
              >
                $45.00 BOUNTY
              </div>
            </div>
            <PromptBar command="/task-runner pickup" sub="status · assigned" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S09 (21.64 -> 23.12): Task Card #02 — "VERIFIES STORES"
         ============================================================ */}
      {t >= 21.64 && t < 23.12 && (() => {
        const s = sp(frame, fps, 21.64, 14, 240);
        const scanY = interpolate((t - 21.64) / 1.3, [0, 1], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <AbsoluteFill
            style={{ alignItems: "center", justifyContent: "center", paddingTop: 150, gap: 40 }}
          >
            <div
              style={{
                width: 960,
                background: CARD_BG,
                border: `3px solid ${GREEN}`,
                borderRadius: 44,
                padding: "64px 52px",
                textAlign: "center",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 40px 100px rgba(34,197,94,0.22)",
                transform: `scale(${0.86 + 0.14 * s})`,
              }}
            >
              {/* Animated scan line */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: `${scanY}%`,
                  height: 8,
                  background: GREEN,
                  boxShadow: `0 0 36px ${GREEN}`,
                  opacity: 0.75,
                }}
              />
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: 60,
                  background: `linear-gradient(145deg, ${GREEN}, #047857)`,
                  margin: "0 auto 40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 24px 60px rgba(34,197,94,0.4)",
                }}
              >
                <IconSvg name="store" size={130} color="#FFF" />
              </div>
              <div style={{ fontFamily: theme.mono, fontSize: 30, color: GREEN, fontWeight: 700 }}>
                TASK #02 · GPS MATCHED
              </div>
              <div style={{ fontSize: 82, fontWeight: 800, letterSpacing: "-0.04em", marginTop: 14 }}>
                VERIFY STORE
              </div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: 34,
                  padding: "18px 44px",
                  borderRadius: 99,
                  background: "rgba(56,189,248,0.18)",
                  border: `2.5px solid ${BLUE}`,
                  fontFamily: theme.mono,
                  fontSize: 48,
                  fontWeight: 700,
                  color: BLUE,
                }}
              >
                $30.00 BOUNTY
              </div>
            </div>
            <PromptBar command="/task-runner verify" sub="GPS · 40.7128° N" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S10 (23.12 -> 24.56): Giant Camera Viewfinder — "PHOTO PROOF"
         ============================================================ */}
      {t >= 23.12 && t < 24.56 && (() => {
        const s = sp(frame, fps, 23.12, 14, 240);
        const flash = t >= 23.6 && t < 23.78 ? (23.78 - t) / 0.18 : 0;
        return (
          <AbsoluteFill
            style={{ alignItems: "center", justifyContent: "center", paddingTop: 150, gap: 40 }}
          >
            <div
              style={{
                width: 960,
                height: 980,
                background: "#0F131C",
                border: `3.5px solid ${PURPLE}`,
                borderRadius: 44,
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 36,
                boxShadow: "0 40px 100px rgba(168,85,247,0.28)",
                transform: `scale(${0.86 + 0.14 * s})`,
                overflow: "hidden",
              }}
            >
              {/* Viewfinder corner brackets */}
              {[
                { top: 44, left: 44, borderTop: `8px solid ${BLUE}`, borderLeft: `8px solid ${BLUE}` },
                { top: 44, right: 44, borderTop: `8px solid ${BLUE}`, borderRight: `8px solid ${BLUE}` },
                { bottom: 44, left: 44, borderBottom: `8px solid ${BLUE}`, borderLeft: `8px solid ${BLUE}` },
                { bottom: 44, right: 44, borderBottom: `8px solid ${BLUE}`, borderRight: `8px solid ${BLUE}` },
              ].map((st, idx) => (
                <div key={idx} style={{ position: "absolute", width: 88, height: 88, ...st }} />
              ))}

              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: 120,
                  background: `linear-gradient(145deg, ${PURPLE}, #6D28D9)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 24px 70px rgba(168,85,247,0.5)",
                }}
              >
                <IconSvg name="camera" size={126} color="#FFF" />
              </div>

              <div style={{ fontSize: 80, fontWeight: 800, letterSpacing: "-0.04em" }}>
                PHOTO PROOF
              </div>

              <div
                style={{
                  padding: "16px 38px",
                  borderRadius: 18,
                  background: GREEN,
                  color: "#04130A",
                  fontFamily: theme.mono,
                  fontSize: 38,
                  fontWeight: 700,
                }}
              >
                ✓ 99.4% VERIFIED
              </div>

              {flash > 0 && (
                <AbsoluteFill style={{ background: "#FFF", opacity: flash * 0.85 }} />
              )}
            </div>
            <PromptBar command="/task-runner proof" sub="EXIF · verified" />
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S11 (24.56 -> 28.02): Escrow Payout Steps + Giant +$45 Toast
         ============================================================ */}
      {t >= 24.56 && t < 28.02 && (() => {
        const steps = [
          { num: "01", title: "ACCEPT TASK", at: 24.6, icon: "bolt", color: BLUE },
          { num: "02", title: "SUBMIT PROOF", at: 26.2, icon: "camera", color: PURPLE },
          { num: "03", title: "GET PAID", at: 27.0, icon: "dollar", color: GREEN },
        ];
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 140,
              gap: 34,
            }}
          >
            {/* Big green payout toast */}
            <div
              style={{
                width: 960,
                background: "rgba(12, 32, 20, 0.96)",
                border: `3.5px solid ${GREEN}`,
                borderRadius: 36,
                padding: "36px 46px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                boxShadow: "0 30px 90px rgba(34,197,94,0.3)",
                transform: `scale(${0.86 + 0.14 * sp(frame, fps, 24.56, 13, 240)})`,
              }}
            >
              <div>
                <div style={{ fontFamily: theme.mono, fontSize: 28, color: GREEN, fontWeight: 700 }}>
                  ESCROW RELEASED
                </div>
                <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.04em", color: "#FFF" }}>
                  +$45.00 <span style={{ color: GREEN, fontSize: 48 }}>USDC</span>
                </div>
              </div>
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: 56,
                  background: GREEN,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <IconSvg name="check" size={64} color="#04130A" />
              </div>
            </div>

            {/* 3 giant stacked horizontal step pills */}
            <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 960 }}>
              {steps.map((st) => {
                const lit = t >= st.at;
                return (
                  <div
                    key={st.num}
                    style={{
                      background: lit ? CARD_BG : "rgba(18,20,26,0.5)",
                      border: `3px solid ${lit ? st.color : BORDER}`,
                      borderRadius: 34,
                      padding: "40px 44px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transform: `scale(${lit ? 0.96 + 0.04 * sp(frame, fps, st.at, 14, 240) : 0.94})`,
                      opacity: lit ? 1 : 0.45,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
                      <div
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: 26,
                          background: `${st.color}24`,
                          border: `2.5px solid ${st.color}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <IconSvg name={st.icon} size={52} color={st.color} />
                      </div>
                      <span style={{ fontSize: 56, fontWeight: 800, letterSpacing: "-0.03em" }}>
                        {st.title}
                      </span>
                    </div>
                    <span style={{ fontFamily: theme.mono, fontSize: 38, color: st.color, fontWeight: 700 }}>
                      {st.num}
                    </span>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ============================================================
          S12 (28.02 -> 32.80): Finale Twist — "YOU ARE THE API."
         ============================================================ */}
      {t >= 28.02 && (() => {
        const flip = sp(frame, fps, 29.35, 13, 240);
        const finale = sp(frame, fps, 31.35, 12, 260);
        return (
          <AbsoluteFill
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 140,
              gap: 38,
            }}
          >
            {/* Crossed-out old paradigm */}
            <div
              style={{
                width: 950,
                background: "rgba(26,14,16,0.92)",
                border: `2.5px solid rgba(239,68,68,0.55)`,
                borderRadius: 34,
                padding: "42px 50px",
                textAlign: "center",
                position: "relative",
                opacity: t >= 29.35 ? 0.55 : 1,
                transform: `scale(${0.92 + 0.08 * sp(frame, fps, 28.08, 15, 220)})`,
              }}
            >
              <div
                style={{
                  fontFamily: theme.mono,
                  fontSize: 64,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.7)",
                  textDecoration: t >= 29.35 ? "line-through" : "none",
                  textDecorationColor: RED,
                  textDecorationThickness: "8px",
                }}
              >
                human.call(ai)
              </div>
            </div>

            {/* New reality! */}
            <div
              style={{
                width: 960,
                background: "rgba(10, 22, 34, 0.98)",
                border: `4px solid ${BLUE}`,
                borderRadius: 42,
                padding: "68px 46px",
                textAlign: "center",
                boxShadow: `0 40px 130px rgba(56,189,248,0.38)`,
                transform: `scale(${t >= 29.35 ? 0.8 + 0.2 * flip : 0.01})`,
              }}
            >
              <div
                style={{
                  fontFamily: theme.mono,
                  fontSize: 80,
                  fontWeight: 700,
                  background: `linear-gradient(90deg, ${BLUE}, ${INDIGO})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ai.call(human)
              </div>
              {t >= 31.25 && (
                <div
                  style={{
                    marginTop: 34,
                    display: "inline-block",
                    fontSize: 72,
                    fontWeight: 800,
                    letterSpacing: "-0.04em",
                    padding: "16px 38px",
                    background: "rgba(56,189,248,0.22)",
                    border: `4px solid ${BLUE}`,
                    borderRadius: 14,
                    transform: `scale(${finale})`,
                  }}
                >
                  YOU ARE THE API.
                </div>
              )}
            </div>

            <MascotBot size={260} mood="wave" tilt={t > 31.2 ? Math.sin(frame / 4) * 6 : 0} />
          </AbsoluteFill>
        );
      })()}

      {/* Persistent Top-Center Reference Captions */}
      <TopCaptions words={words} t={t} />
    </AbsoluteFill>
  );
};
