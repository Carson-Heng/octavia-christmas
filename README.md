# Octavia — The Christmas Magic · Cinematic Edition

This edition turns the existing Three.js experience into **Octavia — The Christmas Magic**. The 20-second cinematic opening uses a continuous establishing shot, a smooth push-in that tracks the tree as it forms from the ground upward, and a slow pull-back to reveal the full winter scene. Santa flies in a clear rising spiral around the tree, leaving a golden particle trail; the reindeer animate in flight, gifts descend in sequence, and opened gifts release a sparkle burst. The final credit reads “A Christmas Wish from Octavia — Created by Octavia.” Existing photo, hand-tracking, fireworks, audio, and sharing modules remain in the project.

Run locally with `npm install` and `npm run dev`. Verify with `npm test` and `npm run build`.

## Project background

基于 **Three.js (WebGL2 GLSL ES 3.00)** 与 **MediaPipe Hands** 构建的互动 3D 星河粒子圣诞树，融合螺旋生长开场动画、多主题切换、可编辑冬日祝福与粒子文字烟花、内置圣诞音乐与真实烟花音效、3D 圆形流金照片画廊、二维码分享与摄像头手势交互。

- **在线体验（GitHub Pages）**：https://zwxll.github.io/galaxy-christmas-tree/ (原项目体验地址)
- **抖音教程与作者主页**：抖音号 **`Vvxxx1223`**（抖音主页有详细使用教程视频）

## 效果预览

| 星河圣诞树与绚丽烟花 | 定制粒子文字烟花祝福 |
| :---: | :---: |
| <img src="./docs/images/preview-tree-fireworks.jpg" alt="星河圣诞树与绚丽烟花" width="420" /> | <img src="./docs/images/preview-blessing-text.jpg" alt="定制粒子文字烟花祝福" width="420" /> |

| 3D 粒子照片烟花秀 | 星云散开与圆形流金照片画廊 |
| :---: | :---: |
| <img src="./docs/images/preview-photo-fireworks.jpg" alt="3D 粒子照片烟花秀" width="420" /> | <img src="./docs/images/preview-nebula-gallery.jpg" alt="星云散开与圆形流金照片画廊" width="420" /> |


## V2 定制升级（Aurora Edition）

此版本在原项目基础上增加了极光风格的首次进入定制面板：访客可填写祝福者名字、收件人及祝福正文；默认启用「冰蓝极光」主题，进入场景后仍可切换原有主题。原有照片上传/本地 IndexedDB 保存、照片烟花、MediaPipe 手势交互、二维码云端分享及分享海报功能均予以保留。

- 首次进入可创建专属祝福，也可跳过直接体验。
- 照片通过场景工具栏「照片」上传；默认保存在当前浏览器设备。
- 通过「照片」→「分享圣诞树」创建云端分享链接和二维码；只有选择分享时才会上传对应内容。
- 本地运行仍使用 `npm install`、`npm run dev`；发布前请完成 `npm test` 与 `npm run build`。

## 核心特性

- **螺旋生长开场动画 & 轻量 HDR Bloom**：8.7 万+ 分层星河粒子（12 圈波纹底座、四旋臂星盘、螺旋绸带、流苏、十字星芒、飘雪、流星与 SDF 五角星），搭配 1/4 分辨率轻量 3-Pass 泛光，高帧率流畅运行。
- **4 套星河主题平滑切换**：粉金星河、冰蓝极光、经典绿金、紫罗兰星云一键过渡。
- **内置圣诞音乐 & 真实烟花立体声效**：
  - 内置 3 首可切换圣诞曲目（`🔔 Jingle Bells Pop` / `✨ Silent Night Starlight` / `🎄 We Wish You Swing`），采用钟琴音色、Warm Pad 三和弦铺底与雪橇铃沙锤动态合成，支持一键「切歌」。
  - 集成真实录制的烟花升空、空中炸响与噼啪尾音 MP3 立体声样本，以及翻页、散开、聚合、切换主题等交互音效。
  - 统一默认开启按钮，等待粒子首帧渲染后同步起播，并适配 iOS 静音键播放会话与微信内置浏览器解锁。
- **照片粒子烟花秀 & 定制粒子文字烟花**：
  - 点击「烟花秀」或比出烟花手势后进入 `3 → 2 → 1` 粒子倒计时。
  - 若已上传照片，每张照片会依次化作 3D 粒子烟花在夜空中盛大绽放（支持单张居中、双张并排及移动端多组联放）；若未上传照片，也可展示定制的祝福者名字与烟花粒子文字。
- **可编辑冬日祝福语**：支持点击左上角艺术字标题直接修改，或通过工具栏「祝福」编辑开场后的逐字冬日寄语、祝福者名字与烟花文字（本地自动保存）。
- **独立渲染 3D 圆形照片画廊**：最多支持上传 25 张个人照片或生成示例贺卡（IndexedDB 本地持久化 + sRGB 规范化）；圣诞树形态隐藏保持纯净，星云散开态以圆形流金光环徽章优雅浮现，点击、按 `G` 或捏合可放大观赏。
- **二维码云端分享 & 海报保存**：从「照片」上传挂件，点击「分享圣诞树」选择照片或纯文字祝福生成免登录分享二维码，并支持一键保存/移动端系统分享海报；本浏览器可在「管理分享」中重新打开二维码或撤销链接。
- **摄像头手势交互（零拷贝预览 + 可收起悬浮窗）**：
  - ✊ **握拳**：聚合成圣诞树
  - 🖐 **张掌**：散开为 3D 星云与照片画廊
  - 🤏 **捏合**：配合金色指尖准星光圈精准抓取/放回照片（无照片时撒落星光）
  - **3 → 2 → 1**：先伸食指、中指和无名指，再依次收起无名指、中指，触发烟花秀
  - 👋 **移手 & 远近**：采用位移跟随平滑旋转（手移动时跟随旋转、停手即停）与手距动态缩放
- **移动端横屏与沉浸交互**：手机端支持一键切换横屏/全屏；点击画布可同步隐藏或展开右上角同一竖列的设置、音乐与横屏按钮。

## 快捷键与操作

| 操作 | 功能 |
| --- | --- |
| 鼠标拖拽 / 单指滑动 | 旋转 3D 视角 |
| 滚轮 / 双指捏合 | 缩放远近 |
| 点击画布 | 撒落 3D 星光粒子与脉冲波纹（移动端同步切换控制按钮显隐） |
| `Space` | 暂停 / 继续自动旋转 |
| `I` | 重播开场动画 |
| `X` / `2` | 切换「圣诞树 ↔ 星云散开」 |
| `T` / `1` | 切回圣诞树形态 |
| `G` / `Esc` | 抓取最近照片（无照片时打开管理）/ 退出聚焦或停止烟花秀 |
| `M` | 开启 / 静音音乐与音效 |
| `N` | 切换内置圣诞曲目 |
| `R` / `F` / `H` | 重置视角 / 切换全屏 / 收起或展开工具栏 |

## 本地开发

```bash
npm install
npm run dev
```

测试与生产构建：

```bash
npm test
npm run build
```

分享后端安装与部署见 [Supabase 部署清单](./supabase/README.md)。

## 开源说明与版权声明

- 欢迎大家体验和使用本开源项目！如果喜欢这个项目，欢迎点一个 **Star ⭐** 支持一下！
- 想查看项目演示效果和详细使用教程，欢迎关注我的抖音号：**`Vvxxx1223`**，抖音里有详细使用教程。
- **原创声明**：本项目代码与视觉/交互设计均为个人倾心打造。如需基于本项目进行二次创作、转载、视频展示或用于其他场景，**请务必明确标注原创来源与作者信息（本 GitHub 仓库及抖音号 `Vvxxx1223`）**；未经授权严禁抹除署名、倒卖或违规商用，**侵权必究**。

## 支持作者

制作不易，你的支持是我最大的动力！如果这个作品给你或重要的人带去了冬日里的浪漫与快乐，欢迎稍微支持一下我的作品，感谢使用！

<p align="center">
  <img src="./docs/images/support-alipay.jpg" alt="支持作者支付宝二维码" width="260" />
</p>


## V4 Cinematic Christmas Edition

V4 replaces the short particle-tree intro with an 18-second cinematic sequence. The existing Three.js tree particles reveal from the ground upward; a procedural 3D Santa sleigh with three reindeer flies around the scene; six wrapped 3D presents descend and settle around the tree. Click a present to lift its lid and reveal a warm glow; click again to close it. Four cinematic chapter captions guide the opening story. The intro runs automatically after a brief welcome/customization prompt.

The sleigh, reindeer, gifts, snowy ground, and lighting are procedural Three.js meshes, so no external model downloads are required. Existing photo, blessing, fireworks, music, gesture, and sharing modules remain in the project.

## Octavia Gift Galaxy update

This update adds a 20-gift orbit around the formed tree and a separate interactive 3D gift-galaxy scene. Click any orbiting gift to enter the galaxy; drag to orbit, scroll/pinch to zoom, tap another gift to select it, and use **Open Gift** to reveal its virtual Christmas reward. The gift collection is remembered for the current browser session. The default quality is now **流畅 (low)**; Standard and Fine remain available in the quality selector. The original photo fireworks control remains a manual feature; no automatic finale fireworks or extra end-of-intro countdown is added.

The galaxy interaction is implemented as an additive Three.js scene module (`src/scene/GiftGalaxyScene.js`) and reuses the existing renderer, camera, canvas input, and quality settings. Camera return and reward UI are handled without replaying the opening sequence.

## Gift Galaxy orbit redesign

- Rebuilt the Gift Galaxy around three separated elliptical orbital lanes with twenty individual gift nodes and visible gold connector tracks.
- Replaced flat, basic-color gift boxes with smoother 3D gift meshes, metallic lid trim, satin-style ribbon loops, and softer gold accents.
- Bound the active camera as soon as the Galaxy scene is created, preventing the `enter()` camera-position error when a tree gift is clicked.
- Kept the bottom navigation above the reward overlay so Previous, Open Gift, Next, My Memories, and Back to Tree remain accessible.
- Added an SVG favicon to avoid the default `/favicon.ico` 404 request.

Regression checks: `node --test tests/gift-galaxy-regression.test.mjs`.


## Gift Galaxy stability update
- Gift nodes now appear in their final orbital positions together; the opening transition no longer grows all gifts out of the centre.
- Selecting a gift highlights its orbit halo without moving or enlarging the gift, preventing the constellation from bunching up.
- The default camera settles after entry and remains still until the user drags or zooms.
- The first gift remains available to open immediately, even before another node is clicked.

## Gift Galaxy Camera Stability Patch

The Gift Galaxy now has exclusive camera ownership while active. The tree camera update loop and tree auto-rotation are paused during Galaxy mode, preventing competing camera transforms. Orbital gift nodes and gift boxes remain fixed in their orbital positions; only explicit pointer drag/zoom input changes the view. Opening a gift retains its dedicated lid and particle animation.
