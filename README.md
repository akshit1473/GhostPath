# GhostPath: Command Search-Order Hijacking Auditor & Threat Simulation Platform

GhostPath audits the local shell `PATH` for command search-order hijacking risks, simulates how an attacker could exploit them in a sandbox, and guides remediation. It includes a web dashboard that polls the audit state every 3 seconds.

> **Responsible use:** GhostPath is for lab and educational use on systems you own. The attack simulation only creates a harmless script that prints a message, inside a temporary directory, and only on the local machine. It never targets other systems.



---

## Features

### 1. PATH Auditing
- **Empty PATH entries:** detects empty segments (leading, trailing or `::`), which the shell resolves to the current directory.
- **Relative directories:** flags `.` or other relative entries placed before system directories, which allow local scripts to override system binaries.
- **World-writable directories:** flags PATH entries that low-privilege users can write to, which allows binary planting.
- **Duplicates:** reports repeated PATH entries.

### 2. Correlation and MITRE ATT&CK Mapping
- **Shell history:** checks `~/.bash_history` for patterns such as `export PATH=.:` and `chmod +x` on new files.
- **Process inspection:** checks `ps aux` for interpreters started from relative paths (for example `./python3`) and for network utilities such as `nc`.
- **Mapped techniques:**
  - T1574.007: Hijack Execution Flow: PATH Environment Variable
  - T1059: Command and Scripting Interpreter
  - T1059.004: Unix Shell
  - T1547: Boot or Logon Autostart Execution (unsafe shell profile entries)
- **Risk score:** a 0 to 10 score and a compromise likelihood level (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), computed from the findings above.

### 3. Remediation
- **Phase 1, session cleanup:** removes unsafe entries from the current session's `PATH` and reports the before and after values.
- **Phase 2, persistent fix:** finds unsafe `PATH` assignments in shell profiles (`~/.bashrc`, `~/.zshrc`, `~/.profile`, `~/.bash_profile`) and generates a suggested replacement line and a `sed` command. GhostPath shows the command for you to review and run yourself. It does not edit your profiles automatically.

### 4. Attack Simulation and Replay
- **Simulation:** creates a harmless `python3` script in a temporary sandbox directory, places it first on `PATH` for that run, and shows whether the shell would resolve to it.
- **Replay:** steps through the attack lifecycle (reconnaissance, planting, execution, correlation, remediation) for demonstration.

---

## Architecture

```mermaid
graph TD
    UI[Web UI: index.html +
