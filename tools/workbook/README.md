# 资料底表复核

网页读取 [records.json](../../data/records.json) 中的 `data`。同一文件里的 `matrix`、`columns` 和 `stats` 分别记录 Excel 行值、表头和统计结果。[Excel 底表](../../data/ai-evolution-atlas.xlsx) 的来源列可直接跳到原文。

## 只读核对

在仓库根目录运行以下命令。仅需 Node.js 和 Python 3，已用 Node.js 22 和 Python 3.11 测试。

```sh
node tools/workbook/build.mjs
python3 tools/workbook/links.py
```

第一条命令从 `source/` 重算数据，逐项比对已发布的 JSON。第二条命令核对工作表、单元格、排序、来源链接、筛选区域与冻结窗格。链接核对只检查目标地址与记录是否一致，不联网验证原文。

## 维护与再生成

`source/` 保存五组原始记录及对应的技术分类和演进说明。`map.json`、`compare.json` 和脚本内的勘误按组内原始位置匹配。新增数据应在组尾追加，同步补分类，再由脚本按日期排序。跨出本版收录时段或调整追踪范围时，需同时更新日期、数量校验和工作簿说明。

- 仅生成 JSON 时运行 `node tools/workbook/build.mjs --json`。
- 复用原工作簿排版需要环境提供 `@oai/artifact-tool` 和 `lxml`。原环境分别使用 2.8.194 和 6.1.1。依次运行 `node tools/workbook/build.mjs --workbook` 和 `python3 tools/workbook/links.py --build`。

两种生成方式都只写入本目录的 `generated/`。核对差异后再将 JSON 和最终 Excel 同步更新到 `data/`，重新生成网页并复查精选事件。
