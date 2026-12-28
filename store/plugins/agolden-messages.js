window.__agFluxer && window.__agFluxer.define("agolden-messages", {"id":"agolden-messages","name":"Messages","version":"1.0.0","description":"Deleted and edited messages stay readable, for you only."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, getStore, filters, find, Dispatcher, React, Menu } = require("@agolden/api");
const h = (...a) => React.createElement(...a);

const LINKS = `
twitter | X / Twitter | x.com twitter.com | */status/# | fixupx.com fxtwitter.com fixvx.com vxtwitter.com
instagram | Instagram | instagram.com | ppreelvideo/# */photo/# tcommentsspostpostartworks/# | phixiv.net
tumblr | Tumblr | tumblr.com | */# | tpmblr.com`;
const SERVICES = LINKS.trim().split("\n").map((row) => {
    const [id, name, from, posts, sites] = row.split("|").map((cell) => cell.trim()), words = from.split(" ");
    return { id, name, from: words.filter((w) => w[0] !== "+"), short: words.filter((w) => w[0] === "+").map((w) => w.slice(1)), posts: posts.split(" ").map((p) => p.split("/")), sites: sites.split(" ") };
});
const settings = Object.assign({
    keepDeleted: { type: "boolean", label: "Keep deleted messages", description: "They stay in the chat marked in red, and go to the list in the aG menu", default: false },
    keepPics: { type: "select", label: "Keep the pictures of deleted messages", description: "A deleted picture is gone from the server at once, so pictures are copied to this PC when they come in (up to 15 MB each)", default: "dms", options: [{ value: "dms", label: "In DMs and group DMs" }, { value: "all", label: "In servers too (more disk and traffic)" }, { value: "off", label: "Off" }] },
    picDays: { type: "number", label: "Pictures nobody deleted: days kept", description: "Then their copy goes (500 MB at most)", default: 7, min: 1, max: 60, step: 1 },
    logEdits: { type: "boolean", label: "Show what edited messages said before", description: "Under the message, in grey", default: false },
    ignoreOwnDeletes: { type: "boolean", label: "Not my own deletes", description: "When you delete a message, it really goes", default: false },
    ignoreSelf: { type: "boolean", label: "Not my own messages at all", description: "", default: false },
    ignoreBots: { type: "boolean", label: "Not bots", description: "", default: false },
    keepDays: { type: "number", label: "Deleted list: days kept", description: "Older ones leave the list", default: 30, min: 1, max: 365, step: 1 },
    exemptChannels: { type: "string", label: "Never in these channels", description: "Channel IDs, comma-separated (right-click a channel → aGolden Messages also adds it)", default: "" },
    exemptUsers: { type: "string", label: "Never for these people", description: "User IDs, comma-separated", default: "" },
    exemptGuilds: { type: "string", label: "Never in these servers", description: "Server IDs, comma-separated", default: "" },
    fixEmbeds: { type: "boolean", label: "Fix embeds", description: "Links to posts you send are rewritten so their videos and pictures play in Fluxer", default: false },
}, Object.fromEntries(SERVICES.map((s) => [s.id, { type: "select", label: "Fix embeds: " + s.name, default: s.sites[0], options: s.sites.map((x) => ({ value: x, label: x })).concat([{ value: "off", label: "Leave as it is" }]) }])));

const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
let CTX = null;
const S = () => CTX.settings;
const ids = (k) => new Set(String(S().get(k) || "").split(",").map((x) => x.trim()).filter(Boolean));
const feed = (text, go) => { try { window.agFeed = window.agFeed || []; window.agFeed.unshift({ at: Date.now(), from: "agolden-messages", icon: "🗑", text, go }); window.agFeed.length = Math.min(window.agFeed.length, 60); window.dispatchEvent(new Event("agfeed")); } catch (e) { } };

const sameSite = "www m mobile old new".split(" ");
const isPost = (shape, path) => path.length >= shape.length && shape.every((want, i) => want === "*" || (want === "#" ? Number(path[i]) > 0 : want === path[i]));
function fixLink(link) {
    let at; try { at = new URL(link); } catch (e) { return link; }
    const path = at.pathname.split("/").filter(Boolean), moved = (host) => "https://" + host + at.pathname + at.hash;
    for (const service of SERVICES) {
        const home = service.from.find((d) => ("." + at.hostname).endsWith("." + d)), to = S().get(service.id) || service.sites[0];
        if (!home) continue;
        const front = at.hostname.slice(0, at.hostname.length - home.length).replace(".", "");
        if (to === "off" || !path.length) break;
        if (service.short.includes(front)) return moved(front + "." + to);
        if (front && !sameSite.includes(front)) break;
        return service.posts.some((shape) => isPost(shape, path)) ? moved(to) : link;
    }
    return link;
}
const fixMessage = (text) => typeof text !== "string" ? text : text.split(/(```[^]*?```|`[^`\n]+`)/).map((part, i) => i % 2 ? part : part.replace(/<https?:[^\s>]*>|https?:\/\/[^\s<>"'`|*()[\]]+/g, (found) => {
    if (found[0] === "<") return found;
    let end = found.length; while (".,!?:;~".includes(found[end - 1])) end--;
    return fixLink(found.slice(0, end)) + found.slice(end);
})).join("");
const DELETED = new Map();
const EDITS = new Map();
let saveT = 0;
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
const KEPT = notebook("agolden-public-messages");
async function load() {
    try {
        const cut = Date.now() - (Number(S().get("keepDays")) || 30) * 864e5;
        for (const [k, v] of await KEPT.read("deleted")) if (v.deletedAt >= cut) DELETED.set(k, v);
        for (const [k, was] of await KEPT.read("edits")) if (was.length && was[was.length - 1].at >= cut) EDITS.set(k, was);
    } catch (e) { CTX?.logger?.error("aGolden Messages: couldn't read its list", e); }
    paintAll();
}
const save = () => { saveT = saveT || setTimeout(() => { saveT = 0; KEPT.write("deleted", DELETED).then(() => KEPT.write("edits", EDITS)).catch(() => { }); }, 3000); };
const exempt = (m, cid) => {
    if (!m) return true; const a = m.author || {};
    if (S().get("ignoreBots") === true && a.bot && !(m.webhookId || m.webhook_id)) return true;
    if (S().get("ignoreSelf") === true && a.id === store("UserStore")?.getCurrentUser?.()?.id) return true;
    const ch = store("ChannelStore")?.getChannel?.(cid);
    return ids("exemptChannels").has(cid) || (ch?.parent_id && ids("exemptChannels").has(ch.parent_id)) || ids("exemptUsers").has(a.id) || (ch?.guild_id && ids("exemptGuilds").has(ch.guild_id));
};
let takeOut = () => { };
const picKey = (cid, mid) => cid + "_" + mid, SEEN = new Set(), SHOWN = new Map();
const okPic = (u) => { try { const x = new URL(u); return x.protocol === "https:" && x.pathname.includes("/attachments/"); } catch (e) { return false; } };
const isPic = (x) => /^image\/(png|jpe?g|gif|webp|avif)/i.test(x.content_type || x.contentType || "") || (!(x.content_type || x.contentType) && /\.(png|jpe?g|gif|webp|avif)$/i.test(x.filename || x.name || ""));
const picsOf = (m) => Array.from((m && m.attachments) || []).map((x, i) => ({ i, x })).filter(({ x }) => isPic(x) && !(x.size > 15e6));
const chanOf = (cid) => store("ChannelStore")?.getChannel?.(cid) || store("ChannelStore")?.getBasicChannel?.(cid);
let picLine = Promise.resolve();
async function picsIn(m, cid) { let n = 0; for (const { i, x } of picsOf(m)) for (const u of [x.url, x.proxy_url || x.proxyURL]) { if (!u || !okPic(u)) continue; try { if (await CTX.native.call("picSave", picKey(cid, m.id), i, u)) { n++; break; } } catch (e) { } } return n; }
function savePics(m, cid, seen) {
    const how = S().get("keepPics") || "dms", k = cid + ":" + m.id; if (how === "off" || S().get("keepDeleted") !== true || SEEN.has(k) || !picsOf(m).length) return;
    const ch = chanOf(cid), gid = ch?.guild_id || ch?.guildId || m.guild_id; if ((how !== "all" && (gid || (!ch && !seen))) || exempt(m, cid)) return;
    if (Date.now() - (+new Date(m.timestamp) || Date.now()) > (Number(S().get("picDays")) || 7) * 864e5) return;
    SEEN.add(k); if (SEEN.size > 5000) SEEN.delete(SEEN.values().next().value);
    picLine = picLine.then(() => (CTX ? picsIn(m, cid) : 0)).catch(() => { });
}
async function keepPics(v, m) {
    if ((S().get("keepPics") || "dms") === "off" || !picsOf(m).length) return;
    try { await picLine; const key = picKey(v.cid, v.mid); await picsIn(m, v.cid); const n = await CTX.native.call("picKeep", key); if (!n || !DELETED.has(v.cid + ":" + v.mid)) { if (n) CTX.native.call("picDrop", key); return; }
        v.pics = n; v.allPics = n >= Array.from(m.attachments).filter((x) => isPic(x) || /^video\//i.test(x.content_type || x.contentType || "")).length; save(); paint(v.cid, v.mid); } catch (e) { }
}
const picsFor = (v) => { const k = v.cid + ":" + v.mid; let p = SHOWN.get(k); if (!p) { p = CTX.native.call("picGet", picKey(v.cid, v.mid)).catch(() => []); SHOWN.set(k, p); if (SHOWN.size > 30) SHOWN.delete(SHOWN.keys().next().value); } return p; };
const dropPics = (list) => { const l = list.filter((v) => v.pics); for (const v of l) SHOWN.delete(v.cid + ":" + v.mid); if (l.length) try { Promise.resolve(CTX.native.call("picDrop", l.map((v) => picKey(v.cid, v.mid)))).catch(() => { }); } catch (e) { } };
const sweepPics = () => { try { Promise.resolve(CTX.native.call("picSweep", (S().get("keepPics") || "dms") === "off" ? 0 : Number(S().get("picDays")) || 7, Number(S().get("keepDays")) || 30)).catch(() => { }); } catch (e) { } };
function openPic(src, name) {
    const o = document.createElement("div"), im = document.createElement("img"), a = document.createElement("a"); o.className = "agml-pv"; im.src = window.__agNet.pic(src); a.href = src; a.download = name; a.textContent = "Save the picture";
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); shut(); } }, shut = () => { o.remove(); document.removeEventListener("keydown", key, true); };
    a.onclick = (e) => e.stopPropagation(); o.onclick = shut; document.addEventListener("keydown", key, true); o.append(im, a); document.body.appendChild(o);
}
function picBox(v, box) { picsFor(v).then((l) => { box.textContent = ""; l.forEach((src, i) => { const im = document.createElement("img"); im.src = window.__agNet.pic(src); im.alt = im.title = "Kept picture " + (i + 1) + " of a deleted message"; im.onclick = (e) => { e.stopPropagation(); openPic(src, (v.files && v.files.length === l.length && v.files[i].name) || "deleted-" + v.mid + "-" + (i + 1) + "." + src.slice(11, src.indexOf(";")).replace("jpeg", "jpg")); }; box.appendChild(im); }); }); return box; }

const mine = new Map();
const RECENT = new Map(), RECENT_MAX = 6000;
const TEXTS = new Map(), TEXTS_MAX = 20000;
function saidNow(k, t) { TEXTS.delete(k); TEXTS.set(k, t); if (TEXTS.size > TEXTS_MAX) TEXTS.delete(TEXTS.keys().next().value); }
function remember(m) { if (!m || !m.id || !m.channel_id) return; const k = m.channel_id + ":" + m.id, old = RECENT.get(k); if (old) RECENT.delete(k); RECENT.set(k, old ? Object.assign({}, old, m) : m); if (typeof m.content === "string") saidNow(k, m.content); if (RECENT.size > RECENT_MAX) for (const x of RECENT.keys()) { RECENT.delete(x); if (RECENT.size <= RECENT_MAX) break; } try { savePics(m, m.channel_id); } catch (e) { } }
function jumpTo(v) { history.pushState(null, "", "/channels/" + (v.gid || "@me") + "/" + v.cid + "/" + v.mid); dispatchEvent(new PopStateEvent("popstate", { state: null })); }
const nameOf = (a) => (a && (a.globalName || a.global_name || a.username)) || "?";
function keep(cid, mid) {
    const k = cid + ":" + mid;
    if (DELETED.has(k)) return true;
    if (S().get("keepDeleted") !== true) return false;
    const at = mine.get(k); mine.delete(k); if (at && Date.now() - at < 60000 && S().get("ignoreOwnDeletes") === true) return false;
    const inStore = store("MessageStore")?.getMessage?.(cid, mid), raw = RECENT.get(k), m = inStore || raw; if (!m || exempt(m, cid)) return false;
    if (!inStore && S().get("ignoreOwnDeletes") === true && window.__agFluxer.fl("Messages")?.getMessages?.(cid)?.ready) return false;
    const ch = store("ChannelStore")?.getChannel?.(cid) || store("ChannelStore")?.getBasicChannel?.(cid);
    DELETED.set(k, { cid, mid, gid: ch?.guild_id || raw?.guild_id || "", dm: !(ch?.guild_id || raw?.guild_id), author: nameOf(m.author), authorId: m.author?.id || "", content: m.content || "", files: (m.attachments || []).map((x) => ({ name: x.filename, url: x.url, type: x.content_type || x.contentType || "" })), at: +new Date(m.timestamp) || Date.now(), deletedAt: Date.now(), raw: inStore ? undefined : raw });
    save(); feed((m.author ? nameOf(m.author) : "Someone") + " deleted" + (ch && !ch.guild_id ? " (DM)" : "") + ": " + (m.content || (m.attachments || []).length + " file(s)").slice(0, 80), () => jumpTo({ gid: ch?.guild_id || raw?.guild_id || "", cid, mid })); paint(cid, mid); keepPics(DELETED.get(k), m);
    return true;
}

function onEdit(next) {
    if (S().get("logEdits") !== true || !next?.id) return;
    const cid = next.channel_id, k = cid + ":" + next.id, now = next.content, seen = TEXTS.get(k); if (typeof now !== "string" || seen === now) return;
    const held = store("MessageStore")?.getMessage?.(cid, next.id), old = held || RECENT.get(k) || next, was = typeof held?.content === "string" ? held.content : seen;
    saidNow(k, now); if (typeof was === "string" && was !== now && !exempt(old, cid)) wasEdited(k, was, old);
}
function wasEdited(k, was, m) {
    const list = EDITS.get(k) || []; list.push({ content: was, at: +new Date((m.id && (m.editedTimestamp || m.edited_timestamp)) || m.timestamp) || Date.now() });
    EDITS.set(k, list.slice(-20)); save(); setTimeout(() => paint(...k.split(":")), 60);
}
function onScreen(m, cid) {
    if (!m || typeof m.content !== "string") return; const k = cid + ":" + m.id, was = TEXTS.get(k); if (was === m.content) return; saidNow(k, m.content);
    if (was !== undefined && (m.editedTimestamp || m.edited_timestamp) && S().get("logEdits") === true && !exempt(m, cid)) wasEdited(k, was, { timestamp: m.timestamp });
}
function paint(cid, mid) {
    const k = cid + ":" + mid, li = document.getElementById("chat-messages-" + cid + "-" + mid); if (!li) return;
    li.toggleAttribute("data-agml-del", DELETED.has(k));
    { let lab = li.querySelector(".agml-dl"); if (!DELETED.has(k)) lab?.remove(); else if (!lab) { const parts = li.querySelectorAll('[data-flx^="channel.user-message.message-content"], [data-flx^="channel.user-message.container"]'), last = parts[parts.length - 1]; if (last) { lab = document.createElement("div"); lab.className = "agml-dl"; lab.textContent = "(deleted)"; last.appendChild(lab); } } }
    const body = (li.querySelector('[data-flx^="channel.user-message.render-message-content.div"]') || li.querySelector('[data-flx^="channel.user-message.message-text"]')), ed = EDITS.get(k);
    let box = li.querySelector(".agml-ed");
    if (ed && ed.length && S().get("logEdits") === true && body) {
        if (!box) { box = document.createElement("div"); box.className = "agml-ed"; body.insertAdjacentElement(body.matches('[data-flx^="channel.user-message.message-text"]') ? "beforeend" : "afterend", box); }
        const want = ed.map((x) => x.at + x.content).join("|"); if (box.dataset.k !== want) { box.dataset.k = want; box.textContent = ""; for (const x of ed) { const d = document.createElement("div"); d.textContent = x.content || "(empty)"; d.title = "Before " + new Date(x.at).toLocaleString(); box.appendChild(d); } }
    } else if (box) box.remove();
    const v = DELETED.get(k), n = (v && v.pics) || 0; let pb = li.querySelector(".agml-pics"); li.toggleAttribute("data-agml-pics", !!(n && v.allPics));
    if (!n) pb?.remove(); else if (!pb) { const at = picPlace(li, mid); if (at) { pb = document.createElement("div"); pb.className = "agml-pics"; at.appendChild(pb); picBox(v, pb); } }
}
const picPlace = (li, mid) => li.querySelector('[data-flx$=".mosaic-container-wrapper"]')?.parentElement || li.querySelector('[data-flx^="channel.user-message.message-text"]') || li;
const LOOKED = new WeakSet();
function paintAll() { for (const li of document.querySelectorAll('[id^="chat-messages-"]')) { const m = /^chat-messages-(\d+)-(\d+)$/.exec(li.id); if (m && !LOOKED.has(li) && LOOKED.add(li) && !DELETED.has(m[1] + ":" + m[2])) try { const x = store("MessageStore")?.getMessage?.(m[1], m[2]); onScreen(x, m[1]); if (x && x.attachments?.length) savePics(x, m[1], true); } catch (e) { } if (m && (DELETED.has(m[1] + ":" + m[2]) || EDITS.has(m[1] + ":" + m[2]) || li.hasAttribute("data-agml-del") || li.querySelector(".agml-ed"))) paint(m[1], m[2]); } }

const Shield = (() => { let B; return ({ children, fallback }) => { B ??= class extends React.Component { constructor(p) { super(p); this.state = { bad: false }; } static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? this.props.fallback : this.props.children; } }; return h(B, { fallback }, children); }; })();

const CSS = `
[data-agml-del] [data-flx^="channel.user-message.message-text"],[data-agml-del] [data-flx^="channel.user-message.message-text"] *{color:#f26d6d!important}
[data-agml-del]{background:linear-gradient(90deg,rgba(242,63,67,.12),transparent 60%)!important;box-shadow:inset 2px 0 0 #f23f43}
[data-agml-del] [data-flx^="channel.embeds"] img,[data-agml-del] video{opacity:.75;filter:saturate(.6)}
.agml-dl{font-size:11px;color:#f23f43;opacity:.85;margin:2px 0}
[data-agml-pics] [data-flx$=".mosaic-container-wrapper"]{display:none!important}
.agml-pics{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.agml-pics img{max-width:min(100%,400px);max-height:300px;border-radius:8px;cursor:zoom-in;object-fit:contain}.agml-pics.s img{max-width:160px;max-height:110px;border-radius:4px}
.agml-pv{position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;box-sizing:border-box;cursor:zoom-out}.agml-pv img{max-width:100%;max-height:calc(100vh - 110px);object-fit:contain}.agml-pv a{color:#111;background:#e3b341;border-radius:4px;padding:7px 14px;font:600 14px/1.3 "gg sans","Segoe UI",sans-serif;text-decoration:none;cursor:pointer}
.agml-ed{margin:2px 0 2px;padding-left:8px;border-left:2px solid rgba(227,179,65,.5);font-size:.85rem;color:var(--text-muted,#949ba4)}
.agml-dmh{list-style:none;box-sizing:border-box;height:32px;padding:8px 4px 4px 8px}
.agml-dmt{display:flex;align-items:center;gap:6px;width:100%;height:20px;padding:0 8px;border:0;border-radius:4px;background:none;color:var(--channels-default,#949ba4);font:inherit;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:.02em;cursor:pointer}
.agml-dmt:hover{color:#e3b341}.agml-dmn{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.agml-dmc{flex:none;font-size:11px;opacity:.75;font-variant-numeric:tabular-nums}
.agml-dmv{flex:none;margin-left:auto}.agml-dmt[aria-expanded="false"] .agml-dmv{rotate:-90deg}
.agml-cu{position:absolute;z-index:3;top:0;left:8px;right:16px;display:flex;align-items:center;gap:8px;height:32px;padding:0 4px;box-sizing:border-box;border:1px solid #262626;border-top:0;border-radius:0 0 8px 8px;background:#000;color:#ececee;font:500 14px/24px var(--font-primary,sans-serif);overflow:hidden}
.agml-cuk,.agml-cua{display:flex;align-items:center;min-width:0}.agml-cuk{flex:1;overflow:hidden}
.agml-cu button{height:24px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;white-space:nowrap;cursor:pointer}.agml-cu button:hover{background:#141414;color:#fff}
.agml-cu b{font-weight:700;color:#fff;font-variant-numeric:tabular-nums}.agml-cu button.m b{color:#e3b341}.agml-cud{color:#6b6b6b}.agml-cua button{color:#b5b5b5}
.agml-qm{position:fixed;inset:0;z-index:1004;background:rgba(0,0,0,.75);display:grid;place-items:center}
.agml-qm .w{background:#000;border:1px solid #262626;border-radius:8px;display:flex;flex-direction:column;max-width:calc(100vw - 40px);max-height:calc(100vh - 40px)}
.agml-qm .t,.agml-qm .f{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:10px 12px}.agml-qm .t{border-bottom:1px solid #1a1a1a}.agml-qm .f{border-top:1px solid #1a1a1a}
.agml-qm button{background:#141414;border:1px solid #262626;color:#ececee;border-radius:4px;padding:5px 10px;font-weight:600;font-size:13px;cursor:pointer}.agml-qm button.on,.agml-qm .s{background:#e3b341;color:#111;border-color:#e3b341}
.agml-qm button:disabled{opacity:.4;cursor:default}.agml-qm button.sw{width:22px;height:22px;padding:0;border-radius:50%;border:2px solid #333}.agml-qm button.sw.on{outline:2px solid #e3b341;outline-offset:2px}
.agml-qm .c{position:relative;margin:12px auto}.agml-qm canvas{position:absolute;inset:0}.agml-qm canvas.b{cursor:crosshair;touch-action:none}.agml-qm .n{flex:1;color:#8a8a8a;font-size:12.5px}
.agml-ed div{white-space:pre-wrap;word-break:break-word;text-decoration:line-through;text-decoration-color:rgba(148,155,164,.5)}
`;

module.exports = definePlugin(Object.assign({
    settings,
    css: CSS,
    start(ctx) { return agWait("agolden-messages", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        CTX = ctx; const St = ctx.settings;
        window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-messages"] = { name: "aGolden Messages", schema: settings, get: (k) => St.get(k), set: (k, v) => St.set(k, v) };

        ctx.onDispose(() => { CTX = null; });

        ctx.onDispose(window.__agFluxer.onSend((cid, m) => { if (St.get("fixEmbeds") === true && m && typeof m.content === "string") m.content = fixMessage(m.content); }));
        ctx.onDispose(window.__agFluxer.onEdit((cid, m) => { if (St.get("fixEmbeds") === true && m && typeof m.content === "string") m.content = fixMessage(m.content); }));

        load();
        try {
            const AGF = window.__agFluxer;
            ctx.onDispose(AGF.beforeGateway("MESSAGE_DELETE", (d) => { try { if (d && d.id && keep(d.channel_id, d.id)) return false; } catch (e) { } }));
            ctx.onDispose(AGF.beforeGateway("MESSAGE_DELETE_BULK", (d) => { if (!d || !Array.isArray(d.ids)) return; let left = d.ids; try { left = d.ids.filter((id) => !keep(d.channel_id, id)); } catch (e) { } if (!left.length) return false; d.ids = left; }));
            ctx.onDispose(AGF.beforeGateway("MESSAGE_UPDATE", (d) => { try { onEdit(d); } catch (e) { } }));
            try { ctx.flux.subscribe("MESSAGE_CREATE", (a) => { try { const m = a && a.message; if (m && m.id && m.channel_id) remember(m); } catch (e) { } }); } catch (e) { }
            try { ctx.flux.subscribe("MESSAGE_UPDATE", (a) => { try { const m = a && a.message; if (!m || !m.id) return; onEdit(m); if (RECENT.has(m.channel_id + ":" + m.id)) remember(m); } catch (e) { } }); } catch (e) { }
            ctx.onDispose(() => { RECENT.clear(); TEXTS.clear(); });
        } catch (e) { ctx.logger?.error?.("aGolden Messages: keeping deleted messages failed: " + (e && e.message || e)); try { feed("⚠ aGolden Messages: keeping deleted messages didn't start (" + String(e && e.message || e).slice(0, 80) + ")"); } catch (x) { } }
        { const t0 = setTimeout(sweepPics, 20000), t1 = setInterval(sweepPics, 216e5); ctx.onDispose(() => { clearTimeout(t0); clearInterval(t1); }); }
        let raf = 0; const mo = new MutationObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paintAll(); }); });
        mo.observe(document.body, { childList: true, subtree: true });
        ctx.onDispose(() => { mo.disconnect(); document.querySelectorAll("[data-agml-del]").forEach((n) => n.removeAttribute("data-agml-del")); document.querySelectorAll(".agml-ed, .agml-dl").forEach((n) => n.remove()); document.querySelectorAll(".agml-pics, .agml-pv").forEach((n) => n.remove()); document.querySelectorAll("[data-agml-pics]").forEach((n) => n.removeAttribute("data-agml-pics")); SEEN.clear(); SHOWN.clear(); if (saveT) { clearTimeout(saveT); saveT = 0; } CTX = null; if (window.agPrefs) delete window.agPrefs["agolden-messages"]; });

        try {
        takeOut = (v) => { dropPics([v]); DELETED.delete(v.cid + ":" + v.mid); save(); try { window.__agFluxer.fl("Messages")?.handleMessageDelete?.({ channelId: v.cid, id: v.mid }); } catch (e) { } paint(v.cid, v.mid); };
        if (typeof ctx.contextMenu === "function") ctx.contextMenu("message", (children, props) => {
            const m = props && props.message, cid = m && (m.channel_id || m.channelId), k = cid + ":" + (m && m.id); if (!m || !m.id || !cid) return;
            const old = EDITS.get(k), gone = DELETED.get(k), { React, Menu } = require("@agolden/api"); if (!Menu || !((old && old.length) || gone)) return;
            const it = (id, label, action) => React.createElement(Menu.Item, { key: id, id, label, action });
            children.push(React.createElement(Menu.Group, { key: "agml-dis" }, ...[
                old && old.length ? it("agml-dis-edits", "✏ Dismiss message history", () => { EDITS.delete(k); save(); paint(cid, m.id); }) : null,
                gone ? it("agml-dis-del", "🗑 Dismiss deleted message", () => { EDITS.delete(k); takeOut(gone); }) : null].filter(Boolean)));
        });
        if (typeof ctx.contextMenu === "function") ctx.contextMenu("channel-context", (children, props) => {
            const c = props && props.channel; if (!c || !c.id) return; const { React, Menu } = require("@agolden/api"); if (!Menu) return;
            const on = ids("exemptChannels").has(c.id);
            children.push(React.createElement(Menu.Group, { key: "agml" }, React.createElement(Menu.CheckboxItem, { id: "agml-ex", label: "🗑 Keep deleted messages here", checked: !on, action: () => { const s = ids("exemptChannels"); on ? s.delete(c.id) : s.add(c.id); St.set("exemptChannels", [...s].join(",")); } })));
        });
        } catch (e) { ctx.logger?.error?.("aGolden Messages: " + (e && e.message || e)); try { feed("⚠ aGolden Messages: a part didn't start (" + String(e && e.message || e).slice(0, 80) + ")"); } catch (x) { } }

        window.agActions = window.agActions || {};
        window.agActions["agolden-messages"] = { name: "aGolden Messages",
            icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M9 9.5h6M9 12.5h3.5"/></svg>',
            summary: () => DELETED.size ? DELETED.size + " deleted kept" + (EDITS.size ? " · " + EDITS.size + " edited" : "") : "Deleted and edited messages, fixed embeds",
            quick: [
                { label: "🗑 Keep deleted", on: () => St.get("keepDeleted") === true, toggle: () => St.set("keepDeleted", St.get("keepDeleted") !== true) },
                { label: "🎞 Fix embeds", on: () => St.get("fixEmbeds") === true, toggle: () => St.set("fixEmbeds", St.get("fixEmbeds") !== true) },
            ],
            tab: { render(box) {
                const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
                const sw = (k, label) => { const b = el("button", "hb"); const show = () => { const v = St.get(k) === true; b.classList.toggle("on", v); b.textContent = label + (v ? ": on" : ": off"); }; b.onclick = () => { St.set(k, St.get(k) !== true); show(); paintAll(); }; show(); return b; };
                const row = el("div", "qk"); row.append(sw("keepDeleted", "🗑 Keep deleted"), sw("logEdits", "✏ Show edits"), sw("ignoreOwnDeletes", "Not my own deletes"), sw("ignoreBots", "Not bots"), sw("fixEmbeds", "🎞 Fix embeds")); box.appendChild(row);
                const ex = ids("exemptChannels").size + ids("exemptUsers").size + ids("exemptGuilds").size; if (ex) box.appendChild(el("div", "note", ex + " exempt channel(s), people or servers (⚙ Settings; right-click a channel to switch it)."));
                const h6 = el("h6", null, "Deleted messages (" + DELETED.size + ")"); box.appendChild(h6);
                const top = el("div", "qk"), q = el("input", "agcb-q"); q.type = "search"; q.placeholder = "Search deleted messages (words, a name, a server)"; q.style.flex = "1";
                const here = el("button", "hb", "This channel only"); let only = false; here.onclick = () => { only = !only; here.classList.toggle("on", only); draw(); };
                const clr = el("button", "hb", "Clear the list"); let n = 0; clr.onclick = () => { if (++n < 3) { clr.textContent = "Clear the list (" + (3 - n) + " more)"; return; } for (const v of [...DELETED.values()]) takeOut(v); draw(); clr.textContent = "Clear the list"; n = 0; };
                top.append(q, here, clr); box.appendChild(top);
                const list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:4px"; box.appendChild(list);
                const draw = () => {
                    list.textContent = ""; const t = q.value.trim().toLowerCase(), cur = store("SelectedChannelStore")?.getChannelId?.();
                    const all = [...DELETED.values()].filter((v) => (!only || v.cid === cur) && (!t || (v.content + " " + v.author + " " + (store("GuildStore")?.getGuild?.(v.gid)?.name || "") + " " + (store("ChannelStore")?.getChannel?.(v.cid)?.name || "")).toLowerCase().includes(t))).sort((a, b) => b.deletedAt - a.deletedAt);
                    if (!all.length) list.appendChild(el("div", "note", DELETED.size ? "Nothing matches." : "None yet. When someone deletes a message you saw, it lands here."));
                    for (const v of all.slice(0, 100)) {
                        const r = el("div"); r.style.cssText = "display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:start;padding:6px 8px;border:1px solid #1f1f1f;border-radius:4px";
                        const left = el("div"); const ch = store("ChannelStore")?.getChannel?.(v.cid), g = store("GuildStore")?.getGuild?.(v.gid);
                        left.appendChild(el("div", "note", v.author + " · " + (ch ? (ch.name ? "#" + ch.name : "DM") : "?") + (g ? " · " + g.name : "") + " · deleted " + new Date(v.deletedAt).toLocaleString()));
                        const c = el("div", null, v.content || ""); c.style.cssText = "white-space:pre-wrap;word-break:break-word;font-size:13.5px"; left.appendChild(c);
                        if (v.pics) { const b = el("div", "agml-pics s"); left.appendChild(picBox(v, b)); }
                        for (const f of (v.files || []).filter((x) => !v.allPics || !isPic(x))) { const a = el("a", null, "📎 " + f.name); a.href = f.url; a.target = "_blank"; a.style.cssText = "color:#e3b341;font-size:12.5px;margin-right:8px"; left.appendChild(a); }
                        const go = el("button", "hb", "Jump"); go.onclick = () => { try { jumpTo(v); window.agHub && window.agHub.close(); } catch (e) { } };
                        const x = el("button", "hb", "✕"); x.title = "Take it out of the list (and out of the chat)"; x.onclick = () => { takeOut(v); draw(); };
                        r.append(left, go, x); list.appendChild(r);
                    }
                };
                q.oninput = draw; draw();
                const eh = el("h6"), er = el("div", "qk"), eds = (c) => [...EDITS.keys()].filter((k) => !c || k.startsWith(c + ":")), cid = store("SelectedChannelStore")?.getChannelId?.();
                const count = () => { eh.textContent = "Edited messages (" + EDITS.size + ")"; for (const b of er.children) b.disabled = !eds(b.agCid).length; };
                for (const [label, c] of [["✏ Dismiss the old texts in this chat", cid], ["✏ Dismiss all old texts", ""]]) { if (c == null) continue;
                    const b = el("button", "hb", label); b.agCid = c; b.title = "The messages stay; only what they said before goes"; let left = 3;
                    b.onclick = () => { if (--left) { b.textContent = label + " (" + left + " more)"; return; } left = 3; b.textContent = label; for (const k of eds(c)) { EDITS.delete(k); paint(...k.split(":")); } save(); count(); }; er.appendChild(b); }
                count(); box.append(eh, er);
                const fx = el("div", "note", "🎞 Fix embeds rewrites links to posts on " + SERVICES.map((s) => s.name).join(", ") + " (which site for each: ⚙ Settings)."); box.appendChild(fx);
            } } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { if (window.agActions) delete window.agActions["agolden-messages"]; window.dispatchEvent(new Event("agactions")); });
    },
    stop() { },
}));

});
