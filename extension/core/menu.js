window.__agFluxer && window.__agFluxer.define("agolden-fluxer", { id: "agolden-fluxer", name: "aGolden for Fluxer", version: "1.2.1" }, function (require, module) {
    "use strict";
    const AG = window.__agFluxer, CAT = {"gif-picker":{"name":"GIF Picker","group":"pics","about":"A bigger GIF picker.","features":["Fluxer's own GIFs, GIPHY, Klipy, Imgur and Reddit, one row per site (GIPHY, Klipy and Imgur with your own free key)","Favourites with folders, as many as you want; back up and restore them","Recently sent, a size slider, a safety rating","Describe the GIF you want (Claude, with your own key)"],"keeps":"Your favourites, folders and what you sent lately","net":["gifs","claude"],"v":"1.0.0","size":74},"media-viewer":{"name":"Media Viewer","group":"pics","about":"Every picture, GIF, video and file of a channel or server in one grid.","features":["Filter by kind, person or words; oldest or newest first","Video controls and keys; avatars and banners full size","Describe a picture to find it (Claude, with your own key)"],"keeps":"Nothing","net":["claude"],"v":"1.0.0","size":67},"agolden-reverse":{"name":"Reverse","group":"pics","about":"A GIF played backwards, or forwards then back.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":42},"petpet":{"name":"PetPet","group":"pics","about":"A petting-hand GIF of someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":39},"tomatomato":{"name":"TomaTomato","group":"pics","about":"Tomatoes thrown at someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":46},"agolden-bonk":{"name":"Bonk","group":"pics","about":"A wooden mallet bonks someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":43},"agolden-slap":{"name":"Slap","group":"pics","about":"A giant backhand slap for someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":48},"agolden-jail":{"name":"Jail","group":"pics","about":"Prison bars slam down over someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":40},"agolden-party":{"name":"Party","group":"pics","about":"Someone's avatar or a picture bounces through every colour with confetti.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":40},"agolden-bubble":{"name":"Speech Bubble","group":"pics","about":"The speech-bubble meme: a see-through bubble cut out of a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":40},"agolden-triggered":{"name":"Triggered","group":"pics","about":"Someone's avatar or a picture shakes over a red TRIGGERED bar.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":40},"agolden-spin":{"name":"Spin","group":"pics","about":"Someone's avatar or a picture, cut round, spins in a loop.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":40},"agolden-wanted":{"name":"Wanted","group":"pics","about":"An old wanted poster with someone's avatar or a picture.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send","You pick the reward"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":41},"agolden-rip":{"name":"RIP","group":"pics","about":"Someone's avatar or a picture on a gravestone.","features":["From a person, a message with a picture, a file or a link","Made on your computer; it lands in the message box, ready to send"],"keeps":"Nothing","fun":1,"v":"1.0.0","size":41},"agolden-emoji":{"name":"Emoji","group":"emoji","about":"Every server's emoji in one picker.","features":["Every server on one rail, favourites with folders, used lately","Search over all your servers","Add an emoji to a server you manage, with a name check and the slots left"],"keeps":"Your favourites and folders","v":"1.0.0","size":35},"agolden-stickers":{"name":"Stickers","group":"emoji","about":"Every server's stickers in one picker.","features":["Favourites with folders, search over all your servers","Add a sticker to a server you manage"],"keeps":"Your favourites and folders","v":"1.0.0","size":35},"emoji-downloader":{"name":"Emoji Downloader","group":"emoji","about":"Save a server's emoji and stickers.","features":["Right-click an emoji, a reaction or a sticker to save it","A whole server as one zip"],"keeps":"Nothing","v":"1.0.0","size":31},"chat-summary":{"name":"Chat Summary","group":"chat","about":"Claude sums up the chat since your last message.","features":["Only you see it","From a message to now, in parts, or the last hours","The messages it reads go to Claude with your own key"],"keeps":"Your last summaries' cost","net":["claude"],"v":"1.0.0","size":31},"image-finder":{"name":"Image Finder","group":"chat","about":"Describe a picture and Claude finds it in the channel.","features":["Links to the messages it found","Small copies of the channel's pictures go to Claude with your own key"],"keeps":"Nothing","net":["claude"],"v":"1.0.0","size":17},"auto-translate":{"name":"Auto Translate","group":"chat","about":"Messages in other languages, translated under them.","features":["A person, a channel, or everything","Your own messages in someone's language before you send them","The message's text goes to Google Translate, no names"],"keeps":"Who and what you chose to translate","net":["translate"],"v":"1.0.1","size":43},"agolden-messages":{"name":"Messages","group":"chat","about":"Deleted and edited messages stay readable, for you only.","features":["Deleted messages marked in the chat and in a list you can search","What an edited message said before; right-click to dismiss it","Links to posts are rewritten so their videos play","Not in the channels, servers or for the people you leave out"],"keeps":"Deleted and edited messages, and their pictures if you want","v":"1.0.0","size":34},"agolden-people":{"name":"People","group":"people","about":"Role colours, who reacted, member count, time zones.","features":["Role colours on mentions, in voice channels and the reactions list","Small avatars of who reacted on each reaction","When you first saw someone, and the names they had","Someone's own time next to their messages"],"keeps":"When you first saw someone, their old names, time zones you set","v":"1.0.0","size":38},"agolden-voice":{"name":"Voice","group":"people","about":"Who is in your voice channel, and buttons for it.","features":["Move, mute, deafen or disconnect people where you may","Move or mute everyone at once","Fake deafen, Don't move me","A log of who came and went, until you close Fluxer"],"keeps":"Nothing","v":"1.0.0","size":32},"agolden-privacy":{"name":"Privacy","group":"people","about":"Silent typing, clean links, clean pictures.","features":["Others don't see “is typing…”","Tracking bits are taken out of links you send","Location, camera and dates are taken out of pictures before they upload; random file names"],"keeps":"Nothing","v":"1.0.0","size":23},"agolden-audit":{"name":"Audit Log","group":"people","about":"A server's audit log you can read, search and export.","features":["Who did what, when and why, with before and after","Filter by person, kind and date; save it as a file","Only on servers where you may see it"],"keeps":"Nothing","v":"1.0.0","size":23},"agolden-menus":{"name":"Menus","group":"app","about":"Hide, fold or rename right-click options.","features":["Each line: Show, In More, Hidden, or your own name","Per menu: person, message, channel, server"],"keeps":"The options you chose","v":"1.0.0","size":17}}, GROUPS = {"pics":"Pictures and GIFs","emoji":"Emoji and stickers","chat":"Chat","people":"People and voice","app":"Fluxer itself","own":"Your own plugins"};
    const NET = { gifs: "GIF sites: GIPHY, Klipy, Imgur, Reddit", translate: "Google Translate", claude: "Claude, with your own key" };
    const SITE = "https://github.com/SirGoldenTaco/agoldenforfluxer-public";
    const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    const svg = (d, s) => '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
    const ICON = svg('<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M12 12 4 7M12 12l8-5M12 12v9"/>');
    const btn = (text, fn, gold) => { const b = el("button", "hb" + (gold ? " on" : ""), text); b.type = "button"; b.onclick = fn; return b; };
    const row = (...x) => { const r = el("div", "qk"); r.append(...x.filter(Boolean)); return r; };
    const sw = (label, on, fn) => { const b = el("button", "sw" + (on ? " on" : "")); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!on)); b.setAttribute("aria-label", label); b.appendChild(el("i")); b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); fn(b.getAttribute("aria-checked") !== "true"); }; return b; };
    const newer = (a, b) => { const x = String(a || 0).split("."), y = String(b || 0).split("."); for (let i = 0; i < 4; i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d > 0; } return false; };

    const LANGS = [["en", "English"], ["de", "Deutsch"], ["es", "Español"], ["fr", "Français"], ["it", "Italiano"], ["ja", "日本語"], ["ko", "한국어"], ["nl", "Nederlands"], ["pl", "Polski"], ["pt-BR", "Português (Brasil)"], ["ru", "Русский"], ["tr", "Türkçe"], ["uk", "Українська"], ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"]];
    let WORDS = {}, SHAPES = [];
    const best = () => { for (const l of navigator.languages || [navigator.language]) { const lo = String(l).toLowerCase(), b = lo.split("-")[0]; if (b === "zh") return /hant|tw|hk|mo/.test(lo) ? "zh-TW" : "zh-CN"; if (b === "pt") return "pt-BR"; const h = LANGS.find((x) => x[0] === b); if (h) return h[0]; } return "en"; };
    const tr = (t) => {
        const k = t.trim(); if (!k || k.length > 400) return t; let v = Object.prototype.hasOwnProperty.call(WORDS, k) ? WORDS[k] : "";
        if (!v && WORDS[k + "."]) v = WORDS[k + "."].replace(/[.。]$/, "");
        if (!v) for (const [re, to] of SHAPES) { const m = re.exec(k); if (m) { v = to.replace(/\{(\d)\}/g, (a, n) => (m[n] == null ? "" : m[n])); break; } }
        if (!v) { const m = /^([^\p{L}\p{N}]{1,3}\s)(.+)$/u.exec(k), w = m && tr(m[2]); if (w && w !== m[2]) v = m[1] + w; }
        return v ? t.replace(k, () => v) : t;
    };
    const OURS = "#aghub, .agcb-menu, .agcb, #agfx-toasts, #agfx-local";
    function translate(root) {
        if (!root || !Object.keys(WORDS).length) return;
        const text = (n) => { const p = n.parentElement; if (!p || p.closest(".feed, input, textarea, pre")) return; const v = tr(n.data); if (v !== n.data) n.data = v; };
        if (root.nodeType === 3) return text(root); if (root.nodeType !== 1) return;
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) text(n);
        for (const e of [root, ...root.querySelectorAll("[placeholder],[title],[aria-label]")]) for (const a of ["placeholder", "title", "aria-label"]) { const t = e.getAttribute && e.getAttribute(a); if (t) { const v = tr(t); if (v !== t) e.setAttribute(a, v); } }
    }
    async function language(ctx) {
        const want = ctx.settings.get("lang") || best(); WORDS = {}; SHAPES = []; if (want === "en") return;
        try { WORDS = JSON.parse(await ctx.native.call("lang", want)) || {}; } catch (e) { WORDS = {}; }
        for (const p of Object.values(CAT)) delete WORDS[p.name];
        SHAPES = Object.entries(WORDS).filter(([k]) => /\{[1n]\}/.test(k)).map(([k, v]) => [new RegExp("^" + k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("{n}", "(\\d+)").replace("{1}", "(.+?)") + "$"), v.replace(/\{[1n]\}/, "{1}")]);
    }

    module.exports = {
        settings: { lang: { type: "string", default: "", hidden: true } },
        start(ctx) {
            const S = ctx.settings, N = (f, ...a) => ctx.native.call(f, ...a), toast = (m, bad) => ctx.toast(m, bad ? { type: "failure" } : undefined), fail = (e) => toast(String((e && e.message) || e), true);
            const redraw = () => { if (document.getElementById("aghub") && window.agHub) window.agHub.open(view === "store" ? "store" : "agolden-fluxer"); };
            let view = "store", screen = "start";
            const go = (s) => { screen = s; window.agHub.open("agolden-fluxer"); };

            const added = (id) => AG.isEnabled(id) || !!(S.get("added") || {})[id];
            const setAdded = (id, on) => { const a = Object.assign({}, S.get("added")); if (on) a[id] = 1; else delete a[id]; S.set("added", a); AG.setEnabled(id, on); };
            AG.added = added;
            const net = { list: null, got: {}, at: 0, busy: false }; let own = [], atStart = {}; const owns = () => N("own").then((l) => { own = l || []; return N("got"); }).then((g) => { net.got = g || {}; }); owns().then(() => { atStart = Object.assign({}, net.got); }).catch(() => { });
            const back = () => { const was = JSON.stringify([own, net.got]); owns().then(() => { if (JSON.stringify([own, net.got]) !== was && document.getElementById("aghub")) redraw(); }).catch(() => { }); }; window.addEventListener("focus", back); ctx.onDispose(() => window.removeEventListener("focus", back));
            const broken = (p) => !!p.own && !!atStart[p.id] && atStart[p.id] === p.v && !AG.defs.has(p.id), failed = (id) => (AG.errors.filter((e) => e[0] === id).pop() || [])[1];
            const mineV = (id) => (AG.defs.get(id) && AG.defs.get(id).manifest.version) || "";
            const rows = () => { const o = Object.entries(CAT).map(([id, c]) => Object.assign({ id }, c)); for (const p of (net.list && net.list.plugins) || []) if (!CAT[p.id]) o.push(Object.assign({ from: 1, group: "app", features: [], net: [], keeps: "" }, p)); for (const p of own) o.push(Object.assign({ features: [], net: [], keeps: "" }, p, { own: 1, group: "own" })); return o; };
            const update = (id) => { const p = net.list && net.list.plugins.find((x) => x.id === id); return p && mineV(id) && newer(p.v, mineV(id)) && !(net.got[id] && !newer(p.v, net.got[id])) ? p.v : ""; };
            const waits = (id) => !!net.got[id] && newer(net.got[id], mineV(id) || "0");

            let q = "", tab = "all", sel = "", over = false;
            async function look() { net.busy = true; redraw(); try { net.list = await N("list"); net.at = Date.now(); } catch (e) { fail(e); } net.busy = false; redraw(); }
            async function take(p) { toast("Getting " + p.name + "…"); try { net.got[p.id] = await N("take", p.id); if (!added(p.id)) { const a = Object.assign({}, S.get("added")); a[p.id] = 1; S.set("added", a); AG.setEnabled(p.id, true); } toast("Ready: reload Fluxer to use it."); } catch (e) { fail(e); } redraw(); }
            const add = (p) => { if (p.from && !AG.defs.has(p.id)) return take(p); setAdded(p.id, true); sel = p.id; setTimeout(() => { redraw(); window.dispatchEvent(new Event("agactions")); }, 60); };
            function state(p, big) {
                if (broken(p)) return el("span", "note", "It has a mistake");
                if (waits(p.id)) return btn("Reload Fluxer", () => location.reload(), true);
                if (update(p.id)) return btn("Update", (e) => { e.stopPropagation(); take(p); }, true);
                if (!added(p.id)) { const b = btn("Add", (e) => { e.stopPropagation(); add(p); }, big); b.setAttribute("aria-label", "Add " + p.name); return b; }
                return sw(p.name, AG.isEnabled(p.id), (v) => { AG.setEnabled(p.id, v); setTimeout(() => { redraw(); window.dispatchEvent(new Event("agactions")); }, 60); });
            }
            function line(p) {
                const d = el("div", "ln go pl" + (sel === p.id ? " cur" : "")), i = el("span", "ti"), t = el("div", "lt"); i.innerHTML = (window.agIcons || {})[p.id] || ICON; t.append(el("b", null, p.name), el("small", null, p.about)); d.append(i, t, state(p)); d.dataset.store = p.id;
                d.tabIndex = 0; d.setAttribute("role", "button"); d.onclick = () => { sel = p.id; over = true; redraw(); }; d.onkeydown = (e) => { if (e.key === "Enter" && e.target === d) d.onclick(); }; return d;
            }
            const kv = (k, v) => { const d = el("div", "ln"), t = el("div", "lt"); t.append(el("small", null, k)); for (const x of [].concat(v)) { const b = el("span", null, x); b.style.display = "block"; t.appendChild(b); } d.appendChild(t); return d; };
            function code(p) {
                const d = el("div"), b = btn("See its code", () => { const was = d.querySelector("pre"); if (was) return was.remove(); N("code", p.id).then((c) => { const t = el("pre", "feed", c); t.tabIndex = 0; t.style.cssText = "margin:8px 0 0;max-height:320px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;font:12px/1.45 ui-monospace,Consolas,monospace;border:1px solid var(--agc-line,#262626);border-radius:7px;padding:8px"; d.appendChild(t); }).catch(fail); });
                d.appendChild(row(b)); return d;
            }
            function details(p, back) {
                const d = el("div", "det"), h = el("div", "ct"), i = el("span", "ti"); i.innerHTML = (window.agIcons || {})[p.id] || ICON; if (back) d.appendChild(row(btn("← All plugins", () => { over = false; redraw(); })));
                h.append(i, el("b", null, p.name), state(p, true)); d.append(h, el("div", "about", p.about));
                if (p.features && p.features.length) { const u = el("ul"); u.style.cssText = "margin:0;padding-inline-start:18px;list-style:disc;font-size:13px;line-height:1.5"; for (const f of p.features) u.appendChild(el("li", null, f)); d.appendChild(u); }
                if (added(p.id)) { d.appendChild(el("div", "note", "Its options start switched off: switch on what you want.")); const r = row(); if (AG.running.has(p.id)) { if ((window.agPrefs || {})[p.id]) r.appendChild(btn("Its settings", () => window.agHub.open("set:" + p.id), true)); r.appendChild(btn("Open", () => window.agHub.open(p.id))); } r.appendChild(btn("Remove", () => { if (net.got[p.id]) { N("drop", p.id).catch(() => { }); delete net.got[p.id]; } setAdded(p.id, false); setTimeout(redraw, 60); })); d.appendChild(r); }
                if (p.own) {
                    const m = failed(p.id); d.append(...[broken(p) ? kv("It didn't load", "There is a mistake in its code. Press F12 in a browser to see where.") : m ? kv("It didn't start", m.slice(0, 600)) : null, kv("Your own plugin", "You added this file. What it does and where it goes online is up to whoever wrote it."), p.author ? kv("Made by", p.author) : null, kv("Version", p.v + " · " + p.size + " KB")].filter(Boolean), row(btn("Add, replace or remove…", () => N("openPage", "mine").catch(fail))), code(p));
                    return d;
                }
                d.append(kv("Goes online", (p.net || []).length ? p.net.map((n) => NET[n] || n).concat("Each is switched off until you allow it.") : "Nowhere"), kv("Keeps on this computer", p.keeps || "Nothing"), kv("Version", p.v + (p.size ? " · " + p.size + " KB" : "") + (update(p.id) ? " · you have " + mineV(p.id) : "")));
                if (p.new) d.appendChild(kv("What's new", p.new));
                d.appendChild(code(p)); return d;
            }
            function store(box) {
                view = "store"; const all = rows(), ups = all.filter((p) => update(p.id) || waits(p.id)), mine = all.filter((p) => added(p.id)), big = box.clientWidth >= 640;
                const top = el("div", "qk"); top.style.alignItems = "center";
                const s = el("input", "agcb-q"); s.type = "search"; s.placeholder = "Search the plugins"; s.value = q; s.style.cssText = "flex:1 1 180px"; s.oninput = () => { q = s.value; over = false; redraw(); const n = document.querySelector("#aghub .agcb-q"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
                const seg = el("span", "seg"); for (const [k, n] of [["all", "All " + all.length], ["added", "Added " + mine.length], ["updates", "Updates " + ups.length]]) { const b = el("button", k === tab ? "on" : "", n); b.type = "button"; b.onclick = () => { tab = k; over = false; redraw(); }; seg.appendChild(b); }
                top.append(s, seg, btn("Your own plugins…", () => N("openPage", "mine").catch(fail))); box.appendChild(top);
                const t = q.trim().toLowerCase(), list = (tab === "added" ? mine : tab === "updates" ? ups : all).filter((p) => !t || (p.name + " " + p.about + " " + tr(p.about) + " " + (p.features || []).join(" ")).toLowerCase().includes(t));
                if (big && !list.some((p) => p.id === sel)) sel = list.length ? list[0].id : "";
                const cur = all.find((p) => p.id === sel);
                if (!big && over && cur) { box.appendChild(details(cur, true)); return; }
                const g = el("div"); g.style.cssText = big ? "display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,320px);gap:14px;align-items:start" : ""; const l = el("div"); g.appendChild(l); box.appendChild(g);
                for (const [k, n] of Object.entries(GROUPS)) { const x = list.filter((p) => (GROUPS[p.group] ? p.group : "app") === k); if (!x.length) continue; const h = el("h6", null, n); h.style.cssText = "margin:8px 0 4px"; l.appendChild(h); for (const p of x) l.appendChild(line(p)); }
                if (!list.length) l.appendChild(el("div", "note", tab === "updates" ? (net.at ? "Everything is up to date." : "Press Check for updates to look.") : tab === "added" && !t ? "Nothing added yet." : "Nothing matches."));
                if (big && cur) { const d = details(cur); d.style.cssText = "position:sticky;top:0"; g.appendChild(d); }
                const f = el("div", "qk"); f.style.alignItems = "center"; const c = btn(net.busy ? "Checking…" : "Check for updates", look); c.disabled = net.busy; f.append(c, el("span", "note", net.at ? "Checked " + new Date(net.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : "Looks only when you press it."));
                if (net.list && net.list.extension && newer(net.list.extension, AG.version)) f.append(btn("aGolden for Fluxer " + net.list.extension + " is out", () => window.open(SITE + "/releases", "_blank", "noopener"), true));
                box.append(f, el("div", "note", "These plugins came with aGolden for Fluxer: adding one needs no internet. A newer one is used only if it is exactly the file in the store's list. Nothing is sent to the maker."));
            }

            function start(box) {
                S.set("welcomed", true); box.appendChild(el("div", "about", "Everything is off. Switch on what you want; you can change it any time."));
                const list = el("div"); box.appendChild(list);
                for (const [k, n] of Object.entries(GROUPS)) { const ps = rows().filter((p) => p.group === k && AG.defs.has(p.id)); if (!ps.length) continue; const on = ps.every((p) => added(p.id)), d = el("div", "ln"), t = el("div", "lt"); t.append(el("b", null, n)); const sm = el("small"); ps.filter((p) => !p.fun).forEach((p, i) => { if (i) sm.append(", "); sm.append(p.name); }); const fn = ps.filter((p) => p.fun).length; if (fn) { if (sm.childNodes.length) sm.append(", "); sm.append(el("span", null, "Fun GIFs")); } t.append(sm); d.append(t, sw(n, on, (v) => { for (const p of ps) setAdded(p.id, v); setTimeout(() => { redraw(); window.dispatchEvent(new Event("agactions")); }, 80); })); list.appendChild(d); }
                box.append(el("div", "note", "A plugin you add starts with its options switched off. Nothing goes online until you allow it, site by site."), row(btn("Later", () => window.agHub.close()), btn("Choose one by one", () => { tab = "all"; window.agHub.open("store"); }, true)));
            }
            function key(box) {
                box.appendChild(el("div", "about", "Your own Claude key, for every plugin that asks Claude. It is kept on this computer and goes to Claude only; Fluxer's page never sees it."));
                const c = el("div", "cf"), l = el("label"), i = el("input"), n = el("small", null, "…"); l.append(el("span", null, "Claude key"), i, n); i.type = "password"; i.placeholder = "sk-ant-…"; i.autocomplete = "off"; c.appendChild(l);
                const show = () => N("hasSharedKey").then((h) => { n.textContent = h ? "A key is saved. Save an empty box to remove it." : "No key saved. You make one at console.anthropic.com; Anthropic charges you for what you use."; }).catch(fail);
                const net1 = el("div", "note"); N("net").then((o) => { if (!o.claude) net1.append(el("span", null, "Claude is switched off."), " ", btn("Where it may go online…", () => N("openPage", "net-claude").catch(fail))); }).catch(() => { });
                c.append(row(btn("Save", () => N("setSharedKey", i.value).then(() => { i.value = ""; show(); toast("Saved."); }).catch(fail), true)), net1); box.appendChild(c); show();
            }
            AG.openKey = () => { try { go("key"); } catch (e) { } };
            function langs(box) {
                const c = el("div", "qk"), now = S.get("lang") || ""; const pick = (v) => { S.set("lang", v); language(ctx).then(() => window.agHub.open("settings")); };
                c.appendChild(btn("Like my computer", () => pick(""), !now)); for (const [k, n] of LANGS) c.appendChild(btn(n, () => pick(k), now === k));
                box.append(c, el("div", "note", "The menu, the store and the settings page. The plugins' own screens are in English for now."));
            }
            const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
            function backup(box) {
                box.appendChild(el("div", "about", "Every plugin's settings and what they keep (favourites, folders, lists) in one file, saved to your Downloads. Keys aren't in it; a restore keeps the ones saved here."));
                const ask = el("div"), b = btn("Back up…", async () => {
                    b.disabled = true; try { const r = await N("make", AG.version), u = URL.createObjectURL(new Blob([r.text], { type: "application/json" })), a = el("a"); a.href = u; a.download = r.file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast("Backed up (" + kb(r.size) + ")."); } catch (e) { fail(e); } b.disabled = false;
                }, true);
                const r = btn("Restore…", () => { const f = el("input"); f.type = "file"; f.accept = ".json,application/json"; f.onchange = async () => {
                    const x = f.files && f.files[0]; if (!x) return; ask.textContent = "";
                    try { if (x.size > 200 * 1048576) throw new Error("That file is too big for a backup."); const text = await x.text(), info = await N("peek", text);
                        const yes = btn("Restore", async () => { yes.disabled = true; AG.holding = true; try { await N("restore", text); toast("Restored: Fluxer reloads."); setTimeout(() => location.reload(), 800); } catch (e) { AG.holding = false; yes.disabled = false; fail(e); } }, true);
                        ask.append(el("div", "note", "Restore the backup from " + new Date(info.made).toLocaleString() + "?"), el("div", "note", "Your plugins' settings and what they keep are replaced by the backup's; your keys stay. Fluxer reloads."), row(yes, btn("Cancel", () => { ask.textContent = ""; }))); } catch (e) { fail(e); } }; f.click(); });
                box.append(row(b, r), ask);
            }
            function forget(box) {
                box.append(el("div", "about", "This removes every plugin's settings, your favourites and folders, the kept messages, your own plugins, your keys and your own servers. It can't be undone; back up first if you may want them."),
                    row(btn("Forget everything", async () => { AG.holding = true; try { await N("forgetAll"); location.reload(); } catch (e) { AG.holding = false; fail(e); } }), btn("Back up first", () => go("backup"), true), btn("Cancel", () => window.agHub.open("settings"))));
            }
            const SCREENS = { start, key, lang: langs, backup, forget }, TITLE = { start: "First steps", key: "One Claude key for all plugins", lang: "Language", backup: "Back up and restore", forget: "Forget everything" };

            window.agActions = window.agActions || {};
            window.agActions["agolden-fluxer"] = { name: "aGolden for Fluxer", icon: ICON, settingsName: "-", summary: () => "Version " + AG.version,
                now: () => { const n = rows().filter((p) => update(p.id) || waits(p.id)); return n.length ? { title: n[0].name + " " + (update(n[0].id) || net.got[n[0].id]) + " is ready", sub: n[0].new || "", buttons: [["Show", () => { tab = "updates"; window.agHub.open("store"); }]] } : null; },
                tab: { render(box) { view = "own"; box.appendChild(el("h6", null, TITLE[screen])); SCREENS[screen](box); } } };
            window.agPages = (window.agPages || []).concat({ id: "store", name: "Plugin store", render: store });
            const rowsS = [
                { group: "AI and internet", first: true, label: "One Claude key for all plugins", desc: "Your own key; kept on this computer", open: () => go("key") },
                { group: "AI and internet", first: true, label: "Where it may go online", desc: "GIF sites, Google Translate, Claude, plugin updates: each switched off until you allow it", open: () => N("openPage", "net").catch(fail) },
                location.protocol === "fluxer-app:" ? null : { group: "Where it works", label: "fluxer.com and your own Fluxer server", desc: "You add your own server's address; your browser asks first", open: () => N("openPage", "servers").catch(fail) },
                { group: "Looks", label: "Language", desc: () => (LANGS.find((l) => l[0] === S.get("lang")) || ["", "Like my computer"])[1], open: () => go("lang") },
                { group: "Copies and updates", label: "Back up and restore", desc: "Every plugin's settings and what they keep, in one file", open: () => go("backup") },
                { group: "Copies and updates", label: "Your own plugins", desc: "Add a plugin you wrote, or a file from someone you trust", open: () => N("openPage", "mine").catch(fail) },
                { group: "Copies and updates", label: "Updates of your plugins", desc: "In the plugin store; it looks only when you press the button", open: () => { tab = "updates"; window.agHub.open("store"); } },
                location.protocol === "fluxer-app:" && /^Win/.test(navigator.platform) ? { group: "Copies and updates", label: "Put the plugins back after a Fluxer update", desc: "When Fluxer closes to update itself, a small waiting file puts them back", get: () => !!S.get("putBack"), set: (v) => S.set("putBack", v) } : null,
                { group: "How they do", label: "Plugins running", desc: () => { const n = AG.running.size - 2; return n + (AG.errors.length ? " · " + AG.errors.length + " didn't start: " + [...new Set(AG.errors.map((e) => e[0]))].join(", ") : ", no errors"); }, open: () => { tab = "added"; window.agHub.open("store"); } },
                { group: "Suggest or report a bug", label: "Suggest an idea", desc: "Opens its page on GitHub in your browser. You write and send it there; nothing is sent by itself.", open: () => window.open(SITE + "/issues/new?template=idea.yml", "_blank", "noopener") },
                { group: "Suggest or report a bug", label: "Report a bug", desc: "Its version is filled in. What you post there is public, and it needs a free GitHub account.", open: () => window.open(SITE + "/issues/new?template=bug.yml&version=" + encodeURIComponent(AG.version), "_blank", "noopener") },
                { group: "Danger zone", label: "Forget everything", desc: "Settings, favourites, kept messages and keys", open: () => go("forget") },
            ].filter(Boolean);
            window.agSettings = (window.agSettings || []).concat(rowsS);
            const seen = new MutationObserver((l) => { for (const m of l) { if (m.type === "attributes") continue; for (const n of m.addedNodes) { const p = n.nodeType === 1 ? n : n.parentElement; if (p && p.closest(OURS)) translate(n); else if (n.nodeType === 1 && n.querySelector) for (const x of n.querySelectorAll(OURS)) translate(x); } } });
            seen.observe(document.body, { childList: true, subtree: true });
            language(ctx).then(() => { document.querySelectorAll(OURS).forEach(translate); });
            if (!S.get("welcomed")) { let n = 0; const t = setInterval(() => { if (++n > 60) return clearInterval(t); if (window.agHub && document.querySelector(".agcb")) { clearInterval(t); go("start"); } }, 1000); ctx.onDispose(() => clearInterval(t)); }
            window.dispatchEvent(new Event("agactions"));
            ctx.onDispose(() => { seen.disconnect(); if (window.agActions) delete window.agActions["agolden-fluxer"]; window.agPages = (window.agPages || []).filter((p) => p.id !== "store"); window.agSettings = (window.agSettings || []).filter((r) => !rowsS.includes(r)); window.dispatchEvent(new Event("agactions")); });
        },
        stop() { },
    };
});
