---
name: arc-launch-video
description: Create viral Anthropic Claude Opus 5.5-style "one curve / arc" launch videos, city promos, brand films, and creative geometric variants (Arc, Metaphor Arc, Axis Spine, Y-Split) with an optional 11-second Meta UI breakthrough opening (Codex / Claude Code / Antigravity skins). Use whenever the user wants to make an arc/curve match-cut video, city curve promo ("城市弧度", "一条弧线"), Claude Opus 5.5 style promo, or generate storyboards, locked-arc image/video prompts, alignment guides, beat-synced audio, and Remotion/FFmpeg final renders from a single topic.
---

# Arc Launch Video (`arc-launch-video`)

Turn **any single topic** (a city, a product launch, a cuisine, a brand, a cultural theme) into a frame-accurate, beat-synced **"One Curve" Launch Film** modeled on Anthropic's *Claude Opus 5.5* launch aesthetic and enhanced with the viral **11-second Meta UI Breakthrough Opening** (`7oRrKeeydyU` style).

Works seamlessly across **Antigravity, Claude Code, and Codex** with zero vendor lock-in.

---

## Core Workflow (5-Step Pipeline)

Follow these 5 steps in strict order. Never skip Step 1's user alignment.

### Step 1: Align Parameters & Generation Mode (Ask First!)
Before generating anything, confirm these 4 choices with the user (provide sensible defaults if the user already specified them):
1. **Topic & Title**: e.g., 《杭州的弧度 / The Curves of Hangzhou》, 《AI 硬件进化史》, or a product launch name.
2. **Geometry & Creative Mode** (see `references/geometry_presets.md`):
   - `arc` *(Default)*: Classic convex upward arc (apex at 42%–48% height, Opus 5.5 / city curve standard).
   - `metaphor_arc`: Paired shape-metaphor match cuts along the same arc (e.g., sunrise ↔ salted egg yolk, tea hills ↔ zongzi).
   - `axis_spine`: Centered vertical axis symmetry ("一竖" / Spine style).
   - `y_split`: Centered Y-shaped dual-tone split ("两江交汇" / Chongqing style).
3. **Meta UI Opening (11s Breakthrough Intro)**:
   - Enabled *(Default)* or Disabled (start directly on Shot 1).
   - Skin choice: `codex` (dark desktop + Ultra purple-pink neon slider), `claude-code` (sleek terminal CLI), or `antigravity` (modern agentic studio).
   - Custom model upgrade text (e.g., `v1.0 → v2.0 Ultra`) and typed prompt text.
4. **Asset Generation Backend**:
   - **Prompt-Only Mode**: Export a complete Markdown + JSON storyboard containing **both** locked-arc Image Prompts and locked-camera Image-to-Video Prompts (clearly marking which ultra-fast shots `< 0.35s` can stay as high-res stills to save 50% cost).
   - **Auto-Generate Mode**: Detect and ask which local CLI / MCP tool / agent image-video generator the user wants to invoke (e.g., local image-generator, Nano Banana, Seedance, Kling, ChatCut MCP, custom CLI).

---

### Step 2: Plan the 38-Shot Storyboard (5-Quadrant Rule)
Read `references/beat_templates.json` and `references/prompt_formulas.md`.

Design **35–38 shots** (or 28 shots for the 30s Meta-opening edition) distributed across **5 visual quadrants** so the film never feels repetitive:
1. **Macro Landmarks / Horizons (25%)**: Sunrise, bridges, skylines, domes, mountains (anchor Opening #1–#3 and Final Hold).
2. **Micro Nature / Textures (20%)**: Dew-covered fruit, petals, water ripples, fur, leaves.
3. **Craft / Heritage / Artifacts (20%)**: Ceramics, embroidery, bronze, architecture eaves, instruments.
4. **Food / Daily Life / Warmth (20%)**: Bowl rims, steaming baskets, tea surface, pastries, lanterns.
5. **Cross-Media Art / Tech (15%)**: Blueprints, woodblock prints, paper-cuts, ink brush, silicon wafers, night sky/earth (place in mid-to-late rapid-cut section to eliminate "AI look").

**Mandatory Pacing & Contrast Rules**:
- **Alternate scale**: Never put 3 wide landscape shots in a row; alternate `Macro ↔ Micro`.
- **Alternate palette**: Alternate warm/cool and light/dark negative-space skies for visual pop.
- **Bookend closure**: Shot #1 and the Final Shot must echo the typed Prompt in the Meta Opening (e.g., "from opera fan to covered teacup").
- **Motion budget (Smart Cost Control)**:
  - Shots `#01–#14` and Final Hold (`>= 0.50s`): Mark `mediaType: "video"` (generate locked-off micro-motion clips).
  - Rapid-cut shots (`<= 0.40s`, roughly 15–18 shots): Mark `mediaType: "image"` (high-res stills cut at 5–10 frames look indistinguishable from video and punch harder on beats!).

Write the planned storyboard to `project/storyboard.json` conforming to `references/storyboard_schema.json`, and also export a human-readable `project/storyboard_prompts.md` with copy-pasteable Image & Video Prompts.

---

### Step 3: Generate Alignment Guide & Produce / Check Assets
1. Generate the exact `1920x1080` transparent alignment guide PNG:
   ```bash
   python3 <skill_dir>/scripts/generate_guide.py --mode arc --out project/guide.png
   ```
   *(Supports `--mode arc`, `axis_spine`, `y_split`.)*
2. If in **Prompt-Only Mode**, hand `project/storyboard_prompts.md` and `project/guide.png` to the user and instruct them to place generated files into `project/assets/01.png` (or `.mp4`), `02.png`, ...
3. If in **Auto-Generate Mode**, invoke the user's chosen image/video tool for each shot using the exact locked-geometry prompts from `references/prompt_formulas.md`.
4. **Mandatory Alignment QC**: Once assets are in `project/assets/`, run:
   ```bash
   python3 <skill_dir>/scripts/align_and_check.py --assets project/assets --guide project/guide.png --out project/qc_sheet.jpg
   ```
   Inspect `project/qc_sheet.jpg`. For any shot whose arc apex drifts > 5% from the cyan guide line, record a vertical `offsetY` / `scale` correction directly in `project/storyboard.json` (Remotion applies it automatically without re-generating the image!).

---

### Step 4: Prepare Beat-Synced Audio (Zero-Copyright Ready + Custom Swap)
Run the zero-dependency Python synthesizer to generate an instant, royalty-free audio track matched frame-for-frame to the chosen beat template (including Meta UI clicks, slider riser, mechanical typing, 1.4s pre-drop silence, zoom whoosh, and escalating 38-cut pulse beat with a clean vacuum drop before the final hold):
```bash
python3 <skill_dir>/scripts/generate_audio.py \
  --template opus_5_5_standard \
  --opening true \
  --out project/audio/master_track.wav
```
- If the user prefers AI-composed music (Suno / Udio / ChatCut Music), provide the exact music prompts from `references/prompt_formulas.md`.
- If the user supplies their own `custom_bgm.mp3/.wav`, pass `--custom-bgm <path>` (or set `audioPath` in `project/storyboard.json`) to mix the UI opening SFX seamlessly into their BGM at `10.10s`.

---

### Step 5: Render Final Film (Remotion Unified Engine or Lightweight FFmpeg)
#### Path A (Recommended): Remotion Studio Unified Render
Copy or link `project/storyboard.json`, `project/assets/`, and `project/audio/master_track.wav` into `templates/remotion-studio/public/project/`:
- **Interactive Preview & Fine-Tuning**: `npm run dev` (toggle `showGuide: true` in config to visually inspect arc alignment in real time!).
- **Final 1080p Render**:
  ```bash
  npx remotion render ArcLaunchVideo out/final_film.mp4 --codec h264
  ```
#### Path B (Lightweight Fallback): Pure FFmpeg Hard-Cut Assembler
If Node/Remotion is unavailable, run:
```bash
python3 <skill_dir>/scripts/assemble_ffmpeg.py \
  --storyboard project/storyboard.json \
  --assets project/assets \
  --audio project/audio/master_track.wav \
  --out project/final_ffmpeg.mp4
```

---

## Quality Guardrails (Non-Negotiable)
1. **100% Hard Cuts Only** inside the main montage — zero crossfades, zero flash-whites, zero zoom-blur transitions.
2. **Eye-Trace Lock**: Every shot's geometric anchor (arc apex / vertical spine / Y-junction) must hit the exact same pixel zone (`±3%`).
3. **Clean Negative Space**: The upper 42% above the arc must remain clean and low-frequency so bilingual serif titles read effortlessly at 720p+.
4. **Pre-Drop Silence**: When using the 11s Meta UI Opening, always preserve the `1.2s–1.5s` audio vacuum during `"Rendering..." → "Done"` right before the video card expands fullscreen.
