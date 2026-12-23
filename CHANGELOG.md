# 更新记录

## v1.3.0 · 2026-12-23

**走进校园、带上朋友**：朝「校园元宇宙」方向的第一步。没有服务器，所有功能都在单文件里，GitHub Pages 与本地文件都能用。

### 新增

- **分享链接**：`#b=`（一栋楼）、`#y=`（时光机年份）、`#w=`（漫游位置与朝向）可组合；地址栏跟着画面更新。详情面板、时光机和漫游栏各有一个复制链接按钮。
- **漫游升级**：Shift 或屏幕上的 ⇧ 加速（2.2 倍）；走到地标 45 m 内会弹出它的名字、年份和第一句历史故事，可一键查看详情；漫游时显示随光照变化的渐变天空，雾气拉近。时光机里只提示已建成的地标。
- **社交分享卡片**：Open Graph / Twitter 元信息与 1200 × 630 预览图 `social.jpg`。
- 新增 `qa/verify-v4.mjs`（15 项）。

## v1.2.0 · 2026-12-23

**Blender 层**：用 Blender 给 953 栋建筑生成示意屋顶，并烘焙地面环境光遮蔽；同时修好了时光机里「未建成的楼留下悬空窗户」的问题。地理数据不变（仍为 2026-10-18 的 OpenStreetMap 快照）。

### 新增

- **Blender 生成的屋顶**（`blender/build_models.py`，Blender 5.0.1 无头运行）：412 栋四坡顶、76 栋双坡顶、257 栋按「离墙距离」抬升的坡屋顶（含 L 形、U 形与中庭），208 栋保持平顶（1950 年后落成、车库、商铺等）。所有屋顶都是**示意**，详情面板会写明。
- **地面环境光遮蔽**（`blender/bake_ground_ao.py`）：Cycles 烘焙，建筑脚下和院落里有柔和阴影；时光机中自动关闭。
- 图层面板新增「Blender 屋顶」「地面环境光遮蔽」两个开关，可与原始挤出体量对比。
- 「关于模型」新增第 07 条说明与「下载 3D 建筑模型（GLB）」。
- 打包工具 `tools/pack-models.mjs`（glTF-Transform：16 位量化 + `EXT_meshopt_compression`，WebP 地面图）与 `tools/build-loader.mjs`（把 GLTFLoader 与 meshopt 解码器打成一个使用全局 THREE 的脚本）。
- Cycles 渲染图 `blender/preview-cycles.jpg`。

### 修复

- **时光机里的悬空构件**：v1.1.0 中，窗户、楼顶轮廓线、礼拜堂和布莱尔楼的坡屋顶在建筑「尚未建成」时仍然显示，1756 年的画面里飘着约 2 万扇窗户。现在窗户、轮廓线、坡屋顶和拿骚楼钟楼都跟随所属建筑：未建成时隐藏，没有官方年份的半透明体量也不再显示窗户和轮廓线。1756 年只剩已建成两栋楼的 169 扇窗。
- 射线拾取显式跳过隐藏的建筑（此前靠缩放为 0 的矩阵碰巧不命中，实测 v1.1.0 也不会选中未建成的楼，这里只是让它不依赖巧合）。
- 地标名称标签抬到屋顶之上，不再嵌进坡屋顶。

### 构建与检查

- `source/build.py` 内联 `dist/vendor/gltf-loader.min.js` 与 `dist/campus-models.js`；仍然只需要 Python 3。
- `qa/check.mjs` 增加 Blender 层检查：包装格式、版本号、屋顶统计与建筑数一致、屋顶 ID 都在模型中、GLB 只依赖内置加载器能解的扩展、带 ODbL 署名、内嵌 GLB 与 `dist/models` 一致、第三方许可文本齐全。
- 新增 `qa/verify-v3.mjs`；`verify-v2.mjs` 与 `verify-mobile.mjs` 支持用 `CHROMIUM_PATH` 指定浏览器。

## v1.1.0 · 2026-12-07

**历史维度**：给这个数字孪生加上了时间轴。地理数据不变（仍为 2026-10-18 的 OpenStreetMap 快照：953 个建筑对象、2018 条道路/步道、227 个景观多边形），本版本新增时光机、年代图层，并把地标库从 8 个扩充到 28 个。

### 新增功能

- **时光机（Time Machine）**：左侧入口或按 `T` 打开。年份滑块覆盖 1746–2026，建筑按官方落成年份逐栋出现；`▶` 自动播放 280 年校史，可选慢 / 中 / 快三档速度；「回到今日」一键回到 2026。面板同时显示当前时代名、已建成栋数，以及到达该年份时最新的校史里程碑（中英对照，可点击定位到相关建筑）。
- **地标库 8 → 28**：新增 Maclean House、Stanhope Hall、Prospect House、Chancellor Green、Witherspoon Hall、Murray Theater、Clio Hall、Whig Hall、McCosh Hall、Old Graduate College、McCarter Theater、Dillon Gymnasium、Robertson Hall、Art Museum、Peyton Hall、Fine Hall、Jadwin Gymnasium、Icahn Laboratory、Frick Chemistry、Andlinger Center。每个地标新增 `story` 历史故事段落，建筑师字段改为真实姓名。
- **建筑年代配色图层**：按 8 个时代（殖民地 / 早期学院 / 麦科什时期 / 学院哥特式 / 战前与大萧条 / 战后扩张 / 现代主义 / 当代）给建筑上色，与原有的「建筑功能配色」互斥。
- **详情面板历史信息**：新增落成年份、建筑师、所属时代徽标、历史故事与年表备注；时光机中选中「未来建筑」时明确提示「该年尚未建成」。
- **诚实性**：没有官方年份的 839 个对象在时光机中以半透明体量呈现，并在面板与「关于模型」中写明「不代表它建于该年之后」。时光机不推断、不插值任何年份。

### 数据

- 新增 `source/history.json`：114 个官方落成年份（来源：Princeton Facilities · Campus Building Chronology，最后更新 2025）、39 条校史里程碑（来源：Princeton Profile · Princeton Milestones）、8 个时代色带。
- 新增 `source/prepare_history.py`：校验每个年份都指向模型中真实存在的建筑 ID，并生成 `dist/history-data.js`。
- 地标故事主要依据 A Princeton Companion（Alexander Leitch, Princeton University Press, 1978）各条目原文。

### 构建与检查

- `qa/check.mjs` 增加历史层校验：年份与里程碑的取值范围、排序、每个年份指向真实建筑、地标年份与官方年表一致、里程碑跳转目标有效、地标必须带历史故事、模板不得硬编码导览站数。
- 新增 `qa/verify-v2.mjs`：无头 Chromium 实测时光机、年代图层、详情面板与导览。

## v1.0.0 · 2026-12-06

首个正式发布版本。地理数据仍为 2026-10-18 的 OpenStreetMap 快照（953 个建筑对象、2018 条道路/步道、227 个景观多边形、8 个地标），本版本只改界面细节与构建流程。

### 界面

- 3D 画布支持键盘操作：方向键旋转与俯仰，Shift + 方向键平移，俯视地图中方向键直接平移；画布获得键盘焦点时显示焦点框。
- 搜索框获得焦点时显示高亮边框（此前样式把焦点轮廓去掉了）。
- 搜索结果超过 100 条时，列表末尾说明只列出前 100 条及总数（例如“未命名”共 674 条）。
- 自动播放导览时，手动切到上一站或下一站会重新计时，新站点完整停留 8.5 秒，不再被旧计时器提前切走。
- 手机宽度下打开建筑详情时隐藏光照卡片，避免卡片压住详情底部（390 px 宽时原本重叠约 7 px 并遮住正文）。
- 分类筛选与视角切换按钮在首次载入时就带有 `aria-pressed` 状态。
- 新增内嵌 SVG 网站图标、未启用 JavaScript 时的提示，以及页脚和“关于模型”中的版本号与键盘说明。

### 构建与检查

- `source/build.py` 和 `source/prepare_data.py` 显式使用 UTF-8 与 LF 读写，在未开启 UTF-8 模式的 Windows Python 上也能构建，且三个 HTML 入口在各平台字节一致。
- 新增 `VERSION`，构建时写入页面。
- 新增 `qa/check.mjs` 静态检查：数据完整性、地标与导览 ID、三个入口一致、无外部脚本或样式、版本号写入、README 中的数量与数据一致。

## v0.1 · 2026-10-18（未发布 Release）

初始原型：3D 沙盘、俯视地图、自由漫游、8 站地标导览、光照时间与图层切换、单文件离线版。
