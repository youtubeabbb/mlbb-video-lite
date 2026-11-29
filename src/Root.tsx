import React from "react";
import { Composition } from "remotion";
import { Demo } from "./videos/Demo";

export const RemotionRoot: React.FC = () => (
  <>
    {/* Register each new video here, e.g.
        <Composition id="MyVideo" component={MyVideo} durationInFrames={MY_FRAMES} fps={60} width={1920} height={1080} /> */}
    <Composition id="Demo" component={Demo} durationInFrames={240} fps={60} width={1920} height={1080} />
  </>
);
