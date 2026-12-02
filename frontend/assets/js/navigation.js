// GhostPath dashboard: page routing, terminal tabs, settings

// Dynamic router to switch between dashboard, workspace, demo, and threat correlation pages
function switchPage(pageId) {
    const pageDashboard = document.getElementById("page-dashboard");
    const pageWorkspace = document.getElementById("page-workspace");
    const pageDemo = document.getElementById("page-demo");
    const pageCorrelation = document.getElementById("page-correlation");
    
    const navDashboard = document.getElementById("nav-dashboard");
    const navWorkspace = document.getElementById("nav-workspace");
    const navDemo = document.getElementById("nav-demo");
    const navCorrelation = document.getElementById("nav-correlation");
    
    if (!pageDashboard || !pageWorkspace || !pageDemo || !pageCorrelation || !navDashboard || !navWorkspace || !navDemo || !navCorrelation) return;

    const activeClasses = ["bg-[#141826]", "text-[#00e5ff]", "border-l-2", "border-[#00e5ff]"];
    const inactiveClasses = ["text-[#9aa4b2]", "hover:text-[#e6edf3]", "hover:bg-[#141826]/40"];
    
    pageDashboard.classList.add("hidden");
    pageWorkspace.classList.add("hidden");
    pageDemo.classList.add("hidden");
    pageCorrelation.classList.add("hidden");

    [navDashboard, navWorkspace, navDemo, navCorrelation].forEach(nav => {
        activeClasses.forEach(c => nav.classList.remove(c));
        inactiveClasses.forEach(c => nav.classList.add(c));
    });
    
    if (pageId === "dashboard") {
        pageDashboard.classList.remove("hidden");
        activeClasses.forEach(c => navDashboard.classList.add(c));
        inactiveClasses.forEach(c => navDashboard.classList.remove(c));
        log("[NAV] Switched to Security Overview Dashboard", "ok");
    } else if (pageId === "workspace") {
        pageWorkspace.classList.remove("hidden");
        activeClasses.forEach(c => navWorkspace.classList.add(c));
        inactiveClasses.forEach(c => navWorkspace.classList.remove(c));
        log("[NAV] Switched to Findings & Remediation Workspace", "ok");
        scrollTerminal();
    } else if (pageId === "demo") {
        pageDemo.classList.remove("hidden");
        activeClasses.forEach(c => navDemo.classList.add(c));
        inactiveClasses.forEach(c => navDemo.classList.remove(c));
        log("[NAV] Switched to Demo Orchestrator & Attack Replay", "ok");
    } else if (pageId === "correlation") {
        pageCorrelation.classList.remove("hidden");
        activeClasses.forEach(c => navCorrelation.classList.add(c));
        inactiveClasses.forEach(c => navCorrelation.classList.remove(c));
        log("[NAV] Switched to Runtime Integrity & Threat Correlation Workspace", "ok");
    }
}

// Action helper scripts that execute in-place to avoid page redirection
async function runScanAndSwitch() {
    await runScan();
}

async function runExploitAndSwitch() {
    await runExploit();
}

// Settings prompt
function showSettingsModal() {
    log("[SYSTEM] Settings requested in read-only sandbox environment", "warn");
    alert("GhostPath Dashboard Settings\n\n- Environment: SANDBOX (Read-Only)\n- Live Monitor Interval: 3.0s (Fixed)\n- CLI Buffer Size: 1000 lines (Stable)\n\nAll settings are locked in demonstration mode.");
}

function scrollTerminal() {
    const term = document.getElementById("terminal");
    if (term) {
        const container = document.getElementById("terminal-logs-container");
        if (container) container.scrollTop = container.scrollHeight;
    }
}

function switchTerminalTab(tabId) {
    const tabs = ['logs', 'simulation', 'remediation', 'replay'];
    tabs.forEach(t => {
        const btn = document.getElementById('term-tab-' + t);
        const container = document.getElementById('terminal-' + t + '-container');
        if (btn) {
            if (t === tabId) {
                btn.className = "px-3 py-1 rounded bg-[#1f2633] text-[#00e5ff] font-mono text-[10px] font-bold border border-[#00e5ff]/20 transition-all";
            } else {
                btn.className = "px-3 py-1 rounded bg-transparent text-gray-500 hover:text-white font-mono text-[10px] font-bold transition-all border border-transparent";
            }
        }
        if (container) {
            if (t === tabId) {
                container.classList.remove('hidden');
                container.scrollTop = container.scrollHeight;
            } else {
                container.classList.add('hidden');
            }
        }
    });
}

// Timeline filter buttons (ALL EVENTS / DETECTIONS / REMEDIATIONS)
function filterTimeline(kind) {
    ['all', 'detections', 'remediations'].forEach(k => {
        const btn = document.getElementById('timeline-filter-' + k);
        if (btn) {
            const active = k === kind;
            btn.classList.toggle('text-[#00e5ff]', active);
            btn.classList.toggle('bg-[#1f2633]', active);
            btn.classList.toggle('border-[#00e5ff]/30', active);
            btn.classList.toggle('text-gray-400', !active);
        }
    });
    document.querySelectorAll('#runtimeTimelineLog > div').forEach(row => {
        const rowKind = row.dataset.kind || 'all';
        row.classList.toggle('hidden', kind !== 'all' && rowKind !== kind);
    });
}
