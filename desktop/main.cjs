/* aGolden for Fluxer in the Fluxer desktop app: the part that isn't in Fluxer's page. It runs the browser extension's own background
 * files (background.js and native/), and gives them here what a browser would: a place to keep settings (one file), a question
 * before any site is asked, and the settings page in a window. Nothing goes online that you didn't allow. */
"use strict";
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");

exports.install = (electron, home) => {
    const { app, session, ipcMain, dialog, shell, BrowserWindow } = electron, ext = path.join(home, "extension"), file = path.join(home, "settings.json"), PAGE = "agolden-page:/";
    const read = (f) => fs.readFileSync(path.join(ext, f), "utf8"), manifest = JSON.parse(read("manifest.json")), copy = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
    const problem = (e) => { try { fs.writeFileSync(path.join(home, "last-problem.txt"), new Date().toISOString() + " " + String((e && e.stack) || e) + "\n"); } catch (x) { } };

    // ---- what is kept: settings.json, written whole and then swapped in. One that can't be read is set aside, never written over
    let kept = null, writing = Promise.resolve();
    const all = () => { if (kept) return kept; let t = null; try { t = fs.readFileSync(file, "utf8"); } catch (e) { if (e.code !== "ENOENT") throw e; } try { kept = t ? JSON.parse(t) : {}; } catch (e) { fs.renameSync(file, file.replace(/\.json$/, "-unreadable-" + Date.now() + ".json")); kept = {}; } return kept; };
    const save = () => (writing = writing.catch(() => { }).then(async () => { await fs.promises.writeFile(file + ".new", JSON.stringify(all())); await fs.promises.rename(file + ".new", file); }));
    const local = {
        async get(k) { const s = all(); if (k == null) return copy(s); const o = {}; for (const x of [].concat(k)) if (Object.hasOwn(s, x)) o[x] = copy(s[x]); return o; },
        async set(o) { Object.assign(all(), copy(o)); await save(); },
        async remove(k) { for (const x of [].concat(k)) delete all()[x]; await save(); },
        async clear() { kept = {}; await save(); },
    };
    // ---- where it may go online: nowhere until you say yes to those addresses in a question of its own
    const allowed = () => new Set(all().allowed || []), can = async ({ origins }) => { const a = allowed(); return origins.length > 0 && origins.every((o) => a.has(o)); };
    const forbid = async ({ origins }) => { await local.set({ allowed: [...allowed()].filter((o) => !origins.includes(o)) }); return true; };
    const KNOWN = () => new Set(manifest.optional_host_permissions.filter((o) => o !== "https://*/*"));
    async function allow({ origins }) {
        if (!origins.length || !origins.every((o) => KNOWN().has(o))) throw new Error("not an address it uses"); if (await can({ origins })) return true;
        const w = words(), t = (x) => w[x] || x, r = await dialog.showMessageBox(win && !win.isDestroyed() ? win : undefined, { type: "question", title: "aGolden for Fluxer", message: t("Allow aGolden for Fluxer to go online here?"), detail: origins.map((o) => o.replace(/^https:\/\/|\/\*$/g, "").replace("*.", "….")).join("\n"), buttons: [t("Allow"), t("Cancel")], defaultId: 1, cancelId: 1, noLink: true });
        if (r.response !== 0) return false; await local.set({ allowed: [...new Set([...allowed(), ...origins])] }); return true;
    }
    const CODES = new Set(fs.readdirSync(path.join(ext, "lang")).map((f) => f.replace(/\.json$/, "")));
    const best = () => { for (const l of app.getPreferredSystemLanguages()) { const lo = l.toLowerCase(), b = lo.split("-")[0], c = b === "zh" ? (/hant|tw|hk|mo/.test(lo) ? "zh-TW" : "zh-CN") : b === "pt" ? "pt-BR" : b; if (c === "en" || CODES.has(c)) return c; } return "en"; };
    const words = () => { const c = (all()["s:agolden-fluxer"] || {}).lang || best(); return CODES.has(c) ? JSON.parse(read("lang/" + c + ".json")) : {}; };

    // ---- the settings page, in a window of its own: this one file, and no way to go anywhere else
    const GUIDE = "https://github.com/SirGoldenTaco/agoldenforfluxer-public/blob/main/PLUGINS.md"; let win = null;
    const show = (at) => {
        if (win && !win.isDestroyed()) { win.loadFile(path.join(ext, "page.html"), { hash: at }); win.show(); win.focus(); return; }
        win = new BrowserWindow({ width: 780, height: 760, minWidth: 360, minHeight: 320, title: "aGolden for Fluxer", backgroundColor: "#000000", icon: path.join(ext, "icons", "128.png"), autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, "page-preload.cjs"), contextIsolation: true, sandbox: true, nodeIntegration: false } });
        win.removeMenu(); win.webContents.setWindowOpenHandler(({ url }) => { if (url === GUIDE) shell.openExternal(GUIDE); return { action: "deny" }; }); win.webContents.on("will-navigate", (e) => e.preventDefault()); win.on("closed", () => { win = null; }); win.loadFile(path.join(ext, "page.html"), { hash: at });
    };
    const fromPage = (e) => !!win && !win.isDestroyed() && e.sender === win.webContents && e.senderFrame === win.webContents.mainFrame;
    ipcMain.on("agff:version", (e) => { e.returnValue = fromPage(e) ? manifest.version : ""; });
    const LANG = "s:agolden-fluxer", PAGE_MAY = {
        words: async (c) => (CODES.has(c) ? JSON.parse(read("lang/" + c + ".json")) : {}), get: async () => local.get(LANG), set: async (o) => local.set({ [LANG]: (o && o[LANG]) || {} }),
        can, allow, forbid, own: async (p) => back.AGFX.own(p || {}), example: async () => read("example.js"),
    };
    ipcMain.handle("agff:page", async (e, what, a) => { try { if (!fromPage(e) || !Object.hasOwn(PAGE_MAY, what)) throw new Error("not allowed"); return { value: await PAGE_MAY[what](...a) }; } catch (x) { return { error: String((x && x.message) || x) }; } });

    // ---- the extension's background files, with what a browser would give them
    let listen = null, taken = []; const none = { addListener() { } };
    const chrome = {
        storage: { local }, permissions: { contains: can, remove: forbid, onAdded: none, onRemoved: none },
        runtime: { getURL: (p) => PAGE + p, getManifest: () => copy(manifest), onMessage: { addListener: (f) => { listen = f; } }, onInstalled: none, onStartup: none, openOptionsPage: () => show("net") },
        tabs: { query: async () => [], create: async ({ url }) => show((/^agolden-page:\/page\.html#([a-z-]+)$/.exec(url) || [])[1] || "net") },
        scripting: { async registerContentScripts() { }, async unregisterContentScripts() { } }, action: { onClicked: none },
        userScripts: { async register(l) { taken = l.map((x) => [x.id, x.js[0].code]); }, async unregister() { taken = []; } },
    };
    const get = async (u, o) => {
        if (!String(u).startsWith(PAGE)) return fetch(u, o);
        const f = path.resolve(ext, String(u).slice(PAGE.length)); if (!f.startsWith(path.resolve(ext) + path.sep)) return new Response(null, { status: 404 });
        try { return new Response(await fs.promises.readFile(f), { status: 200 }); } catch (e) { return new Response(null, { status: 404 }); }
    };
    const back = { chrome, fetch: get, console, URL, URLSearchParams, Response, Request, Headers, Blob, FormData, AbortSignal, AbortController, TextEncoder, TextDecoder, crypto, atob, btoa, setTimeout, clearTimeout, setInterval, clearInterval, structuredClone };
    back.self = back; vm.createContext(back); back.importScripts = (...l) => { for (const f of l) vm.runInContext(read(f), back, { filename: f }); };
    vm.runInContext(read("background.js"), back, { filename: "background.js" });
    // your own plugin's code is only read here, to tell where a mistake is; it runs in Fluxer's page, never here
    back.AGFX.syntax = (code) => { try { new vm.Script("(function(require,module,exports){\"use strict\";\n" + code + "\n})", { filename: "plugin.js", lineOffset: -1 }); return ""; } catch (e) { return String(e.message) + " (line " + ((/plugin\.js:(\d+)/.exec(String(e.stack)) || [])[1] || "?") + ")"; } };
    const ask = (m) => new Promise((ok) => { if (!listen(m, { url: "fluxer-app://app/" }, ok)) ok({ error: "unknown request" }); });

    // ---- Fluxer's page: only its own top page may ask
    const fromApp = (e) => { try { return e.senderFrame === e.sender.mainFrame && e.senderFrame.url.startsWith("fluxer-app://app/"); } catch (x) { return false; } };
    ipcMain.handle("agff:ask", async (e, m) => { if (!fromApp(e) || !m || !["load", "set", "native"].includes(m.kind)) return { error: "not allowed" }; const r = await ask({ agfx: true, kind: m.kind, payload: m.payload }); return copy(r); });
    ipcMain.on("agff:code", (e) => { try { const c = manifest.content_scripts.find((x) => x.world === "MAIN"); e.returnValue = fromApp(e) ? { js: c.js.map((f) => [f, read(f)]).concat(taken), css: c.css.map(read).join("\n") } : null; } catch (x) { problem(x); e.returnValue = null; } });
    const done = new WeakSet(), preload = path.join(__dirname, "preload.cjs");
    const add = (s) => { if (done.has(s)) return; done.add(s); try { if (s.registerPreloadScript) s.registerPreloadScript({ type: "frame", id: "agolden-for-fluxer", filePath: preload }); else s.setPreloads([...s.getPreloads(), preload]); } catch (x) { problem(x); } };
    app.on("session-created", add); app.whenReady().then(() => add(session.defaultSession));
    // ---- a Fluxer update takes the plugins out. If you switched that on in the menu, desktop\after-update.bat waits for the update to be
    // done, puts them back and opens Fluxer when Fluxer wanted to come back by itself. It is started only when Fluxer hands its update over
    if (process.platform === "win32") try {
        const { UpdateManager } = require(path.join(process.resourcesPath, "_app.asar", "node_modules", "velopack")), apply = UpdateManager.prototype.waitExitThenApplyUpdate;
        UpdateManager.prototype.waitExitThenApplyUpdate = function (update, silent, restart, ...rest) {
            let on = false; try { on = (all()["s:agolden-fluxer"] || {}).putBack === true; } catch (x) { }
            const r = apply.call(this, update, silent, on ? false : restart, ...rest);
            // the first cmd has no window and only starts the waiting one, which shares its hidden console and outlives Fluxer. Waited for
            // (a blink): Fluxer is about to be gone, and Windows would end a first cmd that is still starting
            if (on) try { const c = require("node:child_process").spawnSync(path.join(process.env.SystemRoot || "C:\\Windows", "System32", "cmd.exe"), ["/d", "/c", "start \"\" /b cmd /d /c .\\after-update.bat " + (restart ? "open" : "quiet")], { cwd: __dirname, windowsHide: true, windowsVerbatimArguments: true, stdio: "ignore", timeout: 10000 }); if (c.error) problem(c.error); } catch (x) { problem(x); }
            return r;
        };
    } catch (x) { /* another way of updating: "Open Fluxer with plugins.cmd" still puts them back */ }
    back.AGFX.reregister().catch(problem);      // the newer plugins you took from the store
};
