(() => {
    "use strict";
    const KINDS = new Set(["load", "set", "native"]);
    window.addEventListener("message", async (e) => {
        if (e.source !== window || e.origin !== location.origin || !e.data || e.data.__agfx !== "req" || !KINDS.has(e.data.kind)) return;
        const { id, kind, payload } = e.data;
        let res;
        try { res = await chrome.runtime.sendMessage({ agfx: true, kind, payload }); }
        catch (err) { res = { error: "The extension was reloaded: reload this page. (" + String(err && err.message || err) + ")" }; }
        window.postMessage({ __agfx: "res", id, value: res && res.value, error: res && res.error }, location.origin);
    });
})();
