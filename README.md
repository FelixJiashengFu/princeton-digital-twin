# Princeton Atlas · 普林斯顿校园数字孪生

**[打开校园](https://felixjiashengfu.github.io/princeton-digital-twin/) · [走进大学礼拜堂](https://felixjiashengfu.github.io/princeton-digital-twin/#i=27341319) · [去化学楼连桥](https://felixjiashengfu.github.io/princeton-digital-twin/#i=59268697&floor=1) · [图书馆高廊](https://felixjiashengfu.github.io/princeton-digital-twin/#i=27341305&floor=1)**

<a href="https://github.com/FelixJiashengFu/princeton-digital-twin#start-of-content" title="打开仓库后，点击右上角的 Star"><img src=".github/star-zh.svg" width="182" height="36" alt="在 GitHub 点星 · princeton-digital-twin"></a>

v2.1.0 为 35 处地标分别建模。每处均参考了室内照片，含历史影像和局部特写。走到拿骚楼议事厅的长桌前，可以看到高窗映在桌面上。登上弗里克化学实验室的高层连桥，可以从上方观察白色悬挂装置、咖啡区与玻璃楼梯。

**[查阅 35 处地标的照片出处和模型视角](PHOTO-STUDIES.md)**　每条记录都说明了能从资料中确认的特征和需要推演的部分。打开地标后选择「实景资料」，即可定位参考视角、查看原文或下载 GLB。

![大学礼拜堂中殿的实际浏览器画面](qa/v2-chapel.jpg)

**模型边界**　地图包含 953 个建筑对象、2018 条道路及步道对象、227 个景观多边形，范围覆盖主校园和部分周边街区。35 个地标有中文介绍与历史故事，114 个建筑对象有匹配的校方落成年份。室内模型根据照片、历史图像和建筑用途创作。尺寸、房间之间的连接、外部窗景和不可见区域均为推演。亨利故居研讨室参考了局部实拍和文字记录，科学史展品为创作。没有接入测绘、BIM 或开放状态数据。

## 快速开始

- 在线打开后，点顶部的「室内漫游」。可按中英文名称、空间名称、地图 ID 或「窗格」「管风琴」等细节搜索，也可按室内实拍、历史资料或通用空间筛选。也可以点地图上的建筑，在详情里选「进入室内」或「从这里开始漫游」。
- 离线使用时下载 [all-in-one.html](https://raw.githubusercontent.com/FelixJiashengFu/princeton-digital-twin/main/all-in-one.html)，保留 HTML 扩展名并用支持 WebGL 的浏览器打开。脚本、模型、贴图和目录预览均在文件内。资料链接需要联网。
- `index.html`、`all-in-one.html`、`dist/index.html` 由同一构建脚本生成，字节相同。WebGL 不可用时可继续查阅建筑目录。[版本记录](CHANGELOG.md) · [验收记录](qa/REPORT.md)

## 室内漫游

899 个建筑对象可以打开示意室内。其中 35 处地标各有专门的几何构造与观察点。另有 864 处按建筑类型、面积和固定随机种子生成。底层有 21 类空间，陈设会复用。另 54 个对象保留为室外体量，包括屋棚、储罐、车库、工地以及部分面积很小的对象。

| 场景 | 适合观察的细节 |
| --- | --- |
| [拿骚楼](https://felixjiashengfu.github.io/princeton-digital-twin/#i=27341267) | 观察中央长桌、相向木席、双层吊灯和白色拱顶。[校方建筑介绍](https://princetoniana.princeton.edu/campus/nassau-hall) |
| [大学礼拜堂](https://felixjiashengfu.github.io/princeton-digital-twin/#i=27341319&floor=1) | 从楼廊俯看中殿的交叉肋拱、管风琴音管、木长椅和原创彩窗。[校方导览](https://chapel.princeton.edu/chapel/chapel/tour-chapel) |
| [钱塞勒·格林楼](https://felixjiashengfu.github.io/princeton-digital-twin/#i=141230075) | 深浅相间的拼木地板、八角铁花环廊、木构架与扇形彩窗。[修缮资料](https://pr.princeton.edu/home/04/0206_green/hmcap.html) |
| [费尔斯通图书馆](https://felixjiashengfu.github.io/princeton-digital-twin/#i=27341305&t=20) | 双层书墙、方格天花、圆盘吊灯与木质阅读长桌。[图书馆改造资料](https://library.princeton.edu/about/library-news/2018/transforming-princeton-icon-firestone-library-renovation-project) |
| [弗里克化学实验室](https://felixjiashengfu.github.io/princeton-digital-twin/#i=59268697&floor=1) | 玻璃顶和两层连桥参考了[化学系对中庭的介绍](https://chemistry.princeton.edu/research-facilites/frick-chemistry-laboratory/)。按 2 可查看相邻教学展示间的 C₆₀ 模型，包含 60 个顶点和 90 条边。该展品为项目创作。 |
| [大学艺术博物馆](https://felixjiashengfu.github.io/princeton-digital-twin/#i=r19423335) | 九组采光体量、原创几何画与金属装置。[建筑背景](https://artmuseum.princeton.edu/visit/new-museum/project-fact-sheet) |

| 费尔斯通图书馆 · 高廊 | 弗里克化学实验室 · 连桥 |
| --- | --- |
| ![阅览高廊](qa/v2-firestone.jpg) | ![化学中庭](qa/v2-frick.jpg) |

- **步行与换层**　WASD 或方向键移动，按 Shift 加速。拖动画面环顾，或用 J / L 转向、I / K 抬头和低头。手机用左下摇杆。点地面会沿可行走区域绕开家具，点小平面图可传送。另有 39 段可游览的楼廊、环廊或连桥，用层位按钮或 F 切换，层间采用跳转。
- **观察点与剖视**　每个层位有五个观察点，按 1–5 直达。按 V 或点击「剖视」查看布置，拖动旋转，滚轮或双指缩放，点击空地回到第一人称。室内共有 4,690 个预设观察点。步行时可用滚轮或双指捏合改变倍率，按 0 还原。六处阶梯式场地的视高会随着地面起伏变化。
- **离开与分享**　「返回校园」恢复室外视角。也可以走到附属空间的门口，按 E 离开。Esc 先退出拍照、介绍或剖视，再返回校园。链接按钮保存当前建筑、层位、视点、倍率、时间和季节。向别人分享时请用在线页面的链接。
- **导出模型**　打开室内右上「实景资料」或「介绍」，选择「下载室内模型 · GLB」。每个文件带主厅、附属空间、可用的楼廊和一台 Visitor 相机，可导入 Blender。坐标系以各房间为原点，单位为米。导出保留几何、顶点色和嵌入纹理，扫描材质以压缩颜色图和投影 UV 导出。自定义着色、实时反射、动态光照、阴影、碰撞和交互没有写入文件。校园「关于模型」中的 GLB 仍是全校建筑体量与屋顶。

## 影像与材质

- 详见 [照片与材质索引](PHOTO-STUDIES.md)。外部照片仅用于研究，手册和站内的三维预览均由浏览器渲染。原照片保留在各自的来源网站。
- 木材、拼花地板、砖墙、石材、草地和其他表面使用 12 张 [Poly Haven CC0 材质](source/finishes/credits.json)。拿骚楼等场景的画框插入了 12 幅 AI 生成的虚构学者油画。彩窗、镶嵌纹样与雕塑采用原创图案或几何造型。
- 「高」画质下，部分房间会渲染镜面、玻璃和抛光桌面的实时反射。「均衡」保留较低分辨率的水平反射，「省电」关闭反射。完整单文件约 6.9 MB，运行无需联网。
- 地标主厅与附属空间组合属于游览设计。时光机只作用于室外历史图层。选择历史照片参考的室内不会改变校园地图上的年代。

## 室外变化

![校园沙盘](preview.png)

- 新增石材、砖缝、板墙、金属幕墙、窗棂和窗帘。927 个对象合计 57,830 个示意窗洞，899 处示意入口与室内目录关联。拿骚楼的铜色穹顶、四个钟面和风向标参考[普林斯顿的修缮报道](https://www.princeton.edu/news/2019/01/17/look-renovated-cupola-and-roof-crown-princetons-nassau-hall)，钟面跟着光照时间转动。
- 选择布莱尔楼、1879 楼、东派恩楼或霍尔德楼，可沿五段示意拱廊穿行。东派恩楼保留内院与东西两侧入口。通道根据地图步道与轮廓的交线切入墙体，门洞尺寸和装饰由程序设计。
- 草坪与步道有近景纹理，场景含 2,200 棵树，其中 58 处来自地图点位，另有 1,422 处示意花境。门灯、步道灯、星空和窗户夜间随时间亮起。「图层 → 建筑与街景细节」可以开关近景装饰。
- 程序仅创建当前房间，退出即释放其几何与纹理。室外按视野裁减提交给 WebGL 的模型实例和道路三角面，近景构件按街区加载。低性能设备可使用「均衡」或「省电」。

| 拿骚楼 · 秋 | 布莱尔拱门 |
| --- | --- |
| ![秋日正立面](qa/v2-nassau.jpg) | ![拱廊内部](qa/v2-arcade.jpg) |

## 操作

- 3D 沙盘：拖动旋转，滚轮或双指缩放，右键拖动或 Shift + 拖动平移。
- 俯视地图：拖动平移，点击建筑或地标标签查看详情。
- 自由漫游：WASD / 方向键或屏幕箭头移动，按住 Shift 或点 ⇧ 加速，拖动环顾，Esc 退出。走到地标 45 m 以内时，顶部会弹出它的名字和第一句历史故事。起步和停下有缓冲；漫游时点右下角小地图可以传送到那里，小地图上的扇形表示你面朝的方向。近门时按 E 进入，或点建筑切换到对应的室内场景。漫游按平面轮廓和通道做碰撞近似，没有完整楼梯、地形或真实权限数据。
- **分享链接**：地址栏会跟着画面走。详情面板里的「复制这栋楼的链接」、时光机里的「分享」、漫游栏里的 🔗 都会复制一个链接，朋友打开后会直接看到同一栋楼、同一年份或站在同一个位置。
- **时光机**：左侧「开启时光机」或按 `T`。拖动年份滑块（1746–2026）看建筑按官方落成年份逐栋出现；`▶` 自动播放 280 年校史，可选慢 / 中 / 快三档速度；「回到今日」一键回到 2026。Esc 退出。
- 键盘：`/` 聚焦搜索，`T` 开关时光机；在 3D 画布上，方向键旋转与俯仰，Shift + 方向键平移（俯视地图中方向键直接平移），`+` / `−` 缩放；Esc 依次退出时光机、漫游、导览或关闭详情。
- 左侧可用中英文名称搜索，最多列出 100 条并显示总数；手机使用“建筑目录”打开侧栏。
- 导览包含 35 站（与地标库等长），可手动切换或自动播放，每站约 8.5 秒；自动播放时手动切站会重新计时。
- **配色与四季**：建筑按类型上色（学院区暖色石材与蓝灰石板屋顶、商铺红砖、住宅彩色外墙与红褐屋顶、1950 年后的建筑浅色混凝土与玻璃），草地、步道、水面和天空也更鲜明。「图层」顶部可切换春夏秋冬：春天有樱花色的树，秋天红黄树叶，冬天屋顶和草地积雪；冬天还会下雪，秋天飘落叶，春天飘花瓣（「季节天气」可关，系统开启「减少动态效果」时默认关闭）。楼体有加深的墙基和檐口下的亮带。OSM 快照没有建筑颜色信息。部分地标结合照片校色，例如约瑟夫·亨利故居的浅黄立面和黑色百叶窗可对照[普林斯顿招生博客](https://admission.princeton.edu/blogs/scoop-getting-scoop-0)。
- **校园师生**：330 个 Blender 低多边形人物（260 名学生背书包，70 位教授穿长外套、提公文包）沿可用的步道走动，靠右行，摆臂迈步，走在别人后面会放慢，尽量避开楼、树干、灯杆和其他角色；漫游时也挡路。夜里只有三成的人在外面。拉近（距离约 480 米以内）或漫游时才显示，时光机里隐藏。人物都是示意的普通角色，不对应任何真实的人。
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
- 「关于模型」里可以下载校园 GLB。室内请从「介绍」单独导出。

## 链接参数

链接用 `#` 后面的参数定位，可以组合，GitHub Pages 和本地文件都适用：

| 参数 | 含义 | 例子 |
|---|---|---|
| `i` | 加载一处示意室内，传入地图建筑 ID | `#i=27341319` |
| `floor` | 室内层位索引，从 0 起，建筑之间不同 | `#i=59268697&floor=2` |
| `p` | 室内米制坐标 x,z 和水平、俯仰角度，超出通行区则回到默认视点 | `#i=27341319&p=0,8,0,14` |
| `zoom` | 室内镜头倍率，范围 0.8 到 3，默认 1 | `#i=27341267&zoom=1.35` |
| `t` | 室内光照时间，6 至 22 | `#i=27341305&t=20` |
| `cut` | 室内剖视的旋转角、俯角（弧度）和相对距离 | `#i=27341305&cut=-0.4,0.6,1` |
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
| 四坡顶 | 400 | 平面接近矩形（填充率 ≥ 0.86、短边 4–26 m）的楼，住宅一律用四坡 |
| 双坡（人字）顶 | 63 | 同上，且长宽比 ≥ 1.6 的非住宅 |
| 坡屋顶 | 279 | 其余平面（含 L 形、U 形和带中庭的楼）：屋面高度 = 离最近外墙的距离 × tan 40°，最高 6.5 m，更宽的平面顶部为平台 |
| 平顶 | 211 | 1950 年及以后落成（官方年表）、车库、商铺、雨棚、体育场、仓储等，以及面积超过 9000 m² 的楼 |

- **这是示意，不是测绘**：屋顶形状、坡度和高度都是按规则推的，不代表真实屋顶。详情面板会写明「屋顶：四坡顶，高约 x m，Blender 按平面生成的示意，非实测」。
- 墙高仍是原来的主体高度，屋顶加在上面，所以详情里的「主体高度」不变。
- **地面环境光遮蔽**：Blender Cycles 以 12 m 遮蔽距离、64 采样烘焙到 2048 × 1680 的灰度图（约 1 m/像素），亮度下限 0.42，避免封闭中庭发黑。它只影响环境光，不是日照分析。时光机里会自动关闭，因为它对应的是今天的建筑。
- 每栋楼仍是独立网格，点选、配色、年代图层和时光机照常工作；屋顶加载失败时自动退回原来的平顶体量。
- 校园建筑 GLB 含 50,334 个三角面，使用 `EXT_meshopt_compression` 和 16 位量化。当前版本的拱廊、门窗和部分地标屋面由浏览器程序补充，不包含在原校园 GLB 中。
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

室内目录和场景参数在 `source/detail/catalog.js`，通用建模、材质、空间、碰撞和导出代码在 `source/detail/`。相邻的 `source/rooms.js`、`source/rooms.html`、`source/catalog.html` 和 `source/rooms.css` 控制交互。`source/campus.css` 调整室外界面。构建脚本按文件名排列并内联模块，入口仍可直接双击。

- 编辑窗洞、石材和门廊可从 `facades.js`、`exterior.js` 和 `arcades.js` 开始。时间轴仍采用原始年代数据。
- `00-survey.js` 按地图 ID 记录参考来源、资料范围、近似尺寸和推荐视点。`view` 的两个数分别是层位和观察点的零起始索引。具体布置在 `study-*.js` 和 `period.js` 中。更改布置时也要对照 [参考索引](PHOTO-STUDIES.md)，更新入口缩略图并复测通行。
- `finishes.js` 对室内外表面进行米制投影。`contact.js` 在载入房间时绘制地面接触阴影。`reflections.js` 根据镜面方向创建反射视角。建筑细部还包括 `quadrangles.js` 的拱门和窗饰、`stonework.js` 的门廊与山墙、`envelopes.js` 的立面及植物。
- `inside.js` 创建局部坐标系，`galleries.js` 说明楼廊与连桥的活动范围，`navigation.js` 共用这些边界做路径搜索与剖视拾取。
- `export.js` 合并实例、烘焙变换、嵌入图像和相机，导出无需 meshopt 解码器的室内 GLB。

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
node qa/check-rooms.mjs           # 所有建筑的房间生成、碰撞、通行与观察点，可选 --quick
node qa/verify-v11.mjs            # 室内、拱廊、GLB 屋面、分享、照片、手机布局与触控
node qa/verify-v12.mjs            # 逐馆资料与参考视角、入口预览、倍率、阶梯高度、反射和触屏
node qa/export-rooms.mjs build/rooms  # 批量导出并验证 35 个地标的室内 GLB
node qa/render-previews.mjs       # 重新渲染预览图，默认保存在 build/previews/
node qa/audit-clipping.mjs        # v1.5.0：穿模排查（树、路灯、窗户、屋顶、重叠楼体、地面图层、路面层高、路口小岛、近裁剪面）
node qa/compare-bends.mjs index.html /tmp/bend   # v1.8.1：最急的三处弯道截图，用来对比修改前后
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist
```

`dist/campus-data.json` 与 `dist/history-data.js` 是派生数据。`source/osm-raw.xml` 为原始快照，留在本地，不上传到源代码仓库；其他开发者可直接使用已派生的数据重建 HTML。

浏览器脚本沿用 Playwright 和 Chromium，可通过 `CHROMIUM_PATH` 和 `CHROMIUM_ARGS` 指定本机浏览器。验收脚本 `verify-v11.mjs` 与 `verify-v12.mjs` 可使用 `ATLAS_URL` 验证线上版本或 `ATLAS_SHOTS` 输出截图。要更新内嵌预览，先把渲染出的 35 个 WebP 放入 `source/previews/` 再运行构建脚本。

## 署名与许可

地理数据 © OpenStreetMap contributors，受 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 约束。派生数据 `dist/campus-data.json` 及其内嵌副本同样采用 ODbL。OpenStreetMap 数据不能保证完整或当前准确。

Three.js 0.160.1 使用 MIT 许可，完整许可文本位于 `dist/vendor/THREE-LICENSE.txt`；`dist/vendor/gltf-loader.min.js` 打包了 three.js 的 GLTFLoader 与 meshoptimizer 的解码器（MIT，许可文本见 `dist/vendor/MESHOPTIMIZER-LICENSE.txt`）。

Blender 生成的建筑模型（`dist/models/campus-buildings.glb`、`dist/campus-models.js` 及内嵌副本）和地面阴影图由 OSM 派生，同样采用 ODbL。GLB 的 `asset.copyright` 中写明了署名。Blender 用于生成模型，不随项目分发。本项目的代码与地理数据库是不同作品。界面的 P 字样为项目自制图形。

浏览器中的场景与室内 GLB 另使用了 [Poly Haven 的 CC0 材质](https://polyhaven.com/license)。作者、原始页面和使用方式见[材质索引](PHOTO-STUDIES.md#材质与装饰画)。校方与其他拍摄者的原始建筑照片没有随网页、手册或室内模型分发。虚构人物装饰画由 AI 生成。

历史年份与建筑故事引自普林斯顿大学公开资料（Facilities 年表、Princeton Profile 里程碑、A Princeton Companion），版权归原作者所有，此处为带来源标注的引用与中文翻译。

## 验收记录

参见 `qa/REPORT.md`。预览图为实际浏览器渲染，`preview.png` 可直接查看。版本变化见 `CHANGELOG.md`。
