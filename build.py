"""Generate the portable homepage. Run from any directory with Python 3.9+."""
import argparse
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"


def read(path):
    return path.read_text(encoding="utf-8")


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def build():
    records = json.loads(read(ROOT / "data" / "records.json"))["data"]
    keys = [(r["date"], r["product"]) for r in records]
    if len(set(keys)) != len(keys) or keys != sorted(keys, key=lambda k: k[0]):
        raise ValueError("资料的日期顺序或日期与产品组合有误")
    if not all(r["url"].startswith("https://") for r in records):
        raise ValueError("请检查记录的来源链接")
    editor = json.loads(read(SRC / "selection.json"))
    featured = [keys.index(tuple(key)) for key in editor["featured"]]
    stops = []
    for pair in editor["stages"]:
        for info in pair["events"]:
            date, product, brief, summary = info
            stops.append(dict(id=keys.index((date, product)), title=brief,
                              summary=summary, phase=pair["name"]))
    ids = [entry["id"] for entry in stops]
    if len(stops) != 12 or ids != sorted(set(ids)) or ids[0] != 0:
        raise ValueError("请核对首页事件和分段")
    content = {
        "STYLE": read(SRC / "style.css"),
        "EXCEL": base64.b64encode((ROOT / "data" / "ai-evolution-atlas.xlsx").read_bytes()).decode(),
        "RECORDS": "[\n" + ",\n".join(js(r) for r in records) + "\n]",
        "FEATURED": js(featured),
        "STOPS": js(stops),
        "ARCHIVE": read(SRC / "archive.js"),
        "AXIS": read(SRC / "axis.js"),
        "DSNOTES": js(json.loads(read(SRC / "deepseek-notes.json"))),
        "DEEPSEEK": read(SRC / "deepseek.js"),
        "TOTAL": str(len(records)),
    }
    return re.sub(r"@@([A-Z]+)@@", lambda m: content[m[1]], read(SRC / "page.html"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Only verify the committed page")
    args = parser.parse_args()
    html = build()
    path = ROOT / "index.html"
    if args.check:
        if read(path) != html:
            raise SystemExit("index.html 与源文件不一致，请先运行 python3 build.py")
        print("Verified index.html")
    else:
        path.write_text(html, encoding="utf-8")
        print("Updated index.html")
