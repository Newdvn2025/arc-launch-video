import React from "react";
import { Composition } from "remotion";
import { ArcLaunchVideo } from "./compositions/ArcLaunchVideo";
import { OPENING_FRAMES } from "./components/MetaOpening";
import defaultConfig from "./config.default.json";
import { StoryboardConfig } from "./types";

const cfg = defaultConfig as StoryboardConfig;

const calcTotalFrames = (c: StoryboardConfig) => {
  const openF = c.opening.enabled ? OPENING_FRAMES : 0;
  const shotsF = c.shots.reduce((acc, s) => acc + Math.max(1, Math.round(s.durationSec * c.fps)), 0);
  return openF + shotsF;
};

export const RemotionRoot: React.FC = () => {
  const claudeCfg: StoryboardConfig = {
    ...cfg,
    opening: {
      ...cfg.opening,
      skin: "claude-code",
      appName: "Claude Code",
      modelFrom: "Claude Opus 5",
      modelTo: "Claude Opus 5.5",
      tierFrom: "Standard",
      tierMid: "High",
      tierMax: "Max",
    },
  };

  const agyCfg: StoryboardConfig = {
    ...cfg,
    opening: {
      ...cfg.opening,
      skin: "antigravity",
      appName: "Antigravity",
      modelFrom: "Gemini 3 Pro",
      modelTo: "Gemini Ultra",
      tierFrom: "Fast",
      tierMid: "Deep",
      tierMax: "Ultra",
    },
  };

  return (
    <>
      <Composition
        id="ArcLaunchVideo"
        component={ArcLaunchVideo}
        durationInFrames={calcTotalFrames(cfg)}
        fps={cfg.fps}
        width={1920}
        height={1080}
        defaultProps={{ config: cfg }}
      />
      <Composition
        id="ArcLaunchVideo-ClaudeCode"
        component={ArcLaunchVideo}
        durationInFrames={calcTotalFrames(claudeCfg)}
        fps={cfg.fps}
        width={1920}
        height={1080}
        defaultProps={{ config: claudeCfg }}
      />
      <Composition
        id="ArcLaunchVideo-Antigravity"
        component={ArcLaunchVideo}
        durationInFrames={calcTotalFrames(agyCfg)}
        fps={cfg.fps}
        width={1920}
        height={1080}
        defaultProps={{ config: agyCfg }}
      />
    </>
  );
};
