# Princeton Atlas · 普林斯顿校园数字孪生

一个可以离线打开的中文 3D 校园探索原型。模型包含主校园及部分周边街区的 **953 个建筑对象、2018 条道路/步道对象、227 个景观多边形**，并为 8 个地标提供来源可追溯的中文介绍。

当前版本 **v1.0.0**（见 [`VERSION`](VERSION) 与 [更新记录](CHANGELOG.md)）。

## 打开

[下载最新 Release](https://github.com/FelixJiashengFu/princeton-digital-twin/releases/latest) · [在线体验（Sites 私有站点，需所有者的 ChatGPT 账户登录）](https://princeton-campus-atlas.fujiasheng21.chatgpt.site) · [单文件 HTML](all-in-one.html) · [验收记录](qa/REPORT.md)

![校园模型预览](preview.png)

- 从 Release 下载 `princeton-atlas-v1.0.0.html`，或下载仓库后打开根目录 `index.html` / `all-in-one.html`，用支持 WebGL 的浏览器即可运行。运行资源已全部内嵌，不需要网络；v1.0.0 已用无头 Chromium 以 `file://` 直接打开验证。
- `index.html`、`all-in-one.html` 和 `dist/index.html` 内容相同。重建脚本同步更新三个入口。
- 浏览器需要支持 WebGL。无法启用 3D 时，仍可使用建筑目录阅读介绍。

## 操作

- 3D 沙盘：拖动旋转，滚轮或双指缩放，右键拖动或 Shift + 拖动平移。
- 俯视地图：拖动平移，点击建筑或地标标签查看详情。
- 自由漫游：WASD / 方向键或屏幕箭头移动，拖动环顾，Esc 退出。碰撞使用平面轮廓近似；没有完整楼梯、地形、通行权限或室内模型。
- 键盘：`/` 聚焦搜索；在 3D 画布上，方向键旋转与俯仰，Shift + 方向键平移（俯视地图中方向键直接平移），`+` / `−` 缩放；Esc 依次退出漫游、导览或关闭详情。
- 左侧可用中英文名称搜索，最多列出 100 条并显示总数；手机使用“建筑目录”打开侧栏。
- 导览包含 8 站，可手动切换或自动播放，每站约 8.5 秒；自动播放时手动切站会重新计时。
- 可切换地标名称、树木、步道和建筑用途配色；光照时间 06:00–22:00 为演示。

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

- [Nassau Hall](https://princetoniana.princeton.edu/campus/nassau-hall)
- [University Chapel 历史（含 Blair Hall 背景）](https://chapel.princeton.edu/chapel/chapel)
- [Firestone Library](https://library.princeton.edu/services/firestone-library)
- [Alexander Hall](https://www.princeton.edu/index.php/news/2016/12/19/alexander-hall-pictures-part-1)
- [Frist Campus Center](https://www.princeton.edu/news/2000/10/20/frist-campus-center-dedicated)
- [Lewis Library](https://www.princeton.edu/news/2008/09/11/architect-gehry-seeks-inspire-princetons-lewis-library-design)
- [A Princeton Companion（East Pyne / 1897）](https://alumni.princeton.edu/sites/default/files/2021-02/CompanionBook-updated.pdf)
- [官方校园地图，2025 春季版](https://www.princeton.edu/sites/default/files/documents/2025/05/2025-05-19-campus-map-spring-update.pdf)

## 编辑与重建

`source/style.css` 控制样式；`source/app.js` 控制三维模型和交互；`source/index.template.html` 是页面模板；`VERSION` 是版本号，构建时写入页脚与“关于模型”。使用 Python 3 即可重建（Windows 上把 `python3` 换成 `python`）：

```sh
python3 source/prepare_data.py  # 仅更新地图数据时需要本地 source/osm-raw.xml
python3 source/build.py         # 以 UTF-8 / LF 写出三个相同的 HTML 入口
node qa/check.mjs               # 静态检查：数据完整性、地标、入口一致、无外部资源
python3 -m http.server 8766 --bind 127.0.0.1 --directory dist
```

`dist/campus-data.json` 是派生地理数据，网页中也可通过“关于模型”下载。`source/osm-raw.xml` 为原始快照，留在本地，不上传到源代码仓库；其他开发者可直接使用已派生的数据重建 HTML。

## 署名与许可

地理数据 © OpenStreetMap contributors，受 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 约束。派生数据 `dist/campus-data.json` 及其内嵌副本同样采用 ODbL。OpenStreetMap 数据不能保证完整或当前准确。

Three.js 0.160.1 使用 MIT 许可，完整许可文本位于 `dist/vendor/THREE-LICENSE.txt`。本项目的代码与地理数据库是不同作品。未使用 Princeton 官方标志；界面的 P 字样是本项目的图形设计。

## 验收记录

参见 `qa/REPORT.md`。预览图为实际浏览器渲染，`preview.png` 可直接查看。版本变化见 `CHANGELOG.md`。
