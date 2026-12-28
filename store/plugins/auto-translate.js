window.__agFluxer && window.__agFluxer.define("auto-translate", {"id":"auto-translate","name":"Auto Translate","version":"1.0.0","description":"Messages in other languages, translated under them."}, function (require, module, exports, indexedDB) {
"use strict";
function agWait(id, ctx, go) {
    const W = window, ok = () => { try { return !!require("@agolden/api").getWreq(); } catch (e) { return true; } };
    const good = () => { (W.agAlive = W.agAlive || {})[id] = Date.now(); try { ctx.onDispose && ctx.onDispose(() => { if (W.agAlive) delete W.agAlive[id]; }); } catch (e) { } };
    const bad = (e) => { const m = String((e && e.stack) || e).slice(0, 1500); (W.agBootErrs = W.agBootErrs || []).push([id, m, Date.now()]);  };
    const run = () => { let r; try { r = go(); } catch (e) { bad(e); throw e; } if (r && typeof r.then === "function") return r.then((v) => { good(); return v; }, (e) => { bad(e); throw e; }); good(); return r; };
    if (ok()) return run();
    let dead = false; try { ctx.onDispose && ctx.onDispose(() => { dead = true; }); } catch (e) { }
    return new Promise((res, rej) => { const t0 = Date.now(), tick = () => { if (dead) return res(); if (ok()) { try { res(run()); } catch (e) { rej(e); } return; } if (Date.now() - t0 > 60000) { const e = new Error("Fluxer's code wasn't ready after 60 s"); bad(e); return rej(e); } setTimeout(tick, 50); }; tick(); });
}
const { definePlugin, getStore, filters, React, Menu } = require("@agolden/api");

const LANGS = [["en", "English"], ["fr", "Français"], ["es", "Español"], ["de", "Deutsch"], ["pt", "Português"], ["it", "Italiano"], ["nl", "Nederlands"],
    ["pl", "Polski"], ["ru", "Русский"], ["uk", "Українська"], ["tr", "Türkçe"], ["ar", "العربية"], ["hi", "हिन्दी"], ["ja", "日本語"], ["ko", "한국어"],
    ["zh-CN", "中文 (简体)"], ["zh-TW", "中文 (繁體)"], ["sv", "Svenska"], ["no", "Norsk"], ["da", "Dansk"], ["fi", "Suomi"], ["cs", "Čeština"],
    ["el", "Ελληνικά"], ["he", "עברית"], ["id", "Bahasa Indonesia"], ["vi", "Tiếng Việt"], ["th", "ไทย"], ["ro", "Română"], ["hu", "Magyar"]];
const ALL = ("af sq am ar hy az eu be bn bs bg ca ceb ny zh-CN zh-TW co hr cs da nl en eo et fil fi fr fy gl ka de el gu ht ha haw he hi hmn hu is ig id ga it ja jv kn kk km rw ko ku ky lo la lv lt lb mk mg ms ml mt mi mr mn my ne no or ps fa pl pt pa ro ru sm gd sr st sn sd si sk sl so es su sw sv tg ta tt te th tr tk uk ur ug uz vi cy xh yi yo zu").split(" ");
const dn = (loc, code) => { try { const n = new Intl.DisplayNames([loc], { type: "language" }).of(code); return n && n !== code ? n : ""; } catch (e) { return ""; } };
const own = (code) => { const n = dn(code, code) || dn("en", code) || code; return n.charAt(0).toLocaleUpperCase(code) + n.slice(1); };
const english = (code) => dn("en", code) || code;
const both = (code, label) => { const o = label || own(code), e = english(code); return o.toLowerCase() === e.toLowerCase() ? o : o + " (" + e + ")"; };
const NAME = (code) => { try { return new Intl.DisplayNames([target()], { type: "language" }).of(code) || code; } catch { return code; } };

const settings = {
    enabled: { type: "boolean", label: "Translate incoming messages automatically", description: "Off: nothing is translated by itself (people you set a language for in their right-click menu still are). Off at first: right-click a person to pick whose messages get translated", default: false },
    target: { type: "select", label: "Translate into", description: "Your language: messages in any other language are translated into it", default: "en",
        options: LANGS.map(([value, label]) => ({ value, label })) },
    style: { type: "select", label: "Show the translation", default: "below", options: [
        { value: "below", label: "Under the message (the original stays)" },
        { value: "replace", label: "In place of the message, with Show original under it" },
    ] },
    skip: { type: "string", label: "Never translate from", description: "Languages you read too, as codes separated by commas (for example: fr, es)", default: "", placeholder: "fr, es" },
    minLength: { type: "number", label: "Shortest message to translate", description: "Letters; shorter ones (lol, ok, gg) are left alone", default: 4, min: 1, max: 40, step: 1 },
    own: { type: "boolean", label: "Translate my own messages too", description: "Off: your messages are never sent for translation", default: false },
};
let target = () => "en";

const CSS = `
.agtr{margin:2px 0 2px;padding:3px 0 3px 10px;border-left:2px solid var(--brand-500,#5865f2);color:var(--text-normal,#dbdee1);font-size:0.9375rem;line-height:1.375rem;white-space:pre-wrap;word-wrap:break-word;cursor:pointer}
.agtr .agtr-from{display:block;font-size:11px;font-weight:600;color:var(--text-muted,#949ba4);letter-spacing:.02em;margin-bottom:1px;user-select:none}
.agtr.agtr-off .agtr-text{display:none}
.agtr.agtr-err{border-left-color:var(--status-danger,#da373c)}
.agtr.agtr-in{margin:0;padding:0;border-left:0;cursor:default}
.agtr.agtr-in .agtr-text{display:block}
.agtr.agtr-in .agtr-from{display:inline-block;margin:2px 0 0;cursor:pointer}
.agtr.agtr-in .agtr-from:hover{color:var(--text-normal,#dbdee1);text-decoration:underline}
.agtr-orig{margin:4px 0 2px;padding:3px 0 3px 10px;border-left:2px solid var(--background-modifier-accent,#4e5058);color:var(--text-muted,#949ba4)}
.agtr-orig[hidden]{display:none}
.agtr-orig [id]{}
[data-agtr-hidden]{display:none!important}
.agtr-pick{position:fixed;z-index:10000;width:340px;max-width:calc(100vw - 24px);background:var(--background-floating,#111214);border:1px solid rgba(227,179,65,.55);border-radius:4px;box-shadow:0 8px 24px rgba(0,0,0,.5);color:var(--text-normal,#dbdee1);font-size:14px;display:flex;flex-direction:column;max-height:min(460px,calc(100vh - 24px))}
.agtr-pick-head{display:flex;align-items:center;gap:8px;padding:10px 10px 6px;font-weight:700;color:#e3b341}
.agtr-pick-head span{flex:1}
.agtr-pick button{font:inherit;cursor:pointer;border-radius:3px}
.agtr-pick-x{background:transparent;border:0;color:var(--interactive-normal,#b5bac1);font-size:16px;padding:0 4px}
.agtr-pick-src{margin:0 10px 6px;padding:6px 8px;border-left:2px solid var(--background-modifier-accent,#3f4147);color:var(--text-muted,#949ba4);max-height:72px;overflow:auto;white-space:pre-wrap;word-wrap:break-word;font-size:13px}
.agtr-pick input{margin:0 10px 6px;padding:7px 9px;border-radius:3px;border:1px solid var(--background-modifier-accent,#3f4147);background:var(--input-background,#1e1f22);color:var(--text-normal,#dbdee1);font:inherit;outline:none}
.agtr-pick input:focus{border-color:#e3b341}
.agtr-pick-list{overflow-y:auto;padding:0 6px 8px;scrollbar-width:thin;scrollbar-color:rgba(227,179,65,.55) transparent}
.agtr-pick-list::-webkit-scrollbar{width:8px}.agtr-pick-list::-webkit-scrollbar-thumb{background:rgba(227,179,65,.45);border-radius:2px}
.agtr-pick-sec{padding:6px 6px 2px;font-size:11px;font-weight:700;text-transform:uppercase;color:var(--text-muted,#949ba4)}
.agtr-pick-item{display:block;width:100%;text-align:left;background:transparent;border:0;color:inherit;padding:6px 8px}
.agtr-pick-item.on,.agtr-pick-item:hover{background:rgba(227,179,65,.14);color:#f2f3f5}
.agtr-pick-item small{color:var(--text-muted,#949ba4);margin-left:6px}
.agtr-pick-out{margin:0 10px 8px;padding:8px 10px;border-left:2px solid #e3b341;background:rgba(227,179,65,.06);white-space:pre-wrap;word-wrap:break-word;overflow:auto;max-height:220px;user-select:text}
.agtr-pick-row{display:flex;gap:6px;padding:0 10px 10px}
.agtr-pick-row button{flex:1;padding:6px 8px;border:1px solid rgba(227,179,65,.55);background:rgba(227,179,65,.12);color:#e3b341;font-weight:600}
.agtr-pick-empty{padding:8px;color:var(--text-muted,#949ba4)}`;

const COMMON = {
    en: "the a an and or but is are was were be been i you he she it we they me my your his her our their this that these those to of in on at for with from by not no yes do does did have has had will would can could should what who how why when where there here just so if lol im its dont cant thats",
    fr: "le la les un une des et ou mais est sont était je tu il elle on nous vous ils elles me mon ton son ma ta sa mes tes ses ce cette ces de du au aux en dans pour avec sur par pas oui non que qui quoi comment pourquoi quand où c'est j'ai ça",
};
const COMMON_SET = {};
for (const k in COMMON) COMMON_SET[k] = new Set(COMMON[k].split(" "));
function looksLike(lang, text) {
    const set = COMMON_SET[lang.split("-")[0]]; if (!set) return false;
    const words = text.toLowerCase().match(/[\p{L}']+/gu) || [];
    if (!words.length) return true;
    if (lang === "en" && /[^\x00-\x7F’‘“”…—–]/.test(text.replace(/\p{Extended_Pictographic}|\p{Emoji_Component}/gu, ""))) return false;
    const hits = words.filter(w => set.has(w)).length;
    return words.length <= 2 ? hits === words.length : hits / words.length >= 0.25;
}

function SettingsPanel({ ctx }) {
    const h = React.createElement;
    const [, rerender] = React.useReducer((n) => n + 1, 0);
    const [q, setQ] = React.useState("");
    const get = (k) => { const v = ctx.settings.get(k); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
    const st = (n) => { try { return getStore(n); } catch (e) { return null; } };
    const userName = (id, r) => { try { const u = st("UserStore").getUser(id); if (u) return u.globalName || u.username; } catch (e) {} return r.name || "Someone (" + id + ")"; };
    const chanName = (id, r) => { try { const c = st("ChannelStore").getChannel(id); if (c && c.name) { const g = c.guild_id && st("GuildStore") && st("GuildStore").getGuild(c.guild_id); return "#" + c.name + (g ? " · " + g.name : ""); } } catch (e) {} return r.name || "A channel (" + id + ")"; };
    const what = (r) => [
        r.in === "off" ? "their messages: never translated" : r.in === "auto" ? "their messages into your language" : r.in ? "their messages into " + NAME(r.in) : null,
        r.keep && r.keep.length ? "left alone: " + r.keep.map(NAME).join(", ") : null,
        r.out ? "my messages " + (r.isChannel ? "here" : "to them") + " in " + NAME(r.out) : null].filter(Boolean).join(" · ");
    const rows = [];
    for (const [id, r] of Object.entries(get("users"))) rows.push({ kind: "users", id, name: userName(id, r), text: what(r) });
    for (const [id, r] of Object.entries(get("channels"))) rows.push({ kind: "channels", id, name: chanName(id, r), text: what(Object.assign({ isChannel: true }, r)) });
    rows.sort((a, b) => a.name.localeCompare(b.name));
    const shown = rows.filter((r) => !q.trim() || (r.name + " " + r.text).toLowerCase().includes(q.trim().toLowerCase()));
    const remove = (r) => { const all = Object.assign({}, get(r.kind)); delete all[r.id]; ctx.settings.set(r.kind, all); rerender(); };
    const gold = "#e3b341";
    return h("div", { style: { marginTop: 16 } },
        h("div", { style: { fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".02em", color: "var(--header-secondary, #b5bac1)", marginBottom: 6 } }, "People and channels you set (" + rows.length + ")"),
        h("div", { style: { fontSize: 13, color: "var(--text-muted, #949ba4)", marginBottom: 8 } }, "Set them by right-clicking a person or the message box → aGolden Auto Translate. Remove takes all of that one's settings away."),
        rows.length > 0 && h("input", { type: "search", placeholder: "Search people and channels", value: q, onChange: (e) => setQ(e.currentTarget.value),
            style: { width: "100%", boxSizing: "border-box", padding: "8px 10px", marginBottom: 8, borderRadius: 3, border: "1px solid var(--background-modifier-accent, #3f4147)", background: "var(--input-background, #1e1f22)", color: "var(--text-normal, #dbdee1)", fontSize: 14 } }),
        !rows.length ? h("div", { style: { fontSize: 14, color: "var(--text-muted, #949ba4)" } }, "Nobody yet.")
            : !shown.length ? h("div", { style: { fontSize: 14, color: "var(--text-muted, #949ba4)" } }, "No match.")
            : shown.map((r) => h("div", { key: r.kind + r.id, style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", marginBottom: 4, borderRadius: 3, background: "var(--background-secondary, #2b2d31)", borderLeft: "2px solid " + gold } },
                h("div", { style: { flex: 1, minWidth: 0 } },
                    h("div", { style: { fontWeight: 600, color: "var(--header-primary, #f2f3f5)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, (r.kind === "channels" ? "💬 " : "👤 ") + r.name),
                    h("div", { style: { fontSize: 13, color: "var(--text-muted, #949ba4)" } }, r.text || "nothing set")),
                h("button", { type: "button", onClick: () => remove(r), title: "Remove " + r.name + "'s settings",
                    style: { flexShrink: 0, padding: "4px 10px", borderRadius: 3, border: "1px solid rgba(218,55,60,.6)", background: "transparent", color: "var(--status-danger, #da373c)", fontWeight: 600, cursor: "pointer" } }, "Remove"))));
}

module.exports = definePlugin({
    settings,
    css: CSS,
    settingsPanel: (ctx) => React.createElement(SettingsPanel, { ctx }),
    start(ctx) { return agWait("auto-translate", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["auto-translate"] = { name: "aGolden Auto Translate", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["auto-translate"]; });
    window.agActions = window.agActions || {};
    window.agActions["auto-translate"] = { name: "aGolden Auto Translate",
        summary: () => (ctx.settings.get("enabled") ? "On · into " : "Off · into ") + own(ctx.settings.get("target") || "en"),
        quick: [{ label: "🌐 Translate automatically", on: () => !!ctx.settings.get("enabled"), toggle: () => ctx.settings.set("enabled", !ctx.settings.get("enabled")) }],
        tab: { render(box) {
            const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
            const langSel = (val) => { const s = el("select", "agcb-sel"); for (const c of ALL.slice().sort((a, b) => own(a).localeCompare(own(b)))) { const o = el("option", null, own(c) + (english(c).toLowerCase() !== own(c).toLowerCase() ? " (" + english(c) + ")" : "")); o.value = c; s.appendChild(o); } s.value = val; return s; };
            const row = el("div", "qk");
            const on = el("button", "hb" + (ctx.settings.get("enabled") ? " on" : ""), "Translate incoming messages"); on.onclick = () => { ctx.settings.set("enabled", !ctx.settings.get("enabled")); on.classList.toggle("on", !!ctx.settings.get("enabled")); };
            const into = langSel(ctx.settings.get("target") || "en"); into.title = "Translate into"; into.onchange = () => ctx.settings.set("target", into.value);
            const how = el("select", "agcb-sel"); for (const [v, l] of [["below", "Under the message"], ["replace", "In place of the message"]]) { const o = el("option", null, l); o.value = v; how.appendChild(o); } how.value = ctx.settings.get("style") || "below"; how.onchange = () => ctx.settings.set("style", how.value);
            row.append(on, el("span", "note", "into"), into, how); box.appendChild(row);
            box.appendChild(el("div", "note", "Right-click a person to choose how their messages are translated. ⚙ Settings: languages you read too, the shortest message, your own messages."));
            const h6 = el("h6", null, "Translate anything"); box.appendChild(h6);
            const ta = el("textarea", "agcb-q"); ta.rows = 3; ta.placeholder = "Type or paste text (for example a reply you want to send in their language)"; ta.style.resize = "vertical"; box.appendChild(ta);
            const r2 = el("div", "qk"), to = langSel((ctx.settings.get("recentTo") || [])[0] || "fr"), go = el("button", "hb on", "Translate"), out = el("div", "about"), put = el("button", "hb", "Put it in the message box"), cp = el("button", "hb", "Copy");
            out.style.whiteSpace = "pre-wrap"; put.style.display = cp.style.display = "none";
            r2.append(el("span", "note", "into"), to, go, put, cp); box.append(r2, out);
            go.onclick = async () => { const t = ta.value.trim(); if (!t) { ta.focus(); return; } go.disabled = true; out.textContent = "Translating…";
                try { const r = await ctx.native.call("translate", t, to.value); if (!r || r.error || !r.text) { out.textContent = (r && r.error) || "Couldn't translate it."; put.style.display = cp.style.display = "none"; } else { out.textContent = r.text; put.style.display = cp.style.display = ""; const rec = ctx.settings.get("recentTo"); ctx.settings.set("recentTo", [to.value].concat((Array.isArray(rec) ? rec : []).filter((c) => c !== to.value)).slice(0, 5)); } }
                catch (e) { out.textContent = String(e?.message ?? e); } go.disabled = false; };
            ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go.click(); } };
            put.onclick = () => { const t = out.textContent;
                try { const d = require("@agolden/api").find((v) => typeof v?.dispatchToLastSubscribed === "function" && typeof v?.emitter === "object"); d.dispatchToLastSubscribed("INSERT_TEXT", { plainText: t, rawText: t }); window.agHub && window.agHub.close(); } catch (e) { navigator.clipboard.writeText(t); ctx.toast("Copied: paste it in the message box."); } };
            cp.onclick = () => { navigator.clipboard.writeText(out.textContent).then(() => ctx.toast("Copied.")).catch(() => { }); };
            setTimeout(() => ta.focus(), 30);
        } } };
    window.dispatchEvent(new Event("agactions"));
    ctx.onDispose?.(() => { if (window.agActions) delete window.agActions["auto-translate"]; window.dispatchEvent(new Event("agactions")); });
        target = () => ctx.settings.get("target") || "en";
        const rec = (k) => { const v = ctx.settings.get(k); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
        const setRec = (k, id, field, value, name) => {
            const all = Object.assign({}, rec(k)), one = Object.assign({}, all[id] || {});
            if (value == null || (Array.isArray(value) && !value.length)) delete one[field]; else one[field] = value;
            if (name) one.name = name;
            if (Object.keys(one).some((f) => f !== "name")) all[id] = one; else delete all[id];
            ctx.settings.set(k, all);
        };
        const userPref = (id) => (id && rec("users")[id]) || {};
        let messages = null, users = null;
        const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
        const myId = () => { users = users || store("UserStore"); try { return users && users.getCurrentUser().id; } catch (e) { return null; } };
        const authorOf = (channelId, msgId) => { messages = messages || store("MessageStore"); try { const m = messages && messages.getMessage(channelId, msgId); return m && m.author && window.__agFluxer.personKey(m); } catch (e) { return null; } };

        const cache = new Map();
        let queue = [], running = 0, pausedUntil = 0;
        const skipList = () => String(ctx.settings.get("skip") || "").toLowerCase().split(/[\s,;]+/).filter(Boolean);

        function ask(text, to) {
            to = to || target();
            const key = to + "\u0000" + text;
            if (cache.has(key)) return Promise.resolve(cache.get(key));
            return new Promise((res) => { queue.push({ text, to, key, res }); pump(); });
        }
        function pump() {
            while (running < 3 && queue.length && Date.now() >= pausedUntil) {
                const job = queue.shift(); running++;
                ctx.native.call("translate", job.text, job.to).then((r) => {
                    if (r && r.error && /slow down/.test(r.error)) { pausedUntil = Date.now() + 20000; queue.unshift(job); setTimeout(pump, 20500); return; }
                    if (r && !r.error) { cache.set(job.key, r); if (cache.size > 3000) cache.delete(cache.keys().next().value); }
                    job.res(r || { error: "no answer" });
                }).catch(() => job.res({ error: "no answer" })).finally(() => { running--; pump(); });
            }
        }

        function textOf(content) {
            const c = content.cloneNode(true);
            c.querySelectorAll(".agtr, [class*='timestamp'], [class*='edited'], code, pre, [class*='mention'], [data-flx*='mention' i], [data-flx*='timestamp'], [data-flx*='edited']").forEach(n => n.remove());
            return (c.innerText || c.textContent || "").replace(/https?:\/\/\S+/g, "").replace(/\s+\n/g, "\n").trim();
        }
        function idsOf(content) {
            const li = content.closest("[data-flx-message-id]");
            return li ? { channel: li.getAttribute("data-flx-channel-id"), message: li.getAttribute("data-flx-message-id") } : null;
        }

        async function handle(content) {
            if (content.closest("[class*='repliedMessage'], [class*='repliedTextPreview'], [class*='threadMessageAccessory']")) return;
            if (!content.id) { const i = idsOf(content); if (i) content.id = "agtr-c-" + i.message; }
            const text = textOf(content);
            if (content.dataset.agtrText === text) return;
            content.dataset.agtrText = text;
            const old = content.parentNode && content.parentNode.querySelector(":scope > .agtr[data-for='" + content.id + "']");
            if (old) old.remove(); content.removeAttribute("data-agtr-hidden");
            if (text.replace(/[^\p{L}]/gu, "").length < (ctx.settings.get("minLength") || 4)) return;
            const ids = idsOf(content), who = ids ? authorOf(ids.channel, ids.message) : null;
            if (ids && !ctx.settings.get("own")) { const me = myId(); if (me && who === me) return; }
            const pin = userPref(who).in, keep = userPref(who).keep || [];
            if (pin === "off") return;
            if (!pin && ctx.settings.get("enabled") !== true) return;
            const to = pin && pin !== "auto" ? pin : target();
            if (looksLike(to, text) || keep.some((l) => looksLike(l, text))) return;
            const r = await ask(text, to);
            if (!r || r.error || !r.text) return;
            const from = String(r.from || "").toLowerCase();
            if (!from || from === to.toLowerCase() || from.split("-")[0] === to.split("-")[0] || (!pin && (skipList().includes(from) || skipList().includes(from.split("-")[0])))) return;
            if (keep.some((l) => l.toLowerCase() === from || l.split("-")[0].toLowerCase() === from.split("-")[0])) return;
            if (r.text.trim().toLowerCase() === text.trim().toLowerCase()) return;
            if (content.dataset.agtrText !== text || !content.isConnected) return;
            show(content, r.text, from);
        }

        function show(content, translated, from) {
            const box = document.createElement("div");
            box.className = "agtr"; box.dataset.for = content.id;
            const head = document.createElement("span"); head.className = "agtr-from";
            const body = document.createElement("span"); body.className = "agtr-text"; body.textContent = translated;
            if (ctx.settings.get("style") === "replace") {
                box.classList.add("agtr-in");
                content.setAttribute("data-agtr-hidden", "");
                const orig = content.cloneNode(true); orig.removeAttribute("id"); orig.removeAttribute("data-agtr-hidden"); delete orig.dataset.agtrText;
                orig.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id")); orig.querySelectorAll(".agtr").forEach((n) => n.remove());
                const wrap = document.createElement("div"); wrap.className = "agtr-orig"; wrap.hidden = true; wrap.append(orig);
                const label = () => "🌐 Translated from " + NAME(from) + " · " + (wrap.hidden ? "Show original" : "Hide original");
                head.onclick = (e) => { e.stopPropagation(); wrap.hidden = !wrap.hidden; head.textContent = label(); };
                head.textContent = label();
                box.append(body, head, wrap);
            } else {
                box.append(head, body);
                const label = () => "🌐 From " + NAME(from) + (box.classList.contains("agtr-off") ? " · click to show the translation" : "");
                box.onclick = (e) => { e.stopPropagation(); box.classList.toggle("agtr-off"); head.textContent = label(); };
                head.textContent = label();
            }
            content.insertAdjacentElement("afterend", box);
        }

        const channels = () => store("ChannelStore"), once = new Map();
        const dmUser = (channelId) => { try { const c = channels() && channels().getChannel(channelId); return c && c.type === 1 && c.recipients && c.recipients.length === 1 ? c.recipients[0] : null; } catch (e) { return null; } };
        const outFor = (channelId, options) => {
            if (once.has(channelId)) return once.get(channelId);
            const ch = rec("channels")[channelId]; if (ch && ch.out) return ch.out;
            const dm = dmUser(channelId); if (dm && userPref(dm).out) return userPref(dm).out;
            const ref = options && options.messageReference, to = ref && ref.message_id ? authorOf(ref.channel_id || channelId, ref.message_id) : null;
            return to && to !== myId() ? userPref(to).out || null : null;
        };
        const KEEP = /(```[\s\S]*?```|`[^`]*`|<a?:\w+:\d+>|<[@#][!&]?\d+>|<\/[\w -]+:\d+>|<t:\d+(?::\w)?>|https?:\/\/\S+|:\w+:)/g;
        async function translateOut(text, lang) {
            const parts = text.split(KEEP);
            const out = await Promise.all(parts.map((p, i) => (i % 2 || !/\p{L}/u.test(p)) ? p
                : ctx.native.call("translate", p.trim(), lang).then((r) => (r && !r.error && r.text ? (p.match(/^\s*/)[0] + r.text + p.match(/\s*$/)[0]) : null))));
            return out.some((x) => x == null) ? null : out.join("");
        }
        ctx.onDispose(window.__agFluxer.onSend(async (channelId, msg) => {
            const lang = channelId && msg && msg.content ? outFor(channelId, { messageReference: msg.message_reference }) : null;
            if (!lang) return;
            once.delete(channelId);
            const t = await translateOut(msg.content, lang);
            if (t) msg.content = t; else ctx.toast("Couldn't translate it, so it was sent as you typed it.", { type: "failure" });
        }));

        const h = React.createElement;
        let steadyOff = null;
        function steady() {
            if (steadyOff || window.agSteadyMenus) return;
            const OURS = '[id$="-agtr-user"],[id$="-agtr-box"]', OPEN = '[role="menu"] [id*="agtr-"][aria-expanded="true"]';
            let last = null, held = null, timer = 0, on = null;
            const within = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
            const subOf = (item) => { for (let n = item.parentElement; n && !n.matches('[role="menu"]'); n = n.parentElement) { const m = n.querySelector('[role="menu"]'); if (m) return m; } return null; };
            const cur = () => { const all = [...document.querySelectorAll(OPEN)], item = all[all.length - 1], sub = item && subOf(item); return sub ? { item, sub } : null; };
            const side = (ax, ay, bx, by, px, py) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
            const heading = (sub, x, y) => {
                if (!last || (last.x === x && last.y === y)) return !!held; const r = sub.getBoundingClientRect(), ex = r.left >= last.x ? r.left : r.right;
                const a = side(last.x, last.y, ex, r.top - 8, x, y), b = side(ex, r.top - 8, ex, r.bottom + 8, x, y), c = side(ex, r.bottom + 8, last.x, last.y, x, y);
                return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
            };
            const release = () => {
                clearTimeout(timer); timer = 0; const from = held; held = null; if (!from || !from.isConnected || !last) return;
                const to = document.elementFromPoint(last.x, last.y);
                from.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, cancelable: true, view: window, relatedTarget: to, clientX: last.x, clientY: last.y }));
            };
            const over = (e) => {
                if (!e.isTrusted) return;
                const c = cur(), x = e.clientX, y = e.clientY; if (!c || within(c.item, x, y)) return;
                if (within(c.sub, x, y)) { clearTimeout(timer); timer = 0; held = null; return; }
                if (!held && on !== c.item) return;
                if (!heading(c.sub, x, y)) return;
                if (!held) held = e.target;
                e.stopImmediatePropagation();
            };
            const move = (e) => {
                if (!e.isTrusted) return;
                if (!document.querySelector(OURS)) { steadyOff(); return; }
                const x = e.clientX, y = e.clientY;
                if (held) { const c = cur(), go = c && !within(c.item, x, y) && !within(c.sub, x, y) && heading(c.sub, x, y); last = { x, y }; clearTimeout(timer); if (go) timer = setTimeout(release, 350); else release(); return; }
                last = { x, y };
                const c = cur(), other = e.target.closest && e.target.closest('[role^="menuitem"]');
                if (c && within(c.item, x, y)) on = c.item; else if (other || !c) on = null;
            };
            window.addEventListener("mouseout", over, true); window.addEventListener("mouseover", over, true); window.addEventListener("mousemove", move, true);
            steadyOff = () => { clearTimeout(timer); window.removeEventListener("mouseout", over, true); window.removeEventListener("mouseover", over, true); window.removeEventListener("mousemove", move, true); steadyOff = null; };
        }
        let bump = () => {};
        const live = () => { steady(); try { const [, b] = React.useReducer((n) => n + 1, 0); bump = b; } catch (e) { bump = () => {}; } };
        const langItems = (prefix, current, pick, extra) => (extra || []).concat(LANGS.map(([code, label]) =>
            h(Menu.CheckboxItem, { id: prefix + code, key: prefix + code, label: both(code, label), checked: current === code, action: () => pick(current === code ? null : code) })));
        const autoItem = () => h(Menu.CheckboxItem, { id: "agtr-auto", key: "agtr-auto", label: "Translate incoming messages automatically", checked: ctx.settings.get("enabled") === true,
            action: () => { const on = ctx.settings.get("enabled") !== true; ctx.settings.set("enabled", on); bump(); refresh(); } });
        const styleItem = () => h(Menu.Item, { id: "agtr-style", key: "agtr-style", label: "Show translations…" },
            [["below", "Under the message"], ["replace", "In place of the message (Show original under it)"]].map(([v, l]) => h(Menu.CheckboxItem, { id: "agtr-style-" + v, key: "agtr-style-" + v, label: l,
                checked: (ctx.settings.get("style") || "below") === v, action: () => { ctx.settings.set("style", v); document.querySelectorAll(".agtr").forEach((n) => n.remove()); document.querySelectorAll("[data-agtr-hidden]").forEach((n) => n.removeAttribute("data-agtr-hidden")); refresh(); bump(); } })));
        const refresh = () => document.querySelectorAll("[data-agtr-text]").forEach((n) => { delete n.dataset.agtrText; pending.add(n); if (!t) t = setTimeout(sweep, 50); });

        ctx.contextMenu("user-context", (children, props) => {
            live();
            const u0 = props && props.user, u = u0 && u0.personKey ? Object.assign({}, u0, { id: u0.personKey }) : u0; if (!u || !u.id || u.id === myId()) return;
            const p = userPref(u.id), name = u.globalName || u.username || "them";
            const keep = p.keep || [], on = p.in ? p.in !== "off" : ctx.settings.get("enabled") === true;
            const setKeep = (code) => { const now = keep.includes(code) ? keep.filter((c) => c !== code) : keep.concat(code); setRec("users", u.id, "keep", now, name); refresh();
                bump(); };
            const setIn = (v) => { setRec("users", u.id, "in", v, name); refresh(); bump(); };
            const setOut = (v) => { setRec("users", u.id, "out", v, name); bump(); };
            children.push(h(Menu.Group, { key: "agtr-user" }, h(Menu.Item, { id: "agtr-user", label: "aGolden Auto Translate" + (p.in || p.out || keep.length ? " ✓" : "") },
                h(Menu.Item, { id: "agtr-in", label: name + "'s messages into…" + (p.in === "auto" ? " your language" : p.in && p.in !== "off" ? " " + NAME(p.in) : p.in === "off" ? " never" : "") },
                    langItems("agtr-in-", p.in, setIn, [
                        h(Menu.CheckboxItem, { id: "agtr-in-default", key: "agtr-in-default", label: ctx.settings.get("enabled") === true ? "Like everyone else (your language)" : "Like everyone else (not translated)", checked: !p.in, action: () => setIn(null) }),
                        h(Menu.CheckboxItem, { id: "agtr-in-off", key: "agtr-in-off", label: "Never translate their messages", checked: p.in === "off", action: () => setIn(p.in === "off" ? null : "off") }),
                        h(Menu.Separator, { key: "agtr-in-sep" })])),
                h(Menu.Item, { id: "agtr-keep", label: "Leave alone when they write in…" + (keep.length ? " " + keep.map(NAME).join(", ") : "") },
                    LANGS.map(([code, label]) => h(Menu.CheckboxItem, { id: "agtr-keep-" + code, key: "agtr-keep-" + code, label: both(code, label), checked: keep.includes(code), action: () => setKeep(code) }))),
                h(Menu.Item, { id: "agtr-out", label: "My messages to them in…" + (p.out ? " " + NAME(p.out) : "") },
                    langItems("agtr-out-", p.out, setOut, [
                        h(Menu.CheckboxItem, { id: "agtr-out-none", key: "agtr-out-none", label: "As I type them (no translation)", checked: !p.out, action: () => setOut(null) }),
                        h(Menu.Separator, { key: "agtr-out-sep" })])),
                h(Menu.CheckboxItem, { id: "agtr-user-auto", key: "agtr-user-auto", label: "Translate " + name + "'s messages automatically", checked: on,
                    action: () => { setRec("users", u.id, "in", on ? (ctx.settings.get("enabled") === true ? "off" : null) : "auto", name); refresh();
                        bump(); } }),
                styleItem())));
        });
        ctx.contextMenu("textarea-context", (children, props) => {
            live();
            const channelId = (props && props.channel && props.channel.id) || (store("SelectedChannelStore") && store("SelectedChannelStore").getChannelId());
            if (!channelId) return;
            const dm = dmUser(channelId), always = dm ? userPref(dm).out : (rec("channels")[channelId] || {}).out, next = once.get(channelId);
            const chName = () => { try { const c = channels() && channels().getChannel(channelId); return c && c.name ? "#" + c.name : ""; } catch (e) { return ""; } };
            const dmName = () => { try { const u = store("UserStore").getUser(dm); return u && (u.globalName || u.username); } catch (e) { return ""; } };
            const setAlways = (v) => { if (dm) setRec("users", dm, "out", v, dmName()); else setRec("channels", channelId, "out", v, chName()); bump(); };
            const setNext = (v) => { if (v) once.set(channelId, v); else once.delete(channelId); bump(); };
            children.push(h(Menu.Group, { key: "agtr-box" }, h(Menu.Item, { id: "agtr-box", label: "aGolden Auto Translate" + (always || next ? " ✓" : "") },
                h(Menu.Item, { id: "agtr-next", label: "Translate this message into…" + (next ? " " + NAME(next) : "") }, langItems("agtr-next-", next, setNext)),
                h(Menu.Item, { id: "agtr-always", label: "Always translate my messages here into…" + (always ? " " + NAME(always) : "") },
                    langItems("agtr-always-", always, setAlways, [h(Menu.CheckboxItem, { id: "agtr-always-none", key: "agtr-always-none", label: "Off (send as I type)", checked: !always, action: () => setAlways(null) }), h(Menu.Separator, { key: "agtr-always-sep" })])),
                autoItem(), styleItem())));
        });

        let picker = null, lastXY = { x: 200, y: 200 };
        const onDown = (e) => { lastXY = { x: e.clientX, y: e.clientY }; };
        document.addEventListener("contextmenu", onDown, true);
        const closePicker = () => { if (picker) { picker.remove(); picker = null; document.removeEventListener("mousedown", outside, true); document.removeEventListener("keydown", esc, true); } };
        const outside = (e) => { if (picker && !picker.contains(e.target)) closePicker(); };
        const esc = (e) => { if (e.key === "Escape" && picker) { e.stopPropagation(); e.preventDefault(); closePicker(); } };
        const recent = () => { const r = ctx.settings.get("recentTo"); return Array.isArray(r) ? r.filter((c) => ALL.includes(c)) : []; };
        const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
        function openPicker(text, x, y) {
            closePicker();
            const box = picker = el("div", "agtr-pick");
            const place = () => { const r = box.getBoundingClientRect(); box.style.left = Math.max(12, Math.min(x, innerWidth - r.width - 12)) + "px"; box.style.top = Math.max(12, Math.min(y, innerHeight - r.height - 12)) + "px"; };
            const head = el("div", "agtr-pick-head"), title = el("span", null, "🌐 Translate to…"), x0 = el("button", "agtr-pick-x", "✕");
            x0.title = "Close (Esc)"; x0.onclick = closePicker; head.append(title, x0);
            const src = el("div", "agtr-pick-src", text.length > 400 ? text.slice(0, 400) + "…" : text);
            box.append(head, src);
            const choose = () => {
                title.textContent = "🌐 Translate to…";
                box.querySelectorAll("input, .agtr-pick-list, .agtr-pick-out, .agtr-pick-row").forEach((n) => n.remove());
                const search = el("input"); search.type = "search"; search.placeholder = "Search: korean, 한국어, ko…";
                const list = el("div", "agtr-pick-list"); let items = [], at = 0;
                const mark = () => items.forEach((b, i) => b.classList.toggle("on", i === at));
                const draw = () => {
                    list.textContent = ""; items = []; at = 0;
                    const q = search.value.trim().toLowerCase();
                    const hit = (c) => !q || c.toLowerCase().startsWith(q) || own(c).toLowerCase().includes(q) || english(c).toLowerCase().includes(q) || NAME(c).toLowerCase().includes(q);
                    const add = (label, codes) => { codes = codes.filter(hit); if (!codes.length) return; list.append(el("div", "agtr-pick-sec", label));
                        for (const c of codes) { const b = el("button", "agtr-pick-item", own(c)); const e = english(c); if (e.toLowerCase() !== own(c).toLowerCase()) b.append(el("small", null, e));
                            b.type = "button"; b.onclick = () => go(c); b.onmouseenter = () => { at = items.indexOf(b); mark(); }; items.push(b); list.append(b); } };
                    const rec = recent();
                    add("Recently used", rec);
                    add("All languages", ALL.filter((c) => !rec.includes(c)).sort((a, b) => english(a).localeCompare(english(b))));
                    if (!items.length) list.append(el("div", "agtr-pick-empty", "No language matches “" + search.value + "”."));
                    mark();
                };
                search.oninput = draw;
                search.onkeydown = (e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (items.length) { at = (at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length; mark(); items[at].scrollIntoView({ block: "nearest" }); } }
                    else if (e.key === "Enter") { e.preventDefault(); if (items[at]) items[at].click(); }
                };
                box.append(search, list); draw(); place(); setTimeout(() => search.focus(), 0);
            };
            const go = async (code) => {
                ctx.settings.set("recentTo", [code].concat(recent().filter((c) => c !== code)).slice(0, 5));
                box.querySelectorAll("input, .agtr-pick-list").forEach((n) => n.remove());
                title.textContent = "🌐 " + own(code) + (english(code).toLowerCase() !== own(code).toLowerCase() ? " (" + english(code) + ")" : "");
                const out = el("div", "agtr-pick-out", "Translating…"); box.append(out); place();
                const r = await ask(text, code);
                if (picker !== box) return;
                if (!r || r.error || !r.text) { out.textContent = (r && r.error) || "Couldn't translate it."; }
                else { out.textContent = r.text; if (r.from) title.textContent += " · from " + NAME(r.from); }
                const row = el("div", "agtr-pick-row"), copy = el("button", null, "Copy"), other = el("button", null, "Another language");
                copy.type = other.type = "button";
                copy.onclick = () => { try { navigator.clipboard.writeText(out.textContent); copy.textContent = "Copied ✓"; } catch (e) { ctx.toast("Couldn't copy.", { type: "failure" }); } };
                other.onclick = choose;
                if (r && r.text) row.append(copy); row.append(other); box.append(row); place();
            };
            document.body.append(box); choose();
            document.addEventListener("mousedown", outside, true); document.addEventListener("keydown", esc, true);
        }
        ctx.contextMenu("message", (children, props) => {
            const m = props && props.message; if (!m) return;
            const sel = String(window.getSelection ? window.getSelection() : "").trim();
            const text = sel || String(m.content || "").trim(); if (!text) return;
            const at = lastXY;
            children.push(h(Menu.Group, { key: "agtr-msg" }, h(Menu.Item, { id: "agtr-msg-to", label: sel ? "Translate selection to…" : "Translate message to…", action: () => setTimeout(() => openPicker(text, at.x, at.y), 0) })));
        });

        let pending = new Set(), t = 0;
        const sweep = () => { t = 0; const list = [...pending]; pending.clear(); for (const c of list) if (c.isConnected) handle(c); };
        const want = (n) => {
            if (!n || n.nodeType !== 1) n = n && n.parentElement; if (!n) return;
            if (n.closest && n.closest(".agtr")) return;
            const own = n.closest && n.closest('[data-flx^="channel.user-message.message-text"]');
            if (own) pending.add(own);
            if (n.querySelectorAll) n.querySelectorAll('[data-flx^="channel.user-message.message-text"]').forEach(c => pending.add(c));
        };
        const mo = new MutationObserver((ms) => {
            for (const m of ms) { want(m.target); m.addedNodes.forEach(want); }
            if (pending.size && !t) t = setTimeout(sweep, 120);
        });
        mo.observe(document.body, { childList: true, subtree: true, characterData: true });
        document.querySelectorAll('[data-flx^="channel.user-message.message-text"]').forEach(c => pending.add(c)); t = setTimeout(sweep, 300);

        ctx.onDispose(() => {
            closePicker(); document.removeEventListener("contextmenu", onDown, true); if (steadyOff) steadyOff();
            mo.disconnect(); clearTimeout(t); queue = [];
            document.querySelectorAll(".agtr").forEach(n => n.remove());
            document.querySelectorAll("[data-agtr-hidden]").forEach(n => n.removeAttribute("data-agtr-hidden"));
            document.querySelectorAll("[data-agtr-text]").forEach(n => delete n.dataset.agtrText);
        });
    },
    stop() { },
});

});
