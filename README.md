# Codex Desktop Pets (v2) — 自嘲熊 & 小蜜蜂蜜蜜

收录两款 4× 超采样高清无损渲染的 **OpenAI Codex Desktop 自定义桌宠（Atlas v2 完整版）**，均完整支持 9 种状态动画 + 16 方向鼠标眼神追踪，深浅色主题均可清晰显示：

1. **小蜜蜂蜜蜜（Mimi Bee / 奇迹蜜蜜）**：软糯奶黄团子脸 + 蓬松白云围领 + 暖棕蜡笔手绘质感 + 吃汉堡 / 振翅嗡嗡飞 / 哭哭 / 敲蜂蜜电脑 / 举金星。
2. **Joker Bear（自嘲熊 / ナガノのくま）**：大圆头窄身比例 + 手绘粗细马克笔描边 + 墨镜大佬迈步 / 头顶开花跳跃 / 黑影哭哭 / 敲代码 / 超大号竖大拇指点赞。

---

## 一键安装

### macOS / Linux

```bash
# 安装「小蜜蜂蜜蜜」
curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet mimi-bee

# 安装「自嘲熊 (Joker Bear)」
curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet joker-bear

# 一次性全部安装（两只一起装）
curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet all
```

### Windows (PowerShell)

```powershell
# 安装「小蜜蜂蜜蜜」
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1))) -Pet mimi-bee

# 安装「自嘲熊 (Joker Bear)」
irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1 | iex

# 一次性全部安装
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.ps1))) -Pet all
```

### 在 Codex 中启用
1. 打开 **Codex → Settings → Pets**（或在对话框输入 `/pet`）。
2. 点击 **Refresh**（或重启一次 Codex）。
3. 选择 **`小蜜蜂蜜蜜 (Mimi Bee)`** 或 **`Joker Bear (自嘲熊)`** 即可启用。

> **升级缓存提示**：Codex Desktop 会将首次导入的本地自定义桌宠同步到云端（Cloud Pet）。升级已有 ID 时可传入新的 `--id` 与 `--name` 绕过旧缓存：
> ```bash
> curl -fsSL https://raw.githubusercontent.com/mianbizhe1/codex_pet/main/install.sh | bash -s -- --pet mimi-bee --id mimi-bee-v2 --name "小蜜蜂蜜蜜 v2"
> ```

---

## 1. 小蜜蜂蜜蜜（Mimi Bee）预览

### Rows 0–5（振翅待机 / 嗡嗡飞奔 / Yes!! 欢呼招手 / 爱心悬浮跳 / 惊吓大哭）
![Mimi Bee Rows 0-5](assets/mimi-bee-preview-rows-0-5.png)

### Rows 6–10（啃汉堡等待 / 敲蜂蜜电脑 / 举金星验收 / 16 方向视线追踪）
![Mimi Bee Rows 6-10](assets/mimi-bee-preview-rows-6-10.png)

### 深色主题效果（Dark Mode）
![Mimi Bee Dark Mode](assets/mimi-bee-preview-dark.png)

| Row | 状态 | 帧数 | 小蜜蜂蜜蜜动作设计 |
| :---: | :--- | :---: | :--- |
| **0** | `idle` | 6 | 软糯团子弹跳呼吸 + 双叶透明小翅膀扑闪 + 小触角晃动 + 眨眼 |
| **1–2** | `running-right / left` | 各 8 | 高频振翅残影嗡嗡前倾飞奔 + 小短腿猛蹬 + 露尾针 + 金色花粉拖尾 |
| **3** | `waving` | 4 | 经典 `Yes!!` 举双小爪欢呼 + `> <` 开心眯眼大笑 + 金粉闪星 |
| **4** | `jumping` | 5 | 压扁麻薯蓄力 → 振翅悬空起跳 + 头顶飘 3 颗蜡笔红心 → 软糯落地 |
| **5** | `failed` | 8 | 炸毛红叹号 `!!` 惊吓 → 标志性水汪汪泪眼 + 大嘴委屈哇哇哭 + 泪珠滑落 |
| **6** | `waiting` | 6 | 抱大号芝麻汉堡 `啊呜啊呜` 鼓腮帮狂啃 + 头顶 3 颗红心律动 |
| **7** | `running` | 6 | 勤劳打工蜂高频振翅 + 双爪狂敲蜂蜜六边形笔记本 + 汗珠闪星 |
| **8** | `review` | 6 | `> <` 开心笑脸高举闪亮大金星 + 爆发光芒（搞定验收！） |
| **9–10** | `look-directions` | 16 | 0°（正上方）起顺时针每 22.5° 一档的 360° 软萌团子视线追踪 |

---

## 2. Joker Bear（自嘲熊）预览

### Rows 0–5（待机 / 墨镜奔跑 / 招手 / 开花跳跃 / 黑影哭哭）
![Joker Bear Rows 0-5](assets/preview-rows-0-5.png)

### Rows 6–10（坐姿等待 / 敲代码 / 竖大拇指点赞 / 16 方向视线追踪）
![Joker Bear Rows 6-10](assets/preview-rows-6-10.png)

> **清晰度说明**：两款桌宠均在严格遵守 Codex Pet v2 固定画布 `1536 × 2288`（单格 `192 × 208`）的前提下，采用 **4× 超采样（单格 `768 × 832`）+ 锐化无损下采样**，并最大化单格有效像素面积、零越界裁切（`Edge Bleeds: 0`），导出为无损 `VP8L` WebP。

---

## 本地预览与二次开发

```bash
# 1. 启动本地交互式工作台（顶部可一键切换「自嘲熊 / 小蜜蜂蜜蜜」）
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765/preview.html

# 2. 重新构建全部或指定桌宠并执行像素校验
node build.mjs                  # 全部构建
node build.mjs --pet mimi-bee   # 单独构建小蜜蜂蜜蜜
node build.mjs --pet joker-bear # 单独构建自嘲熊

# 3. 本地直接安装
bash install.sh --pet mimi-bee
```
