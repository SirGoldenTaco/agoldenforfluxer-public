/* aGolden for Fluxer in the Fluxer desktop app: runs before Fluxer's page. Only in Fluxer's own page it puts in the plugins' code (the
 * same files as the browser extension's), and carries what they ask to main.cjs and back, as core/bridge.js does in a browser. */
"use strict";
(() => {
    try {
        if (!process.isMainFrame || !String(location.href).startsWith("fluxer-app://app/")) return;
        const { ipcRenderer, webFrame } = require("electron"), code = ipcRenderer.sendSync("agff:code"); if (!code) return;
        let started = false;
        const start = () => {
            if (started || !document.documentElement) return; started = true;
            // in order; one that fails doesn't stop the others
            for (const [f, src] of code.js) webFrame.executeJavaScript(src + "\n//# sourceURL=agolden-for-fluxer/" + f).catch((e) => console.warn("[aGolden] " + f + ":", e));
        };
        if (document.documentElement) start();
        else { const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); start(); } }); mo.observe(document, { childList: true }); document.addEventListener("DOMContentLoaded", start, { once: true }); }
        const css = () => { try { webFrame.insertCSS(code.css); } catch (e) { } };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", css, { once: true }); else css();
        const KINDS = new Set(["load", "set", "native"]);
        window.addEventListener("message", async (e) => {
            if (e.source !== window || e.origin !== location.origin || !e.data || e.data.__agfx !== "req" || !KINDS.has(e.data.kind)) return;
            const { id, kind, payload } = e.data; let res;
            try { res = await ipcRenderer.invoke("agff:ask", { agfx: true, kind, payload }); } catch (err) { res = { error: String((err && err.message) || err) }; }
            window.postMessage({ __agfx: "res", id, value: res && res.value, error: res && res.error }, location.origin);
        });
    } catch (e) { try { console.warn("[aGolden] the plugins weren't loaded:", e); } catch (x) { } }
})();
