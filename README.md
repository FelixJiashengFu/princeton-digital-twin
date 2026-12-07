# Princeton Atlas · 普林斯顿校园数字孪生

一个可以离线打开的中文 3D 校园探索原型。模型包含主校园及部分周边街区的 **953 个建筑对象、2018 条道路/步道对象、227 个景观多边形**，并为 28 个地标提供来源可追溯的中文介绍与历史故事；**114 栋建筑带有官方落成年份**，可在「时光机」中按年份生长。

当前版本 **v1.1.0**（见 [`VERSION`](VERSION) 与 [更新记录](CHANGELOG.md)）。

## 打开

[下载最新 Release](https://github.com/FelixJiashengFu/princeton-digital-twin/releases/latest) · [单文件 HTML](all-in-one.html) · [验收记录](qa/REPORT.md)

![校园模型预览](preview.png)

- 从 Release 下载 `princeton-atlas-v1.1.0.html`，或下载仓库后打开根目录 `index.html` / `all-in-one.html`，用支持 WebGL 的浏览器即可运行。运行资源已全部内嵌，不需要网络；v1.1.0 已用无头 Chromium 以 `file://` 直接打开验证。
- `index.html`、`all-in-one.html` 和 `dist/index.html` 内容相同。重建脚本同步更新三个入口。
- 浏览器需要支持 WebGL。无法启用 3D 时，仍可使用建筑目录阅读介绍。

## 操作

- 3D 沙盘：拖动旋转，滚轮或双指缩放，右键拖动或 Shift + 拖动平移。
- 俯视地图：拖动平移，点击建筑或地标标签查看详情。
- 自由漫游：WASD / 方向键或屏幕箭头移动，拖动环顾，Esc 退出。碰撞使用平面轮廓近似；没有完整楼梯、地形、通行权限或室内模型。
- **时光机**：左侧「开启时光机」或按 `T`。拖动年份滑块（1746–2026）看建筑按官方落成年份逐栋出现；`▶` 自动播放 280 年校史，可选慢 / 中 / 快三档速度；「回到今日」一键回到 2026。Esc 退出。
- 键盘：`/` 聚焦搜索，`T` 开关时光机；在 3D 画布上，方向键旋转与俯仰，Shift + 方向键平移（俯视地图中方向键直接平移），`+` / `−` 缩放；Esc 依次退出时光机、漫游、导览或关闭详情。
- 左侧可用中英文名称搜索，最多列出 100 条并显示总数；手机使用“建筑目录”打开侧栏。
- 导览包含 28 站（与地标库等长），可手动切换或自动播放，每站约 8.5 秒；自动播放时手动切站会重新计时。
- 可切换地标名称、树木、步道、建筑用途配色与**建筑年代配色**（8 个时代色带）；光照时间 06:00–22:00 为演示。

## 时光机与历史数据

这是 v1.1.0 的核心新增：把官方年表变成可以拖动的时间轴。

- **年份来源**：[Princeton Facilities · Campus Building Chronology](https://facilities.princeton.edu/campus-building-history)（最后更新 2025）。114 个官方落成年份已逐条匹配到模型中的 OSM 建筑 ID，并附建筑师信息。匹配规则与结果记录在 `source/history.json`。
- **里程碑来源**：[Princeton Profile · Princeton Milestones](https://profile.princeton.edu/princeton-milestones)，共 39 条，中文为翻译，英文原文在面板中并列显示。
- **建筑故事**：`source/landmarks.json` 中每个地标新增 `story` 字段，主要依据 [A Princeton Companion](https://pr.princeton.edu/history/companion/)（Alexander Leitch, Princeton University Press, 1978）各条目原文。
- **诚实性规则（重要）**：官方年表只覆盖大学核心建筑，**不覆盖**全部 953 个对象。没有官方年份的建筑在时光机中以半透明体量呈现，**这不代表它建于该年之后**——只表示我们没有它的官方年份。时光机里选中一栋「未来建筑」时，详情面板会明确提示「该年尚未建成」。
- 时光机不推断、不插值、不编造任何年份；未匹配的 839 个对象一律不参与生长动画。

## 数据与精度

- 地理快照：2026-10-18 从 OpenStreetMap 官方 API 获取，边界为纬度 40.3375–40.3528、经度 -74.6675–-74.6430。
- 坐标：以 40.3469° N、74.6564° W 为原点的局部等距近似投影；x 向东、z 向南，单位米。定位点是轮廓顶点平均值，不是测量控制点。
- 建筑轮廓和中庭来自 OSM。953 个对象均无 `height` 标签；14 个对象有 `building:levels`，用每层 3.6 m 估算；其余 939 个使用建筑类型或地标示意高度。详情显示的是**主体体量高度**，不含附加屋顶和钟楼。
- 地面平坦化，窗户、坡屋顶、拿骚楼钟楼为程序化示意。树木含 58 个 OSM 点位及沿步道生成的补充景观，非完整树木清查。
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
python3 source/build.py           # 以 UTF-8 / LF 写出三个相同的 HTML 入口
node qa/check.mjs                 # 静态检查：数据完整性、地标、历史年份、入口一致、无外部资源
node qa/verify-v2.mjs             # 无头浏览器实测（需 npm i playwright）
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist
```

`dist/campus-data.json` 与 `dist/history-data.js` 是派生数据。`source/osm-raw.xml` 为原始快照，留在本地，不上传到源代码仓库；其他开发者可直接使用已派生的数据重建 HTML。

## 署名与许可

地理数据 © OpenStreetMap contributors，受 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 约束。派生数据 `dist/campus-data.json` 及其内嵌副本同样采用 ODbL。OpenStreetMap 数据不能保证完整或当前准确。

Three.js 0.160.1 使用 MIT 许可，完整许可文本位于 `dist/vendor/THREE-LICENSE.txt`。本项目的代码与地理数据库是不同作品。未使用 Princeton 官方标志；界面的 P 字样是本项目的图形设计。

历史年份与建筑故事引自普林斯顿大学公开资料（Facilities 年表、Princeton Profile 里程碑、A Princeton Companion），版权归原作者所有，此处为带来源标注的引用与中文翻译。

## 验收记录

参见 `qa/REPORT.md`。预览图为实际浏览器渲染，`preview.png` 可直接查看。版本变化见 `CHANGELOG.md`。
