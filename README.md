# `arc-launch-video` — 「一条弧线」发布会大片全流程开源 Agent Skill

> 基于全网 16 支现象级爆款（含原版 *Introducing Claude Opus 5.5*、成都破壁开场版、上海、深圳、山河入馔、中国脊梁、重庆两江等）逐帧拉片沉淀而成的标准化视频生产 Skill。
>
> **原生兼容 Antigravity / Claude Code / Codex / Cursor**，输入任意一个主题即可端到端产出：**38 镜双语分镜与锁弧 Prompt + 透明对齐辅助线 + 零版权声画卡点音轨 + 11 秒 Meta UI 破壁开场（3 套皮肤）+ Remotion / FFmpeg 1080p 成片**。

---

## 快速安装

### 方式一：一键安装到通用 Agent Skills 目录（推荐）
```bash
git clone https://github.com/Newdvn2025/arc-launch-video.git ~/.agents/skills/arc-launch-video
```

### 方式二：按你使用的客户端分别安装
- **Antigravity / 通用 Agent**：放到 `~/.agents/skills/arc-launch-video`
- **Claude Code**：放到 `~/.claude/skills/arc-launch-video`
- **Codex**：放到 `~/.codex/skills/arc-launch-video`

安装完成后，在对话中直接输入：
> 「用 `arc-launch-video` 帮我策划并制作一支《杭州的弧度》宣传片，带 Antigravity 皮肤的 11 秒破壁开场」

---

## 核心亮点

1. **四大几何母题全覆盖（从模仿到破局）**：
   - `arc`：经典 Opus 5.5 标准圆弧（圆心 `(960, 2600)`、半径 `2110`、弧顶锁定 `45.4%` 高度）
   - `metaphor_arc`：《山河入馔》同弧隐喻对仗（自然↔美食、宏观↔微观）
   - `axis_spine`：《中国脊梁》居中垂直中轴线「一竖」
   - `y_split`：《重庆》两江交汇居中「Y 字型」双色调分屏
2. **独家 11 秒 Meta UI 破壁开场（内置 3 套 Remotion 皮肤）**：
   - 内置 `codex`（经典紫粉 Ultra 霓虹滑块）、`claude-code`（暖橙极客终端风）、`antigravity`（蓝紫星辉智能体工作台）三套皮肤，改 JSON 即可替换模型名、Prompt 和首镜缩略图，支持一键开关。
3. **双模式素材生产（完全引擎无关）**：
   - 支持调用本机任意生图/生视频 CLI 或 Agent 工具；选「只要提示词」时自动导出每镜成对的 **锁弧文生图 Prompt + 零运镜图生视频动态 Prompt**，并自动标注 `< 0.35s` 极速闪切镜头用静帧，直接节省 50% 生成算力。
4. **零外部依赖 Python 工具链 + Remotion 统一渲染**：
   - `scripts/generate_guide.py`：0 依赖秒出 `1920×1080` 透明 PNG 几何校准辅助线。
   - `scripts/generate_audio.py`：0 依赖合成开场微交互音效（点击 / Ultra 升调 / 机械打字 / 1.4s 渲染真空静默 / 破壁放大 Whoosh）+ 38 刀脉冲渐强无版权音轨，支持 `--custom-bgm` 无缝混入自定义音乐。
   - `scripts/align_and_check.py`：一键将全部素材叠加辅助线拼成质检图 `qc_sheet.jpg`。
   - `templates/remotion-studio/`：Remotion 统一工程（自带可实时开关的 `showGuide` 校准层、三套开场皮肤、双语衬线字幕与 1080p 渲染）。
   - `scripts/assemble_ffmpeg.py`：轻量纯 FFmpeg 硬切备用合成脚本（无 Node 环境也能出片）。

---

## 目录结构

```text
arc-launch-video/
├── SKILL.md                         # 核心导演大脑（5 步标准化流水线）
├── references/
│   ├── beat_templates.json          # 3 套实测校准帧级节拍表
│   ├── geometry_presets.md          # 4 大几何骨架像素坐标与红线
│   ├── prompt_formulas.md           # 文生图锁弧 / 图生视频零运镜 / 跨媒介 / 作曲 Prompt
│   └── storyboard_schema.json       # 标准分镜表 JSON Schema
├── scripts/
│   ├── generate_guide.py            # 零依赖生成透明 PNG 几何辅助线
│   ├── generate_audio.py            # 零依赖合成开场微交互 + 38 刀脉冲渐强音轨
│   ├── align_and_check.py           # 批量叠线生成视觉质检 Contact Sheet
│   └── assemble_ffmpeg.py           # 轻量纯 FFmpeg 硬切备用合成脚本
└── templates/
    └── remotion-studio/             # Remotion 统一渲染与三皮肤开场工程
```

---

## 本地快速试跑 Demo（3 条命令）

```bash
# 1. 生成透明弧线对齐辅助线
python3 scripts/generate_guide.py --mode arc --out demo_guide.png

# 2. 合成 29.85s 零版权微交互 + 卡点渐强音轨
python3 scripts/generate_audio.py --template chengdu_meta_opening --opening true --out templates/remotion-studio/public/demo_master.wav

# 3. 启动 Remotion 实时预览或直接渲染 1080p Demo
cd templates/remotion-studio && npm install && npm run render
```

## License

MIT
