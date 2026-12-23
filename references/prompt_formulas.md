# Prompt 黄金公式与跨媒介词库

## 1. 文生图 Prompt 公式（Image Prompt）

### A. 标准圆弧 (`arc` / `metaphor_arc`)
```text
Fixed front-facing locked-off symmetrical camera, extreme minimalist editorial photography. The [SUBJECT] forms a smooth, gentle upward-curving convex arc occupying the lower half of the frame, with the highest apex of the arc precisely at 45% height from the top edge, sloping symmetrically down toward the left and right edges. The upper 45% of the frame is completely clean, uncluttered negative space in [CLEAN_BG_COLOR_OR_SKY]. Ultra-rich tactile micro-texture on the subject, cinematic [LIGHTING_STYLE], crisp focus along the arc edge, 16:9 widescreen, 8k, no text, no watermark.
```

### B. 中轴一竖 (`axis_spine`)
```text
Strict bilateral symmetrical composition centered on a single dramatic vertical axis line running dead-center from top to bottom of the 16:9 frame. The [SUBJECT] forms a bold vertical spine along the center line, flanked by balanced minimalist negative space or symmetrical architecture on both sides. Dramatic chiaroscuro lighting, epic cinematic scale, 8k, no text.
```

### C. 两江 Y 字 (`y_split`)
```text
Strict symmetrical Y-shaped perspective composition dividing the 16:9 frame into three regions meeting at a glowing central vertex slightly below center. Left side bathed in warm amber-gold tones, right side bathed in cool teal-cyan tones. The [SUBJECT] naturally aligns its structural edges along the central Y-junction. Cinematic film grain, architectural precision, 8k, no text.
```

---

## 2. 图生视频动态 Prompt 公式（Image-to-Video Prompt）
> **核心红线**：绝对禁止镜头推拉摇移！否则弧线漂移，Match Cut 彻底失效。

```text
Static locked-off tripod camera, absolutely zero camera movement, zero pan, zero tilt, zero zoom. Keep the arc horizon/edge completely frozen in position. Only subtle, organic internal motion within the frame: [SPECIFIC_MICRO_MOTION, e.g., gentle rising steam / slow shimmering water ripples / drifting clouds / flickering warm lantern light / sparks floating upward]. Photorealistic, smooth 30fps, cinematic lighting.
```

**常见局部微动态词库（按题材替换）**：
- 美食类：`delicate wispy steam rising slowly upwards, subtle oil glisten`
- 水景类：`gentle slow-moving water ripples catching golden sunlight`
- 建筑/地标：`soft drifting clouds in the upper sky, subtle twinkling lights`
- 非遗/工艺：`soft dust motes floating in a warm sunbeam, subtle fabric/silk shimmer`
- 科技/夜景：`subtle glowing light pulses traveling smoothly along the curved edge`

---

## 3. 跨媒介艺术质感词库（用于第 15–35 刀打破 AI 写实疲劳）
在中后段快切区插入 4–6 镜以下风格，高级感立刻翻倍：
- **工程蓝晒**：`vintage architectural cyanotype blueprint on deep Prussian blue paper, white chalk arc lines`
- **中式剪纸**：`intricate traditional Chinese red paper-cut folk art backlit against warm rice paper`
- **木刻版画**：`high-contrast monochrome black-and-white woodblock engraving print on aged cream paper`
- **微距细胞/地质切片**：`scientific macro photography of translucent agate mineral cross-section / botanical leaf veins`
- **热成像/光谱**：`vibrant scientific thermal imaging palette with glowing magenta, gold, and violet contours`
- **水墨一笔**：`minimalist Zen black sumi-e ink brushstroke forming a bold convex arc on textured xuan paper`

---

## 4. Suno / Udio / AI 作曲 Prompt（当用户想替换原创 BGM 时）
```text
Minimalist cinematic electronic pulse, Anthropic / Apple keynote launch film style, 110 BPM, 20 seconds structure. Starts with a restrained, crisp single-note marimba and subtle sub-bass pulse for 3 seconds, abruptly tightens percussion at 3.5 seconds, then builds an unstoppable hypnotic crescendo with layered warm analog arpeggios, tight rimshots, and rising tension until 16 seconds, followed by a sudden dramatic silence/vacuum drop into a single airy resonant ambient chord tail. No vocals, ultra-clean modern mastering.
```
