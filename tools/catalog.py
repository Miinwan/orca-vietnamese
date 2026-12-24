"""Catalogs shared by the Python scripts."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent


def flatten(obj, prefix="", out=None):
    out = {} if out is None else out
    for key, value in obj.items():
        name = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            flatten(value, name, out)
        else:
            out[name] = value
    return out


# build-pack.mjs names the English catalog of the current Orca release
english_file = re.search(r"'(en-[\d.]+\.json)'", (root / "tools/build-pack.mjs").read_text())[1]
en = flatten(json.loads((root / "sources" / english_file).read_text()))
vi = flatten(json.loads((root / "locales/vi.json").read_text()))
overrides = json.loads((root / "tools/overrides.json").read_text())
