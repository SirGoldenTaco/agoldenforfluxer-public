/* aGolden for Fluxer, background: what several plugins share. Where it may go online, and your own Claude key: it stays in
 * this extension's storage and goes to Claude only; the page never sees it. */
"use strict";
(() => {
    const A = self.AGFX;
    // each a permission your browser asks you for, on the extension's page; without it nothing goes there
    A.NET = {
        gifs: { name: "GIF sites", origins: ["https://api.giphy.com/*", "https://*.giphy.com/*", "https://api.klipy.com/*", "https://static.klipy.com/*", "https://api.imgur.com/*", "https://i.imgur.com/*", "https://www.reddit.com/*", "https://i.redd.it/*", "https://preview.redd.it/*", "https://external-preview.redd.it/*"] },
        translate: { name: "Google Translate", origins: ["https://translate.googleapis.com/*"] },
        claude: { name: "Claude", origins: ["https://api.anthropic.com/*"] },
        updates: { name: "Plugin updates", origins: ["https://raw.githubusercontent.com/*"] },
    };
    // a GIF site's own address, and switched on: a link in a message or a favourite can point anywhere
    A.okGif = async (u) => { let x; try { x = new URL(String(u)); } catch (e) { return false; } return x.protocol === "https:" && A.NET.gifs.origins.some((o) => { const h = o.slice(8, -2); return h.startsWith("*.") ? x.hostname.endsWith(h.slice(1)) : x.hostname === h; }) && await A.can("gifs"); };
    A.can = (k) => chrome.permissions.contains({ origins: A.NET[k].origins });
    // not allowed yet: the page with its switch opens (once in 5 minutes at most), and the plugin says why
    let shown = 0;
    A.openPage = async (at) => { const url = chrome.runtime.getURL("page.html") + "#" + at, t = (await chrome.tabs.query({})).find((x) => x.url && x.url.startsWith(chrome.runtime.getURL("page.html"))); if (t) await chrome.tabs.update(t.id, { active: true, url }); else await chrome.tabs.create({ url }); return true; };
    A.need = async (k) => {
        if (await A.can(k)) return "";
        if (Date.now() - shown > 300000) { shown = Date.now(); A.openPage("net-" + k).catch(() => { }); }
        return A.NET[k].name + " is switched off. Switch it on in the page that opened (aG menu → Settings → AI and internet).";
    };
    A.sharedKey = async () => { try { return String((await chrome.storage.local.get("sharedKey")).sharedKey || "").trim(); } catch (e) { return ""; } };
    A.native["agolden-fluxer"] = {
        async setSharedKey(k) { k = String(k || "").trim(); if (k && !/^sk-ant-[\w-]{10,400}$/.test(k)) throw new Error("That isn't a Claude key: it starts with sk-ant-."); if (k) await chrome.storage.local.set({ sharedKey: k }); else await chrome.storage.local.remove("sharedKey"); return !!k; },
        async hasSharedKey() { return !!(await A.sharedKey()); },
        async net() { const o = {}; for (const k of Object.keys(A.NET)) o[k] = await A.can(k); return o; },
        async openPage(at) { return A.openPage(/^[a-z-]{1,30}$/.test(String(at)) ? at : "net"); },
        // everything this extension keeps: every plugin's settings, favourites, lists and your key
        async forgetAll() { await chrome.storage.local.clear(); for (const n of Object.values(A.NET)) await chrome.permissions.remove({ origins: n.origins }).catch(() => { }); await A.reregister(); return true; },
    };
    A.MODELS = new Set(["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"]);
    A.wellFormed = (s) => (typeof s.toWellFormed === "function" ? s.toWellFormed() : s);
    /* one Claude request, with your own key: { status, data } */
    A.claude = async (apiKey, app, request) => {
        if (!A.MODELS.has(request.model)) throw new Error("Unknown model");
        if (apiKey === "@shared") apiKey = await A.sharedKey();
        if (typeof apiKey !== "string" || !apiKey.trim()) throw new Error("No Claude key yet: aG menu → Settings → One Claude key for all plugins.");
        const off = await A.need("claude"); if (off) return { status: -1, data: off };
        try {
            const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(120000),
                headers: { "content-type": "application/json", "x-api-key": apiKey.trim(), "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
                body: JSON.stringify(request) });
            return { status: res.status, data: await res.text() };
        } catch (e) { return { status: -1, data: String(e) }; }
    };
})();
