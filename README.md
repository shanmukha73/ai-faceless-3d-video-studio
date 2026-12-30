# 🎬 AI Faceless & 3D Video Studio (Antigravity + Remotion)

> **Studio Edition curated, engineered & packaged by [Shanmukha RS (`@shanmukha73`)](https://github.com/shanmukha73)** • [YouTube `@DarthVaderXP`](https://www.youtube.com/@DarthVaderXP) • [www.everyly.in](https://www.everyly.in)
>
> *Looking for **gaming editing** (CS2, GTA 6, Kills, Clear-Zone overlays & Shorts)? Check out my sister repo: **[`shanmukha73/ai-gaming-video-editor`](https://github.com/shanmukha73/ai-gaming-video-editor)**!*

<p align="left">
  <a href="https://github.com/shanmukha73"><img alt="GitHub followers" src="https://img.shields.io/github/followers/shanmukha73?style=for-the-badge&logo=github&color=38BDF8" /></a>
  <a href="https://www.youtube.com/@DarthVaderXP"><img alt="YouTube DarthVaderXP" src="https://img.shields.io/badge/YouTube-@DarthVaderXP-FF0000?style=for-the-badge&logo=youtube&logoColor=white" /></a>
  <img alt="Remotion 4 + Three.js" src="https://img.shields.io/badge/Remotion%204-Three.js%20%2B%20Rapier-10B981?style=for-the-badge&logo=react&logoColor=white" />
  <img alt="WhisperX" src="https://img.shields.io/badge/WhisperX-CUDA%20%2F%20CPU-818CF8?style=for-the-badge" />
  <img alt="License MIT" src="https://img.shields.io/badge/License-MIT-FDE047?style=for-the-badge" />
</p>

⭐ **If this helps you launch faceless Shorts, 3D explainers, or animated stories, please star this repo & follow [`@shanmukha73`](https://github.com/shanmukha73)!**

---

## Showcase — Real Frames Generated With This Studio

### 1. Flagship 3D Product-Style Motion Graphics Explainer (`9:16`, `60 FPS`)
> Circular floating pedestal, `Anton` kinetic typography, beveled 3D objects with crisp `CanvasTexture` signs, alternating forest/emerald/cream/gold palettes, shockwave transitions & Before→After split thumbnail!

| 3D Studio Scene 1 | 3D Studio Scene 3 | Before → After Split Thumbnail |
| :---: | :---: | :---: |
| <img src="docs/showcase/studio3d_skill1.jpg" width="240" alt="3D Studio Explainer Scene 1" /> | <img src="docs/showcase/studio3d_skill3.jpg" width="240" alt="3D Studio Explainer Scene 3" /> | <img src="docs/showcase/studio3d_thumb.jpg" width="240" alt="3D Studio Split Thumbnail" /> |

### 2. Viral Animated Explainer Shorts (`9:16`, `60 FPS`)
> Center-focused full-screen cards, `MascotBot` + 3D Particle Globe, single-word Figma selection-box captions & transient-aligned CC0 SFX!

| Hook Scene | Animated Visual Card |
| :---: | :---: |
| <img src="docs/showcase/viral_explainer_1.jpg" width="260" alt="Viral Explainer Scene 1" /> | <img src="docs/showcase/viral_explainer_2.jpg" width="260" alt="Viral Explainer Scene 2" /> |

### 3. Widescreen 3D Animated Recap (`16:9` with Voiceover)
<p align="center">
  <img src="docs/showcase/recap_3d_wide.jpg" width="700" alt="3D Animated Widescreen Recap" />
</p>

*(Also includes reusable code templates inside `remotion/src/templates/` for **2D Illustrated Storybook Animation** with 2.5D parallax and **5-Scene Cel-Shaded Anime Documentaries** with live radar/HUD effects!)*

---

## What's Inside (100% Turnkey Pack)

- **8 AI Skills (`.agents/skills/`):**
  - `3d-studio-explainer-pattern` — **45–55s** flagship 3D kinetic typography + circular pedestal + Before→After split thumbnail formula.
  - `viral-explainer-pattern` — Center-focused `9:16` animated explainer Shorts (`MascotBot`, Particle Globe, Figma word boxes).
  - `planning-table` — Multi-agent **Draft → Review → Revise** pre-production room (`Researcher + Script Writer + 3D Director + Retention Critic`) with a 3D Quorum demo viewer.
  - `setup-editor`, `cut`, `motion`, `shorts`, `description` — Complete editing, audio mastering (`-14 LUFS`), captions & YouTube SEO toolkit.
- **Reusable Remotion Templates (`remotion/src/templates/`):**
  - `Studio3DExplainerTemplate.tsx` & `Studio3DThumbTemplate.tsx`
  - `ViralExplainerTemplate.tsx`
  - `Recap3DWidescreenTemplate.tsx`
  - `Story2DTemplate.tsx` (2D illustrated storybook + 2.5D parallax)
  - `AnimeDocumentaryTemplate.tsx` (5-scene cel-shaded anime documentary)
  - Plus `Explainer3D.tsx`, `Explainer3DV2.tsx`, and `motion/three/QuorumKit.tsx`!
- **Bundled Turnkey Assets:**
  - **15 royalty-free CC0 SFX WAVs** (`projects/_assets/sfx/`)
  - **3 royalty-free music tracks + beat grids** (`projects/_assets/music/`)
  - **Word-level timing CLI** (`pipeline/tools/measure_word_timing.py`, auto CUDA/CPU)
  - **Beat detector** (`pipeline/tools/beat_detect.py`)
  - **Virality Predictor weights** (`tools_3d/ai-virality-predictor/backend/model_metadata.json`)

---

## 5-Minute Quickstart

1. Install **Google Antigravity** and sign in with your Google account.
2. Unzip or clone this repo (e.g., `Documents\ai-faceless-3d-video-studio`).
3. Open Antigravity → **Projects → New Project → Add Folder** → pick this folder.
4. Run `/setup-editor` (one-time setup for Python/uv, Remotion, Three.js, FFmpeg & Whisper).
5. Open **[`PROMPT_PLAYBOOK.md`](./PROMPT_PLAYBOOK.md)** and paste a prompt like:
   ```text
   Follow the 3d-studio-explainer-pattern skill.
   Create a 45-50 second vertical 9:16 3D motion-graphics explainer video about: "<YOUR TOPIC>".
   Include voiceover, synced captions, SFX, and a Before->After split thumbnail!
   ```

---

## About the Creator

**Curated & packaged by Shanmukha RS**
- **GitHub:** [@shanmukha73](https://github.com/shanmukha73)
- **YouTube:** [@DarthVaderXP](https://www.youtube.com/@DarthVaderXP)
- **Website:** [www.everyly.in](https://www.everyly.in)
- **Sister Repo (Gaming):** [ai-gaming-video-editor](https://github.com/shanmukha73/ai-gaming-video-editor)

*Licensed under the MIT License — see [LICENSE](./LICENSE) and [CREDITS.md](./CREDITS.md).*
