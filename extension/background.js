/* aGolden for Fluxer: the background part. It keeps the plugins' settings, does what a web page may not do by itself (a GIF
 * search, a translation), and only what you switched on: each site is a browser permission of its own, off at first. */
"use strict";
self.AGFX = { native: {} };
importScripts("native/shared.js", "native/plugins.js", "native/store.js", "native/own.js");

const OWN_SITES = ["https://fluxer.com", "https://web.fluxer.app"];
chrome.runtime.onMessage.addListener((msg, sender, send) => {
    if (!msg || !msg.agfx) return false;
    const page = sender.url && sender.url.startsWith(chrome.runtime.getURL("page.html"));
    handle(msg, page).then((value) => send({ value }), (e) => send({ error: String((e && e.message) || e) }));
    return true;
});
async function handle({ kind, payload }, page) {
    if (kind === "load") {
        const all = await chrome.storage.local.get(null), out = {};
        for (const [k, v] of Object.entries(all)) if (k.startsWith("s:")) out[k.slice(2)] = v;
        return out;
    }
    if (kind === "set") {
        if (!payload || typeof payload.id !== "string" || !/^[\w.-]{1,80}$/.test(payload.id)) throw new Error("bad plugin id");
        await chrome.storage.local.set({ ["s:" + payload.id]: payload.data || {} });
        return true;
    }
    if (kind === "native") {
        const h = AGFX.native[payload && payload.id];
        const fn = h && payload && Object.prototype.hasOwnProperty.call(h, payload.fn) && h[payload.fn];
        if (typeof fn !== "function") throw new Error((payload && payload.id) + " can't do \"" + (payload && payload.fn) + "\" in Fluxer.");
        return await fn(...(Array.isArray(payload.args) ? payload.args : []));
    }
    // only the extension's own page: your own Fluxer servers
    if (kind === "servers" && page) return await AGFX.servers(payload || {});
    // and your own plugins: a file is added there, never from Fluxer's page
    if (kind === "own" && page) return await AGFX.own(payload || {});
    throw new Error("unknown request");
}

/* your own Fluxer server: added by you on the extension's page, with the browser's own question for that one address */
const SCRIPTS = () => { const c = chrome.runtime.getManifest().content_scripts; return { bridge: c[0].js, main: c[1].js }; };
AGFX.servers = async ({ add, remove }) => {
    let list = (await chrome.storage.local.get("servers")).servers || [];
    if (add) { const o = new URL(String(add)).origin; if (!/^https:\/\//.test(o)) throw new Error("The address has to start with https://"); if (!OWN_SITES.includes(o) && !list.includes(o)) list = list.concat(o); }
    if (remove) list = list.filter((x) => x !== remove);
    await chrome.storage.local.set({ servers: list }); await register(); return list;
};
async function register() {
    const list = []; for (const o of (await chrome.storage.local.get("servers")).servers || []) if (await chrome.permissions.contains({ origins: [o + "/*"] })) list.push(o + "/*");
    try { await chrome.scripting.unregisterContentScripts({ ids: ["own-bridge", "own-main"] }); } catch (e) { }
    if (list.length) {
        const s = SCRIPTS();
        await chrome.scripting.registerContentScripts([
            { id: "own-bridge", matches: list, js: s.bridge, runAt: "document_start", persistAcrossSessions: true },
            { id: "own-main", matches: list, js: s.main, runAt: "document_start", world: "MAIN", persistAcrossSessions: true }]);
    }
    await AGFX.storeRegister(OWN_SITES.map((o) => o + "/*").concat(list));
}
chrome.runtime.onInstalled.addListener((d) => { register().catch(() => { }); if (d.reason === "install") chrome.tabs.create({ url: chrome.runtime.getURL("page.html") }); });
chrome.runtime.onStartup.addListener(() => { register().catch(() => { }); });
chrome.permissions.onAdded.addListener(() => { register().catch(() => { }); });
chrome.permissions.onRemoved.addListener(() => { register().catch(() => { }); });
chrome.action.onClicked.addListener(() => { chrome.runtime.openOptionsPage(); });
AGFX.reregister = register;
