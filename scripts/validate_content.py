#!/usr/bin/env python3
"""Static content validation for the AI Research University.

This is a gate, not a generator: it refuses to let a concept be published as
'deep' unless all 39 sections are present and substantive, and it checks that
code fences in concept pages are syntactically valid Python where possible.

Usage: python3 scripts/validate_content.py
"""
from __future__ import annotations

import ast
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONCEPTS = ROOT / "src/content/concepts"
GENERATED = ROOT / "src/content/concepts/generated"

SECTIONS = [
    "overview", "why_exists", "historical_background", "fundamental_problem", "first_principles",
    "prerequisites", "mathematical_formulation", "notation_dictionary", "derivation", "proofs",
    "geometric_interpretation", "visual_explanation", "numerical_example", "real_world_analogy",
    "algorithm_pseudocode", "implementation_scratch", "implementation_library", "code_walkthrough",
    "tensor_memory_analysis", "time_complexity", "space_complexity", "experimental_demonstration",
    "benchmark_results", "limitations", "failure_scenarios", "common_misconceptions", "alternatives",
    "related_concepts", "research_applications", "important_papers", "further_reading",
    "practical_exercises", "debugging_challenges", "advanced_exercises", "interview_questions",
    "research_questions", "mastery_assessment", "implementation_submission", "completion_criteria",
]

BAD_PHRASES = ["lorem ipsum", "todo:", "tbd", "placeholder content", "coming soon", "write here", "add content here"]

errors: list[str] = []
warnings: list[str] = []


def check_concept(path: Path) -> None:
    src = path.read_text(encoding="utf-8")
    if 'status: "deep"' not in src:
        warnings.append(f"{path.name}: not marked deep (skipped deep checks)")
        return
    missing = [s for s in SECTIONS if not re.search(rf"^\s{{4}}{re.escape(s)}:\s", src, re.M)]
    if missing:
        errors.append(f"{path.name}: missing sections {missing}")
    low = src.lower()
    for phrase in BAD_PHRASES:
        if phrase in low:
            errors.append(f"{path.name}: placeholder phrase '{phrase}'")
    # Count bytes per section roughly: sections should be substantial.
    for i, key in enumerate(SECTIONS):
        m = re.search(rf"^\s{{4}}{re.escape(key)}:\s*(.*?)(?=^\s{{4}}[a-z_]+:|\Z)", src, re.M | re.S)
        if m and len(m.group(1).strip()) < 100:
            errors.append(f"{path.name}: section '{key}' is under 100 characters")
    # Verify python fenced blocks parse (they are documentation, not executed).
    for block in re.findall(r"```python\n(.*?)```", src, re.S):
        code = bytes(block, "utf-8").decode("unicode_escape")
        try:
            ast.parse(code)
        except SyntaxError as exc:
            warnings.append(f"{path.name}: python fence syntax: {exc.msg} (line {exc.lineno})")


def load_manifest() -> dict:
    """Ask the real TypeScript modules for counts (no regex guessing)."""
    out = Path("/tmp/airu-manifest.cjs")
    cmd = ["npx", "esbuild", "scripts/export_manifest.ts", "--bundle", "--platform=node",
           "--format=cjs", f"--outfile={out}", "--alias:@=./src"]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if r.returncode != 0:
        errors.append(f"manifest generation failed: {r.stderr[:300]}")
        return {}
    return json.loads(subprocess.check_output(["node", str(out)], text=True))


def main() -> int:
    concept_files = sorted(p for p in CONCEPTS.glob("*.ts") if p.name != "index.ts") + sorted(
        p for p in GENERATED.glob("*.ts") if p.name != "index.ts")
    if len(concept_files) < 10:
        errors.append(f"only {len(concept_files)} concept files found")
    for p in concept_files:
        check_concept(p)
    m = load_manifest()
    if m:
        for key, minimum in [("papers", 1000), ("projects", 800), ("labs", 1000), ("assessments", 10),
                             ("tasks", 10000), ("practicalTasks", 10000), ("deepConcepts", 12), ("domains", 12)]:
            if m.get(key, 0) < minimum:
                errors.append(f"{key}: found {m.get(key, 0)}, expected at least {minimum}")

    for line in errors:
        print(f"ERROR  {line}")
    for line in warnings:
        print(f"WARN   {line}")
    print(f"\nValidated {len(concept_files)} concept pages; {len(errors)} errors, {len(warnings)} warnings.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
