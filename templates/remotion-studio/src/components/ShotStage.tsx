import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { GeometryMode, ShotItem } from "../types";

export const ShotStage: React.FC<{
  shot: ShotItem;
  geometryMode: GeometryMode;
  isFinal?: boolean;
}> = ({ shot, geometryMode, isFinal }) => {
  const isDarkText = shot.textTheme === "dark";
  const textColor = isDarkText ? "#18181b" : "#ffffff";
  const subColor = isDarkText ? "rgba(24,24,27,0.72)" : "rgba(255,255,255,0.78)";

  const renderVisual = () => {
    if (shot.asset) {
      const style: React.CSSProperties = {
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `translateY(${shot.offsetY ?? 0}px) scale(${shot.scale ?? 1})`,
      };
      if (shot.mediaType === "video") {
        return <OffthreadVideo src={staticFile(shot.asset)} muted style={style} />;
      }
      return <Img src={staticFile(shot.asset)} style={style} />;
    }

    // Built-in geometric demo preview visual when assets are not attached yet
    const bg = shot.demoBg ?? "#0f172a";
    const arcColor = shot.demoArcColor ?? "#d97706";

    if (geometryMode === "axis_spine") {
      return (
        <div style={{ width: "100%", height: "100%", background: bg, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              bottom: 0,
              width: 14,
              transform: "translateX(-50%)",
              background: `linear-gradient(180deg, transparent 0%, ${arcColor} 30%, #fff 50%, ${arcColor} 70%, transparent 100%)`,
              boxShadow: `0 0 60px ${arcColor}`,
            }}
          />
        </div>
      );
    }

    if (geometryMode === "y_split") {
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
          <polygon points="0,120 960,620 960,1080 0,1080" fill="#7c2d12" />
          <polygon points="1920,120 960,620 960,1080 1920,1080" fill="#134e4a" />
          <polygon points="0,0 1920,0 1920,120 960,620 0,120" fill={bg} />
          <line x1="0" y1="120" x2="960" y2="620" stroke="#fb923c" strokeWidth="6" />
          <line x1="1920" y1="120" x2="960" y2="620" stroke="#2dd4bf" strokeWidth="6" />
          <line x1="960" y1="620" x2="960" y2="1080" stroke="#ffffff" strokeWidth="5" />
        </svg>
      );
    }

    return (
      <div style={{ width: "100%", height: "100%", background: bg, position: "relative", overflow: "hidden" }}>
        {/* Exact mathematical convex arc: cx=960, cy=2600, r=2110 */}
        <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
          <defs>
            <radialGradient id={`g-${shot.index}`} cx="50%" cy="15%" r="65%">
              <stop offset="0%" stopColor={arcColor} stopOpacity="1" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="1" />
            </radialGradient>
          </defs>
          <circle cx="960" cy="2600" r="2110" fill={`url(#g-${shot.index})`} />
        </svg>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {renderVisual()}

      {/* Clean Bilingual Serif Title in Upper Negative Space */}
      {(shot.titleZh || shot.titleEn) && (
        <div
          style={{
            position: "absolute",
            top: isFinal ? 210 : 195,
            left: 0,
            right: 0,
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          {shot.titleZh && (
            <div
              style={{
                fontFamily: "'Songti SC', 'Noto Serif SC', Georgia, serif",
                fontSize: isFinal ? 68 : 48,
                fontWeight: 500,
                color: textColor,
                letterSpacing: isFinal ? 12 : 6,
                textShadow: isDarkText ? "none" : "0 2px 18px rgba(0,0,0,0.45)",
              }}
            >
              {shot.titleZh}
            </div>
          )}
          {shot.titleEn && (
            <div
              style={{
                marginTop: 8,
                fontSize: isFinal ? 20 : 15,
                letterSpacing: 5,
                color: subColor,
                textTransform: "uppercase",
                fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
              }}
            >
              {shot.titleEn}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
