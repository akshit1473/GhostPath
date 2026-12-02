// GhostPath dashboard: shared flags and orchestration state

window.isScanning = false;

window.isUpdating = false;

window.isRemediating = false;

// Shared lightweight orchestration state
window.orchestrationState = {
    payloadPlanted: false,
    pathHijacked: false,
    hijackedBinary: null,
    victimExecuted: false
};

function delay(ms) {
    return new Promise(res => setTimeout(res, ms));
}
