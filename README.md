# 全球 AI 演进图谱 · AI Evolution Atlas

沿时间轴回看从多轮对话到多智能体协作的技术变化。收录范围为 2022 年 11 月 30 日至 2026 年 12 月 15 日，共 280 条记录，覆盖 9 家主线厂商和 11 个代表产品。

![首页横轴，六个技术阶段与按月排列的事件点阵](docs/overview.png)

**[下载离线网页](https://github.com/joe-duan/ai-evolution-atlas/raw/refs/heads/main/index.html)** · [Excel 资料底表](data/ai-evolution-atlas.xlsx) · [结构化数据](data/records.json)

下载 `index.html` 后用浏览器打开即可。样式、脚本、资料和 Excel 已内嵌，查阅原文需要联网。

## 怎么读

- **首页横轴**按日期比例放置 12 个标志事件。选择阶段名、圆点或左右箭头可以切换事件。手机上可以横向滑动。点击「查看记录」会打开对应条目。
- **DeepSeek 演进专题**展开最新年份的版本变化，补充官方发布说明。较早年份可展开查看，入口可跳至全部 DeepSeek 记录。专题注释维护在 `src/deepseek-notes.json`。
- **产品时间轴**提供 67 条精选和 280 条完整记录，可以搜索关键词，按年份、事件类型和厂商筛选，并切换时间顺序。
- **技术路线**按主要变化将事件归入 15 个主题。展开条目可以查看实际用途、演进对照、范围说明和来源。

## 收录口径

六个阶段概括各时期的技术重心，分界取每段首个代表事件的日期。各条技术路线可以并行发展。横轴点阵展示全部记录的月度数量，下方年份柱条反映当前筛选结果。点数受选材范围影响，不能用于比较厂商实力。

主线覆盖 OpenAI、Anthropic、DeepSeek、Google、Meta、xAI、阿里巴巴、字节跳动和月之暗面。记录区分论文、预览、正式开放及权重开放。日期参考发布方资料，个别早期事件保留到月。部分来源属于持续更新的日志，可按日期或版本号定位。

## 维护与验证

`src/page.html`、`src/style.css`、`src/axis.js` 和 `src/archive.js` 分别负责页面结构、排版、横轴和记录列表。调整标志事件或精选清单时修改 `src/selection.json`，使用日期和产品全名匹配记录。更新数据时参阅[底表复核与再生成](tools/workbook/README.md)。

在仓库根目录使用 Python 3.9 或以上版本重建网页，不需要额外安装 Python 包。

```sh
python3 build.py
python3 build.py --check
```

用 Node.js 22 和 Python 检查资料来源、底表单元格及超链接映射。

```sh
node tools/workbook/build.mjs
python3 tools/workbook/links.py
```

浏览器测试使用 Playwright 和 Chromium。已有本机浏览器时可以用环境变量 `CHROME_PATH` 指定可执行文件。自动化校验不检查外部网页的实时可用性与内容更新。

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/browse.cjs
```
