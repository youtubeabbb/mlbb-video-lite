import React from "react";
import { Appear, Heading, Segment, TitleCard } from "../style";

/** Media-free demo so the project renders right after setup. */
export const Demo: React.FC = () => (
  <Segment theme="purple">
    <div style={{ position: "absolute", top: 220, width: 1920, display: "flex", justifyContent: "center" }}>
      <Heading kicker="MLBB video lite" title="It works!" />
    </div>
    <Appear at={0.8} from="up" style={{ position: "absolute", top: 560, width: 1920, display: "flex", justifyContent: "center" }}>
      <TitleCard kicker="Next step" title="Add your VO + assets" server={false} />
    </Appear>
  </Segment>
);
