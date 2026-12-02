// GhostPath dashboard: multi-terminal demo orchestrator

async function simulateAttackerAction() {
    const badge = document.getElementById("attackerStatusBadge");
    if (badge) {
        badge.innerText = "PLANTING";
        badge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
    }
    appendDemoLog("attackerTerminalOutput", "$ echo '#!/bin/bash\\necho PYTHON EXECUTION HIJACKED' > ./python3 && chmod +x ./python3", "text-red-400 font-mono");
    
    try {
        await fetch("/api/demo/multi-terminal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                attacker_status: "PLANTING",
                attacker_cmd: "echo '#!/bin/bash\\necho PYTHON EXECUTION HIJACKED' > ./python3 && chmod +x ./python3",
                attacker_output: "Planting malicious python3 binary..."
            })
        });
        
        await delay(1000);
        
        // Update shared orchestration state
        window.orchestrationState.payloadPlanted = true;
        window.orchestrationState.pathHijacked = true;
        window.orchestrationState.hijackedBinary = "./python3";

        appendDemoLog("attackerTerminalOutput", "[Attacker CLI] Planted payload './python3' successfully.", "ok font-mono");
        appendDemoLog("monitorTerminalOutput", "[WARNING] Writable relative path directory '.' holds untrusted binary.", "warn font-mono");
        
        await fetch("/api/demo/multi-terminal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                attacker_status: "PLANTED",
                attacker_output: "Malicious python3 binary planted successfully."
            })
        });
        
        if (badge) {
            badge.innerText = "PLANTED";
        }
        
        await updateAuditOnly();
    } catch(e) {
        console.error(e);
        appendDemoLog("attackerTerminalOutput", "[ERROR] Planting command failed.", "critical font-mono");
    }
}

async function simulateVictimAction() {
    const badge = document.getElementById("victimStatusBadge");
    if (badge) {
        badge.innerText = "EXECUTING";
        badge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }
    appendDemoLog("victimTerminalOutput", "$ python3 --version", "text-yellow-400 font-mono");
    
    try {
        await fetch("/api/demo/multi-terminal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                victim_status: "EXECUTING",
                victim_cmd: "python3 --version"
            })
        });
        
        await delay(1000);
        
        // Update orchestration state
        window.orchestrationState.victimExecuted = true;
        
        // Victim is intercepted ONLY if attacker planted the payload
        const isIntercepted = window.orchestrationState.pathHijacked === true;
        
        if (!isIntercepted) {
            appendDemoLog("victimTerminalOutput", "$ which python3", "text-yellow-400 font-mono");
            appendDemoLog("victimTerminalOutput", "/usr/bin/python3", "info font-mono");
            appendDemoLog("victimTerminalOutput", "Python 3.10.12 (standard execution)", "ok font-mono");
            appendDemoLog("monitorTerminalOutput", "[OK] Execution integrity verified. Trusted binary resolved.", "ok font-mono");
            if (badge) {
                badge.innerText = "SECURE";
                badge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
            }
        } else {
            appendDemoLog("victimTerminalOutput", "$ which python3", "text-yellow-400 font-mono");
            appendDemoLog("victimTerminalOutput", "./python3", "warn font-mono");
            appendDemoLog("victimTerminalOutput", "🔥 PYTHON EXECUTION HIJACKED", "critical font-bold font-mono");
            appendDemoLog("monitorTerminalOutput", "[CRITICAL] Process Interception: PATH search order hijacked! Malicious script executed instead of system binary.", "critical font-mono");
            if (badge) {
                badge.innerText = "COMPROMISED";
                badge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20 animate-pulse";
            }
        }
        
        await fetch("/api/demo/multi-terminal", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                victim_status: !isIntercepted ? "secure" : "compromised",
                victim_output: !isIntercepted ? "Standard binary executed" : "PYTHON EXECUTION HIJACKED"
            })
        });
        
        await updateAuditOnly();
    } catch(e) {
        console.error(e);
        appendDemoLog("victimTerminalOutput", "[ERROR] Victim command execution failed.", "critical font-mono");
    }
}

async function triggerRemediationFromDemo() {
    logReplay("[DEMO] Launching surgical remediation from orchestrator console...", "warn");
    switchTerminalTab('remediation');
    window.orchestrationState.payloadPlanted = false;
    window.orchestrationState.pathHijacked = false;
    window.orchestrationState.hijackedBinary = null;
    window.orchestrationState.victimExecuted = false;
    await remediatePath();
}
