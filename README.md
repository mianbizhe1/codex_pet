# Joker Bear (自嘲熊) — Codex Desktop Pet (v2)

一只还原 **Nagano 自嘲熊（自分ツッコミくま / ナガノのくま）** 标志性大圆头窄身比例与手绘笔触的 **OpenAI Codex Desktop 自定义桌宠（Atlas v2 完整版）**，支持全部 9 种状态动画与 16 方向鼠标眼神追踪，深浅色主题均可清晰显示。

---

## 一键安装

### macOS / Linux

```bash
curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash
```

### Windows (PowerShell)

```powershell
irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1 | iex
```

### 在 Codex 中启用
1. 打开 **Codex → Settings → Pets**（或在对话框输入 `/pet`）。
2. 点击 **Refresh**（或重启一次 Codex）。
3. 选择 **`Joker Bear (自嘲熊)`** 即可启用。

> **升级缓存提示**：Codex Desktop 会将首次导入的本地自定义宠物自动同步到云端（Cloud Pet）。如果你之前已安装过同 ID 的旧版本且刷新后仍显示旧图，可传入新的 `--id` 强制作为新宠物导入：
>
> ```bash
> curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --id joker-bear-v2
> ```
>
> 卸载命令：
> ```bash
> curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --uninstall
> ```

---

## 动画预览

### Rows 0–5（待机 / 墨镜奔跑 / 招手 / 开花跳跃 / 黑影哭哭）
![Rows 0-5 Light Preview](assets/preview-rows-0-5.png)

### Rows 6–10（坐姿等待 / 敲代码 / 竖大拇指点赞 / 16 方向视线追踪）
![Rows 6-10 Light Preview](assets/preview-rows-6-10.png)

### 深色主题效果（Dark Mode）
![Dark Mode Preview](assets/preview-dark.png)

---

## 动画状态一览（Codex Pet v2 · 1536 × 2288 · 73 有效帧）

| Row | 状态 | 帧数 | 设计细节 |
| :---: | :--- | :---: | :--- |
| **0** | `idle` | 6 | 大圆头窄身自嘲熊节奏摇摆 + 耳朵惯性回弹 + 摇尾巴 + 眨眼与 `(( ))` 扭一扭 |
| **1** | `running-right` | 8 | 8 帧弹性墨镜大佬向右狂奔 + 空中大笑 + 墨镜光泽扫光 + 速度线扬尘 |
| **2** | `running-left` | 8 | 8 帧弹性墨镜大佬向左镜像狂奔 + 速度线扬尘 |
| **3** | `waving` | 4 | 全身弹跳式开心招手 + 蜜桃 `///` 腮红 + 弯眼张嘴大笑 + 闪星 |
| **4** | `jumping` | 5 | 麻薯压扁蓄力 → 弹射起跳 → 头顶开花绽放欢呼 → 浮空耳摆 → 缓冲落地 |
| **5** | `failed` | 8 | 蓝黑额头惊吓 → 瘫软过渡 → 坐进深色绝望黑影里抹泪落泪 + 水洼涟漪 |
| **6** | `waiting` | 6 | 坐姿圆肚团子 + 软萌呼吸起伏 + 交替小脚丫轻点 + 慢眨眼 + 跳跃等待气泡 |
| **7** | `running` | 6 | 双爪在笔记本上方疯狂敲打 + 屏幕绿光映脸 + `> <` 认真脸/吐舌 `:p` + 飞汗珠 |
| **8** | `review` | 6 | 两拍蓄力弹出超大号手绘竖大拇指 `👍` + 爆发线 + 眨眼闪星（LGTM 验收） |
| **9–10** | `look-directions` | 16 | 0°（正上方）起顺时针每 22.5° 一档的 3D 球面视线追踪 + 侧转耳部遮挡 |

> **清晰度优化**：在严格遵守 Codex Pet v2 固定的 `1536 × 2288`（单格 `192 × 208`）画布前提下，采用 **4× 超采样（单格 `768 × 832`）+ 锐化墨线无损下采样**，并将角色在单格内的有效像素占比放大至极限（约 +40% 有效像素面积），无损 `VP8L` WebP 导出，确保在 Retina 屏深浅色主题下线条都清晰锐利。

---

## 本地二次开发与交互预览

本仓库零 npm 依赖，纯原生 Canvas 2D + Headless Chrome 导出：

```bash
# 1. 本地交互式预览（支持切换深/浅背景、全部动作播放与 16 方向鼠标追踪）
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/preview.html

# 2. 修改 src/joker-bear-renderer.js 后一键重新构建并校验像素规格
node build.mjs

# 3. 本地直接安装
bash install.sh
```

## 目录结构

```text
.
├── install.sh                 # macOS / Linux 一键安装脚本
├── install.ps1                # Windows PowerShell 一键安装脚本
├── pets/
│   └── joker-bear/
│       ├── pet.json           # Codex Pet v2 元数据清单
│       └── spritesheet.webp   # 1536×2288 透明背景雪碧图
├── src/
│   └── joker-bear-renderer.js # 全部 11 行动画与手绘笔触渲染源码
├── build.mjs                  # 零依赖 2× 超采样导出与自动像素校验脚本
├── preview.html               # 交互式本地预览工作台
└── assets/                    # README 展示预览图
```
