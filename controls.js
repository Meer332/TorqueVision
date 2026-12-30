// Multi-touch pedals share the engine's existing keyboard state.
const touchPedals = { throttle: "KeyW", brake: "KeyS", clutch: "ShiftLeft" };
const activePointers = new Map();
function releasePedals() {
    activePointers.clear();
    Object.keys(keys).forEach(k => keys[k] = false);
    document.querySelectorAll(".pedalButton").forEach(b => b.classList.remove("held"));
}
document.querySelectorAll(".pedalButton").forEach(button => {
    const code = touchPedals[button.dataset.pedal];
    button.addEventListener("pointerdown", event => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        activePointers.set(event.pointerId, code);
        keys[code] = true;
        button.classList.add("held");
    });
    function release(event) {
        activePointers.delete(event.pointerId);
        if (![...activePointers.values()].includes(code)) {
            keys[code] = false;
            button.classList.remove("held");
        }
    }
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => button.addEventListener(type, release));
    button.addEventListener("contextmenu", e => e.preventDefault());
});
window.addEventListener("blur", releasePedals);
document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        releasePedals();
        if (engineOn) startStop.click();
    }
});
document.addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown"].includes(e.code) && !["SELECT", "INPUT"].includes(document.activeElement.tagName)) e.preventDefault();
});
document.getElementById("leftIndicator").addEventListener("click", () => left = !left);
document.getElementById("rightIndicator").addEventListener("click", () => right = !right);
