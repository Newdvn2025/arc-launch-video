export type GeometryMode = "arc" | "metaphor_arc" | "axis_spine" | "y_split";
export type OpeningSkin = "codex" | "claude-code" | "antigravity";

export interface OpeningConfig {
  enabled: boolean;
  skin: OpeningSkin;
  appName: string;
  greeting: string;
  modelFrom: string;
  modelTo: string;
  tierFrom: string;
  tierMid: string;
  tierMax: string;
  promptText: string;
  videoCardTitle: string;
  firstShotAsset?: string;
}

export interface ShotItem {
  index: number;
  titleZh: string;
  titleEn: string;
  durationSec: number;
  mediaType: "image" | "video";
  asset?: string;
  offsetY?: number;
  scale?: number;
  textTheme?: "light" | "dark";
  /** Optional fallback color for demo preview without local media */
  demoBg?: string;
  demoArcColor?: string;
}

export interface StoryboardConfig {
  projectTitle: string;
  subtitleEn: string;
  geometryMode: GeometryMode;
  fps: number;
  showGuide: boolean;
  audioPath?: string;
  opening: OpeningConfig;
  shots: ShotItem[];
}
