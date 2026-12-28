/* The plugin store's background part. The plugins that came with the extension need no internet. "Check for updates" (only
 * when you press it, and only with "Plugin updates" switched on) reads one list on GitHub; a newer plugin is taken from
 * there, and used only when its SHA-256 is the one in that list. */
"use strict";
(() => {
    const A = self.AGFX, AT = "https://raw.githubusercontent.com/SirGoldenTaco/agoldenforfluxer-public/store/store/";
    const have = async () => (await chrome.storage.local.get("store")).store || {};
    const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    const get = async (name) => { const off = await A.need("updates"); if (off) throw new Error(off); const r = await fetch(AT + name, { cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error("GitHub answered " + r.status + "."); return r.text(); };
    async function list() {
        const off = await A.need("updates"); if (off) throw new Error(off);
        const j = JSON.parse(await get("list.json")); if (!j || !Array.isArray(j.plugins)) throw new Error("The store's list couldn't be read.");
        return { extension: String(j.extension || ""), plugins: j.plugins.filter((p) => p && /^[a-z0-9-]{1,40}$/.test(p.id) && /^\d+(\.\d+){1,3}$/.test(p.v) && /^[0-9a-f]{64}$/.test(p.sha256)) };
    }
    const scripts = () => { try { return !!chrome.userScripts && !!chrome.userScripts.register; } catch (e) { return false; } };
    Object.assign(A.native["agolden-fluxer"], A.native["agfx-backup"], {
        list,
        async got() { const h = await have(), o = {}; for (const k of Object.keys(h)) o[k] = h[k].v; return o; },
        async take(id) {
            if (!scripts()) { await A.openPage("scripts"); throw new Error("Your browser first needs “Allow user scripts” for this extension: the page that opened shows where."); }
            const p = (await list()).plugins.find((x) => x.id === id); if (!p) throw new Error("It isn't in the store's list.");
            const code = await get("plugins/" + id + ".js"); if (await sha(code) !== p.sha256) throw new Error("The file isn't the one in the store's list, so it wasn't used. Try again in a few minutes.");
            const h = await have(); h[id] = { v: p.v, sha256: p.sha256, code }; await chrome.storage.local.set({ store: h }); await A.reregister(); return p.v;
        },
        async drop(id) { const h = await have(); delete h[id]; await chrome.storage.local.set({ store: h }); await A.reregister(); return true; },
        async code(id) { const h = await have(); if (h[id]) return h[id].code; if (!/^[a-z0-9-]{1,40}$/.test(String(id))) throw new Error("bad plugin id"); const r = await fetch(chrome.runtime.getURL("plugins/" + id + ".js")); return r.text(); },
        // the menu's words in a language
        async lang(c) { if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(String(c))) throw new Error("bad language"); const r = await fetch(chrome.runtime.getURL("lang/" + c + ".json")); return r.text(); },
    });
    // the plugins taken from the store, run as user scripts on the same sites (they wait for the menu's own part to be there)
    A.storeRegister = async (matches) => {
        if (!scripts()) return; const h = await have();
        try { await chrome.userScripts.unregister(); } catch (e) { }
        const l = []; for (const [id, p] of Object.entries(h)) if (await sha(p.code) === p.sha256) l.push({ id, matches, runAt: "document_start", world: "MAIN", js: [{ code: "(function go(n){ if (window.__agFluxer) {\n" + p.code + "\n} else if (n < 400) setTimeout(function(){ go(n + 1); }, 25); })(0);" }] });
        if (l.length) await chrome.userScripts.register(l);
    };
})();
