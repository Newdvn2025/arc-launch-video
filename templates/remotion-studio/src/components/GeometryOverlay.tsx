import React from "react";
import { GeometryMode } from "../types";

export const GeometryOverlay: React.FC<{
  mode: GeometryMode;
  visible: boolean;
}> = ({ mode, visible }) => {
  if (!visible) return null;

  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 99,
      }}
    >
      {(mode === "arc" || mode === "metaphor_arc") && (
        <>
          {/* Tolerance band */}
          <circle
            cx={960}
            cy={2600}
            r={2134}
            fill="none"
            stroke="rgba(0, 235, 255, 0.35)"
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          <circle
            cx={960}
            cy={2600}
            r={2086}
            fill="none"
            stroke="rgba(0, 235, 255, 0.35)"
            strokeWidth={2}
            strokeDasharray="10 8"
          />
          {/* Main locked arc: apex at y=490 (45.4%) */}
          <circle
            cx={960}
            cy={2600}
            r={2110}
            fill="none"
            stroke="rgba(0, 235, 255, 0.9)"
            strokeWidth={3.5}
          />
          {/* Apex crosshair */}
          <line x1={920} y1={490} x2={1000} y2={490} stroke="#ffa532" strokeWidth={2.5} />
          <line x1={960} y1={460} x2={960} y2={520} stroke="#ffa532" strokeWidth={2.5} />
          {/* Title safe zone */}
          <rect
            x={480}
            y={150}
            width={960}
            height={215}
            fill="none"
            stroke="rgba(0, 235, 255, 0.3)"
            strokeWidth={1.5}
            strokeDasharray="8 8"
          />
        </>
      )}

      {mode === "axis_spine" && (
        <>
          <line x1={960} y1={0} x2={960} y2={1080} stroke="rgba(0, 235, 255, 0.9)" strokeWidth={4} />
          <line x1={870} y1={0} x2={870} y2={1080} stroke="rgba(0, 235, 255, 0.35)" strokeWidth={2} strokeDasharray="10 8" />
          <line x1={1050} y1={0} x2={1050} y2={1080} stroke="rgba(0, 235, 255, 0.35)" strokeWidth={2} strokeDasharray="10 8" />
          <line x1={900} y1={540} x2={1020} y2={540} stroke="#ffa532" strokeWidth={2.5} />
        </>
      )}

      {mode === "y_split" && (
        <>
          <line x1={0} y1={120} x2={960} y2={620} stroke="#ffa532" strokeWidth={4} />
          <line x1={1920} y1={120} x2={960} y2={620} stroke="#00ebff" strokeWidth={4} />
          <line x1={960} y1={620} x2={960} y2={1080} stroke="rgba(255,255,255,0.9)" strokeWidth={4} />
        </>
      )}
    </svg>
  );
};
