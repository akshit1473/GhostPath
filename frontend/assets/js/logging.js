// GhostPath dashboard: console and terminal log writers

// Advanced SIEM-aligned log line component creator
function createLogLine(msg, cls = "") {
    const row = document.createElement("div");
    row.className = "flex items-start gap-3 py-1.5 px-3 border-b border-white/[0.02] hover:bg-white/[0.01] transition-colors font-mono text-[11px] leading-relaxed text-gray-300 w-full min-w-0 overflow-hidden";
    
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    
    // Timestamp element
    const timeSpan = document.createElement("span");
    timeSpan.className = "text-[#6272a4] font-semibold flex-shrink-0 select-none font-mono";
    timeSpan.textContent = `[${timeStr}]`;
    
    // Tag prefix
    const tagSpan = document.createElement("span");
    tagSpan.className = "font-bold uppercase tracking-wider text-[9px] flex-shrink-0 select-none w-14 text-center py-0.5 rounded-sm font-mono";
    
    let cleanMsg = msg;
    
    // Determine severity tag classes
    if (cls.includes("critical") || cls.includes("fail") || cls.includes("error")) {
        tagSpan.textContent = "FAIL";
        tagSpan.className += " bg-red-950/40 text-red-400 border border-red-900/30";
        row.classList.add("bg-red-950/5");
    } else if (cls.includes("warn") || cls.includes("warning")) {
        tagSpan.textContent = "WARN";
        tagSpan.className += " bg-yellow-950/40 text-yellow-400 border border-yellow-900/30";
        row.classList.add("bg-yellow-950/5");
    } else if (cls.includes("ok") || cls.includes("success")) {
        tagSpan.textContent = "OK";
        tagSpan.className += " bg-green-950/40 text-green-400 border border-green-500/20";
        row.classList.add("bg-green-950/5");
    } else if (cls.includes("exec") || cls.includes("command")) {
        tagSpan.textContent = "EXEC";
        tagSpan.className += " bg-[#00e5ff]/10 text-[#00e5ff] border border-[#00e5ff]/20";
    } else if (cls.includes("info")) {
        tagSpan.textContent = "INFO";
        tagSpan.className += " bg-blue-950/40 text-blue-400 border border-blue-900/30";
    } else {
        tagSpan.textContent = "INFO";
        tagSpan.className += " bg-gray-800/40 text-gray-400 border border-gray-700/30";
    }

    // Message text element
    const msgSpan = document.createElement("span");
    msgSpan.className = "whitespace-pre-wrap break-words flex-grow min-w-0 text-gray-200 font-mono";
    
    // Format command executions in high-contrast
    if (cleanMsg.startsWith("$ ")) {
        msgSpan.className += " text-[#00e5ff] font-bold";
    }
    
    msgSpan.innerHTML = cleanMsg;
    
    row.appendChild(timeSpan);
    row.appendChild(tagSpan);
    row.appendChild(msgSpan);
    return row;
}

function log(msg, cls = "") {
    const term = document.getElementById("terminal");
    if (!term) return;
    const line = createLogLine(msg, cls);
    term.appendChild(line);
    const container = document.getElementById("terminal-logs-container");
    if (container) container.scrollTop = container.scrollHeight;
}

function logSimulation(msg, cls = "") {
    const term = document.getElementById("terminal-simulation");
    if (!term) return;
    const line = createLogLine(msg, cls);
    term.appendChild(line);
    const container = document.getElementById("terminal-simulation-container");
    if (container) container.scrollTop = container.scrollHeight;
}

function logRemediation(msg, cls = "") {
    const term = document.getElementById("terminal-remediation");
    if (!term) return;
    const line = createLogLine(msg, cls);
    term.appendChild(line);
    const container = document.getElementById("terminal-remediation-container");
    if (container) container.scrollTop = container.scrollHeight;
}

// Stable, append-only log renderer for the Multi-Terminal Orchestrator.
// Maps semantic severity keywords to Tailwind color classes.
function appendStableLog(terminalId, msg, cls = "") {
    const term = document.getElementById(terminalId);
    if (!term) return;

    const line = document.createElement("div");
    // Always: monospace, proper wrapping, bottom padding
    line.className = "font-mono text-[11px] leading-relaxed pb-1 whitespace-pre-wrap break-words";

    // Map semantic keywords to Tailwind text-color classes
    if (cls.includes("critical") || cls.includes("error") || cls.includes("fail")) {
        line.classList.add("text-red-400");
    } else if (cls.includes("warn")) {
        line.classList.add("text-yellow-400");
    } else if (cls.includes("ok") || cls.includes("success")) {
        line.classList.add("text-green-400");
    } else if (cls.includes("info")) {
        line.classList.add("text-blue-400");
    } else if (cls.includes("text-red-")) {
        line.classList.add("text-red-400");
    } else if (cls.includes("text-yellow-")) {
        line.classList.add("text-yellow-400");
    } else if (cls.includes("text-gray-5") || cls.includes("text-gray-4")) {
        line.classList.add("text-gray-500");
    } else {
        line.classList.add("text-gray-300");
    }

    // Font weight
    if (cls.includes("font-bold")) {
        line.classList.add("font-bold");
    }

    line.textContent = msg;
    term.appendChild(line);
    // Scroll the container (the element itself is overflow-y-auto)
    term.scrollTop = term.scrollHeight;
}

// Backwards-compatible wrapper
function appendDemoLog(terminalId, msg, cls = "") {
    appendStableLog(terminalId, msg, cls);
}

function logReplay(msg, cls = "") {
    const term = document.getElementById("terminal-replay");
    if (!term) return;
    const line = createLogLine(msg, cls);
    term.appendChild(line);
    const container = document.getElementById("terminal-replay-container");
    if (container) container.scrollTop = container.scrollHeight;
}
