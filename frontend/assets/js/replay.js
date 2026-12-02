// GhostPath dashboard: attack replay visualizer

let replayInterval = null;

const replayStagesData = [
    {
        title: "Vulnerability Reconnaissance",
        description: "Adversary identifies insecure PATH precedence (. before system binaries).",
        mitre: "T1574.007",
        telemetry: "[SYS] Validating PATH environment variables..."
    },
    {
        title: "Payload Planting",
        description: "Adversary creates malicious 'python3' binary in writable current directory.",
        mitre: "T1059",
        telemetry: "[FS] File creation detected in relative path context."
    },
    {
        title: "Execution Interception",
        description: "Victim executes 'python3', which resolves to the malicious planted binary.",
        mitre: "T1574.007",
        telemetry: "[PROC] Process spawned from untrusted directory."
    },
    {
        title: "Threat Correlation Fusion",
        description: "GhostPath correlates PATH risk + File Creation + Execution into a HIGH confidence alert.",
        mitre: "T1574.007",
        telemetry: "[CORRELATION] Multi-stage attack chain fused."
    },
    {
        title: "Automated Remediation",
        description: "GhostPath surgical remediation removes the unsafe directory from PATH.",
        mitre: "Response",
        telemetry: "[REMED] Path sanitizer executed successfully."
    }
];

let replayState = {
    active: false,
    paused: false,
    currentStage: 0
};

function getReplaySpeed() {
    const el = document.getElementById("replaySpeed");
    return el ? parseInt(el.value, 10) : 2500;
}

async function runNextStage() {
    if (!replayState.active || replayState.paused) return;
    
    if (replayState.currentStage >= replayStagesData.length) {
        logReplay("[REPLAY] Visualizer sequence completed successfully.", "ok");
        document.getElementById("btnStartReplay").classList.remove("hidden");
        document.getElementById("btnPauseReplay").classList.add("hidden");
        document.getElementById("btnResumeReplay").classList.add("hidden");
        replayState.active = false;
        return;
    }
    
    const stageNum = replayState.currentStage + 1;
    const stageData = replayStagesData[replayState.currentStage];
    
    for (let s = 1; s <= 5; s++) {
        const card = document.getElementById("replayStage" + s);
        if (card) {
            if (s === stageNum) {
                card.classList.remove("opacity-50");
                card.classList.add("border-[#00e5ff]", "bg-[#00e5ff]/5");
            } else if (s < stageNum) {
                card.classList.remove("opacity-50");
                card.classList.remove("border-[#00e5ff]", "bg-[#00e5ff]/5");
                card.classList.add("border-[#22c55e]/30");
            } else {
                card.classList.add("opacity-50");
                card.classList.remove("border-[#00e5ff]", "border-[#22c55e]/30", "bg-[#00e5ff]/5");
            }
        }
    }
    
    const titleEl = document.getElementById("activeReplayTitle");
    const descEl = document.getElementById("activeReplayDesc");
    const mitreEl = document.getElementById("activeReplayMitre");
    const telemetryEl = document.getElementById("activeReplayTelemetry");
    
    if (titleEl) titleEl.textContent = stageData.title;
    if (descEl) descEl.textContent = stageData.description;
    if (mitreEl) mitreEl.textContent = stageData.mitre;
    if (telemetryEl) telemetryEl.textContent = stageData.telemetry;
    
    logReplay(`[REPLAY STAGE ${stageNum}] ${stageData.title}`, "warn");
    logReplay(` - MITRE: ${stageData.mitre}`);
    logReplay(` - Telemetry: ${stageData.telemetry}`);
    
    if (stageNum === 1) {
        appendDemoLog("attackerTerminalOutput", "Reconnaissance: scanning user target environment...", "text-gray-500 font-mono");
        appendDemoLog("monitorTerminalOutput", "[AUDIT] Checking user environment precedence...", "info font-mono");
    } else if (stageNum === 2) {
        const attBadge = document.getElementById("attackerStatusBadge");
        if (attBadge) {
            attBadge.innerText = "PLANTED";
            attBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
        }
        window.orchestrationState.payloadPlanted = true;
        window.orchestrationState.pathHijacked = true;
        window.orchestrationState.hijackedBinary = "./python3";
        appendDemoLog("attackerTerminalOutput", "$ echo '#!/bin/bash\\necho PYTHON EXECUTION HIJACKED' > ./python3 && chmod +x ./python3", "text-red-400 font-mono");
        appendDemoLog("attackerTerminalOutput", "[Attacker CLI] Planted payload './python3' successfully.", "ok font-mono");
        appendDemoLog("monitorTerminalOutput", "[WARNING] Writable relative path directory '.' holds untrusted binary.", "warn font-mono");
    } else if (stageNum === 3) {
        window.orchestrationState.victimExecuted = true;
        const vicBadge = document.getElementById("victimStatusBadge");
        if (vicBadge) {
            vicBadge.innerText = "COMPROMISED";
            vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20 animate-pulse";
        }
        appendDemoLog("victimTerminalOutput", "$ which python3", "text-yellow-400 font-mono");
        appendDemoLog("victimTerminalOutput", "./python3", "warn font-mono");
        appendDemoLog("victimTerminalOutput", "🔥 PYTHON EXECUTION HIJACKED", "critical font-bold font-mono");
        appendDemoLog("monitorTerminalOutput", "[CRITICAL] Process Interception: victim launched hijacked binary", "critical animate-pulse font-bold font-mono");
    } else if (stageNum === 4) {
        appendDemoLog("monitorTerminalOutput", "[CORRELATION] Correlating PATH precedence, file creation, and execution logs...", "info font-bold font-mono");
        appendDemoLog("monitorTerminalOutput", "[CORRELATION] Incident fused: HIGH confidence Compromise detected", "critical font-bold font-mono");
        // Mock frontend update without hitting backend API unnecessarily
        log("[ALERT] Exploit simulation hijacked runtime process!", "critical");
    } else if (stageNum === 5) {
        appendDemoLog("monitorTerminalOutput", "[REMEDIATION] Surgical remediation triggered automatically.", "ok font-bold font-mono");
        await triggerRemediationFromDemo();
    }
    
    replayState.currentStage++;
    if (replayState.active && !replayState.paused) {
        replayInterval = setTimeout(runNextStage, getReplaySpeed());
    }
}

async function startAttackReplay() {
    if (replayInterval) {
        clearTimeout(replayInterval);
    }
    
    document.getElementById("btnStartReplay").classList.add("hidden");
    document.getElementById("btnPauseReplay").classList.remove("hidden");
    document.getElementById("btnResumeReplay").classList.add("hidden");
    
    resetAttackReplayState();
    switchTerminalTab('replay');
    
    logReplay("[REPLAY] Initializing frontend sequence visualizer...", "ok");
    logReplay("[REPLAY] Starting multi-stage execution visualization.", "ok");
    
    replayState.active = true;
    replayState.paused = false;
    replayState.currentStage = 0;
    runNextStage();
}

function pauseAttackReplay() {
    if (!replayState.active) return;
    replayState.paused = true;
    if (replayInterval) {
        clearTimeout(replayInterval);
    }
    logReplay("[REPLAY] Sequence paused.", "warn");
    document.getElementById("btnPauseReplay").classList.add("hidden");
    document.getElementById("btnResumeReplay").classList.remove("hidden");
}

function resumeAttackReplay() {
    if (!replayState.active || !replayState.paused) return;
    replayState.paused = false;
    logReplay("[REPLAY] Sequence resumed.", "ok");
    document.getElementById("btnResumeReplay").classList.add("hidden");
    document.getElementById("btnPauseReplay").classList.remove("hidden");
    runNextStage();
}

function resetAttackReplayState() {
    for (let s = 1; s <= 5; s++) {
        const card = document.getElementById("replayStage" + s);
        if (card) {
            card.classList.add("opacity-50");
            card.classList.remove("border-[#00e5ff]", "border-[#22c55e]/30", "bg-[#00e5ff]/5");
        }
    }
    
    const titleEl = document.getElementById("activeReplayTitle");
    const descEl = document.getElementById("activeReplayDesc");
    const mitreEl = document.getElementById("activeReplayMitre");
    const telemetryEl = document.getElementById("activeReplayTelemetry");
    
    if (titleEl) titleEl.textContent = "Replay Standby: Click 'Start Replay' to initialize attack sequence";
    if (descEl) descEl.textContent = "The visualizer will step through the multi-stage attack lifecycle, demonstrating how GhostPath correlates isolated events into actionable threat intelligence.";
    if (mitreEl) mitreEl.textContent = "--";
    if (telemetryEl) telemetryEl.textContent = "--";
    
    const term = document.getElementById("terminal-replay");
    if (term) term.innerHTML = "";
    
    // Reset status badges
    const attBadge = document.getElementById("attackerStatusBadge");
    if (attBadge) {
        attBadge.innerText = "IDLE";
        attBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
    }
    const vicBadge = document.getElementById("victimStatusBadge");
    if (vicBadge) {
        vicBadge.innerText = "IDLE";
        vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }
    
    window.orchestrationState.payloadPlanted = false;
    window.orchestrationState.pathHijacked = false;
    window.orchestrationState.hijackedBinary = null;
    window.orchestrationState.victimExecuted = false;
    
    document.getElementById("attackerTerminalOutput").innerHTML = `<div class="text-gray-500">[Attacker CLI] Ready to plant malicious payload...</div>`;
    document.getElementById("victimTerminalOutput").innerHTML = `<div class="text-gray-500">[Victim CLI] Awaiting user command execution...</div>`;
    document.getElementById("monitorTerminalOutput").innerHTML = `<div class="text-[#00e5ff]">[SOC] GhostPath Correlation Engine active...</div>`;
}

function resetAttackReplay() {
    if (replayInterval) {
        clearTimeout(replayInterval);
        replayInterval = null;
    }
    
    replayState.active = false;
    replayState.paused = false;
    replayState.currentStage = 0;
    
    document.getElementById("btnStartReplay").classList.remove("hidden");
    document.getElementById("btnPauseReplay").classList.add("hidden");
    document.getElementById("btnResumeReplay").classList.add("hidden");
    
    resetAttackReplayState();
    logReplay("[REPLAY] Visualizer reset to standby.");
}
