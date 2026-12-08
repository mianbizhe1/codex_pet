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
| **0** | `idle` | 6 | 经典大圆头窄身自嘲熊，轻呼吸、小尾巴轻晃、自然眨眼与 `(( ))` 扭一扭 |
| **1** | `running-right` | 8 | 戴上经典墨镜向右魔性迈步狂奔 + 扬尘 |
| **2** | `running-left` | 8 | 戴上经典墨镜向左镜像魔性迈步 + 扬尘 |
| **3** | `waving` | 4 | 招牌蜜桃光晕 + `///` 三道斜线腮红 + 张嘴 U 形大笑招手 |
| **4** | `jumping` | 5 | 蓄力起跳 → 空中头顶绽放小黄花 + 星星欢呼 → 落地缓冲 |
| **5** | `failed` | 8 | 惊吓蓝黑额头阴影 → 缩坐进深色绝望黑影里边抖边抹眼泪、泪珠滚落 |
| **6** | `waiting` | 6 | 坐姿圆肚团子 + 慢眨眼 + 小尾巴轻晃 + 等待气泡 |
| **7** | `running` | 6 | 皱眉认真脸 + 飞汗珠 + 抱小熊 logo 笔记本疯狂敲代码 |
| **8** | `review` | 6 | 经典超大号手绘竖大拇指 `👍` + 眨眼闪星（LGTM 验收） |
| **9–10** | `look-directions` | 16 | 0°（正上方）起顺时针每 22.5° 一档的 360° 裸眼豆豆眼视线追踪 |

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
