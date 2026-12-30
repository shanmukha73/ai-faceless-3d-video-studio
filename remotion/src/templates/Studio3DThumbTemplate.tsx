import React from "react";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, Img } from "remotion";
import { projectFile } from "./lib/edl";

const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: JAKARTA } = loadJakarta("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: CAVEAT } = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });

const EMERALD = "#28E88A";
const CREAM = "#F5F0E6";
const DARK = "#06100C";

export const Top5SkillsThumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(880px 760px at 50% 28%, #0E3A28 0%, #06120D 55%, #030806 100%)`,
        overflow: "hidden",
        fontFamily: ANTON,
      }}
    >
      {/* Subtle emerald ambient glow behind hero headline + bottom arc */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(560px 260px at 50% 27%, rgba(40,232,138,0.28) 0%, transparent 72%), radial-gradient(620px 300px at 50% 88%, rgba(40,232,138,0.22) 0%, transparent 72%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Subtle Kicker Badge */}
      <div
        style={{
          position: "absolute",
          top: 118,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 9,
            background: EMERALD,
            color: DARK,
            fontFamily: JAKARTA,
            fontWeight: 800,
            fontSize: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ★
        </div>
        <span
          style={{
            fontFamily: JAKARTA,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: "0.14em",
            color: "rgba(255,255,255,0.88)",
            textTransform: "uppercase",
          }}
        >
          2027 PLAYBOOK
        </span>
      </div>

      {/* Massive 2-Line Glowing Anton Headline */}
      <div
        style={{
          position: "absolute",
          top: 185,
          left: 36,
          right: 36,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: ANTON,
            fontSize: 162,
            lineHeight: 0.9,
            letterSpacing: "0.01em",
            color: "#FFFFFF",
            textShadow: "0 12px 30px rgba(0,0,0,0.65)",
          }}
        >
          5 SKILLS FOR
        </div>
        <div
          style={{
            fontFamily: ANTON,
            fontSize: 174,
            lineHeight: 0.92,
            letterSpacing: "0.01em",
            color: EMERALD,
            textShadow: `0 0 42px rgba(40,232,138,0.68), 0 0 90px rgba(40,232,138,0.34), 0 14px 32px rgba(0,0,0,0.6)`,
          }}
        >
          2027 WEALTH
        </div>
      </div>

      {/* Signature BEFORE -> AFTER Split Stage */}
      <div
        style={{
          position: "absolute",
          top: 610,
          left: 42,
          right: 42,
          height: 830,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 18,
        }}
      >
        {/* LEFT: Tilted cream hand-drawn "OLD 2024" sketch card */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 340 }}>
          <div
            style={{
              fontFamily: CAVEAT,
              fontSize: 56,
              color: CREAM,
              transform: "rotate(-7deg)",
              marginBottom: 18,
              letterSpacing: "0.04em",
            }}
          >
            OLD 2024
          </div>
          <div
            style={{
              width: 318,
              height: 452,
              background: CREAM,
              borderRadius: 24,
              border: "6px solid #1E293B",
              transform: "rotate(-7deg)",
              boxShadow: "0 28px 60px rgba(0,0,0,0.65)",
              padding: "32px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            {/* Hand-drawn sketchy certificate SVG */}
            <svg width="240" height="270" viewBox="0 0 240 270" fill="none">
              <rect x="26" y="28" width="188" height="214" rx="14" stroke="#1E293B" strokeWidth="7" strokeDasharray="10 6" />
              <circle cx="120" cy="100" r="36" stroke="#1E293B" strokeWidth="7" />
              <path d="M98 130 L88 182 L120 162 L152 182 L142 130" stroke="#1E293B" strokeWidth="7" strokeLinejoin="round" />
              <line x1="60" y1="205" x2="180" y2="205" stroke="#64748B" strokeWidth="7" strokeLinecap="round" />
              {/* Bold red X crossing it out */}
              <line x1="56" y1="54" x2="184" y2="196" stroke="#EF4444" strokeWidth="14" strokeLinecap="round" />
              <line x1="184" y1="54" x2="56" y2="196" stroke="#EF4444" strokeWidth="14" strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: CAVEAT, fontSize: 42, color: "#334155" }}>
              collect certs?
            </div>
          </div>
        </div>

        {/* CENTER: Crisp Sweeping White Arrow */}
        <svg
          width="168"
          height="168"
          viewBox="0 0 140 140"
          style={{
            position: "absolute",
            left: 292,
            top: 390,
            zIndex: 40,
            filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.7))",
          }}
        >
          <path
            d="M 10 88 C 46 38, 86 38, 122 66"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 96 36 L 128 70 L 82 78"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>

        {/* RIGHT: Real Rendered 3D Scene Card ("NEW 2027") */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 590 }}>
          <div
            style={{
              fontFamily: CAVEAT,
              fontSize: 60,
              color: EMERALD,
              transform: "rotate(2deg)",
              marginBottom: 16,
              letterSpacing: "0.04em",
            }}
          >
            NEW 2027
          </div>
          <div
            style={{
              position: "relative",
              width: 560,
              height: 610,
              borderRadius: 42,
              overflow: "hidden",
              border: `6px solid ${EMERALD}`,
              boxShadow: "0 30px 80px rgba(0,0,0,0.78), 0 0 46px rgba(40,232,138,0.34)",
              background: CREAM,
              transform: "rotate(1.5deg)",
            }}
          >
            {/* Actual crisp rendered 3D frame from Top5SkillsFinal3D (gears + AI AGENT monitor + pedestal) */}
            <Img
              src={projectFile("your_3d_project", "work/stills_final3d/f_940.png")}
              style={{
                position: "absolute",
                width: 660,
                height: 1173,
                left: -50,
                top: -315,
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Rounded Payoff Pill */}
      <div
        style={{
          position: "absolute",
          bottom: 132,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            background: "rgba(10, 22, 16, 0.94)",
            border: `3.5px solid rgba(40,232,138,0.55)`,
            borderRadius: 99,
            padding: "22px 54px",
            boxShadow: "0 18px 46px rgba(0,0,0,0.72), 0 0 36px rgba(40,232,138,0.22)",
            fontFamily: JAKARTA,
            fontSize: 44,
            fontWeight: 800,
          }}
        >
          <span style={{ color: EMERALD }}>Combine 2,</span>
          <span style={{ color: "#FFFFFF" }}>monetize 1</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
