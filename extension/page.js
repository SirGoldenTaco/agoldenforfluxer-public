/* aGolden for Fluxer's own page: where it may go online (the browser's own permissions), your own servers, the language.
 * The same page in a browser and in the Fluxer desktop app, where desktop/main.cjs answers instead of the browser. */
"use strict";
(async () => {
    const app = window.agApp; document.body.classList.toggle("inapp", !!app);
    const chrome = app ? { storage: { local: app }, permissions: { contains: app.can, request: app.allow, remove: app.forbid }, runtime: { getManifest: () => app, sendMessage: (m) => app.own(m.payload).then((value) => ({ value }), (e) => ({ error: String(e.message || e).replace(/^.*?Error: /, "") })) } } : window.chrome;
    const $ = (i) => document.getElementById(i), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const NET = [
        ["gifs", "GIF sites", "GIPHY, Klipy, Imgur and Reddit get the words you search for (GIF Picker).", ["https://api.giphy.com/*","https://*.giphy.com/*","https://api.klipy.com/*","https://static.klipy.com/*","https://api.imgur.com/*","https://i.imgur.com/*","https://www.reddit.com/*","https://i.redd.it/*","https://preview.redd.it/*","https://external-preview.redd.it/*"]],
        ["translate", "Google Translate", "Gets the text of the messages you have translated, without names (Auto Translate).", ["https://translate.googleapis.com/*"]],
        ["claude", "Claude", "Gets the messages or pictures you ask about, with your own key (Chat Summary, Image Finder, Media Viewer, GIF Picker).", ["https://api.anthropic.com/*"]],
        ["updates", "Plugin updates", "GitHub, only when you press Check for updates in the plugin store.", ["https://raw.githubusercontent.com/*"]],
    ];
    const LANGS = [["", "Like my computer"], ["en", "English"], ["de", "Deutsch"], ["es", "Español"], ["fr", "Français"], ["it", "Italiano"], ["ja", "日本語"], ["ko", "한국어"], ["nl", "Nederlands"], ["pl", "Polski"], ["pt-BR", "Português (Brasil)"], ["ru", "Русский"], ["tr", "Türkçe"], ["uk", "Українська"], ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"]];
    const best = () => { for (const l of navigator.languages) { const lo = l.toLowerCase(), b = lo.split("-")[0]; if (b === "zh") return /hant|tw|hk|mo/.test(lo) ? "zh-TW" : "zh-CN"; if (b === "pt") return "pt-BR"; if (LANGS.some((x) => x[0] === b)) return b; } return "en"; };
    const kept = (await chrome.storage.local.get("s:agolden-fluxer"))["s:agolden-fluxer"] || {}, code = kept.lang || best();
    let W = {}; if (code !== "en") try { W = app ? await app.words(code) : await (await fetch("lang/" + code + ".json")).json(); } catch (e) { }
    const T = (t) => W[t] || t; document.documentElement.lang = code;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = walk.nextNode())) { const k = n.data.trim(); if (W[k]) n.data = n.data.replace(k, () => W[k]); }
    for (const e of document.querySelectorAll("[aria-label]")) e.setAttribute("aria-label", T(e.getAttribute("aria-label")));
    const say = (t) => { $("say").textContent = T(t); };
    $("ver").textContent = chrome.runtime.getManifest().version;
    for (const [k, name] of LANGS) { const o = el("option", null, k ? name : T(name)); o.value = k; $("lang").appendChild(o); } $("lang").value = kept.lang || "";
    $("lang").onchange = async () => { const c = (await chrome.storage.local.get("s:agolden-fluxer"))["s:agolden-fluxer"] || {}; await chrome.storage.local.set({ "s:agolden-fluxer": Object.assign(c, { lang: $("lang").value }) }); location.reload(); };
    const sw = (label, on, fn) => { const b = el("button", "sw" + (on ? " on" : "")); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(on)); b.setAttribute("aria-label", label); b.appendChild(el("i")); b.onclick = () => fn(!on); return b; };
    async function nets() {
        const box = $("nets"), l = []; for (const [k, name, desc, origins] of NET) { const on = await chrome.permissions.contains({ origins }), d = el("div", "ln"), t = el("div"); d.id = "net-" + k; t.append(el("b", null, T(name)), el("span", "dim", T(desc))); d.append(t, sw(T(name), on, (v) => (v ? chrome.permissions.request({ origins }) : chrome.permissions.remove({ origins })).then(nets, (e) => say(String(e.message || e))))); l.push(d); }
        box.replaceChildren(...l); mark();
    }
    const servers = (p) => chrome.runtime.sendMessage({ agfx: true, kind: "servers", payload: p }).then((r) => { if (r && r.error) throw new Error(r.error); return (r && r.value) || []; });
    async function own(list) {
        $("own").replaceChildren(...(list || await servers({})).map((o) => { const d = el("div", "ln"), t = el("div"); t.append(el("b", null, o)); const b = el("button", "b", T("Remove")); b.onclick = async () => { const l = await servers({ remove: o }); await chrome.permissions.remove({ origins: [o + "/*"] }).catch(() => { }); own(l); }; d.append(t, b); return d; }));
    }
    $("add").onsubmit = async (e) => {
        e.preventDefault(); let o; try { o = new URL($("addr").value.trim()); if (o.protocol !== "https:") throw 0; } catch (x) { return say("The address has to start with https://"); }
        try { if (!await chrome.permissions.request({ origins: [o.origin + "/*"] })) return say("Not added: your browser wasn't allowed to use that address."); own(await servers({ add: o.origin })); $("addr").value = ""; say("Added. Reload that page if it is open."); } catch (x) { say(String(x.message || x)); }
    };
    /* your own plugins: a file is shown first (its name, who made it, its code), and only then added; it starts switched off */
    const plugins = (p) => chrome.runtime.sendMessage({ agfx: true, kind: "own", payload: p }).then((r) => { if (r && r.error) throw new Error(r.error); return r.value; });
    const line = (p) => { const t = el("div"); t.append(el("b", null, p.name + " " + p.v), el("span", "dim", [p.author, p.about, p.size + " KB"].filter(Boolean).join(" · "))); return t; };
    async function mine(list) {
        $("plugs").replaceChildren(...(list || await plugins({})).map((p) => { const d = el("div", "ln"), b = el("button", "b", T("Remove")); b.onclick = async () => { mine(await plugins({ remove: p.id })); say("Removed. Reload Fluxer."); }; d.append(line(p), b); return d; }));
    }
    $("pick").onclick = () => { const f = el("input"); f.type = "file"; f.accept = ".js,text/javascript"; f.onchange = async () => {
        const x = f.files && f.files[0]; if (!x) return; $("ask").textContent = ""; say("");
        try {
            const text = await x.text(), p = await plugins({ look: text }), d = el("details"), b = el("div", "bs"), yes = el("button", "b g", T(p.had ? "Replace" : "Add")), no = el("button", "b", T("Cancel"));
            d.append(el("summary", null, T("See its code")), el("pre", null, text)); no.onclick = () => { $("ask").textContent = ""; };
            yes.onclick = async () => { yes.disabled = true; try { mine(await plugins({ add: text })); $("ask").textContent = ""; say("Added. Reload Fluxer, then switch it on in the aG menu, in the plugin store."); if (!app && !us) { location.hash = "scripts"; mark(); } } catch (e) { yes.disabled = false; say(String(e.message || e)); } };
            b.append(yes, no); $("ask").append(line(p), d, b); yes.focus();
        } catch (e) { say(String(e.message || e)); } }; f.click(); };
    $("ex").onclick = async () => { const u = URL.createObjectURL(new Blob([app ? await app.example() : await (await fetch("example.js")).text()], { type: "text/javascript" })), a = el("a"); a.href = u; a.download = "hello.js"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
    let us = false; try { us = !!(chrome.userScripts && chrome.userScripts.register); } catch (e) { } $("us").textContent = T(us ? "It is switched on now." : "It is switched off now.");
    const mark = () => { document.querySelectorAll(".here").forEach((x) => x.classList.remove("here")); const h = location.hash.slice(1), x = h && $(h); if (x) { x.classList.add("here"); x.scrollIntoView({ block: "center" }); } };
    addEventListener("hashchange", mark); await nets(); await mine(); if (!app) await own(); mark();
})();
