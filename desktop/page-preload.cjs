/* aGolden for Fluxer in the Fluxer desktop app: what the settings page (page.html) may ask of main.cjs. The names are a browser
 * extension's, so the page is the same file in both. */
"use strict";
const { contextBridge, ipcRenderer } = require("electron"), ask = (what, ...a) => ipcRenderer.invoke("agff:page", what, a).then((r) => { if (r.error) throw new Error(r.error); return r.value; });
contextBridge.exposeInMainWorld("agApp", {
    version: ipcRenderer.sendSync("agff:version"), words: (c) => ask("words", c),
    get: (k) => ask("get", k), set: (o) => ask("set", o), can: (o) => ask("can", o), allow: (o) => ask("allow", o), forbid: (o) => ask("forbid", o), own: (p) => ask("own", p), example: () => ask("example"),
});
