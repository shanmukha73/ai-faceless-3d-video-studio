import React from "react";
import { Composition } from "remotion";
import { calculateCutReviewMetadata, CutReview, CutReviewProps } from "./CutReview";
import { Explainer3D, Explainer3DProps } from "./Explainer3D";
import { Explainer3DV2, Explainer3DV2Props } from "./Explainer3DV2";
import { calculateFinalMetadata, Final, FinalProps } from "./Final";
import { calculateFinalSubsetMetadata, FinalSubset, FinalSubsetProps } from "./FinalSubset";
import { calculateMainMetadata, Main, MainProps } from "./Main";
import { calculateChapterReelMetadata, ChapterReel, ChapterReelProps } from "./motion/chapters";
import { calculateHookPreviewMetadata, HookPreview, HookPreviewProps } from "./motion/hookPreview";
import { calculateReelMetadata, MotionReel, ReelProps } from "./MotionReel";
import { calculateShortMetadata, Short, ShortProps } from "./Short";
import { calculateShortV2Metadata, ShortV2, ShortV2Props } from "./ShortV2";

// Reference showcase templates live in ./templates/ (copy & wire your project's audio/assets to render):
// - Studio3DExplainerTemplate.tsx   (flagship 3D product-style motion graphics)
// - Studio3DThumbTemplate.tsx       (Before -> After split thumbnail)
// - ViralExplainerTemplate.tsx      (MascotBot + Figma word boxes + 3D Particle Globe)
// - Recap3DWidescreenTemplate.tsx   (16:9 3D animated recap with VO)
// - Story2DTemplate.tsx             (2D illustrated storybook + 2.5D parallax)
// - AnimeDocumentaryTemplate.tsx    (5-scene cel-shaded anime documentary)

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Main" component={Main} durationInFrames={30} fps={25} width={1920} height={1080} defaultProps={{ project: "example" } satisfies MainProps} calculateMetadata={calculateMainMetadata} />
      <Composition id="Final" component={Final} durationInFrames={30} fps={25} width={1920} height={1080} defaultProps={{ project: "example", motionFile: "motion.json" } satisfies FinalProps} calculateMetadata={calculateFinalMetadata} />
      <Composition id="FinalSubset" component={FinalSubset} durationInFrames={30} fps={25} width={1920} height={1080} defaultProps={{ project: "example", motionFile: "motion.json" } satisfies FinalSubsetProps} calculateMetadata={calculateFinalSubsetMetadata} />
      <Composition id="MotionReel" component={MotionReel} durationInFrames={30} fps={25} width={1920} height={1080} defaultProps={{ project: "example", motionFile: "motion.json" } satisfies ReelProps} calculateMetadata={calculateReelMetadata} />
      <Composition id="ChapterReel" component={ChapterReel} durationInFrames={30} fps={25} width={1920} height={1080} defaultProps={{ project: "example", motionFile: "motion.json" } satisfies ChapterReelProps} calculateMetadata={calculateChapterReelMetadata} />
      <Composition
        id="HookPreview"
        component={HookPreview}
        durationInFrames={90}
        fps={25}
        width={1920}
        height={1080}
        defaultProps={{ item: { id: "H0", type: "scene-headline", from: 0.1, to: 3.2, title: "3D Video Studio", sub: "Run /setup-editor to customize" } } satisfies HookPreviewProps}
        calculateMetadata={calculateHookPreviewMetadata}
      />
      <Composition id="ShortV2" component={ShortV2} durationInFrames={30} fps={25} width={1080} height={1920} defaultProps={{ project: "example", segments: [{ from: 0, to: 6 }], content: "example", audioSrc: "work/cut_master.wav" } satisfies ShortV2Props} calculateMetadata={calculateShortV2Metadata} />
      <Composition id="Short" component={Short} durationInFrames={30} fps={25} width={1080} height={1920} defaultProps={{ project: "example", segments: [{ from: 0, to: 6 }], audioSrc: "work/cut_master.wav" } satisfies ShortProps} calculateMetadata={calculateShortMetadata} />
      <Composition id="CutReview" component={CutReview} durationInFrames={30} fps={30} width={1920} height={1080} defaultProps={{ project: "example" } satisfies CutReviewProps} calculateMetadata={calculateCutReviewMetadata} />
      <Composition id="Explainer3D" component={Explainer3D} durationInFrames={150} fps={30} width={1920} height={1080} defaultProps={{} satisfies Explainer3DProps} />
      <Composition id="Explainer3DV2" component={Explainer3DV2} durationInFrames={180} fps={30} width={1920} height={1080} defaultProps={{} satisfies Explainer3DV2Props} />
    </>
  );
};
