import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { OpeningConfig, OpeningSkin } from "../types";

const SKIN_THEMES: Record<
  OpeningSkin,
  {
    bg: string;
    sidebar: string;
    panel: string;
    border: string;
    accent: string;
    sliderGrad: string;
    bubbleBg: string;
    fontMono: boolean;
    badgeLabel: string;
  }
> = {
  codex: {
    bg: "#171717",
    sidebar: "#111111",
    panel: "#242426",
    border: "rgba(255,255,255,0.12)",
    accent: "#c084fc",
    sliderGrad: "linear-gradient(90deg, #3b82f6 0%, #8b5cf6 52%, #e879f9 100%)",
    bubbleBg: "#2563eb",
    fontMono: false,
    badgeLabel: "Codex",
  },
  "claude-code": {
    bg: "#161514",
    sidebar: "#100f0e",
    panel: "#23211f",
    border: "rgba(217,119,87,0.28)",
    accent: "#d97757",
    sliderGrad: "linear-gradient(90deg, #b45309 0%, #d97757 55%, #fb923c 100%)",
    bubbleBg: "#9a3412",
    fontMono: true,
    badgeLabel: "Claude Code",
  },
  antigravity: {
    bg: "#0e1118",
    sidebar: "#090b10",
    panel: "#191e2b",
    border: "rgba(96,165,250,0.24)",
    accent: "#60a5fa",
    sliderGrad: "linear-gradient(90deg, #2563eb 0%, #6366f1 50%, #38bdf8 100%)",
    bubbleBg: "#1d4ed8",
    fontMono: false,
    badgeLabel: "Antigravity",
  },
};

const CursorSVG: React.FC<{ x: number; y: number; clicking?: boolean }> = ({
  x,
  y,
  clicking,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `scale(${clicking ? 0.86 : 1})`,
      transformOrigin: "top left",
      pointerEvents: "none",
      zIndex: 80,
      filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.65))",
    }}
  >
    <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
      <path
        d="M3 2L24 14.5L14.2 16.8L10 27L3 2Z"
        fill="#ffffff"
        stroke="#111111"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const OPENING_FRAMES = 335; // 11.17s @ 30fps

export const MetaOpening: React.FC<{
  config: OpeningConfig;
  projectTitle: string;
  subtitleEn: string;
}> = ({ config, projectTitle, subtitleEn }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = SKIN_THEMES[config.skin] ?? SKIN_THEMES.codex;

  // Timeline milestones (30fps):
  // 0-18 (0.0-0.6s): Static desktop, cursor moves to model selector
  // 18-45 (0.6-1.5s): Camera zooms 2.15x into bottom-right selector, dropdown opens at f24
  // 45-72 (1.5-2.4s): Cursor moves up to upgraded model & clicks at f56
  // 72-108 (2.4-3.6s): Effort slider pops open, drags 0 -> 100% Ultra (neon glow!)
  // 108-225 (3.6-7.5s): Camera pans slightly left to input box, typewriter types promptText
  // 225-270 (7.5-9.0s): Click Send (f226) -> Blue bubble + "正在渲染..." -> "已完成渲染" + video card (f260)
  // 270-315 (9.0-10.5s): Click video card (f274) -> Seamless Scale-Up fullscreen breakthrough!
  // 315-335 (10.5-11.17s): Fullscreen hold + title fades in above arc

  const modelUpgraded = frame >= 56;
  const dropdownOpen = frame >= 24 && frame < 58;
  const sliderOpen = frame >= 64 && frame < 112;
  const sent = frame >= 228;
  const renderDone = frame >= 256;

  // Slider drag progress (f72 -> f106)
  const sliderProgress = interpolate(frame, [72, 105], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.25, 0.9, 0.3, 1),
  });
  const currentTier =
    sliderProgress < 0.35
      ? config.tierFrom
      : sliderProgress < 0.82
      ? config.tierMid
      : config.tierMax;
  const isUltra = sliderProgress >= 0.82;

  // Typewriter progress (f112 -> f220)
  const typedLen = Math.floor(
    interpolate(frame, [112, 220], [0, config.promptText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  const typedText = config.promptText.slice(0, typedLen);

  // Virtual camera zoom & pan (applied to UI workspace before fullscreen takeover)
  const camScale =
    frame < 18
      ? 1
      : frame < 112
      ? interpolate(frame, [18, 42], [1, 2.1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : frame < 228
      ? interpolate(frame, [112, 132], [2.1, 1.55], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(frame, [228, 255], [1.55, 1.25], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

  const camX =
    frame < 112
      ? interpolate(frame, [18, 42], [0, -340], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : frame < 228
      ? interpolate(frame, [112, 132], [-340, -60], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(frame, [228, 255], [-60, -40], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const camY =
    frame < 112
      ? interpolate(frame, [18, 42], [0, -290], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        })
      : frame < 228
      ? interpolate(frame, [112, 132], [-290, -190], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        })
      : interpolate(frame, [228, 255], [-190, -10], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  // Cursor path in workspace coordinates (1920x1080)
  const cursorX =
    frame < 24
      ? interpolate(frame, [0, 22], [1100, 1285], { extrapolateRight: "clamp" })
      : frame < 58
      ? interpolate(frame, [24, 52], [1285, 1265], { extrapolateRight: "clamp" })
      : frame < 72
      ? interpolate(frame, [58, 70], [1265, 1140], { extrapolateRight: "clamp" })
      : frame < 108
      ? interpolate(frame, [72, 105], [1140, 1370], {
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.25, 0.9, 0.3, 1),
        })
      : frame < 226
      ? interpolate(frame, [108, 222], [1370, 1412], { extrapolateRight: "clamp" })
      : interpolate(frame, [226, 272], [1412, 860], {
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });

  const cursorY =
    frame < 24
      ? interpolate(frame, [0, 22], [650, 868], { extrapolateRight: "clamp" })
      : frame < 58
      ? interpolate(frame, [24, 52], [868, 725], { extrapolateRight: "clamp" })
      : frame < 72
      ? interpolate(frame, [58, 70], [725, 760], { extrapolateRight: "clamp" })
      : frame < 108
      ? 760
      : frame < 226
      ? interpolate(frame, [108, 222], [760, 868], { extrapolateRight: "clamp" })
      : interpolate(frame, [226, 272], [868, 600], {
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.cubic),
        });

  const isClicking =
    (frame >= 22 && frame <= 26) ||
    (frame >= 54 && frame <= 58) ||
    (frame >= 224 && frame <= 228) ||
    (frame >= 272 && frame <= 276);

  // Breakthrough fullscreen expansion of the video card (f276 -> f310)
  const expandProgress = spring({
    frame: Math.max(0, frame - 276),
    fps,
    config: { damping: 18, stiffness: 85, mass: 0.9 },
  });

  const titleOpacity = interpolate(frame, [302, 322], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderFirstShotVisual = () => {
    if (config.firstShotAsset) {
      return (
        <Img
          src={staticFile(config.firstShotAsset)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      );
    }
    // Rich built-in golden crimson fan arc fallback when no local asset is supplied yet
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "radial-gradient(circle at 50% 25%, #2b0d0d 0%, #0d0505 70%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "45.4%",
            width: "220%",
            height: "220%",
            transform: "translateX(-50%)",
            borderRadius: "50%",
            background:
              "repeating-conic-gradient(from -90deg at 50% 50%, #991b1b 0deg 6deg, #d97706 6deg 8deg, #7f1d1d 8deg 14deg)",
            boxShadow: "0 -12px 60px rgba(217, 119, 6, 0.45)",
          }}
        />
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        fontFamily: theme.fontMono
          ? "'SF Mono', 'Fira Code', Menlo, monospace"
          : "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Scaled Virtual Camera UI Layer */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
          transformOrigin: "center center",
          display: "flex",
        }}
      >
        {/* Left Sidebar */}
        <div
          style={{
            width: 260,
            height: "100%",
            backgroundColor: theme.sidebar,
            borderRight: `1px solid ${theme.border}`,
            padding: "28px 20px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            color: "rgba(255,255,255,0.55)",
            fontSize: 16,
          }}
        >
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f56" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#ffbd2e" }} />
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#27c93f" }} />
          </div>
          <div style={{ color: "#fff", fontWeight: 600, fontSize: 18 }}>{config.appName}</div>
          <div>+ 新建任务</div>
          <div>工作空间</div>
          <div>Skills 技能库</div>
          <div style={{ color: theme.accent }}>• arc-launch-video</div>
        </div>

        {/* Main Workspace */}
        <div
          style={{
            flex: 1,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Center Greeting (fades out once sent) */}
          {!sent && (
            <div
              style={{
                fontSize: 44,
                fontWeight: 600,
                color: "#ffffff",
                letterSpacing: 1.5,
                marginBottom: 120,
                opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              {config.greeting}
            </div>
          )}

          {/* Conversation Stream after Send */}
          {sent && (
            <div
              style={{
                width: 820,
                display: "flex",
                flexDirection: "column",
                gap: 24,
                marginBottom: 140,
              }}
            >
              {/* User Prompt Bubble */}
              <div
                style={{
                  alignSelf: "flex-end",
                  backgroundColor: theme.bubbleBg,
                  color: "#fff",
                  padding: "16px 22px",
                  borderRadius: 18,
                  fontSize: 20,
                  lineHeight: 1.5,
                  maxWidth: 680,
                }}
              >
                {config.promptText}
              </div>

              {/* Status + Rendered Video Card */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 17 }}>
                  {renderDone
                    ? `✓ 已完成渲染 · ${projectTitle}`
                    : `◌ 正在渲染《${projectTitle}》...`}
                </div>

                {renderDone && frame < 276 && (
                  <div
                    style={{
                      width: 440,
                      height: 248,
                      borderRadius: 14,
                      overflow: "hidden",
                      border: `1.5px solid ${theme.border}`,
                      position: "relative",
                      boxShadow: "0 18px 45px rgba(0,0,0,0.6)",
                    }}
                  >
                    {renderFirstShotVisual()}
                    <div
                      style={{
                        position: "absolute",
                        left: 14,
                        bottom: 14,
                        background: "rgba(0,0,0,0.72)",
                        color: "#fff",
                        padding: "6px 12px",
                        borderRadius: 8,
                        fontSize: 14,
                        backdropFilter: "blur(6px)",
                      }}
                    >
                      ▶ {config.videoCardTitle}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dropdown Menu Popup */}
          {dropdownOpen && (
            <div
              style={{
                position: "absolute",
                right: 340,
                bottom: 248,
                width: 260,
                background: "#1f1f22",
                border: `1px solid ${theme.border}`,
                borderRadius: 14,
                padding: 10,
                boxShadow: "0 20px 50px rgba(0,0,0,0.75)",
                zIndex: 30,
              }}
            >
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", padding: "4px 10px" }}>
                选择模型
              </div>
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  color: "#fff",
                  background: frame >= 44 ? "rgba(255,255,255,0.12)" : "transparent",
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                {config.modelTo}
              </div>
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  color: "rgba(255,255,255,0.65)",
                  fontSize: 16,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>{config.modelFrom}</span>
                <span>✓</span>
              </div>
            </div>
          )}

          {/* Effort Slider Popup (Ultra Neon Glow) */}
          {sliderOpen && (
            <div
              style={{
                position: "absolute",
                right: 340,
                bottom: 248,
                width: 340,
                background: "#1f1f22",
                border: `1px solid ${isUltra ? theme.accent : theme.border}`,
                borderRadius: 16,
                padding: "18px 22px",
                boxShadow: isUltra
                  ? `0 0 36px ${theme.accent}55, 0 20px 50px rgba(0,0,0,0.75)`
                  : "0 20px 50px rgba(0,0,0,0.75)",
                zIndex: 30,
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  fontSize: 22,
                  fontWeight: 700,
                  color: isUltra ? theme.accent : "#ffffff",
                  marginBottom: 4,
                }}
              >
                {currentTier}
              </div>
              <div
                style={{
                  textAlign: "center",
                  fontSize: 13,
                  color: "rgba(255,255,255,0.55)",
                  marginBottom: 16,
                }}
              >
                {config.modelTo} ›
              </div>
              <div
                style={{
                  position: "relative",
                  height: 22,
                  borderRadius: 999,
                  background: "#111114",
                  border: "1px solid rgba(255,255,255,0.14)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(8, sliderProgress * 100)}%`,
                    height: "100%",
                    background: theme.sliderGrad,
                    borderRadius: 999,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 1,
                    left: `calc(${sliderProgress * 100}% - ${sliderProgress * 20}px)`,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#ffffff",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
                  }}
                />
              </div>
            </div>
          )}

          {/* Bottom Composer Input Box */}
          <div
            style={{
              position: "absolute",
              bottom: 140,
              width: 920,
              backgroundColor: theme.panel,
              border: `1px solid ${theme.border}`,
              borderRadius: 22,
              padding: "20px 24px 16px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              boxShadow: "0 20px 55px rgba(0,0,0,0.5)",
            }}
          >
            <div
              style={{
                minHeight: 34,
                fontSize: 21,
                color: typedText && !sent ? "#ffffff" : "rgba(255,255,255,0.38)",
                lineHeight: 1.45,
              }}
            >
              {!sent && typedText ? (
                <>
                  {typedText}
                  <span style={{ opacity: frame % 16 < 8 ? 1 : 0, color: theme.accent }}>|</span>
                </>
              ) : (
                `和 ${config.appName} 一起创作`
              )}
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: 15,
                color: "rgba(255,255,255,0.65)",
              }}
            >
              <div style={{ display: "flex", gap: 16 }}>
                <span>+ 完全访问</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ color: isUltra ? theme.accent : "rgba(255,255,255,0.85)", fontWeight: 500 }}>
                  ⚡ {modelUpgraded ? config.modelTo : config.modelFrom}{" "}
                  <strong style={{ color: isUltra ? theme.accent : "#fff" }}>
                    {frame >= 72 ? currentTier : config.tierFrom}
                  </strong>
                </span>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background: typedText && !sent ? "#ffffff" : "rgba(255,255,255,0.22)",
                    color: "#111",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: 18,
                  }}
                >
                  ↑
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Virtual Mouse Cursor */}
        {frame < 278 && <CursorSVG x={cursorX} y={cursorY} clicking={isClicking} />}
      </div>

      {/* Seamless Breakthrough Fullscreen Expansion Layer (f276 -> f335) */}
      {frame >= 276 && (
        <div
          style={{
            position: "absolute",
            left: interpolate(expandProgress, [0, 1], [630, 0]),
            top: interpolate(expandProgress, [0, 1], [470, 0]),
            width: interpolate(expandProgress, [0, 1], [550, 1920]),
            height: interpolate(expandProgress, [0, 1], [310, 1080]),
            borderRadius: interpolate(expandProgress, [0, 1], [16, 0]),
            overflow: "hidden",
            zIndex: 90,
            boxShadow: "0 30px 90px rgba(0,0,0,0.85)",
          }}
        >
          {renderFirstShotVisual()}
          {/* Main Opening Title floating cleanly in upper negative space */}
          <div
            style={{
              position: "absolute",
              top: 190,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: titleOpacity,
              transform: `translateY(${interpolate(titleOpacity, [0, 1], [14, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: "'Songti SC', 'Noto Serif SC', Georgia, serif",
                fontSize: 64,
                fontWeight: 500,
                color: "#ffffff",
                letterSpacing: 10,
                textShadow: "0 4px 24px rgba(0,0,0,0.5)",
              }}
            >
              {projectTitle}
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 18,
                letterSpacing: 6,
                color: "rgba(255,255,255,0.82)",
                textTransform: "uppercase",
              }}
            >
              {subtitleEn}
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
