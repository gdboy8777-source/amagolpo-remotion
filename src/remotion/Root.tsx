import React from "react";
import { Composition } from "remotion";
import { Amagolpo } from "../video/Amagolpo";
import { TOTAL_FRAMES, FPS } from "../story/chapters";

export const RemotionRoot: React.FC = () => (
  <Composition id="Amagolpo" component={Amagolpo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />
);
