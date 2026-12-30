import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import { projectFile } from "./lib/edl";

const TOTAL_S = 36.0;

// Shared atmospheric layers matching the dark navy / midnight blue / cyan / orange palette
const DriftingClouds: React.FC<{ t: number; tint?: [number, number, number]; op?: number }> = ({
  t,
  tint = [24, 52, 92],
  op = 0.34,
}) => {
  const clouds = useMemo(
    () => [
      { y: 8, w: 940, h: 210, spd: 20, off: 0 },
      { y: 21, w: 860, h: 190, spd: 27, off: 48 },
      { y: 34, w: 1080, h: 230, spd: 16, off: 80 },
    ],
    [],
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity: op }}>
      {clouds.map((c, i) => {
        const x = (((t * c.spd + c.off * 12) % 2100) + 2100) % 2100 - 940;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: `${c.y}%`,
              width: c.w,
              height: c.h,
              borderRadius: "50%",
              background: `radial-gradient(ellipse, rgba(${tint[0]},${tint[1]},${tint[2]},0.65) 0%, transparent 72%)`,
              filter: "blur(34px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const ValleyFog: React.FC<{ t: number; topPct?: number; op?: number }> = ({ t, topPct = 56, op = 0.28 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity: op }}>
    {[0, 1, 2].map((i) => {
      const x = (((t * (14 + i * 5) + i * 420) % 2000) + 2000) % 2000 - 900;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: `${topPct + i * 7}%`,
            width: 1050,
            height: 220,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(130,185,225,0.38) 0%, transparent 70%)",
            filter: "blur(42px)",
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const AuroraGlow: React.FC<{ t: number; op?: number; leftOffset?: number; widthPct?: number }> = ({
  t,
  op = 0.45,
  leftOffset = 4,
  widthPct = 18,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: op, mixBlendMode: "screen", overflow: "hidden" }}>
    {[0, 1, 2].map((i) => {
      const sway = Math.sin(t * (0.42 + i * 0.14) + i * 1.9) * 28;
      const pulse = 0.55 + 0.45 * Math.sin(t * (0.68 + i * 0.2) + i);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${leftOffset + i * widthPct}%`,
            top: `${-6 + i * 4}%`,
            width: 280,
            height: 540,
            transform: `translateX(${sway}px) rotate(${-18 + i * 5}deg) skewX(${Math.sin(t * 0.48 + i) * 7}deg)`,
            background: `linear-gradient(180deg, transparent 0%, rgba(16,245,198,${0.18 * pulse}) 38%, rgba(0,210,255,${0.25 * pulse}) 68%, transparent 100%)`,
            filter: "blur(30px)",
          }}
        />
      );
    })}
  </AbsoluteFill>
);

const SnowMotes: React.FC<{ t: number; count?: number; op?: number }> = ({ t, count = 42, op = 0.72 }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x0: (i * 53.7) % 100,
        y0: (i * 29.3) % 100,
        sz: 2 + (i % 4) * 1.4,
        vy: 4.5 + (i % 5) * 2.4,
        vx: -2.0 - (i % 4) * 1.4,
        a: 0.25 + (i % 4) * 0.18,
      })),
    [count],
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity: op }}>
      {flakes.map((f, i) => {
        const y = ((f.y0 + t * f.vy) % 110) - 5;
        const x = (((f.x0 + t * f.vx) % 110) + 110) % 110 - 5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: f.sz,
              height: f.sz,
              borderRadius: "50%",
              background: "#E6F7FF",
              opacity: f.a,
              filter: f.sz > 4.5 ? "blur(1px)" : "none",
              boxShadow: "0 0 6px rgba(180,235,255,0.55)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// =========================================================================
// SCENE 1 — THE MYSTERIOUS APPEARANCE (0.0 -> 7.2s)
// Glowing orange orb (46.4%, 32.1%) materializes & releases drifting embers
// =========================================================================
const Scene1Appearance: React.FC<{ t: number }> = ({ t }) => {
  const scale = interpolate(t, [0, 7.2], [1.02, 1.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const orbReveal = interpolate(t, [0.1, 2.0, 7.2], [0.22, 1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const pulse = 0.88 + 0.12 * Math.sin(t * 2.9) + 0.05 * Math.sin(t * 6.1);

  const embers = useMemo(
    () =>
      Array.from({ length: 38 }, (_, i) => ({
        ang: -0.45 + ((i * 0.217) % 1.05),
        spd: 1.6 + (i % 6) * 0.75,
        off: (i * 0.13) % 1,
        sz: 2.2 + (i % 4) * 1.4,
      })),
    [],
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "46.4% 32.1%",
          transform: `scale(${scale})`,
        }}
      >
        <Img
          src={projectFile("your_anime_project", "work/art/scene1.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Soft feathered volumetric orange halo (wide transparent fade — ZERO hard circle rim!) */}
        <div
          style={{
            position: "absolute",
            left: "46.4%",
            top: "32.1%",
            width: 820 * orbReveal * pulse,
            height: 820 * orbReveal * pulse,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(255,244,200,0.40) 0%, rgba(255,148,38,0.22) 20%, rgba(255,95,0,0.06) 40%, rgba(255,95,0,0) 64%)",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />

        {/* Emitting golden-orange particles drifting rightward (matching painted dust trail!) */}
        {embers.map((e, i) => {
          const life = (t * 0.24 * e.spd + e.off) % 1;
          const dx = life * 240 * Math.cos(e.ang);
          const dy = life * 165 * Math.sin(e.ang) - life * 18;
          const a = Math.sin(life * Math.PI) * (0.45 + 0.55 * orbReveal) * 0.85;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `calc(46.4% + ${dx}px)`,
                top: `calc(32.1% + ${dy}px)`,
                width: e.sz,
                height: e.sz,
                borderRadius: "50%",
                background: i % 3 === 0 ? "#FFF4C2" : "#FFAA3C",
                opacity: a,
                boxShadow: "0 0 8px rgba(255,160,40,0.9)",
              }}
            />
          );
        })}
      </div>

      <DriftingClouds t={t} tint={[30, 52, 86]} op={0.32} />
      <ValleyFog t={t} topPct={56} op={0.28} />
    </AbsoluteFill>
  );
};

// =========================================================================
// SCENE 2 — THE UNUSUAL LIGHT (6.3 -> 14.2s)
// Purple / Blue / Orange sphere close-up (50.0%, 40.4%) + subtle 3D rotating arcs!
// =========================================================================
const ARC_FRAG = /* glsl */ `
  uniform float uAlpha;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float taper = pow(max(sin(vUv.x * 3.14159265), 0.0), 1.4);
    float edge = pow(max(sin(vUv.y * 3.14159265), 0.0), 0.9);
    gl_FragColor = vec4(uColor * (1.2 + 0.5 * taper), taper * edge * uAlpha);
  }
`;
const ARC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const Scene2EnergyOverlay: React.FC<{ localT: number }> = ({ localT }) => {
  const cyanMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        uniforms: { uAlpha: { value: 0.48 }, uColor: { value: new THREE.Color("#38BDF8") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const purpleMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        uniforms: { uAlpha: { value: 0.44 }, uColor: { value: new THREE.Color("#C084FC") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const orangeMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        uniforms: { uAlpha: { value: 0.4 }, uColor: { value: new THREE.Color("#FB923C") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  // Delicate orbiting 3D electrical energy tendrils hugged tightly around scene2 painted sphere (zero dip into rocks!)
  const arcs = useMemo(() => {
    const out: THREE.TubeGeometry[] = [];
    for (let a = 0; a < 4; a++) {
      const pts: THREE.Vector3[] = [];
      const tiltX = 0.55 + a * 0.68;
      const tiltZ = -0.45 + a * 0.42;
      const baseR = 1.32 + (a % 2) * 0.22;
      const spd = (a % 2 === 0 ? 1 : -1) * (0.9 + a * 0.14);
      for (let i = 0; i < 30; i++) {
        const u = i / 29;
        const theta = u * Math.PI * 1.15 + localT * spd + a * 1.5;
        const wave = Math.sin(u * 10.0 + localT * 7.5 + a * 2.1) * 0.045;
        const r = baseR + wave;
        const lx = Math.cos(theta) * r;
        const ly = Math.sin(theta) * r * 0.25 + wave;
        const lz = Math.sin(theta) * r;
        const y1 = ly * Math.cos(tiltX) - lz * Math.sin(tiltX);
        const z1 = ly * Math.sin(tiltX) + lz * Math.cos(tiltX);
        const x2 = lx * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
        const y2 = lx * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
        pts.push(new THREE.Vector3(x2, y2, z1));
      }
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 56, 0.0075, 6, false));
    }
    return out;
  }, [localT]);

  // Subtle orbiting micro-sparks
  const sparkGeo = useMemo(() => {
    const pos = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      const life = (localT * (0.18 + (i % 5) * 0.04) + i * 0.13) % 1;
      const r = 1.35 + life * 1.85;
      const th = (i * 2.3999) + localT * 0.32;
      const ph = Math.acos(1 - 2 * ((i + 0.5) / 70));
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [localT]);

  const sparkTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 48;
    c.height = 48;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(210,180,255,0.75)");
    grad.addColorStop(1, "rgba(100,150,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 48, 48);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const orbitX = Math.sin(localT * 0.45) * 0.42;
  const orbitY = Math.cos(localT * 0.35) * 0.22;

  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      camera={{ position: [orbitX, orbitY, 8.2], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      {/* Offset slightly up to align EXACTLY with painted orb center (50.0%, 40.4%)! */}
      <group position={[0, 0.56, 0]}>
        {arcs.map((geo, i) => (
          <mesh key={i} geometry={geo} material={i % 3 === 0 ? cyanMat : i % 3 === 1 ? purpleMat : orangeMat} />
        ))}
        <points geometry={sparkGeo}>
          <pointsMaterial
            map={sparkTex}
            color="#E9D5FF"
            size={0.14}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>
    </ThreeCanvas>
  );
};

const Scene2UnusualLight: React.FC<{ localT: number }> = ({ localT }) => {
  const scale = interpolate(localT, [0, 7.9], [1.04, 1.17], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const driftX = Math.sin(localT * 0.55) * 1.4;
  const driftY = Math.cos(localT * 0.42) * 0.8;
  const pulse = 0.84 + 0.16 * Math.sin(localT * 3.4) + 0.08 * Math.sin(localT * 7.2);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 40.4%",
          transform: `scale(${scale}) translate(${driftX}%, ${driftY}%)`,
        }}
      >
        <Img
          src={projectFile("your_anime_project", "work/art/scene2.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: `brightness(${0.95 + 0.12 * pulse}) saturate(1.12)`,
          }}
        />
        {/* Fluctuating purple/blue/orange core energy breathing (wide smooth fade) */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "40.4%",
            width: 960 * pulse,
            height: 960 * pulse,
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(255,220,160,0.22) 0%, rgba(168,85,247,0.16) 26%, rgba(56,189,248,0.08) 46%, rgba(56,189,248,0) 66%)",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Subtle orbiting 3D glowing purple/cyan/orange electrical trails */}
      <Scene2EnergyOverlay localT={localT} />
      <DriftingClouds t={localT + 4} tint={[44, 38, 88]} op={0.22} />
    </AbsoluteFill>
  );
};

// =========================================================================
// SCENE 3 — THE VALLEY (13.3 -> 21.4s)
// Observer in foreground + golden orb (70.4%, 23.3%) + aurora & valley fog
// =========================================================================
const Scene3Valley: React.FC<{ localT: number }> = ({ localT }) => {
  const scale = interpolate(localT, [0, 8.1], [1.01, 1.18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const pulse = 0.88 + 0.12 * Math.sin(localT * 2.8);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "70.4% 23.3%",
          transform: `scale(${scale})`,
        }}
      >
        <Img
          src={projectFile("your_anime_project", "work/art/scene3.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            left: "70.4%",
            top: "23.3%",
            width: 460 * pulse,
            height: 460 * pulse,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,240,185,0.42) 0%, rgba(255,155,40,0.22) 38%, transparent 72%)",
            mixBlendMode: "screen",
          }}
        />
      </div>

      <AuroraGlow t={localT} op={0.56} leftOffset={2} widthPct={16} />
      <ValleyFog t={localT + 6} topPct={52} op={0.26} />
      <SnowMotes t={localT} count={48} op={0.78} />
    </AbsoluteFill>
  );
};

// =========================================================================
// SCENE 4 — MULTIPLE SIGHTINGS (20.5 -> 28.2s)
// Upward tilt + 5 independently pulsing orbs at exact measured coordinates
// =========================================================================
const Scene4Sightings: React.FC<{ localT: number }> = ({ localT }) => {
  const scale = interpolate(localT, [0, 7.7], [1.14, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  // Gentle upward camera tilt revealing full starry multi-orb sky!
  const tiltY = interpolate(localT, [0, 7.7], [-5.2, 3.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const orbs = [
    { x: 73.2, y: 18.6, sz: 340, col: "rgba(210,242,255,0.48)", col2: "rgba(80,180,255,0.2)", freq: 2.3, ph: 0 },
    { x: 25.6, y: 26.8, sz: 220, col: "rgba(255,135,90,0.44)", col2: "rgba(255,70,20,0.16)", freq: 3.1, ph: 1.2 },
    { x: 84.4, y: 35.7, sz: 210, col: "rgba(255,215,100,0.44)", col2: "rgba(255,145,20,0.18)", freq: 2.7, ph: 2.4 },
    { x: 46.3, y: 37.8, sz: 135, col: "rgba(235,248,255,0.42)", col2: "rgba(140,210,255,0.14)", freq: 3.7, ph: 0.7 },
    { x: 27.8, y: 42.2, sz: 135, col: "rgba(255,210,110,0.4)", col2: "rgba(255,140,30,0.14)", freq: 2.9, ph: 3.5 },
  ];

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 42%",
          transform: `scale(${scale}) translateY(${tiltY}%)`,
        }}
      >
        <Img
          src={projectFile("your_anime_project", "work/art/scene4.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Independent gentle brightness fluctuation & subtle drift for all 5 sightings! */}
        {orbs.map((o, i) => {
          const p = 0.68 + 0.32 * Math.sin(localT * o.freq + o.ph);
          const dx = Math.sin(localT * (0.45 + i * 0.11) + o.ph) * 4;
          const dy = Math.cos(localT * (0.38 + i * 0.09) + o.ph) * 3;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `calc(${o.x}% + ${dx}px)`,
                top: `calc(${o.y}% + ${dy}px)`,
                width: o.sz * 1.4 * (0.88 + 0.28 * p),
                height: o.sz * 1.4 * (0.88 + 0.28 * p),
                transform: "translate(-50%, -50%)",
                background: `radial-gradient(circle, ${o.col} 0%, ${o.col2} 28%, rgba(0,0,0,0) 64%)`,
                mixBlendMode: "screen",
                opacity: 0.45 + 0.55 * p,
                pointerEvents: "none",
              }}
            />
          );
        })}
      </div>

      <DriftingClouds t={localT + 10} tint={[22, 48, 86]} op={0.28} />
      <SnowMotes t={localT + 3} count={36} op={0.55} />
    </AbsoluteFill>
  );
};

// =========================================================================
// SCENE 5 — SCIENTIFIC INVESTIGATION (27.3 -> 36.0s)
// Animated CRT radar sweep locked onto green screen + LEDs + final orb push!
// =========================================================================
const Scene5Investigation: React.FC<{ localT: number }> = ({ localT }) => {
  // Steady breathing observe (0 -> 4.2s), then smooth dramatic push straight to glowing orange orb (4.2 -> 8.7s)!
  const push = interpolate(localT, [0, 3.8, 8.7], [1.01, 1.045, 1.44], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const radarAngle = (localT * 185) % 360;
  // Blip flashes right as the radar beam passes angle ~42° (matching painted blip upper-right!)
  const blipDelta = ((radarAngle - 42 + 540) % 360) - 180;
  const blipGlow = blipDelta >= 0 && blipDelta < 110 ? Math.exp(-blipDelta / 48) : 0.16;
  const orbPulse = 0.86 + 0.14 * Math.sin(localT * 3.1);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "74.9% 20.6%",
          transform: `scale(${push})`,
        }}
      >
        <Img
          src={projectFile("your_anime_project", "work/art/scene5.jpg")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />

        {/* Animated rotating green sweep beam tucked cleanly inside the CRT radar ring (92.85%, 58.07%) */}
        <div
          style={{
            position: "absolute",
            left: "92.85%",
            top: "58.07%",
            width: 132,
            height: 132,
            transform: "translate(-50%, -50%) perspective(280px) rotateY(-12deg)",
            borderRadius: "50%",
            overflow: "hidden",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        >
          {/* Rotating luminous radar wedge */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              transform: `rotate(${radarAngle}deg)`,
              background:
                "conic-gradient(from 0deg, transparent 0deg, transparent 275deg, rgba(74,222,128,0.10) 310deg, rgba(134,239,172,0.58) 356deg, rgba(220,252,231,0.92) 360deg)",
            }}
          />
          {/* Target blip synced precisely with beam sweep */}
          <div
            style={{
              position: "absolute",
              left: "66%",
              top: "33%",
              width: 15,
              height: 15,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              background: "#BBF7D0",
              opacity: blipGlow,
              boxShadow: "0 0 12px 4px rgba(74,222,128,0.95)",
            }}
          />
        </div>

        {/* Subtle blinking equipment status indicator LEDs */}
        {[
          { x: 84.5, y: 63.0, col: "#4ADE80", f: 4.5 },
          { x: 88.2, y: 63.2, col: "#FBBF24", f: 2.2 },
          { x: 96.4, y: 63.6, col: "#38BDF8", f: 3.4 },
        ].map((led, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${led.x}%`,
              top: `${led.y}%`,
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: led.col,
              opacity: Math.sin(localT * led.f + i) > 0.1 ? 0.95 : 0.22,
              boxShadow: `0 0 8px 2px ${led.col}`,
            }}
          />
        ))}

        {/* Soft feathered distant orange orb glow (wide transparent fade — ZERO circle edge!) */}
        <div
          style={{
            position: "absolute",
            left: "74.9%",
            top: "20.6%",
            width: 720 * orbPulse * (1 + Math.max(0, localT - 3.8) * 0.07),
            height: 720 * orbPulse * (1 + Math.max(0, localT - 3.8) * 0.07),
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(255,244,195,0.40) 0%, rgba(255,150,35,0.22) 20%, rgba(255,120,20,0.06) 40%, rgba(255,120,20,0) 64%)",
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </div>

      <AuroraGlow t={localT + 5} op={0.34} leftOffset={6} widthPct={18} />
      <SnowMotes t={localT + 8} count={28} op={0.42} />
    </AbsoluteFill>
  );
};

// =========================================================================
// MAIN 36s 24 FPS ANIME DOCUMENTARY — ZERO VO, ZERO TEXT, ZERO LOGOS
// =========================================================================
export const HessdalenFullDoc: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Clean soft 0.9s dissolves between all 5 story chapters
  const s1Op = 1;
  const s2Op = interpolate(t, [6.3, 7.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s3Op = interpolate(t, [13.3, 14.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s4Op = interpolate(t, [20.5, 21.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s5Op = interpolate(t, [27.3, 28.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Gentle fade-in from midnight & fade-out at end
  const fadeIn = interpolate(t, [0, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(t, [TOTAL_S - 1.8, TOTAL_S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#030712", overflow: "hidden" }}>
      <Audio src={projectFile("your_anime_project", "work/audio/mix.wav")} />

      {t < 7.4 && (
        <AbsoluteFill style={{ opacity: s1Op }}>
          <Scene1Appearance t={t} />
        </AbsoluteFill>
      )}
      {t >= 6.2 && t < 14.4 && (
        <AbsoluteFill style={{ opacity: s2Op }}>
          <Scene2UnusualLight localT={t - 6.3} />
        </AbsoluteFill>
      )}
      {t >= 13.2 && t < 21.6 && (
        <AbsoluteFill style={{ opacity: s3Op }}>
          <Scene3Valley localT={t - 13.3} />
        </AbsoluteFill>
      )}
      {t >= 20.4 && t < 28.4 && (
        <AbsoluteFill style={{ opacity: s4Op }}>
          <Scene4Sightings localT={t - 20.5} />
        </AbsoluteFill>
      )}
      {t >= 27.2 && (
        <AbsoluteFill style={{ opacity: s5Op }}>
          <Scene5Investigation localT={t - 27.3} />
        </AbsoluteFill>
      )}

      {/* Consistent subtle cinematic midnight vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at 50% 48%, transparent 58%, rgba(2,5,14,0.44) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Master fade in / fade out (NO text, NO subtitles, NO logos!) */}
      <AbsoluteFill
        style={{
          background: "#02050E",
          opacity: 1 - Math.min(fadeIn, fadeOut),
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
