#!/usr/bin/env python3
"""Execute every from-scratch Python example in the deep concept pages.

The examples are documentation, but they must actually run: a broken example
is a content defect. This script compiles the TypeScript content with esbuild,
extracts each ```python fence from `implementation_scratch`, and executes it
in a clean subprocess with a 90-second limit.

Usage: python3 scripts/verify_code_examples.py
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    out = Path("/tmp/airu-dump-code.cjs")
    r = subprocess.run(
        ["npx", "esbuild", "scripts/dump_code.ts", "--bundle", "--platform=node",
         "--format=cjs", f"--outfile={out}", "--alias:@=./src"],
        cwd=ROOT, capture_output=True, text=True,
    )
    if r.returncode:
        print("FAIL  could not compile content: " + r.stderr[:300])
        return 1
    text = subprocess.check_output(["node", str(out)], text=True)
    parts = re.split(r"^=== (.+?) ===$", text, flags=re.M)
    total = 0
    failures: list[str] = []
    for i in range(1, len(parts), 2):
        name, body = parts[i], parts[i + 1]
        for j, block in enumerate(re.findall(r"```python\n(.*?)```", body, re.S)):
            total += 1
            try:
                run = subprocess.run(["python3", "-c", block], capture_output=True, text=True, timeout=90)
            except subprocess.TimeoutExpired:
                failures.append(f"{name} block {j}: timed out")
                continue
            if run.returncode:
                failures.append(f"{name} block {j}: {run.stderr.strip()[:200]}")
    print(f"Executed {total} from-scratch Python examples; {len(failures)} failures.")
    for f in failures:
        print("FAIL  " + f)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
