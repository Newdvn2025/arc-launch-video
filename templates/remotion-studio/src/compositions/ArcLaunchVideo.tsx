import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { StoryboardConfig } from "../types";
import { MetaOpening, OPENING_FRAMES } from "../components/MetaOpening";
import { ShotStage } from "../components/ShotStage";
import { GeometryOverlay } from "../components/GeometryOverlay";

export const ArcLaunchVideo: React.FC<{ config: StoryboardConfig }> = ({ config }) => {
  const { fps } = useVideoConfig();
  const openingFrames = config.opening.enabled ? OPENING_FRAMES : 0;

  let cursorFrame = openingFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* Optional Master Audio Track */}
      {config.audioPath && <Audio src={staticFile(config.audioPath)} />}

      {/* Optional 11.17s Meta UI Breakthrough Opening */}
      {config.opening.enabled && (
        <Sequence from={0} durationInFrames={openingFrames}>
          <MetaOpening
            config={config.opening}
            projectTitle={config.projectTitle}
            subtitleEn={config.subtitleEn}
          />
        </Sequence>
      )}

      {/* Frame-Accurate Hard-Cut Montage */}
      {config.shots.map((shot, idx) => {
        const startFrame = cursorFrame;
        const durFrames = Math.max(1, Math.round(shot.durationSec * fps));
        cursorFrame += durFrames;
        const isFinal = idx === config.shots.length - 1;
        return (
          <Sequence key={shot.index} from={startFrame} durationInFrames={durFrames}>
            <ShotStage
              shot={shot}
              geometryMode={config.geometryMode}
              isFinal={isFinal}
            />
          </Sequence>
        );
      })}

      {/* Toggleable Real-Time Geometry Alignment Overlay */}
      <GeometryOverlay mode={config.geometryMode} visible={config.showGuide} />
    </AbsoluteFill>
  );
};
