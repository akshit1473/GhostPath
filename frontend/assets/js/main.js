// GhostPath dashboard: startup polling and first audit

/* LIVE REAL-TIME REFRESH */
setInterval(() => {
    if (window.isScanning) return;
    updateAuditOnly();
}, 3000);

/* Initial load */
updateAuditOnly();
