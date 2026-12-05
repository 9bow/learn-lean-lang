"""Publish and optionally type-check each standalone Lean teaching example."""

import argparse
import re
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "src/content/docs"
OUTPUT = ROOT / "public/examples"
BLOCK = re.compile(r'^\x60{3}lean title="([a-z][a-z0-9-]*\.lean)"\n(.*?)^\x60{3}[ \t]*$', re.M | re.S)
FENCES = re.compile(r'^\x60{3}lean(?:\s|$)', re.M)
IMPORTS = re.compile(r'^(?:import [^\n]+\n)+')

def collect():
    examples = {}
    for document in sorted(DOCS.rglob("*.md*")):
        text = document.read_text(encoding="utf-8")
        blocks = BLOCK.findall(text)
        if len(blocks) != len(FENCES.findall(text)):
            raise SystemExit(f"{document}: every Lean fence needs a unique .lean title")
        for name, code in blocks:
            if name in examples:
                raise SystemExit(f"{document}: duplicate example {name}")
            examples[name] = code
    if not examples:
        raise SystemExit("No Lean examples found")
    return examples

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="run the pinned Lake toolchain")
    args = parser.parse_args()
    examples = collect()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for old in OUTPUT.glob("*.lean"):
        if old.name not in examples:
            old.unlink()
    failures = []
    for name, code in examples.items():
        target = OUTPUT / name
        target.write_text(code, encoding="utf-8")
        if args.verify:
            command = ["lake", "env", "lean"] if IMPORTS.match(code) else ["lean"]
            result = subprocess.run(
                [*command, "-DwarningAsError=true", str(target)],
                capture_output=True, text=True, cwd=ROOT,
            )
            if result.returncode:
                failures.append(name)
                print(f"{name}\n{result.stdout}{result.stderr}", flush=True)
    if failures:
        raise SystemExit(f"{len(failures)} of {len(examples)} Lean examples failed")
    with ZipFile(OUTPUT / "lean-examples.zip", "w", compression=ZIP_DEFLATED) as archive:
        for name in ("lean-toolchain", "lakefile.toml", "lake-manifest.json"):
            archive.write(ROOT / name, name)
        for name, code in examples.items():
            archive.writestr(name, code)
    action = "Verified" if args.verify else "Exported"
    print(f"{action} {len(examples)} standalone Lean examples")

if __name__ == "__main__":
    main()
