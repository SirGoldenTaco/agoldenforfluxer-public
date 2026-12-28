window.__agFluxer && window.__agFluxer.define("agolden-people", {"id":"agolden-people","name":"People","version":"1.0.0","description":"Role colours, who reacted, member count, time zones."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, getStore, filters, React, Components, Menu, find } = require("@agolden/api");
const h = (...a) => React.createElement(...a);

const settings = {
    colourMentions: { type: "boolean", label: "Role colours: mentions", description: "@mentions of people take their role colour", default: false },
    colourVoice: { type: "boolean", label: "Role colours: voice channels", description: "Names in voice channels take their role colour", default: false },
    colourReactions: { type: "boolean", label: "Role colours: reactions", description: "Names in the reactions list take their role colour", default: false },
    whoReacted: { type: "boolean", label: "Who reacted", description: "Small avatars of who reacted on each reaction", default: false },
    whoMax: { type: "number", label: "Who reacted: avatars per reaction", description: "", default: 5, min: 1, max: 10, step: 1 },
    whoExtra: { type: "boolean", label: "Who reacted: +N for the rest", description: "How many more reacted than the avatars shown", default: false },
    memberCount: { type: "boolean", label: "Member count", description: "Members and online at the top of a server's member list", default: false },
    met: { type: "boolean", label: "Have we met?", description: "Remembers when you first saw someone and first DMed them (kept on this computer); right-click a person → 👋 Have we met?", default: false },
    names: { type: "boolean", label: "Old names", description: "Remembers the names, display names, server nicknames and avatars people had (up to 10 of each, kept on this computer)", default: false },
    renames: { type: "boolean", label: "Rename news", description: "\"X is now Y\" in the Latest list of the aG menu when someone you see changes their name", default: false },
    chatTime: { type: "boolean", label: "Time zones: their time in chat", description: "Next to the name of someone you set a time zone for: the time it was for them when they sent the message", default: false },
    clock: { type: "select", label: "Time zones: clock", default: "auto", options: [{ value: "auto", label: "Like my PC" }, { value: "12", label: "12-hour (9:41 PM)" }, { value: "24", label: "24-hour (21:41)" }] },
};

const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
let CTX = null;
const on = (k) => !!CTX && CTX.settings.get(k) === true;
const isHidden = (id) => { const r = store("RelationshipStore"); return !!(r?.isBlockedOrIgnored?.(id) ?? r?.isBlocked?.(id)); };
const me = () => store("UserStore")?.getCurrentUser?.()?.id;
const setSubs = new Set(); let setTick = 0;

const Safe = (() => { let B; return ({ children }) => { B ??= class extends React.Component { constructor(p) { super(p); this.state = { bad: false }; } static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? null : this.props.children; } }; return h(B, null, children); }; })();

const toAsk = new Map(), seenNow = new WeakSet(), pause = (ms) => new Promise((go) => setTimeout(go, ms)); let askLoop = null, eyes = null;
async function askAll() {
    for (let n = 0, busy = 0; toAsk.size; n++) {
        const next = [...toAsk].find(([, a]) => seenNow.has(a.button)); if (!next) break;
        const [key, { button, job }] = next; toAsk.delete(key);
        try { await job(); busy = 0; await pause(Math.min(3000, 1000 + 200 * n)); }
        catch (e) { toAsk.set(key, { button, job }); busy = Math.min(busy + 1, 5); await pause(Math.max(Number(e && e.body && e.body.retry_after) * 1000 || 0, busy * 60000)); }
    }
    askLoop = null; for (const [key, a] of toAsk) if (!a.button.isConnected) toAsk.delete(key);
}
function askWhenSeen(button, key, job) {
    toAsk.set(key, { button, job });
    if (!eyes) eyes = new IntersectionObserver((changes) => { changes.forEach((c) => c.isIntersecting ? seenNow.add(c.target) : seenNow.delete(c.target)); if (!askLoop) askLoop = askAll(); }, { rootMargin: "150px" });
    eyes.unobserve(button); eyes.observe(button);
}

const counts = () => { const g = store("SelectedGuildStore")?.getGuildId?.(), c = store("GuildMemberCountStore"); return g && c ? (c.getMemberCount(g) ?? "") + "|" + (c.getOnlineCount?.(g) ?? "") : ""; };
const num = (s) => !s ? "–" : +s >= 1e6 ? Math.floor(+s / 1e5) / 10 + "M" : +s >= 1e4 ? Math.floor(+s / 100) / 10 + "k" : String(s).replace(/\B(?=(\d{3})+$)/g, " ");

const MET = new Map(), NAMES = new Map(), RENAMES = []; let saveT = 0, loaded = false;
function notebook(file) {
    let book = null;
    const opened = () => book = book || new Promise((ok, no) => {
        const ask = indexedDB.open(file, 1);
        ask.onupgradeneeded = () => ask.result.createObjectStore("notes"); ask.onsuccess = () => ok(ask.result); ask.onerror = () => { book = null; no(ask.error); };
    });
    const turn = async (how, work) => {
        const page = (await opened()).transaction("notes", how), asked = work(page.objectStore("notes"));
        return new Promise((ok, no) => { page.oncomplete = () => ok(asked.result); page.onabort = page.onerror = () => no(page.error); });
    };
    return { read: async (name) => await turn("readonly", (notes) => notes.get(name)) || [], write: (name, list) => turn("readwrite", (notes) => notes.put([...list], name)) };
}
const KEPT = notebook("agolden-public-people");
async function loadMet() {
    try { for (const [name, into] of [["met", MET], ["names", NAMES]]) for (const [id, v] of await KEPT.read(name)) into.set(id, v); } catch (e) { CTX?.logger?.error("People: couldn't read what it kept", e); }
    loaded = true; bumpPeople();
}
const queueSave = () => { saveT = saveT || setTimeout(() => { saveT = 0; KEPT.write("met", MET).then(() => KEPT.write("names", NAMES)).catch((e) => CTX?.logger?.error("People: couldn't save", e)); }, 4000); };
const feedP = (text) => { try { window.agFeed = window.agFeed || []; window.agFeed.unshift({ at: Date.now(), from: "agolden-people", icon: "👋", text }); window.agFeed.length = Math.min(window.agFeed.length, 60); window.dispatchEvent(new Event("agfeed")); } catch (e) { } };
const pSubs = new Set(); let pTick = 0; const bumpPeople = () => { pTick++; pSubs.forEach((l) => l()); };
function seen(id, at, dm) {
    if (!id || id === me() || !at) return;
    const m = MET.get(id); let ch = false;
    if (!m) { MET.set(id, dm ? [0, 0, at] : [at, at, 0]); ch = true; }
    else if (dm) { if (!m[2] || at < m[2]) { m[2] = at; ch = true; } }
    else { if (!m[0] || at < m[0]) { m[0] = at; ch = true; } if (at > m[1] + 3600000) { m[1] = at; ch = true; } }
    if (ch) queueSave();
}
function noteName(id, kind, value, at, guild = "") {
    if (value == null) return;
    const all = NAMES.get(id) || [], same = all.filter((n) => n.kind === kind && n.guild === guild), last = same[same.length - 1], now = String(value);
    if (last && last.value === now) { if (at - last.to > 3600000) { last.to = at; queueSave(); } return; }
    const oldest = same.length < 10 ? null : same[0];
    NAMES.set(id, all.filter((n) => n !== oldest).concat({ kind, value: now, guild, from: at, to: at })); queueSave();
    if (!last || kind === "a" || !CTX || CTX.settings.get("renames") !== true) return;
    RENAMES.unshift([id, kind, last.value, now, at, guild]); RENAMES.length = Math.min(RENAMES.length, 200);
    feedP((last.value || "(none)") + " is now " + (now || "(none)") + (kind === "n" ? " in a server" : ""));
}
function seeMessage(msg, dm) {
    const a = msg?.author; if (!a?.id || a.bot) return;
    const at = msg.timestamp ? Date.parse(msg.timestamp) || Date.now() : Date.now();
    seen(a.id, at, dm);
    if (CTX && CTX.settings.get("names") === true && at > Date.now() - 120000) {
        noteName(a.id, "u", a.username, at); if (a.global_name !== undefined || a.globalName !== undefined) noteName(a.id, "g", a.global_name ?? a.globalName ?? "", at);
        if (a.avatar !== undefined) noteName(a.id, "a", a.avatar ?? "", at);
        if (msg.member && msg.guild_id && msg.member.nick !== undefined) noteName(a.id, "n", msg.member.nick ?? "", at, msg.guild_id);
    }
}
const isDm = (cid) => { const c = store("ChannelStore")?.getChannel?.(cid); return !!c && (c.type === 1); };
function onFlux(e) {
    try {
        if (!CTX || CTX.settings.get("met") !== true) return;
        if (e.type === "MESSAGE_CREATE" && e.message) seeMessage(e.message, isDm(e.channelId || e.message.channel_id));
        else if (e.type === "LOAD_MESSAGES_SUCCESS" && Array.isArray(e.messages)) { const dm = isDm(e.channelId); for (const m of e.messages) seeMessage(m, dm); }
    } catch (err) { }
}
const day = (at) => at ? new Date(at).toLocaleDateString(undefined, { dateStyle: "medium" }) : "";
const fmt = (at) => at ? new Date(at).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" }) : "";
const agoTxt = (at) => { const d = Date.now() - at, u = [["year", 31536e6], ["month", 2592e6], ["day", 864e5], ["hour", 36e5], ["minute", 6e4]]; const [n, s] = u.find(([, s]) => d >= s) || u[4]; return new Intl.RelativeTimeFormat(undefined, { numeric: "auto", style: "short" }).format(-Math.floor(d / s), n); };
const zones = () => { try { const z = CTX && CTX.settings.get("zones"); return z && typeof z === "object" ? z : {}; } catch (e) { return {}; } };
const zoneOf = (id) => zones()[id] || "";
const setZone = (id, z) => { const all = Object.assign({}, zones()); if (z) all[id] = z; else delete all[id]; CTX.settings.set("zones", all); setTick++; setSubs.forEach((l) => l()); };
const timeIn = (zone, at = Date.now(), withDay) => { try { return new Date(at).toLocaleString(undefined, Object.assign({ timeZone: zone, hour: "numeric", minute: "2-digit", hour12: CTX && CTX.settings.get("clock") === "12" ? true : CTX && CTX.settings.get("clock") === "24" ? false : undefined }, withDay ? { weekday: "short" } : {})); } catch (e) { return ""; } };

const nameKept = (hist) => (hist.find((n) => n.kind === "g" && n.value) || hist.find((n) => n.kind === "u") || {}).value;
let personId = null;
function personView(box, el) {
    const id = personId, U = store("UserStore"), u = U?.getUser?.(id), hist = NAMES.get(id) || [], m = MET.get(id) || [0, 0, 0];
    const top = el("div", "qk"), back = el("button", "hb", "← Everyone"); back.onclick = () => { personId = null; window.agHub.open("agolden-people"); }; top.appendChild(back);
    const name = u?.globalName || u?.username || nameKept(hist) || "Someone";
    const av = u?.getAvatarURL?.(undefined, 64); if (av) { const i = el("img"); i.src = window.__agNet.pic(av); i.style.cssText = "width:32px;height:32px;border-radius:50%"; top.appendChild(i); }
    top.appendChild(el("b", null, name + (u?.username && u.username !== name ? " (@" + u.username + ")" : ""))); box.appendChild(top);
    const facts = el("div"); facts.style.cssText = "display:grid;grid-template-columns:170px minmax(0,1fr);gap:4px 10px;font-size:13.5px";
    const fact = (k, v) => { facts.append(el("span", "note", k), el("span", null, v)); };
    let made = 0; try { made = Number(BigInt(id) >> 22n) + 1420070400000; } catch (e) { }
    fact("👋 First seen", m[0] ? fmt(m[0]) + " (" + agoTxt(m[0]) + ")" : "Not seen yet (only counts since this was on)");
    fact("Last seen", m[1] ? fmt(m[1]) + " (" + agoTxt(m[1]) + ")" : "–");
    fact("💬 First DM seen", m[2] ? fmt(m[2]) + " (" + agoTxt(m[2]) + ")" : "–");
    if (made) fact("Account made", fmt(made));
    const fr = store("RelationshipStore"); try { const since = fr?.getSince?.(id) || fr?.getRelationshipSince?.(id); if (since) fact("Friends since", fmt(+new Date(since))); } catch (e) { }
    box.appendChild(facts);
    const old = hist.filter((n, i) => hist.slice(i + 1).some((l) => l.kind === n.kind && l.guild === n.guild)).map((n) => [n.kind, n.value, n.from, n.to, n.guild]);
    const c = el("div"); c.style.cssText = "display:flex;flex-direction:column;gap:3px"; c.appendChild(el("h6", null, "Names they had (" + old.length + ")"));
    if (!old.length) c.appendChild(el("div", "note", "None seen yet."));
    for (const x of old.slice().reverse()) { const kind = { u: "username", g: "display name", n: "nickname", a: "avatar" }[x[0]], g = x[4] ? store("GuildStore")?.getGuild?.(x[4])?.name : "";
        const r = el("div"); r.style.cssText = "display:flex;gap:8px;align-items:center;font-size:13.5px";
        if (x[0] === "a" && x[1]) { const i = el("img"); i.src = window.__agNet.pic(window.__agFluxer.media() + "/avatars/" + id + "/" + String(x[1]).replace(/^a_/, "") + ".webp?size=64"); i.style.cssText = "width:28px;height:28px;border-radius:50%"; i.onerror = () => i.replaceWith(el("span", "note", "(an older avatar)")); r.appendChild(i); } else r.appendChild(el("b", null, x[1] || "(none)"));
        r.appendChild(el("span", "note", kind + (g ? " in " + g : "") + " · " + day(x[2]) + (x[3] && day(x[3]) !== day(x[2]) ? " – " + day(x[3]) : ""))); c.appendChild(r); }
    box.appendChild(c);
    const tz = el("div"); tz.style.cssText = "display:flex;flex-direction:column;gap:6px"; const z = zoneOf(id);
    tz.appendChild(el("h6", null, "🕒 Their time zone"));
    const fz = /^hook:/.test(id) ? "" : fxZone(id); const now = el("div", "about"); now.textContent = z ? "It's " + timeIn(z, Date.now(), true) + " for them (" + z.replace(/_/g, " ") + ")." : fz ? "Their Fluxer profile says " + fz.replace(/_/g, " ") + ": it's " + timeIn(fz, Date.now(), true) + " for them. Set it here to see their time in chat too." : "Not set."; tz.appendChild(now);
    const row = el("div", "qk"), q = el("input", "agcb-q"); q.type = "search"; q.placeholder = "Search a city or zone (Paris, Tokyo, America/…)"; q.style.flex = "1"; row.appendChild(q);
    if (z) { const clr = el("button", "hb", "Remove"); clr.onclick = () => { setZone(id, ""); window.agHub.open("agolden-people"); }; row.appendChild(clr); }
    const list = el("div", "qk"), ALL = (Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : []);
    q.oninput = () => { list.textContent = ""; const t = q.value.trim().toLowerCase().replace(/ /g, "_"); if (t.length < 2) return; for (const zz of ALL.filter((x) => x.toLowerCase().includes(t)).slice(0, 24)) { const b = el("button", "hb", zz.replace(/_/g, " ") + " · " + timeIn(zz)); b.onclick = () => { setZone(id, zz); window.agHub.open("agolden-people"); }; list.appendChild(b); } if (!list.children.length) list.appendChild(el("span", "note", "No zone matches.")); };
    tz.append(row, list); box.appendChild(tz);
    const forget = el("button", "hb", "Forget what it kept about them"); forget.style.alignSelf = "flex-start"; forget.onclick = () => { MET.delete(id); NAMES.delete(id); queueSave(); personId = null; window.agHub.open("agolden-people"); };
    box.appendChild(forget);
}
const AGF = () => window.__agFluxer;
const fxGuild = () => (AGF() && AGF().route().guildId) || null;
const fxColour = (gid, uid) => { try { const m = AGF().fl("GuildMembers")?.getMember?.(gid, uid); return (m && (m.getColorString?.() || m.colorString)) || ""; } catch (e) { return ""; } };
const fxUser = (id) => { try { return AGF().fl("Users")?.getUser?.(id) || null; } catch (e) { return null; } };
const fxName = (gid, id) => { const u = fxUser(id); let m = null; try { m = gid && AGF().fl("GuildMembers")?.getMember?.(gid, id); } catch (e) { } return (m && m.nick) || (u && (u.globalName || u.username)) || ""; };
const fxZone = (id) => { const u = fxUser(id); return (u && typeof u.timezone === "string" && u.timezone) || ""; };
const fxFiberUser = (el) => { const k = Object.keys(el).find((x) => x.startsWith("__reactFiber")); let f = k && el[k]; for (let i = 0; i < 25 && f; i++, f = f.return) { const p = f.memoizedProps || {}; const id = (p.user && p.user.id) || p.userId || (p.participant && (p.participant.userId || p.participant.user_id)) || (p.voiceState && (p.voiceState.userId || p.voiceState.user_id)); if (id && /^\d{5,}$/.test(String(id))) return String(id); } return null; };
function fxPaint(el, colour, mention) {
    if (!colour) { if (el.dataset.agplC) { el.classList.remove("agpl-rc", "agpl-rc-m"); el.style.removeProperty("--agpl-a"); delete el.dataset.agplC; } return; }
    if (el.dataset.agplC === colour) return;
    el.dataset.agplC = colour; el.classList.add("agpl-rc"); if (mention) el.classList.add("agpl-rc-m"); el.style.setProperty("--agpl-a", colour);
}
function fxMentions(root) {
    const gid = fxGuild(); if (!gid) return;
    for (const row of root.querySelectorAll("[data-flx-message-id]")) {
        const spans = row.querySelectorAll('[data-flx^="messaging.markdown.renderers.mention-renderer"]:not([style*="--mention-color"]) > [data-flx="messaging.markdown.renderers.mention-label.span"]');
        if (!spans.length) continue;
        let rec = null; try { rec = AGF().fl("Messages")?.getMessage?.(row.getAttribute("data-flx-channel-id"), row.getAttribute("data-flx-message-id")); } catch (e) { }
        const byName = new Map(); for (const m of String((rec && rec.content) || "").matchAll(/<@!?(\d+)>/g)) { const n = fxName(gid, m[1]); if (n) byName.set("@" + n, m[1]); }
        for (const s of spans) { const id = byName.get(s.textContent.trim()); fxPaint(s, on("colourMentions") && id ? fxColour(gid, id) : "", true); }
    }
}
function fxVoice(root) {
    const gid = fxGuild(); if (!gid) return;
    for (const s of root.querySelectorAll('[data-flx^="app.voice-participant-item.participant-name"], [data-flx="app.grouped-voice-participant.participant-name"]')) {
        let id = s.dataset.agplU; if (!id) { id = fxFiberUser(s) || "-"; s.dataset.agplU = id; }
        fxPaint(s, on("colourVoice") && id !== "-" ? fxColour(gid, id) : "");
    }
}
function fxReactorsList(root) {
    const gid = fxGuild(); if (!gid) return;
    for (const r of root.querySelectorAll('[data-flx="app.message-reactions-content.reactor-list-item.div"][data-user-id]')) {
        const n = r.querySelector('[data-flx^="app.message-reactions-content.reactor-list-item.reactor-name"]'); if (n) fxPaint(n, on("colourReactions") ? fxColour(gid, r.getAttribute("data-user-id")) : "");
    }
}

const WHO = new Map();
const fxEmojiKey = (e) => e && e.name ? (e.id ? e.name + ":" + e.id : e.name) : null;
function fxEmoji(btn, rec) {
    const k = Object.keys(btn).find((x) => x.startsWith("__reactFiber")); let f = k && btn[k];
    for (let i = 0; i < 15 && f; i++, f = f.return) { const p = f.memoizedProps || {}; const e = p.reaction && p.reaction.emoji; if (e && e.name) return fxEmojiKey(e); }
    if (rec && Array.isArray(rec.reactions)) { const row = btn.closest("[data-flx-message-id]"), all = row ? [...row.querySelectorAll('[data-flx="channel.message-reactions.message-reaction-item.reaction-button.click"]')] : [], i = all.indexOf(btn), r = i >= 0 && rec.reactions.length === all.length ? rec.reactions[i] : null; if (r && r.emoji) return fxEmojiKey(r.emoji); }
    const img = btn.querySelector("img"); const m = img && /\/emojis\/(\d+)/.exec(img.src || "");
    return m ? String(img.alt || "").replace(/^:|:$/g, "") + ":" + m[1] : null;
}
function fxWho(root) {
    for (const btn of root.querySelectorAll('[data-flx="channel.message-reactions.message-reaction-item.reaction-button.click"]')) {
        const row = btn.closest("[data-flx-message-id]"); if (!row) continue;
        const cid = row.getAttribute("data-flx-channel-id"), mid = row.getAttribute("data-flx-message-id"); let rec = null; try { rec = AGF().fl("Messages")?.getMessage?.(cid, mid); } catch (e) { } const emoji = fxEmoji(btn, rec); if (!emoji) continue;
        const cw = btn.querySelector('[data-flx$="count-wrapper"]'), count = parseInt(String((cw && cw.textContent) || "0").replace(/\D/g, ""), 10) || 0;
        const key = mid + ":" + emoji + ":" + count;
        let box = btn.querySelector(":scope .agpl-wr");
        if (!on("whoReacted") || !count) { if (box) box.remove(); continue; }
        if (!box) { box = document.createElement("span"); box.className = "agpl-wr"; box.setAttribute("aria-hidden", "true"); (btn.querySelector('[data-flx$="reaction-inner"], div') || btn).appendChild(box); }
        if (box.dataset.k === key) continue;
        const got = WHO.get(key);
        if (!got) {
            if (box.dataset.w !== key) { box.dataset.w = key; const job = () => AGF().rest("GET", "/v1/channels/" + cid + "/messages/" + mid + "/reactions/" + encodeURIComponent(emoji) + "/users?limit=" + Math.min(25, (Number(CTX.settings.get("whoMax")) || 5) + 5))
                .then((r) => { const list = Array.isArray(r) ? r : (r && Array.isArray(r.items) ? r.items : []); WHO.set(key, list.map((x) => (x && x.user) || x)); if (WHO.size > 2000) WHO.delete(WHO.keys().next().value); fxSoon(); }, (e) => { if (e && e.status === 429) throw e; WHO.set(key, []); fxSoon(); });
              askWhenSeen(btn, key, job); }
            continue;
        }
        box.dataset.k = key; box.textContent = "";
        const max = Number(CTX.settings.get("whoMax")) || 5; let blocked = 0; const shown = [];
        
        for (const u of got) { if (!u || !u.id) continue; if (isHidden(u.id)) blocked++; else if (shown.length < max) shown.push(u); }
        for (const u of shown) { const i = document.createElement("img"); i.className = "agpl-wra"; i.alt = ""; i.draggable = false; i.src = window.__agNet.pic(AGF().avatarURL(u, 32)); box.appendChild(i); }

        const extra = Math.max(0, Math.max(count, got.length) - blocked - shown.length);
        if (on("whoExtra") && shown.length && extra > 0) { const x = document.createElement("span"); x.className = "agpl-wrx"; x.textContent = extra > 99 ? "+99+" : "+" + extra; box.appendChild(x); }
    }
}
function fxCount(root) {
    const aside = root.querySelector('[data-flx="channel.member-list-container.member-list-container"]') || (root.matches && root.matches('[data-flx="channel.member-list-container.member-list-container"]') ? root : null); if (!aside) return;
    let bar = aside.querySelector(":scope > .agpl-mc"); const k = on("memberCount") ? counts() : "";
    if (!k) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement("div"); bar.className = "agpl-mc agpl-mc-fx"; aside.insertBefore(bar, aside.firstChild); }
    if (bar.dataset.k === k) return; bar.dataset.k = k; const [m, o] = k.split("|");
    bar.innerHTML = '<span title=""><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg><strong></strong></span><span title=""><i class="agpl-online"></i><strong></strong></span>';
    const [a, b] = bar.querySelectorAll("span"); a.title = m + " members"; a.querySelector("strong").textContent = num(m); b.title = o + " online"; b.querySelector("strong").textContent = num(o);
}
function fxChatTime(root) {
    for (const head of root.querySelectorAll('[data-flx^="channel.user-message.message-author-row"]')) {
        const row = head.closest("[data-flx-message-id]"); if (!row) continue;
        let rec = null; try { rec = AGF().fl("Messages")?.getMessage?.(row.getAttribute("data-flx-channel-id"), row.getAttribute("data-flx-message-id")); } catch (e) { }
        const who = rec ? AGF().personKey(rec) : row.getAttribute("data-flx-author-id"), z = who && on("chatTime") ? zoneOf(who) : "";
        let t = head.querySelector(":scope > .agpl-ct");
        if (!z) { if (t) t.remove(); continue; }
        const at = rec && rec.timestamp ? +new Date(rec.timestamp) : (() => { const tm = head.querySelector("time[datetime]"); return tm ? Date.parse(tm.getAttribute("datetime")) : Date.now(); })();
        const text = "🕒 " + timeIn(z, at), title = "Their time when they sent it (" + z.replace(/_/g, " ") + "). Now there: " + timeIn(z, Date.now(), true);
        if (!t) { t = document.createElement("span"); t.className = "agpl-ct"; head.appendChild(t); }
        if (t.textContent !== text) t.textContent = text; if (t.title !== title) t.title = title;
    }
}

let fluxT = 0, fxMo = null, fxIv = 0, fxChan = "";
function fxRun() {
    fluxT = 0; if (!CTX) return;
    for (const f of [fxMentions, fxVoice, fxReactorsList, fxWho, fxCount, fxChatTime]) { try { f(document.body); } catch (e) { } }
}
const fxSoon = () => { if (!fluxT) fluxT = setTimeout(fxRun, 120); };
function fxSeeChannel() {
    const cid = AGF().route().channelId; if (!cid || cid === fxChan) return; fxChan = cid;
    setTimeout(() => { try { if (!CTX || CTX.settings.get("met") !== true) return; const cm = AGF().fl("Messages")?.getMessages?.(cid); const arr = cm && typeof cm.toArray === "function" ? cm.toArray() : []; const dm = isDm(cid); for (const m of arr) seeMessage(m, dm); } catch (e) { } }, 1500);
}
function fxStart(ctx) {
    fxMo = new MutationObserver((list) => { for (const m of list) if (m.addedNodes.length || m.type === "characterData") { fxSoon(); break; } });
    fxMo.observe(document.body, { childList: true, subtree: true });
    fxIv = setInterval(() => { try { fxSeeChannel(); fxRun(); } catch (e) { } }, 3000);
     
    setSubs.add(fxSoon); fxSoon();
    ctx.onDispose(() => { fxMo && fxMo.disconnect(); fxMo = null; clearInterval(fxIv); clearTimeout(fluxT); fluxT = 0; setSubs.delete(fxSoon);
         
        document.querySelectorAll(".agpl-wr, .agpl-mc-fx, .agpl-ct").forEach((n) => n.remove());
        
        document.querySelectorAll("[data-agpl-c]").forEach((n) => { n.classList.remove("agpl-rc", "agpl-rc-m"); n.style.removeProperty("--agpl-a"); delete n.dataset.agplC; }); });
}

const CSS = `
.agpl-rc{--agpl-x:oklch(from var(--agpl-a) max(l,.66) c h);color:var(--agpl-x)}
.theme-light .agpl-rc{--agpl-x:oklch(from var(--agpl-a) min(l,.5) c h)}
.agpl-rc[data-grad]{--agpl-y:oklch(from var(--agpl-b) max(l,.66) c h);--agpl-z:oklch(from var(--agpl-c,var(--agpl-a)) max(l,.66) c h);background-image:linear-gradient(90deg,var(--agpl-x),var(--agpl-y),var(--agpl-z));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
[data-flx^="messaging.markdown.renderers.mention-renderer"]:has(> .agpl-rc-m){background:none!important;padding:0!important}
.agpl-rc-m{--agpl-t:color-mix(in oklab,var(--agpl-a) 20%,transparent);padding:0 2px;border-radius:3px;font-weight:500;background-color:var(--agpl-t)}
[data-flx^="messaging.markdown.renderers.mention-renderer"]:hover > .agpl-rc-m,.agpl-rc-m:hover{--agpl-t:color-mix(in oklab,var(--agpl-a) 34%,transparent)}
.agpl-rc-m[data-grad]{background-image:linear-gradient(90deg,var(--agpl-x),var(--agpl-y),var(--agpl-z)),linear-gradient(var(--agpl-t),var(--agpl-t));-webkit-background-clip:text,padding-box;background-clip:text,padding-box;background-color:transparent}
.agpl-tn{display:inline-flex;align-items:baseline;gap:4px}.agpl-tn>strong,.agpl-tn>b{color:inherit}
.agpl-ta{align-self:center;width:16px;height:16px;border-radius:50%;object-fit:cover}
.agpl-dots-w{display:inline-flex;flex:none}
.agpl-dots{display:inline-flex;flex:none;align-items:center;gap:2px;margin-inline:4px;color:#e3b341}
.agpl-dots>span{width:4px;height:4px;border-radius:50%;background:currentColor;opacity:.4;animation:agpl-dot 1.2s ease-in-out infinite}
.agpl-dots>span:nth-child(2){animation-delay:.15s}.agpl-dots>span:nth-child(3){animation-delay:.3s}
@keyframes agpl-dot{0%,60%,100%{opacity:.4;transform:none}30%{opacity:1;transform:translateY(-2px)}}
@media (prefers-reduced-motion:reduce){.agpl-dots>span{animation:none}}
.agpl-wr{display:inline-flex;align-items:center;margin-inline-start:6px;pointer-events:none}.agpl-wr:empty{margin-inline-start:0}
.agpl-wra{width:16px;height:16px;border-radius:8px;object-fit:cover;outline:1px solid var(--background-base-lower,#1e1f22)}
.agpl-wra+.agpl-wra{margin-inline-start:-4px}
.agpl-wrx{padding-inline-start:5px;font-size:12px;opacity:.75}
.agpl-mc-fx{position:sticky!important;top:0;z-index:2;background:inherit}.agpl-wr{display:inline-flex;align-items:center;margin-inline-start:6px;pointer-events:none}
.agpl-mc{position:absolute;inset:0 0 auto;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:28px;height:48px;padding:0 16px;white-space:nowrap;border-bottom:1px solid var(--border-subtle,rgb(151 151 159 / .12))}
.agpl-mc span{display:flex;align-items:center;gap:6px}.agpl-mc svg{color:#e3b341}
.agpl-mc strong{font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--header-primary,#f2f3f5)}
.agpl-ct{margin-left:6px;font-size:12px;font-weight:500;color:#e3b341;opacity:.85;white-space:nowrap}
.agpl-online{width:9px;height:9px;border-radius:50%;background:var(--status-positive,#23a55a);display:inline-block}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("agolden-people", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        CTX = ctx; const S = ctx.settings;
        const bump = () => { setTick++; setSubs.forEach((l) => l()); };
        if (typeof S.onChange === "function") S.onChange(bump);
        window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-people"] = { name: "aGolden People", schema: settings, get: (k) => S.get(k), set: (k, v) => { S.set(k, v); bump(); } };
        loadMet();
        fxStart(ctx);
        const F = find((v) => typeof v?.subscribe === "function" && typeof v?.unsubscribe === "function" && typeof v?.dispatch === "function" && typeof v?.isDispatching === "function");
        if (F) { F.subscribe("MESSAGE_CREATE", onFlux); F.subscribe("LOAD_MESSAGES_SUCCESS", onFlux); ctx.onDispose(() => { F.unsubscribe("MESSAGE_CREATE", onFlux); F.unsubscribe("LOAD_MESSAGES_SUCCESS", onFlux); }); }
        ctx.onDispose(() => { if (saveT) { clearTimeout(saveT); saveT = 0; } });
        
        const openPerson = (id) => { personId = id; window.agHub ? window.agHub.open("agolden-people") : null; };
        ctx.contextMenu("user-context", (children, props) => {
            const u0 = props && props.user, u = u0 && u0.personKey ? Object.assign({}, u0, { id: u0.personKey }) : u0; if (!u || !u.id || u.id === me() || !Menu) return;
            const z = zoneOf(u.id) || (u0 && !u0.webhook ? fxZone(u0.id) : "");
            children.push(h(Menu.Group, { key: "agpl" },
                h(Menu.Item, { id: "agpl-met", label: "👋 Have we met?", action: () => openPerson(u.id) }),
                h(Menu.Item, { id: "agpl-tz", label: z ? "🕒 Their time: " + timeIn(z, Date.now(), true) : "🕒 Set their time zone…", action: () => openPerson(u.id) })));
        });

        const flip = (k) => { S.set(k, S.get(k) !== true); bump(); };
        window.agActions = window.agActions || {};
        window.agActions["agolden-people"] = { name: "aGolden People",
            icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>',
            summary: () => { if (personId) personId = null; const k = counts(); if (!k) return "Role colours, who reacted, have we met"; const [m, o] = k.split("|"); return num(m) + " members · " + num(o) + " online here"; },
            quick: [
                { label: "🎨 Role colours", on: () => on("colourMentions") || on("colourVoice") || on("colourReactions"), toggle: () => { const v = !(on("colourMentions") || on("colourVoice") || on("colourReactions")); for (const k of ["colourMentions", "colourVoice", "colourReactions"]) S.set(k, v); bump(); } },
                { label: "👀 Who reacted", on: () => on("whoReacted"), toggle: () => flip("whoReacted") },
            ],
            tab: { render(box) {
                const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
                if (personId) return personView(box, el);
                { const c = el("div"); c.style.cssText = "display:flex;flex-direction:column;gap:6px";
                  const q = el("input", "agcb-q"); q.type = "search"; q.placeholder = loaded ? "👋 Look someone up (" + MET.size + " people seen)" : "👋 Loading what it kept…"; const list = el("div", "qk");
                  q.oninput = () => { list.textContent = ""; const t = q.value.trim().toLowerCase(); if (t.length < 2) return; const U = store("UserStore"); let n = 0;
                      for (const id of new Set([...MET.keys(), ...NAMES.keys()])) { const u = U?.getUser?.(id), hist = NAMES.get(id) || [], all = [u?.username, u?.globalName, ...hist.filter((n) => n.kind !== "a").map((n) => n.value)].filter(Boolean).join(" ").toLowerCase();
                          if (!all.includes(t)) continue; const b = el("button", "hb", (u?.globalName || u?.username || nameKept(hist) || id)); b.onclick = () => { personId = id; window.agHub.open("agolden-people"); }; list.appendChild(b); if (++n >= 30) break; }
                      if (!n) list.appendChild(el("span", "note", "Nobody it has seen matches.")); };
                  c.append(q, list); box.appendChild(c); setTimeout(() => q.focus(), 30); }
                if (RENAMES.length && on("renames")) { const c = el("div"); c.style.cssText = "display:flex;flex-direction:column;gap:2px"; const hd = el("div", "qk"); hd.append(el("b", null, "Renamed since Fluxer started")); const clr = el("button", "hb", "Clear"); clr.onclick = () => { RENAMES.length = 0; window.agHub.open("agolden-people"); }; hd.appendChild(clr); c.appendChild(hd);
                    for (const r of RENAMES.slice(0, 8)) { const d = el("div", "note"); d.textContent = (r[2] || "(none)") + " → " + (r[3] || "(none)") + " · " + ({ u: "username", g: "display name", n: "server nickname" }[r[1]] || "") + " · " + agoTxt(r[4]); d.style.cursor = "pointer"; d.onclick = () => { personId = r[0]; window.agHub.open("agolden-people"); }; c.appendChild(d); } box.appendChild(c); }
                const k = counts(); if (k) { const [m, o] = k.split("|"); const top = el("div", "about"); top.textContent = "👥 This server: " + num(m) + " members, " + num(o) + " online."; box.appendChild(top); }
                const group = (title, text, keys) => {
                    const c = el("div"); c.style.cssText = "display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid rgba(227,179,65,.25);border-radius:6px";
                    c.appendChild(el("b", null, title)); c.appendChild(el("div", "note", text));
                    const row = el("div", "qk");
                    for (const [key, label] of keys) {
                        const d = settings[key];
                        if (d.type === "number") { const s = el("select", "agcb-sel"); for (let i = d.min; i <= d.max; i++) { const o = el("option", null, i + " avatars"); o.value = String(i); s.appendChild(o); } s.value = String(S.get(key) || d.default); s.onchange = () => { S.set(key, Number(s.value)); bump(); }; row.appendChild(s); continue; }
                        const b = el("button", "hb"); const show = () => { const v = S.get(key) === true; b.classList.toggle("on", v); b.textContent = label + (v ? ": on" : ": off"); };
                        b.onclick = () => { flip(key); show(); }; show(); row.appendChild(b);
                    }
                    c.appendChild(row); box.appendChild(c);
                };
                group("🎨 Role colours", "People's role colour where Fluxer leaves it grey or blue.", [["colourMentions", "Mentions"], ["colourVoice", "Voice channels"], ["colourReactions", "Reactions list"]]);
                group("👀 Who reacted", "Avatars of who reacted, on each reaction you can see (Fluxer is asked slowly, at most 20 a minute).", [["whoReacted", "Who reacted"], ["whoMax", ""], ["whoExtra", "+N for the rest"]]);
                
                group("👥 Member count", "Members and online at the top of a server's member list.", [["memberCount", "Member count"]]);
                
                group("👋 Have we met?", "When you first saw someone and first DMed them, and the names they had. Kept on this computer only (Fluxer's own browser storage); right-click a person → 👋 Have we met?", [["met", "Remember who I see"], ["names", "Old names"], ["renames", "Rename news"]]);
                group("🕒 Time zones", "Right-click a person → 🕒 Set their time zone. Their time shows next to their name in chat.", [["chatTime", "Their time in chat"]]);
                const zn = Object.keys(zones()).length; if (zn) box.appendChild(el("div", "note", "🕒 " + zn + " " + (zn === 1 ? "person has" : "people have") + " a time zone."));
            } } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => {
            CTX = null; bump();
            for (const id of ["agolden-people"]) { if (window.agActions) delete window.agActions[id]; if (window.agPrefs) delete window.agPrefs[id]; }
            window.dispatchEvent(new Event("agactions"));
            toAsk.clear(); if (eyes) eyes.disconnect(); eyes = null;
        });
    },
    stop() { },
});

});
