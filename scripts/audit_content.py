#!/usr/bin/env python3
"""CI-friendly curriculum coverage audit.

The authoritative audit lives in the app at /audit because it uses the same
runtime content objects the UI uses. This script performs the equivalent
static check so a build can fail when critical coverage disappears.

Usage: python3 scripts/audit_content.py [--min-deep 12] [--min-projects 300]
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def manifest() -> dict:
    out = Path("/tmp/airu-manifest.cjs")
    r = subprocess.run(
        ["npx", "esbuild", "scripts/export_manifest.ts", "--bundle", "--platform=node",
         "--format=cjs", f"--outfile={out}", "--alias:@=./src"],
        cwd=ROOT, capture_output=True, text=True,
    )
    if r.returncode != 0:
        print("FAIL  could not build content manifest: " + r.stderr[:300])
        return {}
    return json.loads(subprocess.check_output(["node", str(out)], text=True))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-deep", type=int, default=12)
    ap.add_argument("--min-projects", type=int, default=800)
    ap.add_argument("--min-papers", type=int, default=1000)
    args = ap.parse_args()

    m = manifest()
    n_projects = m.get("projects", 0)
    n_papers = m.get("papers", 0)
    n_labs = m.get("labs", 0)
    n_assess = m.get("assessments", 0)
    n_deep = m.get("deepConcepts", 0)
    n_tasks = m.get("tasks", 0)

    ok = True
    def check(label: str, actual: int, minimum: int) -> None:
        nonlocal ok
        status = "PASS" if actual >= minimum else "FAIL"
        if actual < minimum:
            ok = False
        print(f"{status}  {label}: {actual} (minimum {minimum})")

    check("deep concept pages", n_deep, args.min_deep)
    check("projects", n_projects, args.min_projects)
    check("papers", n_papers, args.min_papers)
    check("labs", n_labs, 1000)
    check("assessments", n_assess, 10)
    check("total tasks", n_tasks, 10000)
    check("practical tasks", m.get("practicalTasks", 0), 10000)

    print(f"INFO  taxonomy: {m.get('concepts', 0)} concepts ({m.get('outlinedConcepts', 0)} outlined), "
          f"{m.get('domains', 0)} domains, {m.get('practicalTasks', 0)} practical tasks")

    print("\nCoverage audit " + ("passed" if ok else "FAILED"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
