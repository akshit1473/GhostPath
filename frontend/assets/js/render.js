// GhostPath dashboard: DOM rendering for audit data and report cards

function setRisk(score) {
    const circle = document.getElementById("riskCircle");
    if (circle) {
        const offset = 201 - (score / 10) * 201;
        circle.style.strokeDashoffset = offset;
    }
    
    const riskText = document.getElementById("riskScore");
    if (riskText) {
        riskText.innerText = score + "/10";
    }

    const donut = document.getElementById("donutSegment");
    const donutText = document.getElementById("donutScore");
    if (donut && donutText) {
        const offset = 314 - (score / 10) * 314;
        donut.style.strokeDashoffset = offset;
        donutText.innerText = (score * 10) + "%";
        
        if (score >= 8) {
            donut.style.stroke = "#ef4444";
        } else if (score > 0) {
            donut.style.stroke = "#f59e0b";
        } else {
            donut.style.stroke = "#22c55e";
        }
    }

    const badgePrecedence = document.getElementById("ctrlBadgePrecedence");
    if (badgePrecedence) {
        if (score >= 3) {
            badgePrecedence.innerText = "EXPOSED";
            badgePrecedence.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
        } else if (score > 0) {
            badgePrecedence.innerText = "WARNING";
            badgePrecedence.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
        } else {
            badgePrecedence.innerText = "SECURE";
            badgePrecedence.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
        }
    }
}

function renderAuditData(data) {
    const issues = data.issues || data.data?.issues || [];
    const risk = data.risk_score || 0;

    setRisk(risk);

    const issuesDiv = document.getElementById("issues");
    if (issuesDiv) {
        issuesDiv.innerHTML = "";

        if (issues.length === 0) {
            issuesDiv.innerHTML = `
                <div class="ok px-3 py-2 rounded bg-green-500/5 border border-green-500/10 flex items-center gap-2">
                    <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    No active vulnerabilities found. System is clean.
                </div>`;
        } else {
            issues.forEach(issue => {
                let cls = "ok bg-green-500/5 border-green-500/10 text-green-400";
                let icon = `<svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
                
                if (issue.startsWith("CRITICAL")) {
                    cls = "critical bg-red-500/5 border-red-500/10 text-red-400";
                    icon = `<svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
                } else if (issue.startsWith("HIGH")) {
                    cls = "high bg-orange-500/5 border-orange-500/10 text-orange-400";
                    icon = `<svg class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
                } else if (issue.startsWith("WARN") || issue.startsWith("MEDIUM")) {
                    cls = "warn bg-yellow-500/5 border-yellow-500/10 text-yellow-400";
                    icon = `<svg class="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
                } else if (issue.startsWith("LOW")) {
                    cls = "low bg-slate-500/5 border-slate-500/10 text-slate-400";
                    icon = `<svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
                } else if (issue.startsWith("INFO")) {
                    cls = "info bg-blue-500/5 border-blue-500/10 text-blue-400";
                    icon = `<svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 111.084-1.085l-.042.022a.75.75 0 01-1.084 1.085zM12 18.75h.007V18H12v.75zM21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
                }

                const div = document.createElement("div");
                div.className = `${cls} px-3 py-2 rounded border flex items-center gap-2 font-mono text-[11px]`;
                div.innerHTML = `${icon} ${issue}`;
                issuesDiv.appendChild(div);
            });
        }
    }

    const critCount = issues.filter(i => i.startsWith("CRITICAL") || i.startsWith("HIGH")).length;
    const warnCount = issues.filter(i => i.startsWith("WARN") || i.startsWith("MEDIUM") || i.startsWith("LOW")).length;
    const totalCount = critCount + warnCount;

    const countText = document.getElementById("vulnSummaryCount");
    const detailsText = document.getElementById("vulnSummaryDetails");
    const badgeElement = document.getElementById("vulnSummaryBadge");

    if (countText && detailsText && badgeElement) {
        if (totalCount === 0) {
            countText.innerText = "0 Issues";
            detailsText.innerText = "All checks passed. System is safe.";
            detailsText.className = "text-[10px] text-green-400";
            badgeElement.className = "w-12 h-12 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-500";
            badgeElement.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
        } else {
            countText.innerText = totalCount + " Detected";
            detailsText.innerText = `${critCount} Crit/High, ${warnCount} Warn/Low findings`;
            if (critCount > 0) {
                detailsText.className = "text-[10px] text-red-400 font-semibold";
                badgeElement.className = "w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500";
                badgeElement.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
            } else {
                detailsText.className = "text-[10px] text-yellow-500 font-semibold";
                badgeElement.className = "w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-500";
                badgeElement.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`;
            }
        }
    }

    const badgeWritable = document.getElementById("ctrlBadgeWritable");
    if (badgeWritable) {
        const hasWritableCrit = issues.some(i => (i.startsWith("CRITICAL") || i.startsWith("HIGH")) && i.includes("writable"));
        if (hasWritableCrit) {
            badgeWritable.innerText = "EXPOSED";
            badgeWritable.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
        } else {
            badgeWritable.innerText = "SECURE";
            badgeWritable.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
        }
    }

    const explorerRow = document.getElementById("explorerVulnerableRow");
    if (explorerRow) {
        if (issues.some(i => i.includes("'.' in PATH") || i.includes("empty PATH"))) {
            explorerRow.classList.remove("hidden");
        } else {
            explorerRow.classList.add("hidden");
        }
    }

    updateRemediationUI(issues);
    updatePersistentRemediationUI(data);

    if (data.threat_confidence !== undefined) {
        const threatBar = document.getElementById("threatConfidenceBar");
        const threatText = document.getElementById("threatConfidenceText");
        if (threatBar && threatText) {
            threatBar.style.width = data.threat_confidence + "%";
            threatText.innerText = data.threat_confidence + "%";
            if (data.threat_confidence >= 80) {
                threatText.className = "text-xs font-bold text-red-500 font-mono";
            } else if (data.threat_confidence >= 50) {
                threatText.className = "text-xs font-bold text-yellow-500 font-mono";
            } else {
                threatText.className = "text-xs font-bold text-green-400 font-mono";
            }
        }
    }

    if (data.compromise_likelihood !== undefined) {
        const badge = document.getElementById("compromiseLikelihoodBadge");
        if (badge) {
            badge.innerText = data.compromise_likelihood;
            if (data.compromise_likelihood === "CRITICAL" || data.compromise_likelihood === "HIGH") {
                badge.className = "text-[10px] font-bold px-2.5 py-1 rounded-md uppercase border bg-red-500/10 text-red-400 border-red-500/20";
            } else if (data.compromise_likelihood === "MEDIUM") {
                badge.className = "text-[10px] font-bold px-2.5 py-1 rounded-md uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
            } else {
                badge.className = "text-[10px] font-bold px-2.5 py-1 rounded-md uppercase border bg-green-500/10 text-green-400 border-green-500/20";
            }
        }
    }

    if (data.remediation_confidence !== undefined) {
        const text = document.getElementById("remediationConfidenceText");
        if (text) {
            text.innerText = data.remediation_confidence;
        }
    }

    if (data.active_narrative !== undefined) {
        const text = document.getElementById("activeNarrativeText");
        if (text) {
            text.innerText = data.active_narrative;
        }
    }

    if (data.severity_escalation !== undefined) {
        const alert = document.getElementById("severityEscalationAlert");
        if (alert) {
            if (data.severity_escalation) {
                alert.classList.remove("hidden");
            } else {
                alert.classList.add("hidden");
            }
        }
    }

    if (data.correlated_incidents !== undefined) {
        const feed = document.getElementById("correlatedFindingsFeed");
        if (feed) {
            feed.innerHTML = "";
            if (data.correlated_incidents.length === 0) {
                feed.innerHTML = `
                    <div class="p-3 rounded-xl border border-[#1f2633] bg-[#0c1017] text-gray-400 text-center py-6">
                        No correlated anomalies detected. System baseline intact.
                    </div>`;
            } else {
                data.correlated_incidents.forEach(inc => {
                    let sevClass = "text-green-400 bg-green-500/5 border-green-500/10";
                    if (inc.severity === "CRITICAL" || inc.severity === "HIGH") {
                        sevClass = "text-red-400 bg-red-500/5 border-red-500/10";
                    } else if (inc.severity === "WARN" || inc.severity === "MEDIUM") {
                        sevClass = "text-yellow-400 bg-yellow-500/5 border-yellow-500/10";
                    }
                    
                    const div = document.createElement("div");
                    div.className = `p-3 rounded-xl border ${sevClass} space-y-1`;
                    div.innerHTML = `
                        <div class="flex justify-between font-bold">
                            <span>[${inc.component}] ${inc.finding}</span>
                            <span>${inc.severity}</span>
                        </div>
                        <div class="text-gray-400 text-[11px]">${inc.impact}</div>
                    `;
                    feed.appendChild(div);
                });
            }
        }
    }

    if (data.mitre_mappings !== undefined) {
        const list = document.getElementById("mitreMappingsList");
        if (list) {
            list.innerHTML = "";
            if (data.mitre_mappings.length === 0) {
                list.innerHTML = `
                    <div class="p-3 rounded-xl border border-[#1f2633] bg-[#0c1017] text-gray-400 text-center py-6 text-xs font-mono">
                        No active MITRE ATT&CK technique indicators observed.
                    </div>`;
            } else {
                data.mitre_mappings.forEach(m => {
                    const div = document.createElement("div");
                    div.className = "p-3 rounded-xl border border-[#1f2633] bg-[#0c1017] space-y-1 font-mono text-xs";
                    div.innerHTML = `
                        <div class="flex justify-between font-bold text-[#00e5ff]">
                            <span>${m.id}</span>
                            <span>${m.name}</span>
                        </div>
                        <div class="text-gray-400 text-[11px] leading-relaxed">${m.description}</div>
                    `;
                    list.appendChild(div);
                });
            }
        }
    }

    if (data.timeline_events !== undefined) {
        const feed = document.getElementById("runtimeTimelineLog");
        if (feed) {
            feed.innerHTML = "";
            if (data.timeline_events.length === 0) {
                feed.innerHTML = `
                    <div class="p-3 rounded-xl border border-[#1f2633] bg-[#0c1017] text-gray-400 text-center py-6">
                        Timeline initialized. Awaiting runtime events...
                    </div>`;
            } else {
                data.timeline_events.forEach(evt => {
                    let sevColor = "text-gray-400";
                    if (evt.severity === "CRITICAL" || evt.severity === "HIGH") {
                        sevColor = "text-red-400";
                    } else if (evt.severity === "WARN" || evt.severity === "MEDIUM") {
                        sevColor = "text-yellow-400";
                    } else if (evt.severity === "RESOLVED" || evt.severity === "INFO") {
                        sevColor = "text-green-400";
                    }
                    
                    const div = document.createElement("div");
                    div.className = `${sevColor} py-1 border-b border-[#1f2633]/20 flex items-start gap-2`;
                    div.dataset.kind = evt.severity === "RESOLVED" ? "remediations" : "detections";
                    div.innerHTML = `
                        <span class="text-gray-500 font-mono flex-shrink-0">[${evt.timestamp}]</span>
                        <span class="font-bold flex-shrink-0">[${evt.source}]</span>
                        <span>${evt.message}</span>
                    `;
                    feed.appendChild(div);
                });
                feed.scrollTop = feed.scrollHeight;
            }
        }
    }

    if (data.multi_terminal_demo) {
        const demo = data.multi_terminal_demo;
        const attBadge = document.getElementById("attackerStatusBadge");
        if (attBadge && demo.attacker_shell) {
            const status = (demo.attacker_shell.status || "idle").toUpperCase();
            attBadge.innerText = status;
            if (status === "ACTIVE" || status === "PLANTING" || status === "PLANTED") {
                attBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
            } else {
                attBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-gray-500/10 text-gray-400 border-gray-500/20";
            }
        }
        const vicBadge = document.getElementById("victimStatusBadge");
        if (vicBadge && demo.victim_shell) {
            const status = (demo.victim_shell.status || "secure").toUpperCase();
            vicBadge.innerText = status;
            if (status === "COMPROMISED" || status === "HIJACKED") {
                vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20 animate-pulse";
            } else if (status === "ACTIVE" || status === "EXECUTING") {
                vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
            } else {
                vicBadge.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
            }
        }
    }
}

function updatePersistentRemediationUI(data) {
    const hasPersistent = data.has_persistent_risk || (data.persistent_findings && data.persistent_findings.length > 0);
    const panel = document.getElementById("permanentRemediationPanel");
    const badgeProfile = document.getElementById("ctrlBadgeProfile");
    
    if (hasPersistent && data.persistent_findings && data.persistent_findings.length > 0) {
        const finding = data.persistent_findings[0];
        
        if (document.getElementById("permSourceFile")) document.getElementById("permSourceFile").textContent = `${finding.file} (Line ${finding.line_number})`;
        if (document.getElementById("permUnsafeLine")) document.getElementById("permUnsafeLine").textContent = finding.content;
        if (document.getElementById("permRecommendedLine")) document.getElementById("permRecommendedLine").textContent = finding.recommended_change;
        if (document.getElementById("permSedCommand")) document.getElementById("permSedCommand").textContent = finding.command;
        
        if (panel) panel.classList.remove("hidden");
        if (badgeProfile) {
            badgeProfile.innerText = "EXPOSED";
            badgeProfile.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-red-500/10 text-red-400 border-red-500/20";
        }
        
        const copyBtn = document.getElementById("copyBtn");
        if (copyBtn) {
            copyBtn.innerText = "COPY";
            copyBtn.disabled = false;
        }
    } else {
        if (panel) panel.classList.add("hidden");
        if (badgeProfile) {
            badgeProfile.innerText = "SECURE";
            badgeProfile.className = "text-[9px] font-bold px-2 py-0.5 rounded uppercase border bg-green-500/10 text-green-400 border-green-500/20";
        }
    }
}

function copySedCommand() {
    const cmdText = document.getElementById("permSedCommand").textContent;
    if (!cmdText) return;
    
    navigator.clipboard.writeText(cmdText).then(() => {
        const copyBtn = document.getElementById("copyBtn");
        if (copyBtn) {
            copyBtn.innerText = "COPIED!";
            copyBtn.style.color = "#22c55e";
            copyBtn.style.borderColor = "#22c55e";
        }
        log("[GUIDANCE] Remediation command copied to clipboard", "ok");
        
        setTimeout(() => {
            if (copyBtn) {
                copyBtn.innerText = "COPY";
                copyBtn.style.color = "";
                copyBtn.style.borderColor = "";
            }
        }, 2000);
    }).catch(err => {
        console.error("Clipboard copy failed: ", err);
        log("[ERROR] Copying command failed", "critical");
    });
}

function updateRemediationUI(issues) {
    const hasActionable = issues.some(issue => issue.startsWith("CRITICAL") || issue.startsWith("HIGH") || issue.startsWith("WARN") || issue.startsWith("MEDIUM") || issue.startsWith("LOW"));
    const panel = document.getElementById("remediationPanel");
    if (!panel) return;
    
    if (hasActionable) {
        panel.classList.remove("hidden");
        const fixBtn = document.getElementById("fixPathBtn");
        if (fixBtn && !window.isRemediating) {
            fixBtn.disabled = false;
            fixBtn.innerText = "APPLY ONE-CLICK REMEDIATION (PHASE 1)";
        }
    } else {
        panel.classList.add("hidden");
    }
}

// Card generator for Attack Simulation results
function renderSimulationResultCard(data) {
    const card = document.createElement("div");
    card.className = "mt-4 p-4 rounded-xl border bg-[#0b0f19] shadow-lg border-cyan-500/20 font-mono text-[11px] text-gray-300 space-y-4 max-w-xl animate-fade-in";
    
    const isBlocked = data.status === "blocked";
    const statusColor = isBlocked ? "text-green-400 font-bold" : "text-red-400 font-bold";
    const statusLabel = isBlocked ? "BLOCKED" : "COMPROMISED (HIJACK SUCCESS)";
    
    card.innerHTML = `
        <div class="flex justify-between items-center border-b border-white/10 pb-2">
            <span class="text-cyan-400 font-bold tracking-wider uppercase text-[10px]">> ATTACK SIMULATION REPORT</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${isBlocked ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400 animate-pulse'}">${statusLabel}</span>
        </div>
        
        <div class="grid grid-cols-2 gap-4">
            <div>
                <span class="text-gray-500 block text-[9px] uppercase font-bold">[SIMULATION STATUS]</span>
                <span class="font-bold text-[11px] ${statusColor}">${statusLabel}</span>
            </div>
            <div>
                <span class="text-gray-500 block text-[9px] uppercase font-bold">[RISK SCORE]</span>
                <span class="font-bold text-[11px] text-yellow-400">${data.analysis?.risk_score || 0}/10</span>
            </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
            <div>
                <span class="text-gray-500 block text-[9px] uppercase font-bold">[VULNERABILITY]</span>
                <span class="font-bold text-[11px] text-gray-200">${data.analysis?.vulnerable ? 'Active Precedence Vulnerability' : 'None detected'}</span>
            </div>
            <div>
                <span class="text-gray-500 block text-[9px] uppercase font-bold">[SYSTEM HEALTH]</span>
                <span class="font-bold text-[11px] text-cyan-400">${data.analysis?.vulnerable ? 'EXPOSED' : 'INTEGRITY SECURED'}</span>
            </div>
        </div>
        
        <div class="border-t border-white/5 pt-3">
            <span class="text-gray-400 block text-[9px] uppercase font-bold mb-1">[OBSERVATIONS]</span>
            <ul class="list-disc list-inside text-gray-400 space-y-1 pl-1 text-[11px]">
                ${data.analysis?.vulnerable 
                    ? '<li>Relative/writable directory in PATH found first</li><li>Planted python3 hijacked executable triggered hijack</li><li>Environment precedence risk exploited successfully</li>' 
                    : '<li>Writable venv directory detected</li><li>Expected Python virtualenv behavior</li><li>No executable hijack risk found</li>'}
            </ul>
        </div>
        
        <div class="border-t border-white/5 pt-3">
            <span class="text-gray-400 block text-[9px] uppercase font-bold mb-1">[SECURITY ANALYSIS]</span>
            <p class="text-gray-400 leading-relaxed text-[11px]">
                ${data.analysis?.vulnerable 
                    ? 'CRITICAL vulnerability: An attacker can execute arbitrary binaries by creating executable scripts in local project folder. Fix PATH precedence immediately.' 
                    : 'Virtualenv writable directories are standard for active environments but should still be monitored.'}
            </p>
        </div>
    `;
    return card;
}

// Card generator for Remediation results
function renderRemediationResultCard(data) {
    const card = document.createElement("div");
    card.className = "mt-4 p-4 rounded-xl border bg-[#0b0f19] shadow-lg border-green-500/20 font-mono text-[11px] text-gray-300 space-y-4 max-w-xl animate-fade-in";
    
    const removedItems = data.actions ? data.actions.filter(a => a.reason === "critical" || a.reason === "duplicate").map(a => a.entry) : [];
    const hasRemediated = removedItems.length > 0;
    
    card.innerHTML = `
        <div class="flex justify-between items-center border-b border-white/10 pb-2">
            <span class="text-green-400 font-bold tracking-wider uppercase text-[10px]">> REMEDIATION DISCOVERY & PATCH REPORT</span>
            <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-green-500/10 border border-green-500/30 text-green-400">RESOLVED</span>
        </div>
        
        <div class="space-y-4">
            <div>
                <span class="text-cyan-400 font-bold text-[10px] uppercase block mb-1">[REMEDIATION_ENGINE]</span>
                <div class="pl-3 border-l-2 border-cyan-500/30 text-[11px] text-gray-300">
                    Sanitized runtime PATH. Removes vulnerable "." or duplicate precedence entries from session.
                </div>
            </div>
            
            <div>
                <span class="text-yellow-400 font-bold text-[10px] uppercase block mb-1">[PERSISTENCE_SCAN]</span>
                <div class="pl-3 border-l-2 border-yellow-500/30 text-[11px] text-gray-300">
                    ${data.persistent_findings && data.persistent_findings.length > 0
                        ? `Found unsafe shell config startup file export at: <span class="text-[#00e5ff] font-bold">${data.persistent_findings[0].file}</span>`
                        : 'No permanent startup shell injection vectors found.'}
                </div>
            </div>
            
            <div>
                <span class="text-red-400 font-bold text-[10px] uppercase block mb-1">[PATCH_APPLIED]</span>
                <div class="pl-3 border-l-2 border-red-500/30 text-[11px] text-gray-300">
                    ${hasRemediated 
                        ? `Removed dangerous writable/duplicate path precedence entries: <span class="text-red-300">${removedItems.join(', ')}</span>`
                        : 'Applied runtime PATH sanitation patch, system sanitized.'}
                </div>
            </div>
            
            <div>
                <span class="text-green-400 font-bold text-[10px] uppercase block mb-1">[VALIDATION]</span>
                <div class="pl-3 border-l-2 border-green-500/30 text-[11px] text-green-300">
                    System PATH verified secure. Active directory hijacking vectors eliminated.
                </div>
            </div>
        </div>
    `;
    return card;
}
