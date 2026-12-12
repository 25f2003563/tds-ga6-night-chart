"""Check report.json and scan the repo for leaked secrets before committing.

Usage: python -I validate_report.py <expected_number_of_dates>
Exit code 0 = OK, 1 = problem (message printed).
"""
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent
problems = []

try:
    report = json.loads((root / "report.json").read_text(encoding="utf-8"))
except Exception as e:
    print("report.json is missing or invalid JSON:", e)
    sys.exit(1)

if set(report) != {"assignment", "values"}:
    problems.append(f"top-level keys must be exactly assignment, values (got {sorted(report)})")
if not isinstance(report.get("assignment"), str) or not report.get("assignment"):
    problems.append("assignment must be a non-empty string")
vals = report.get("values")
if not isinstance(vals, dict) or not vals:
    problems.append("values must be a non-empty object")
else:
    for k, v in vals.items():
        if not re.fullmatch(r"D\d+", k):
            problems.append(f"odd date code {k!r}")
        if not isinstance(v, int) or isinstance(v, bool):
            problems.append(f"{k} value {v!r} is not a whole-dollar integer")
    if len(sys.argv) > 1 and len(vals) != int(sys.argv[1]):
        problems.append(f"expected {sys.argv[1]} dates, report has {len(vals)}")

secret_patterns = [r"quizSign", r"questionData\?", r"@ds\.study\.iitm\.ac\.in", r"[\w.+-]+@[\w-]+\.[\w.]+", r"ghp_[A-Za-z0-9]{20,}", r"github_pat_"]
for name in ["report.json", "README.md", "extract.txt"]:
    p = root / name
    if not p.exists():
        problems.append(f"{name} is missing")
        continue
    text = p.read_text(encoding="utf-8")
    for pat in secret_patterns:
        if re.search(pat, text):
            problems.append(f"{name} matches secret pattern {pat!r}: remove it")

if problems:
    print("PROBLEMS:\n- " + "\n- ".join(problems))
    sys.exit(1)
print(f"OK: assignment={report['assignment']}, {len(vals)} dates")
