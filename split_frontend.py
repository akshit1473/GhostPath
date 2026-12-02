#!/usr/bin/env python3
"""
Split frontend/index.html into assets/css/ and assets/js/ (pure refactor).

Run from the repo root:
    python3 split_frontend.py                 # uses frontend/index.html
    python3 split_frontend.py path/to/index.html

Commit or stash first: git is your backup (undo with `git checkout frontend/`).
No code is rewritten. Code is moved verbatim, then verified:
  * every non-blank JS line from the original appears exactly once in the new files
  * every onclick="fn(...)" in the HTML still has a matching function
  * each JS file passes `node --check` (if node is installed)
"""
import re
import shutil
import subprocess
import sys
import textwrap
from collections import Counter
from pathlib import Path

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "frontend/index.html")
ROOT = SRC.parent
CSS_DIR, JS_DIR = ROOT / "assets" / "css", ROOT / "assets" / "js"

# Load order matters: classic scripts share one global scope, and main.js runs last.
GROUPS = [
    ("state.js", "shared flags and orchestration state",
     ["isScanning", "isUpdating", "isRemediating", "orchestrationState", "delay"]),
    ("navigation.js", "page routing, terminal tabs, settings",
     ["switchPage", "runScanAndSwitch", "runExploitAndSwitch", "showSettingsModal",
      "scrollTerminal", "switchTerminalTab", "filterTimeline"]),
    ("logging.js", "console and terminal log writers",
     ["createLogLine", "log", "logSimulation", "logRemediation", "appendStableLog",
      "appendDemoLog", "logReplay"]),
    ("render.js", "DOM rendering for audit data and report cards",
     ["setRisk", "renderAuditData", "updatePersistentRemediationUI", "copySedCommand",
      "updateRemediationUI", "renderSimulationResultCard", "renderRemediationResultCard"]),
    ("api.js", "backend calls: audit, scan, remediate, simulate",
     ["updateAuditOnly", "runScan", "remediatePath", "runExploit"]),
    ("demo.js", "multi-terminal demo orchestrator",
     ["simulateAttackerAction", "simulateVictimAction", "triggerRemediationFromDemo"]),
    ("replay.js", "attack replay visualizer",
     ["replayInterval", "replayStagesData", "replayState", "getReplaySpeed", "runNextStage",
      "startAttackReplay", "pauseAttackReplay", "resumeAttackReplay",
      "resetAttackReplayState", "resetAttackReplay"]),
    ("main.js", "startup polling and first audit",
     ["setInterval", "call:updateAuditOnly"]),
]
NAME_TO_FILE = {n: f for f, _, names in GROUPS for n in names}


def fail(msg):
    sys.exit(f"ERROR: {msg}")


def dedent_base(text):
    """Strip the script's base indent only where present (safe for template literals)."""
    lines = text.split("\n")
    first = next((l for l in lines if l.strip()), "")
    base = len(first) - len(first.lstrip())          # indent of the first real line
    return "\n".join(l[base:] if l.startswith(" " * base) else l.strip() if not l.strip() else l
                     for l in lines)


def split_items(code):
    """Split dedented JS into top-level items (leading comments attach to the next item).

    Lines inside a multi-line template literal are never treated as top-level,
    even if they start at column 0.
    """
    items, cur, pending, in_tpl = [], None, [], False
    for line in code.strip("\n").split("\n"):
        ticks = line.count("`") - line.count("\\`")
        if in_tpl:                                       # inside a template literal
            cur.append(line)
            if ticks % 2:
                in_tpl = False
            continue
        if line and not line[0].isspace():              # column 0
            if line[0] in "}])":                         # closer of the current item
                if cur is None:
                    fail(f"unexpected closer at top level: {line!r}")
                cur.append(line)
            elif line.startswith(("//", "/*")):          # comment: belongs to next item
                if cur is not None:
                    items.append(cur)
                    cur = None
                pending.append(line)
            else:                                        # new top-level statement
                if cur is not None:
                    items.append(cur)
                cur, pending = pending + [line], []
        elif cur is not None:
            cur.append(line)                             # indented / blank line
        else:
            pending.append(line)
        if ticks % 2:
            in_tpl = True
    if in_tpl:
        fail("unterminated template literal while splitting")
    if cur is not None:
        items.append(cur)
    return items


def item_name(lines):
    first = next(l for l in lines if l.strip() and not l.startswith(("//", "/*")))
    patterns = [
        (r"^(?:async\s+)?function\s+(\w+)", "{}"),
        (r"^(?:const|let|var)\s+(\w+)", "{}"),
        (r"^window\.(\w+)\s*=", "{}"),
        (r"^(setInterval)\(", "{}"),
        (r"^(\w+)\(\);", "call:{}"),
    ]
    for pat, fmt in patterns:
        m = re.match(pat, first)
        if m:
            return fmt.format(m.group(1))
    fail(f"cannot name top-level statement: {first!r}")


def main():
    if not SRC.exists():
        fail(f"{SRC} not found (run from the repo root or pass the path)")
    html = SRC.read_text(encoding="utf-8")

    style = re.search(r"([ \t]*)<style>\n(.*?)\n[ \t]*</style>", html, re.S)
    scripts = list(re.finditer(r"([ \t]*)<script>\n(.*?)\n[ \t]*</script>", html, re.S))
    if not style or len(scripts) != 2:
        fail(f"expected 1 inline <style> and 2 inline <script> blocks, found "
             f"{1 if style else 0} and {len(scripts)}. Already split?")

    cfg = next((s for s in scripts if "tailwind.config" in s.group(2)), None)
    app = next((s for s in scripts if s is not cfg), None)
    if cfg is None:
        fail("could not find the tailwind.config script block")

    # ---- JS: split into items and group them
    code = dedent_base(app.group(2))
    items = [(item_name(it), it) for it in split_items(code)]
    unmapped = sorted({n for n, _ in items if n not in NAME_TO_FILE})
    if unmapped:
        fail(f"top-level names not assigned to a file (add them to GROUPS): {unmapped}")

    CSS_DIR.mkdir(parents=True, exist_ok=True)
    JS_DIR.mkdir(parents=True, exist_ok=True)

    (CSS_DIR / "styles.css").write_text(
        textwrap.dedent(style.group(2)).strip() + "\n", encoding="utf-8")
    (JS_DIR / "tailwind-config.js").write_text(
        textwrap.dedent(cfg.group(2)).strip() + "\n", encoding="utf-8")

    written = []
    for fname, purpose, _ in GROUPS:
        parts = ["\n".join(it).rstrip() for n, it in items if NAME_TO_FILE[n] == fname]
        if not parts:
            continue
        (JS_DIR / fname).write_text(
            f"// GhostPath dashboard: {purpose}\n\n" + "\n\n".join(parts) + "\n",
            encoding="utf-8")
        written.append(fname)

    # ---- HTML: swap inline blocks for file references (slice from the end)
    ind_s, ind_c, ind_a = style.group(1), cfg.group(1), app.group(1)
    tags = "\n".join(f'{ind_a}<script src="assets/js/{f}"></script>' for f in written)
    repl = [
        (style.span(), f'{ind_s}<link rel="stylesheet" href="assets/css/styles.css">'),
        (cfg.span(), f'{ind_c}<script src="assets/js/tailwind-config.js"></script>'),
        (app.span(), tags),
    ]
    for (a, b), text in sorted(repl, key=lambda r: r[0][0], reverse=True):
        html = html[:a] + text + html[b:]
    SRC.write_text(html, encoding="utf-8")

    # ---- Verification
    problems = []
    orig = Counter(l.strip() for l in code.split("\n") if l.strip())
    new = Counter()
    for f in written:
        body = (JS_DIR / f).read_text(encoding="utf-8").split("\n")[1:]
        new.update(l.strip() for l in body if l.strip())
    if orig != new:
        diff = (orig - new) + (new - orig)
        problems.append(f"line mismatch between original and split JS: {list(diff)[:5]}")

    defined = {n for n, _ in items}
    for fn in sorted(set(re.findall(r'on\w+="(\w+)\(', html))):
        if fn not in defined:
            problems.append(f"HTML calls {fn}() but no JS file defines it")

    node = shutil.which("node")
    if node:
        for f in ["tailwind-config.js"] + written:
            r = subprocess.run([node, "--check", str(JS_DIR / f)],
                               capture_output=True, text=True)
            if r.returncode:
                problems.append(f"{f} failed node --check:\n{r.stderr.strip()}")
    else:
        print("note: node not found, skipped syntax check (sudo dnf install nodejs)")

    print(f"wrote {CSS_DIR / 'styles.css'}")
    for f in ["tailwind-config.js"] + written:
        n = len((JS_DIR / f).read_text(encoding="utf-8").splitlines())
        print(f"wrote {JS_DIR / f}  ({n} lines)")
    print(f"updated {SRC}")
    if problems:
        print("\nVERIFICATION FAILED:")
        for p in problems:
            print(" -", p)
        print("\nRevert with: git checkout -- frontend/ && git clean -fd frontend/assets")
        sys.exit(1)
    print("\nverification passed: no lines lost or duplicated, all onclick handlers resolve")


if __name__ == "__main__":
    main()
