/* Your own plugins, background part: a .js file you add on the settings page (never from Fluxer's page: nothing there can add
 * one). It is kept with the store's plugins, with its SHA-256, and starts switched off. The guide is PLUGINS.md. */
"use strict";
(() => {
    const A = self.AGFX, FIELDS = ["id", "name", "version", "author", "about"], MAX = 2 * 1048576;
    const have = async () => (await chrome.storage.local.get("store")).store || {};
    const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    // the lines at its top: // @name Hello
    function read(text) {
        text = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n"); if (text.length > MAX) throw new Error("That file is too big for a plugin.");
        const o = {}; for (const line of text.split("\n")) { if (!line.trim()) continue; const m = /^\s*\/\/\s*(?:@([a-z]+)\s+(.*))?/.exec(line); if (!m) break; if (m[1] && FIELDS.includes(m[1])) o[m[1]] = m[2].trim().slice(0, m[1] === "about" ? 200 : 60); }
        if (!/^[a-z0-9][a-z0-9-]{1,31}$/.test(o.id || "") || !o.name || !/^\d+(\.\d+){1,3}$/.test(o.version || "")) throw new Error("It isn't a plugin file: its first lines need @id, @name and @version, as in the example.");
        const wrong = A.syntax ? A.syntax(text) : ""; if (wrong) throw new Error(wrong);
        return { id: "own-" + o.id, name: o.name, v: o.version, author: o.author || "", about: o.about || "", size: Math.max(1, Math.round(text.length / 1024)), text };
    }
    // the file's own code inside, and around it what gives it its settings screen and its page in the menu
    const wrap = (p) => "window.__agFluxer.define(" + JSON.stringify(p.id) + ", " + JSON.stringify({ id: p.id, name: p.name, version: p.v, description: p.about }) + `, function (require, module, exports) {
(function (require, module, exports) { "use strict";
${p.text}
})(require, module, exports);
const own = module.exports, ID = ${JSON.stringify(p.id)}, NAME = ${JSON.stringify(p.name)};
module.exports = { settings: own.settings || {}, css: own.css || "",
    start(ctx) {
        const redraw = () => window.dispatchEvent(new Event("agactions"));
        if (Object.keys(own.settings || {}).length) (window.agPrefs = window.agPrefs || {})[ID] = { name: NAME, schema: own.settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
        if (own.page) (window.agActions = window.agActions || {})[ID] = { name: NAME, icon: own.icon || "", settingsName: "-", tab: { render: (box) => own.page(box, ctx) } };
        ctx.onDispose(() => { if (window.agPrefs) delete window.agPrefs[ID]; if (window.agActions) delete window.agActions[ID]; redraw(); });
        const r = own.start && own.start(ctx); redraw(); return r;
    },
    stop(ctx) { return own.stop && own.stop(ctx); } };
});`;
    const about = ([id, p]) => ({ id, name: p.own.name, v: p.v, author: p.own.author, about: p.own.about, size: p.own.size }), list = async () => Object.entries(await have()).filter(([, p]) => p.own).map(about);
    // asked by the settings page only: look at a file, add it, take one out, or tell which there are
    A.own = async ({ look, add, remove }) => {
        if (look !== undefined) { const p = read(look), was = (await have())[p.id]; return { id: p.id, name: p.name, v: p.v, author: p.author, about: p.about, size: p.size, had: was ? was.v : "" }; }
        if (add !== undefined) {
            const p = read(add), code = wrap(p), h = await have(); h[p.id] = { v: p.v, sha256: await sha(code), code, own: { name: p.name, author: p.author, about: p.about, size: p.size, at: Date.now() } };
            await chrome.storage.local.set({ store: h }); await A.reregister();
        }
        if (remove !== undefined) { const h = await have(); if (h[remove] && h[remove].own) { delete h[remove]; await chrome.storage.local.set({ store: h }); await chrome.storage.local.remove("s:" + remove); await A.reregister(); } }
        return list();
    };
    A.native["agolden-fluxer"].own = list;
})();
