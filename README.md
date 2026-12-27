# Princeton Atlas · 普林斯顿校园数字孪生

一个可以离线打开的中文 3D 校园探索原型。模型包含主校园及部分周边街区的 **953 个建筑对象、2018 条道路/步道对象、227 个景观多边形**，并为 35 个地标提供来源可追溯的中文介绍与历史故事；**114 栋建筑带有官方落成年份**，可在「时光机」中按年份生长。v1.2.0 起，建筑换上了 **Blender 生成的示意坡屋顶**，地面带有 **Blender Cycles 烘焙的环境光遮蔽**。

当前版本 **v1.9.0**（见 [`VERSION`](VERSION) 与 [更新记录](CHANGELOG.md)）。

## 打开

**[在线打开（GitHub Pages，无需登录）](https://felixjiashengfu.github.io/princeton-digital-twin/)** · [下载最新 Release](https://github.com/FelixJiashengFu/princeton-digital-twin/releases/latest) · [单文件 HTML](all-in-one.html) · [验收记录](qa/REPORT.md)

![校园模型预览](preview.png)

- 下载仓库后打开根目录 `index.html` / `all-in-one.html`，用支持 WebGL 的浏览器即可运行（Release 页面提供历史版本的单文件 HTML）。运行资源已全部内嵌，不需要网络；v1.9.0 已用无头 Chromium 以 `file://` 直接打开验证。
- `index.html`、`all-in-one.html` 和 `dist/index.html` 内容相同。重建脚本同步更新三个入口。
- 浏览器需要支持 WebGL。无法启用 3D 时，仍可使用建筑目录阅读介绍。

## 操作

- 3D 沙盘：拖动旋转，滚轮或双指缩放，右键拖动或 Shift + 拖动平移。
- 俯视地图：拖动平移，点击建筑或地标标签查看详情。
- 自由漫游：WASD / 方向键或屏幕箭头移动，按住 Shift 或点 ⇧ 加速，拖动环顾，Esc 退出。走到地标 45 m 以内时，顶部会弹出它的名字和第一句历史故事。起步和停下有缓冲；漫游时点右下角小地图可以传送到那里，小地图上的扇形表示你面朝的方向。碰撞使用平面轮廓近似；没有完整楼梯、地形、通行权限或室内模型。
- **分享链接**：地址栏会跟着画面走。详情面板里的「复制这栋楼的链接」、时光机里的「分享」、漫游栏里的 🔗 都会复制一个链接，朋友打开后会直接看到同一栋楼、同一年份或站在同一个位置。
- **时光机**：左侧「开启时光机」或按 `T`。拖动年份滑块（1746–2026）看建筑按官方落成年份逐栋出现；`▶` 自动播放 280 年校史，可选慢 / 中 / 快三档速度；「回到今日」一键回到 2026。Esc 退出。
- 键盘：`/` 聚焦搜索，`T` 开关时光机；在 3D 画布上，方向键旋转与俯仰，Shift + 方向键平移（俯视地图中方向键直接平移），`+` / `−` 缩放；Esc 依次退出时光机、漫游、导览或关闭详情。
- 左侧可用中英文名称搜索，最多列出 100 条并显示总数；手机使用“建筑目录”打开侧栏。
- 导览包含 35 站（与地标库等长），可手动切换或自动播放，每站约 8.5 秒；自动播放时手动切站会重新计时。
- **配色与四季**：建筑按类型上色（学院区暖色石材与蓝灰石板屋顶、商铺红砖、住宅彩色外墙与红褐屋顶、1950 年后的建筑浅色混凝土与玻璃），草地、步道、水面和天空也更鲜明。「图层」顶部可切换春夏秋冬：春天有樱花色的树，秋天红黄树叶，冬天屋顶和草地积雪；冬天还会下雪，秋天飘落叶，春天飘花瓣（「季节天气」可关，系统开启「减少动态效果」时默认关闭）。楼体有加深的墙基和檐口下的亮带。这些颜色都是示意，OSM 没有外墙和屋顶颜色；只有约瑟夫·亨利故居按资料用了红砖色。
- **校园师生**：330 个 Blender 低多边形人物（260 名学生背书包，70 位教授穿长外套、提公文包）沿 288 条步道走动，靠右行，摆臂迈步，走在别人后面会放慢，不会穿过楼、树干、路灯杆或彼此；漫游时也挡路。夜里只有三成的人在外面。拉近（距离约 480 米以内）或漫游时才显示，时光机里隐藏。人物都是示意的普通角色，不对应任何真实的人。
- **住宅烟囱**：Blender 给 312 栋坡顶住宅加了示意烟囱。
- **车辆与长椅**：Blender 做的低多边形轿车、自行车和长椅。64 辆车在校园周边的主路和住宅街上靠右行驶，到路口接到相连的街道上，跟车时减速，漫游时会在你面前停下；30 辆自行车在自行车道和步道上骑，给行人让路；273 张长椅放在步道旁、背对路灯一侧、朝向步道，漫游时会挡住你。傍晚车灯亮起，夜里更亮，尾灯是红的。车流是示意，不是交通数据；「图层」里「车辆与长椅」可关，时光机里隐藏。
- **路面标线**：主干道画双黄实线，住宅街画黄色虚线，路口前 7 米不画；步道穿过车行道的地方画斑马线（共 230 处）。OSM 这里没有车道和人行横道数据，标线都是示意。
- **天空与远景**：一天的光线分成黎明、早晨、白天、傍晚金色、日落、蓝调和夜晚几段渐变，日出偏粉、日落偏橙。校园外圈有 34 朵低多边形的云缓慢飘动，颜色跟着时间变（漫游时抬头或从高处远望能看到），俯视地图里不显示，「图层」里可关。地图范围之外铺了一圈草地，一直延伸进远处的雾里，不再是一块悬空的地台。
- **草地与屋顶细节**：草地有大小两层深浅斑块；坡屋顶有一排排错缝的瓦片或石板，平屋顶有轻微斑驳，离远了纹理会自动淡出，不会闪。
- **时间流逝**：光照滑块左边的 ▶ 从当前时刻起让光线一路走到深夜，过了 22:00 回到早上 6:00 循环；拖动滑块或再点一次就停。
- **自动漫步**：漫游栏的「自动漫步」从你站的地方出发，沿真实步道（A* 寻路，尽量不走车行道，绕开楼体，内院的地标在门外停下）走到最近一个还没去过的地标，到站后面向它停 5 秒、弹出介绍，再去下一站。按方向键、WASD 或再点按钮就交还控制。
- **画质**：「图层」里可选 自动 / 高 / 均衡 / 省电。自动从「高」开始，画面持续动起来时如果低于约 26 帧/秒，就先降到「均衡」、再降到「省电」，并提示一句；降低的是像素密度、阴影贴图、同时出现的师生人数和天气粒子数。选择只保存在这台设备的浏览器里。
- **拍照模式**：右侧工具栏的 ◉ 隐藏全部界面，「保存图片」把当前画面存成 PNG，左下角带一行标题、季节、时间和 OpenStreetMap 署名。手机和平板上会打开系统分享菜单（可「存储图像」到相册），电脑上直接下载。Esc 或「退出拍照」返回。
- **画面**：Blender 做的三种树冠（宽冠阔叶树、窄冠直立树、三层松柏，松柏四季常绿）；鸟瞰时也有渐变天空和随距离加深的雾；阴影范围跟着视角收紧，拉近时阴影清晰；夜里约六成窗户亮暖光、其余是暗的；水面有轻微波光。树种是示意，不是树木普查。
- 可切换地标名称、树木、步道、**步道路灯**（示意，夜间亮起并在地面投下光斑）、**Blender 屋顶**、**地面环境光遮蔽**、建筑用途配色与**建筑年代配色**（8 个时代色带）；光照时间 06:00–22:00 为演示。
- 「关于模型」里可以下载 3D 建筑模型（GLB）。

## 链接参数

链接用 `#` 后面的参数定位，可以组合，GitHub Pages 和本地文件都适用：

| 参数 | 含义 | 例子 |
|---|---|---|
| `b` | 选中一栋楼（OSM 建筑 ID，见详情面板里的原始记录链接） | `#b=27341267`（拿骚楼） |
| `y` | 打开时光机并停在某一年（1746–2026） | `#y=1897&b=40719672` |
| `w` | 进入漫游，站在 `x,z,朝向`（米、米、度，正北为 0） | `#w=-204,-256,218` |
| `s` | 季节：`spring` / `autumn` / `winter`（默认夏季，不写） | `#s=autumn&b=27341319` |

无效或超出范围的参数会被忽略。网页带有 Open Graph 描述和 `social.jpg` 预览图，发到社交平台时会显示卡片。

## 时光机与历史数据

这是 v1.1.0 的核心新增：把官方年表变成可以拖动的时间轴。

- **年份来源**：[Princeton Facilities · Campus Building Chronology](https://facilities.princeton.edu/campus-building-history)（最后更新 2025）。114 个官方落成年份已逐条匹配到模型中的 OSM 建筑 ID，并附建筑师信息。匹配规则与结果记录在 `source/history.json`。
- **里程碑来源**：[Princeton Profile · Princeton Milestones](https://profile.princeton.edu/princeton-milestones)，共 39 条，中文为翻译，英文原文在面板中并列显示。
- **建筑故事**：`source/landmarks.json` 中每个地标新增 `story` 字段，主要依据 [A Princeton Companion](https://pr.princeton.edu/history/companion/)（Alexander Leitch, Princeton University Press, 1978）各条目原文。
- **诚实性规则（重要）**：官方年表只覆盖大学核心建筑，**不覆盖**全部 953 个对象。没有官方年份的建筑在时光机中以半透明体量呈现，**这不代表它建于该年之后**——只表示我们没有它的官方年份。时光机里选中一栋「未来建筑」时，详情面板会明确提示「该年尚未建成」。
- 时光机不推断、不插值、不编造任何年份；未匹配的 839 个对象一律不参与生长动画。

## Blender 屋顶与烘焙（v1.2.0）

![Blender Cycles 渲染：历史核心区的示意坡屋顶](blender/preview-cycles.jpg)

模型数据只有建筑平面轮廓和主体高度，**没有屋顶形状**。v1.2.0 用 Blender（官方 `bpy` 模块，Blender 5.0.1，无头运行）按平面自动生成屋顶，再烘焙地面阴影：

| 屋顶形式 | 栋数 | 规则 |
|---|---|---|
| 四坡顶 | 412 | 平面接近矩形（填充率 ≥ 0.86、短边 4–26 m）的楼，住宅一律用四坡 |
| 双坡（人字）顶 | 76 | 同上，且长宽比 ≥ 1.6 的非住宅 |
| 坡屋顶 | 257 | 其余平面（含 L 形、U 形和带中庭的楼）：屋面高度 = 离最近外墙的距离 × tan 40°，最高 6.5 m，更宽的平面顶部为平台 |
| 平顶 | 208 | 1950 年及以后落成（官方年表）、车库、商铺、雨棚、体育场、仓储等，以及面积超过 9000 m² 的楼 |

- **这是示意，不是测绘**：屋顶形状、坡度和高度都是按规则推的，不代表真实屋顶。详情面板会写明「屋顶：四坡顶，高约 x m，Blender 按平面生成的示意，非实测」。
- 墙高仍是原来的主体高度，屋顶加在上面，所以详情里的「主体高度」不变。
- **地面环境光遮蔽**：Blender Cycles 以 12 m 遮蔽距离、64 采样烘焙到 2048 × 1680 的灰度图（约 1 m/像素），亮度下限 0.42，避免封闭中庭发黑。它只影响环境光，不是日照分析。时光机里会自动关闭，因为它对应的是今天的建筑。
- 每栋楼仍是独立网格，点选、配色、年代图层和时光机照常工作；屋顶加载失败时自动退回原来的平顶体量。
- 体积：网页里的建筑模型 47 292 个三角面，`EXT_meshopt_compression` + 16 位量化后 0.30 MB；地面阴影 WebP 76 KB；加上 glTF 加载器，单文件 HTML 从 1.66 MB 增加到约 2.26 MB。
- 「图层」里可分别关闭 Blender 屋顶和地面环境光遮蔽，对比原始挤出体量。

### 重建 Blender 层

```sh
uv venv -p 3.11 .venv && uv pip install -p .venv/bin/python bpy==5.0.1 shapely   # 或用本机 Blender: blender -b -P ...
.venv/bin/python blender/build_models.py      # → build/blender/campus-raw.glb（未压缩，可直接导入 Blender）与 roofs.json
.venv/bin/python blender/build_people.py      # → build/blender/campus-people.glb（师生人物的 8 个部件）
.venv/bin/python blender/build_trees.py       # → build/blender/campus-trees.glb（三种树冠）
.venv/bin/python blender/build_vehicles.py    # → build/blender/campus-vehicles.glb（轿车、自行车与骑手、长椅）
.venv/bin/python blender/bake_ground_ao.py    # → build/blender/ground-ao.png（约 40 秒，4 核 CPU）
.venv/bin/python blender/render_preview.py build/blender/campus-raw.glb build/blender/preview.png core   # 可选：Cycles 渲染
(cd tools && npm install) && node tools/pack-models.mjs   # → dist/models/*.glb / *.webp 与 dist/campus-models.js
node tools/build-loader.mjs                          # 仅在升级 three 或 meshoptimizer 时需要
python3 source/build.py
```

`dist/` 里已提交打包好的结果，只改界面时仍然只需要 Python 3。网页内嵌和「下载 3D 建筑模型」得到的是 meshopt 压缩版，three.js、Babylon.js 等可以直接读；Blender 自带的 glTF 导入器目前读不了这个扩展，要在 Blender 里编辑请运行 `blender/build_models.py` 生成未压缩的 `campus-raw.glb`。

## 数据与精度

- 地理快照：2026-10-18 从 OpenStreetMap 官方 API 获取，边界为纬度 40.3375–40.3528、经度 -74.6675–-74.6430。
- 坐标：以 40.3469° N、74.6564° W 为原点的局部等距近似投影；x 向东、z 向南，单位米。定位点是轮廓顶点平均值，不是测量控制点。
- 建筑轮廓和中庭来自 OSM。953 个对象均无 `height` 标签；14 个对象有 `building:levels`，用每层 3.6 m 估算；其余 939 个使用建筑类型或地标示意高度。详情显示的是**主体体量高度**，不含附加屋顶和钟楼。
- 地面平坦化，窗户、坡屋顶（含 Blender 生成的屋顶）、拿骚楼钟楼为程序化示意。树木含 58 个 OSM 点位及沿步道生成的补充景观，非完整树木清查。
- 没有接入大学 BIM、激光扫描、无人机摄影测量、实时天气、人流、能耗或任何校方传感器。
- 边界包含周边街区，不能将 953 解读为大学建筑总数；不含全套 Graduate College、Forrestal 或 Meadows 校区。
- 这是非官方学习与展示项目；不用于施工、测绘、可达性判断或实际步行导航。

## 官方内容来源

各地标的详细链接和中文内容保存在 `source/landmarks.json`，并显示在建筑详情中。

- [官方校园建筑年表（Facilities，1756–2025）](https://facilities.princeton.edu/campus-building-history)
- [官方校史里程碑（Princeton Profile，1746–2025）](https://profile.princeton.edu/princeton-milestones)
- [A Princeton Companion（1978，全书条目索引）](https://pr.princeton.edu/history/companion/)
- [Princetoniana · Campus](https://princetoniana.princeton.edu/campus)
- [官方校园地图，2025 春季版](https://www.princeton.edu/sites/default/files/documents/2025/05/2025-05-19-campus-map-spring-update.pdf)

## 编辑与重建

`source/style.css` 控制样式；`source/app.js` 控制三维模型和交互；`source/index.template.html` 是页面模板；`source/landmarks.json` 是地标库；`source/history.json` 是年份与里程碑源数据；`VERSION` 是版本号，构建时写入页脚与“关于模型”。使用 Python 3 即可重建（Windows 上把 `python3` 换成 `python`）：

```sh
python3 source/prepare_data.py    # 仅更新地图数据时需要本地 source/osm-raw.xml
python3 source/prepare_history.py # 由 source/history.json 生成 dist/history-data.js
python3 source/build.py           # 以 UTF-8 / LF 写出三个相同的 HTML 入口（内联 dist/ 里已打包的 Blender 层）
node qa/check.mjs                 # 静态检查：数据完整性、地标、历史年份、入口一致、无外部资源
node qa/verify-v2.mjs             # 无头浏览器实测（需 npm i playwright）
node qa/verify-v3.mjs             # v1.2.0：Blender 层与时光机修复；可用 CHROMIUM_PATH 指定浏览器
node qa/verify-v4.mjs             # v1.3.0：分享链接、漫游加速、附近地标卡片、天空
node qa/verify-v5.mjs             # v1.4.0：配色与四季
node qa/check-roofs.mjs           # v1.4.1：每个屋顶三角面都朝上（需先 cd tools && npm install）
node qa/verify-v6.mjs             # v1.5.0：季节天气、标签避让、楼体细节
node qa/verify-v7.mjs             # v1.6.0：校园师生、住宅烟囱
node qa/verify-v8.mjs             # v1.7.0：新地标、画质自适应、拍照模式
node qa/verify-v9.mjs             # v1.8.0：车辆与长椅、时间流逝、自动漫步
node qa/verify-v10.mjs            # v1.9.0：路面标线、天空渐变、云、远景草地
node qa/audit-clipping.mjs        # v1.5.0：穿模排查（树、路灯、窗户、屋顶、重叠楼体、地面图层、路面层高、路口小岛、近裁剪面）
node qa/compare-bends.mjs index.html /tmp/bend   # v1.8.1：最急的三处弯道截图，用来对比修改前后
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist
```

`dist/campus-data.json` 与 `dist/history-data.js` 是派生数据。`source/osm-raw.xml` 为原始快照，留在本地，不上传到源代码仓库；其他开发者可直接使用已派生的数据重建 HTML。

## 署名与许可

地理数据 © OpenStreetMap contributors，受 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 约束。派生数据 `dist/campus-data.json` 及其内嵌副本同样采用 ODbL。OpenStreetMap 数据不能保证完整或当前准确。

Three.js 0.160.1 使用 MIT 许可，完整许可文本位于 `dist/vendor/THREE-LICENSE.txt`；`dist/vendor/gltf-loader.min.js` 打包了 three.js 的 GLTFLoader 与 meshoptimizer 的解码器（MIT，许可文本见 `dist/vendor/MESHOPTIMIZER-LICENSE.txt`）。

Blender 生成的建筑模型（`dist/models/campus-buildings.glb`、`dist/campus-models.js` 及内嵌副本）和地面阴影图由 OSM 派生，同样采用 ODbL，GLB 的 `asset.copyright` 中写明了署名。模型只用本仓库的脚本从 OSM 数据生成，没有使用任何第三方模型、纹理或图片。Blender 只是生成工具，不随项目分发。本项目的代码与地理数据库是不同作品。未使用 Princeton 官方标志；界面的 P 字样是本项目的图形设计。

历史年份与建筑故事引自普林斯顿大学公开资料（Facilities 年表、Princeton Profile 里程碑、A Princeton Companion），版权归原作者所有，此处为带来源标注的引用与中文翻译。

## 验收记录

参见 `qa/REPORT.md`。预览图为实际浏览器渲染，`preview.png` 可直接查看。版本变化见 `CHANGELOG.md`。
