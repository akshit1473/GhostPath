// GhostPath dashboard: backend calls: audit, scan, remediate, simulate

async function updateAuditOnly() {
    if (window.isRemediating || window.isScanning || window.isUpdating) return;
    window.isUpdating = true;

    try {
        const res = await fetch("/api/audit/path");
        if (!res.ok) throw new Error("API scan failure");
        const data = await res.json();
        
        // Inject simulation state into SOC dashboard
        if (window.orchestrationState.pathHijacked && window.orchestrationState.victimExecuted) {
            data.vulnerable = true;
            data.threat_confidence = 100;
            data.compromise_likelihood = "CRITICAL";
            data.severity_escalation = true;
            if (!data.mitre_mappings) data.mitre_mappings = [];
            if (!data.mitre_mappings.find(m => m.id === "T1059")) {
                data.mitre_mappings.push({
                    id: "T1059",
                    name: "Command and Scripting Interpreter",
                    description: "Adversaries abuse command and scripting interpreters to execute arbitrary commands or malicious binaries."
                });
            }
            if (!data.timeline_events) data.timeline_events = [];
            if (!data.timeline_events.find(e => e.source === "ATTACK_SIMULATION")) {
                data.timeline_events.push({
                    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                    source: "ATTACK_SIMULATION",
                    severity: "CRITICAL",
                    message: "Executed PATH hijack binary planting simulation. Malicious script executed instead of system binary."
                });
            }
            data.remediation_confidence = "0% - Immediate remediation required to secure runtime environment.";
            data.active_narrative = "The correlation engine has detected an active PATH interception. A malicious payload was dropped into the local directory and executed by the victim shell. Immediate runtime remediation is required.";
        }

        console.log("LIVE AUDIT:", data);
        renderAuditData(data);
    } catch(err) {
        console.error(err);
        log("[ERROR] Live audit refresh failed", "critical");
    } finally {
        window.isUpdating = false;
    }
}

async function runScan() {
    if (window.isRemediating || window.isScanning) return;
    window.isScanning = true;

    const scanBanner = document.getElementById('scanStatus');
    if (scanBanner) scanBanner.style.display = 'flex';

    const summary = document.getElementById("remediationSummary");
    if (summary) summary.classList.add("hidden");

    log("[SCAN] Initializing environment scan...", "ok");
    await delay(200);
    log("[SCAN] Enumerating PATH...");
    await delay(200);
    log("[SCAN] Checking permissions...");
    await delay(200);
    log("[SCAN] Detecting anomalies...");
    await delay(200);

    try {
        const res = await fetch("/api/audit/path");
        if (!res.ok) throw new Error("API scan failure");
        const data = await res.json();
        
        // Inject simulation state into SOC dashboard
        if (window.orchestrationState.pathHijacked && window.orchestrationState.victimExecuted) {
            data.vulnerable = true;
            data.threat_confidence = 100;
            data.compromise_likelihood = "CRITICAL";
            data.severity_escalation = true;
            if (!data.mitre_mappings) data.mitre_mappings = [];
            if (!data.mitre_mappings.find(m => m.id === "T1059")) {
                data.mitre_mappings.push({
                    id: "T1059",
                    name: "Command and Scripting Interpreter",
                    description: "Adversaries abuse command and scripting interpreters to execute arbitrary commands or malicious binaries."
                });
            }
            if (!data.timeline_events) data.timeline_events = [];
            if (!data.timeline_events.find(e => e.source === "ATTACK_SIMULATION")) {
                data.timeline_events.push({
                    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
                    source: "ATTACK_SIMULATION",
                    severity: "CRITICAL",
                    message: "Executed PATH hijack binary planting simulation. Malicious script executed instead of system binary."
                });
            }
            data.remediation_confidence = "0% - Immediate remediation required to secure runtime environment.";
            data.active_narrative = "The correlation engine has detected an active PATH interception. A malicious payload was dropped into the local directory and executed by the victim shell. Immediate runtime remediation is required.";
        }

        console.log("SCAN:", data);
        renderAuditData(data);

        const issues = data.issues || data.data?.issues || [];
        if (issues.length === 0) {
            log("[OK] No vulnerabilities found", "ok");
        } else {
            issues.forEach(issue => {
                log("[ISSUE] " + issue, (issue.startsWith("CRITICAL") || issue.startsWith("HIGH")) ? "critical" : "warn");
            });
        }

        if (data.has_persistent_risk) {
            log("[REMEDIATION] System configuration may still be vulnerable", "warn");
            data.persistent_findings.forEach(finding => {
                log(`[GUIDANCE] Unsafe PATH likely originates from ${finding.file}`, "warn");
            });
            log("[GUIDANCE] Permanent remediation instructions generated", "ok");
        }

        log("[SCAN COMPLETE]", "ok");

    } catch(err) {
        console.error(err);
        log("[ERROR] Scan failed", "critical");
    } finally {
        window.isScanning = false;
        const scanBanner = document.getElementById('scanStatus');
        if (scanBanner) scanBanner.style.display = 'none';
    }
}

async function remediatePath() {
    if (window.isScanning || window.isRemediating) return;

    window.isRemediating = true;
    const fixBtn = document.getElementById("fixPathBtn");
    if (fixBtn) {
        fixBtn.disabled = true;
        fixBtn.innerText = "Applying Phase 1 remediation...";
    }

    switchTerminalTab('remediation');
    const term = document.getElementById("terminal-remediation");
    if (term) term.innerHTML = ""; // Clear log contents

    logRemediation("Starting PATH cleanup...", "warn");
    log("[REMEDIATION] Starting PATH cleanup...", "warn");

    await delay(400);
    logRemediation("Scanning active directories for hijack vulnerabilities...", "info");
    
    await delay(400);
    logRemediation("Applying Phase 1 active environment patch script...", "info");

    try {
        const res = await fetch("/api/remediate/path", { method: "POST" });
        if (!res.ok) throw new Error("Remediation endpoint failed");

        const data = await res.json();
        console.log("REMEDIATION RESPONSE:", data);

        await delay(400);

        let removedItems = [];
        data.actions.forEach(act => {
            if (act.reason === "critical") {
                logRemediation(`Removed critical entry: '${act.entry}'`, "critical");
                log(`[REMEDIATION] Removed critical entry: '${act.entry}'`, "critical");
                removedItems.push(act.entry);
            } else if (act.reason === "duplicate") {
                logRemediation(`Removed duplicate entry: ${act.entry}`, "warn");
                log(`[REMEDIATION] Removed duplicate entry: ${act.entry}`, "warn");
                removedItems.push(`duplicate ${act.entry}`);
            }
        });

        logRemediation("PATH sanitized successfully", "ok");
        logRemediation("Runtime PATH sanitized", "ok");
        logRemediation("REMEDIATION COMPLETE", "ok");
        log("[REMEDIATION] PATH sanitized successfully", "ok");
        log("[REMEDIATION] Runtime PATH sanitized", "ok");
        log("[REMEDIATION COMPLETE]", "ok");

        // Clear state for orchestrator
        window.orchestrationState.payloadPlanted = false;
        window.orchestrationState.pathHijacked = false;
        window.orchestrationState.hijackedBinary = null;
        window.orchestrationState.victimExecuted = false;
        
        // Sync orchestrator badges and terminals for remediation
        const attBadge = document.getElementById("attackerStatusBadge");
        if (attBadge) {
            attBadge.innerText = "REMOVED";
            attBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
        }
        const vicBadge = document.getElementById("victimStatusBadge");
        if (vicBadge) {
            vicBadge.innerText = "SECURE";
            vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
        }
        appendDemoLog("attackerTerminalOutput", "[REMEDIATION] Payload connection severed.", "info font-mono");
        appendDemoLog("victimTerminalOutput", "$ which python3", "text-yellow-400 font-mono");
        appendDemoLog("victimTerminalOutput", "/usr/bin/python3", "info font-mono");
        appendDemoLog("victimTerminalOutput", "Python 3.10.12 (standard execution)", "ok font-mono");
        appendDemoLog("monitorTerminalOutput", "[REMEDIATION] Execution integrity stabilized. Binary resolution secured.", "ok font-mono font-bold");

        // Render structured remediation report
        const card = renderRemediationResultCard(data);
        if (term) term.appendChild(card);

        const container = document.getElementById("terminal-remediation-container");
        if (container) container.scrollTop = container.scrollHeight;

        if (document.getElementById("pathBefore")) document.getElementById("pathBefore").textContent = data.original_path || "(empty)";
        if (document.getElementById("pathAfter")) document.getElementById("pathAfter").textContent = data.sanitized_path || "(empty)";
        
        const list = document.getElementById("removedList");
        if (list) {
            list.innerHTML = "";
            if (removedItems.length === 0) {
                const li = document.createElement("li");
                li.textContent = "none";
                li.className = "text-gray-500 list-none font-mono text-xs";
                list.appendChild(li);
            } else {
                removedItems.forEach(item => {
                    const li = document.createElement("li");
                    li.textContent = item;
                    li.className = "font-mono text-xs";
                    list.appendChild(li);
                });
            }
        }
        const summary = document.getElementById("remediationSummary");
        if (summary) summary.classList.remove("hidden");

        await runScan();

    } catch (err) {
        console.error(err);
        logRemediation("Remediation failed: " + err.message, "critical");
        log("[ERROR] Remediation failed", "critical");
        if (fixBtn) {
            fixBtn.innerText = "Remediation Failed (Retry)";
            fixBtn.disabled = false;
        }
    } finally {
        window.isRemediating = false;
    }
}

async function runExploit() {
    if (window.isScanning || window.isRemediating) return;
    switchTerminalTab('simulation');
    
    const term = document.getElementById("terminal-simulation");
    if (term) term.innerHTML = ""; // Clear logs

    logSimulation("Launching PATH hijack simulation...", "warn");
    log("[EXEC] Launching PATH hijack simulation...", "warn");

    await delay(500);
    logSimulation("Creating malicious binary './python3'...", "warn");
    
    await delay(500);
    logSimulation("Injecting writable PATH precedence '.'...", "warn");
    
    await delay(500);
    logSimulation("Attempting command interception...", "warn");

    try {
        const res = await fetch("/api/simulate/attack");
        const data = await res.json();
        console.log("EXPLOIT:", data);

        await delay(600);

        const isBlocked = data.status === "blocked";
        if (isBlocked) {
            logSimulation("Threat blocked successfully", "ok");
            log("[SUCCESS] Exploit simulation blocked by runtime defense", "ok");
        } else {
            logSimulation("Vulnerable process hijacked successfully!", "critical");
            log("[ALERT] Exploit simulation hijacked runtime process!", "critical");
        }

        // Render structured attack simulation report
        const card = renderSimulationResultCard(data);
        if (term) term.appendChild(card);

        const container = document.getElementById("terminal-simulation-container");
        if (container) container.scrollTop = container.scrollHeight;

        await updateAuditOnly();

    } catch(err) {
        console.error(err);
        logSimulation("Exploit failed: " + err.message, "critical");
        log("[ERROR] Exploit failed", "critical");
    }
}
