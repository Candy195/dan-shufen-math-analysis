"""Bridge DeepTutor's MinerU CLI calls to the bundled MinerU 4 local parser."""

import argparse
from hashlib import file_digest
from html.parser import HTMLParser
from importlib.metadata import version
import json
import os
from pathlib import Path
import re
import site


ROOT = Path(__file__).resolve().parent


class TableText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in {"tr", "br"}:
            self.parts.append("\n")
        elif tag in {"th", "td"} and self.parts and not self.parts[-1].endswith("\n"):
            self.parts.append(" | ")

    def handle_data(self, data):
        self.parts.append(data)


def lecture_blocks(items):
    from latex2mathml.converter import convert

    blocks = []
    for item in items:
        kind = item["type"]
        text = item.get("text", "").strip()
        if kind == "equation":
            text = f"$${text}$$" if text else "［此处公式未能识别，请查看 PDF 原页］"
        elif kind in {"list", "index"}:
            text = "\n".join(item.get("list_items", []))
        elif kind == "code":
            text = item.get("code_body", "")
        elif kind in {"table", "image", "chart"}:
            body = item.get("table_body" if kind == "table" else "content", "")
            if kind == "table" and "<table" in body.lower():
                table = TableText()
                table.feed(body)
                text = "".join(table.parts).strip()
            else:
                text = body
        text = "\n".join(part.strip() for part in (
            *item.get(f"{kind}_caption", []), text, *item.get(f"{kind}_footnote", [])
        ) if part.strip())
        if not text:
            continue

        math = {}
        for formula in re.finditer(r"(?<!\\)\$\$(.+?)\$\$|(?<![\\$])\$(?!\$)((?:\\.|[^$\n])+?)\$", text, re.S):
            display = formula.group(1) is not None
            latex = formula.group(1) if display else formula.group(2)
            try:
                math[formula.group()] = convert(latex.strip(), display="block" if display else "inline")
            except Exception:
                # Unsupported LaTeX stays selectable in its original notation.
                continue
        blocks.append({"text": text, "box": item.get("bbox"), "math": math})
    return blocks


def main():
    arguments = argparse.ArgumentParser()
    arguments.add_argument("-p", "--path", type=Path)
    arguments.add_argument("-o", "--output", type=Path)
    arguments.add_argument("--version", action="store_true")
    arguments.add_argument("--verify-models", action="store_true")
    arguments.add_argument("--lecture-page", type=int)
    options = arguments.parse_args()

    site.addsitedir(str(ROOT / "python-packages"))
    if options.version:
        print(f"MinerU {version('mineru')}")
        return

    os.environ.update({
        "MINERU_HOME": str(ROOT),
        "MINERU_CONFIG": str(ROOT / "mineru-offline.yaml"),
        "MINERU_MODEL_BASE_DIR": str(ROOT / "models" / "OpenDataLab"),
        "MINERU_MODEL_SOURCE": "local",
        "MINERU_MODEL_SMALL_BACKEND": "onnx",
        "MINERU_MODEL_ONNX_DEVICE": "cpu",
        "MINERU_TELEMETRY_DISABLED": "1",
        "HF_HUB_OFFLINE": "1",
    })

    if options.verify_models:
        from mineru.model.download import verify_model_repo
        from mineru.model.registry import MINERU_4_MODELS_ONNX

        result = verify_model_repo(MINERU_4_MODELS_ONNX)
        if not result.ready:
            raise SystemExit(f"Incomplete bundled MinerU models: {', '.join(result.missing_paths)}")
        manifest = json.loads((result.root / "manifest.json").read_text(encoding="utf-8"))
        paths = {item.relative_path for item in MINERU_4_MODELS_ONNX.required_paths()}
        if paths != {entry["path"] for entry in manifest["files"]}:
            raise SystemExit("MinerU model manifest does not match the bundled parser.")
        for entry in manifest["files"]:
            file = result.root / entry["path"]
            with file.open("rb") as stream:
                if file.stat().st_size != entry["size"] or file_digest(stream, "sha256").hexdigest() != entry["sha256"]:
                    raise SystemExit(f"MinerU model checksum mismatch: {entry['path']}")
        print("Bundled MinerU models are ready.")
        return

    if not options.path or not options.output:
        arguments.error("-p and -o are required")

    from docvortex.export import materialize_middle, validate_materialized_assets
    from mineru.filetypes import is_flash_only_parse_extension
    from mineru.parser import parse
    from mineru.parser.base import ParseResult
    from mineru.parser.writer import FileBasedDataWriter
    from mineru.render import render_content_list

    source = options.path.resolve(strict=True)
    if options.lecture_page is not None:
        result = parse(source, tier="basic", page_range=str(options.lecture_page))
        blocks = lecture_blocks(render_content_list(result.middle_json))
        options.output.write_text(json.dumps({"blocks": blocks}, ensure_ascii=False), encoding="utf-8")
        return

    tier = "flash" if is_flash_only_parse_extension(source) else "basic"
    result = parse(source, tier=tier)
    middle, assets = materialize_middle(result.middle_json)
    validate_materialized_assets(middle, assets)
    writer = FileBasedDataWriter(str(options.output.resolve() / source.stem))
    writer.write_string(f"{source.stem}.md", ParseResult(middle_json=middle).markdown())
    writer.write_string(f"{source.stem}_content_list.json", json.dumps(render_content_list(middle), ensure_ascii=False))
    for path, content in assets.items():
        writer.write(path, content)


if __name__ == "__main__":
    main()
