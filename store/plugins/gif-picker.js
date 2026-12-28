window.__agFluxer && window.__agFluxer.define("gif-picker", {"id":"gif-picker","name":"GIF Picker","version":"1.0.0","description":"A bigger GIF picker."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, getStore, find } = require("@agolden/api");

const replyOpts = (cid) => {
    try {
        const pr = store("PendingReplyStore")?.getPendingReply?.(cid); if (!pr || !pr.message) return {};
        const m = pr.message, ch = store("ChannelStore")?.getChannel?.(cid);
        const o = { messageReference: { guild_id: ch?.guild_id ?? undefined, channel_id: cid, message_id: m.id } };
        if (pr.shouldMention === false) o.allowedMentions = { parse: ["users", "roles", "everyone"], replied_user: false };
        return o;
    } catch (e) { return {}; }
};
const replyDone = (cid) => { try { find((v) => typeof v?.dispatch === "function" && typeof v?.subscribe === "function" && typeof v?.isDispatching === "function")?.dispatch({ type: "DELETE_PENDING_REPLY", channelId: cid }); } catch (e) { } };
const settings = {
    syncFluxerFavs: { type: "boolean", label: "Keep Fluxer's favourite GIFs and My favourites the same", description: "Both ways: a GIF you star or unstar in Fluxer's own picker is added to or removed from My favourites, and one you favourite or remove here is starred or unstarred in Fluxer's picker (your Fluxer account keeps that list, on every device)", default: false },
    replace: { type: "boolean", label: "Open this instead of Fluxer's GIF picker", description: "The GIF button and Ctrl+G open this one. Off: only /gifs opens it", default: false },
    sources: { type: "string", label: "Sources picked when it opens", description: "Comma-separated: favs, discord (Fluxer's own GIFs), giphy, klipy, imgur, reddit (the chips at the top change it too)", default: "favs,discord,giphy,klipy" },
    autoPlay: { type: "boolean", label: "GIFs move by themselves", description: "Every GIF on screen plays (favourites kept as small videos too). Off: they play only while the mouse is on them", default: false },
    clickSends: { type: "boolean", label: "Click sends the GIF right away", description: "Off: a click puts its link in the message box instead (Shift+click does the other)", default: false },
    rating: { type: "select", label: "Safety rating", description: "The most a GIF may be rated (GIPHY and Klipy use it; Imgur and Reddit leave out posts marked NSFW unless R)", default: "pg-13",
        options: [{ label: "G (everyone)", value: "g" }, { label: "PG", value: "pg" }, { label: "PG-13", value: "pg-13" }, { label: "R", value: "r" }] },
    size: { type: "number", label: "Tile size", description: "How big each GIF is (also the slider at the bottom)", default: 140, min: 80, max: 260, step: 10 },
    width: { type: "number", label: "Picker width", description: "In pixels (it never gets wider than the window)", default: 900, min: 520, max: 1600, step: 20 },
    height: { type: "number", label: "Picker height", description: "In pixels", default: 640, min: 360, max: 1100, step: 20 },
    giphyKey: { type: "string", label: "GIPHY key", description: "Free: developers.giphy.com → Create an App → API. Empty: this site isn't searched", default: "" },
    klipyKey: { type: "string", label: "Klipy key", description: "Free: partner.klipy.com → API keys. Empty: this site isn't searched", default: "" },
    imgurKey: { type: "string", label: "Imgur Client ID", description: "Free: api.imgur.com/oauth2/addclient (anonymous use). Empty: this site isn't searched", default: "" },
    subreddits: { type: "string", label: "Reddit: which subreddits", description: "Joined with +, without r/", default: "reactiongifs+gifs+HighQualityGifs" },
    model: { type: "select", label: "✨ Describe it: model", description: "Which AI picks the search words", default: "claude-haiku-5-5",
        options: [{ label: "Claude Haiku 5.5 (fastest, cheapest)", value: "claude-haiku-5-5" }, { label: "Claude Sonnet 5.5", value: "claude-sonnet-5-5" }] },
};

const SRC = [["favs", "My favourites"], ["discord", "Fluxer"], ["giphy", "GIPHY"], ["klipy", "Klipy"], ["imgur", "Imgur"], ["reddit", "Reddit"]];
const SRC_NAME = Object.fromEntries(SRC);
const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
const http = () => find((v) => typeof v?.get === "function" && typeof v?.del === "function" && typeof v?.patch === "function" && !("getXHR" in v) && !("Request" in v));
const msgActions = () => find((v) => typeof v?.sendMessage === "function" && typeof v?.editMessage === "function");
const dispatcher = () => find((v) => typeof v?.dispatchToLastSubscribed === "function" && typeof v?.emitter === "object");
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const CSS = `
#gp-o{position:fixed;z-index:1002;background:var(--background-secondary,#2b2d31);color:var(--text-normal,#dbdee1);border:1px solid var(--background-tertiary,#1e1f22);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.5);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font-primary,inherit);-webkit-app-region:no-drag}
#gp-o *{-webkit-app-region:no-drag}
#gp-o input[type=range]{accent-color:#e3b341}
#gp-o.inhub{position:relative;z-index:auto;width:auto;height:min(620px,calc(100vh - 230px));border:0;border-radius:0;box-shadow:none;margin:-4px -2px}
.gp-top{display:flex;gap:8px;align-items:center;padding:10px;flex-wrap:wrap}.gp-top+.gp-top{padding-top:0;border-bottom:1px solid var(--background-tertiary,#1e1f22)}
.gp-in{flex:1 1 200px;min-width:0;background:var(--input-background,#1e1f22);border:1px solid transparent;border-radius:4px;padding:8px 10px;color:var(--text-normal,#dbdee1);font-size:14px;outline:0}.gp-in:focus{border-color:var(--brand-500,#5865f2)}.gp-in.ai{border-color:rgba(88,101,242,.6)}
.gp-sel{background:var(--input-background,#1e1f22);color:var(--text-normal,#dbdee1);border:0;border-radius:4px;padding:7px 8px;font-size:13px}
.gp-chip .gp-tg{margin-left:6px;padding:0 4px;border-radius:999px;background:rgba(0,0,0,.18)}.gp-chip .gp-tg:hover{background:rgba(0,0,0,.35)}.gp-chip.cur{outline:2px solid #fff;outline-offset:1px}.gp-chip{padding:5px 11px;border-radius:999px;background:var(--background-modifier-accent,#3f4147);color:var(--interactive-normal,#b5bac1);font-size:12.5px;font-weight:600;border:0;cursor:pointer;white-space:nowrap}.gp-chip.on{background:var(--brand-500,#5865f2);color:#fff}.gp-chip.off{opacity:.45}.gp-chip:hover{filter:brightness(1.15)}
.gp-btn{background:var(--background-modifier-accent,#3f4147);color:var(--text-normal,#dbdee1);border:0;border-radius:4px;padding:6px 10px;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}.gp-btn:hover{filter:brightness(1.2)}.gp-btn.ai{background:linear-gradient(90deg,#5865f2,#eb459e);color:#fff}
.gp-body{flex:1;overflow:auto;min-height:0}.gp-body::-webkit-scrollbar{width:8px;height:8px}.gp-body::-webkit-scrollbar-thumb{background:var(--scrollbar-thin-thumb,#1a1b1e);border-radius:4px}
.gp-row{padding:8px 10px;border-bottom:1px solid var(--background-tertiary,#1e1f22)}.gp-row h6{margin:0 0 6px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--header-secondary,#b5bac1);display:flex;gap:8px;align-items:center}.gp-row h6 small{text-transform:none;letter-spacing:0;font-weight:500;color:var(--text-muted,#949ba4)}.gp-row h6 .gp-btn{margin-left:auto;text-transform:none;letter-spacing:0}
.gp-strip{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.gp-strip::-webkit-scrollbar{height:6px}.gp-strip::-webkit-scrollbar-thumb{background:var(--scrollbar-thin-thumb,#1a1b1e);border-radius:3px}
.gp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--gp-s,140px),1fr));gap:6px;padding:8px 10px}
.gp-t{position:relative;flex:none;width:var(--gp-s,140px);height:calc(var(--gp-s,140px) * .75);border-radius:6px;overflow:hidden;background:var(--background-tertiary,#1e1f22);cursor:pointer}.gp-grid .gp-t{width:auto}
.gp-t img,.gp-t video{width:100%;height:100%;object-fit:cover;display:block}.gp-t:hover{outline:2px solid var(--brand-500,#5865f2)}
.gp-t .s{position:absolute;right:5px;top:3px;color:#fff;text-shadow:0 1px 2px #000;font-size:14px}.gp-t .src{position:absolute;left:5px;bottom:4px;font-size:10px;font-weight:700;background:rgba(0,0,0,.6);color:#fff;padding:1px 5px;border-radius:3px}
.gp-note{padding:10px;color:var(--text-muted,#949ba4);font-size:13px}.gp-note.bad{color:var(--text-danger,#f23f43)}
.gp-look{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch;padding:10px;margin:0 0 10px;border:1px solid var(--background-tertiary,#1e1f22);border-radius:10px}.gp-lk{display:flex;flex-direction:column;gap:6px;width:var(--gp-s,140px);min-width:120px}.gp-lk .gp-btn{margin-top:auto}.gp-look>.gp-btn{align-self:center}.gp-lk small{font-size:12px;color:var(--text-muted,#949ba4);overflow-wrap:anywhere}
.gp-foot{display:flex;gap:10px;align-items:center;padding:8px 10px;border-top:1px solid var(--background-tertiary,#1e1f22);font-size:12.5px;color:var(--text-muted,#949ba4);flex-wrap:wrap}.gp-foot input[type=range]{width:110px}.gp-foot .sp{flex:1 1 260px;min-width:0}
.gp-menu{position:fixed;z-index:1003;background:var(--background-floating,#111214);border-radius:4px;padding:6px;min-width:200px;box-shadow:0 8px 16px rgba(0,0,0,.4);font-size:14px}.gp-menu div{padding:6px 8px;border-radius:2px;cursor:pointer;color:var(--interactive-normal,#b5bac1);display:flex;justify-content:space-between;gap:12px}.gp-menu div:hover{background:var(--brand-500,#5865f2);color:#fff}.gp-menu hr{border:0;border-top:1px solid var(--background-modifier-accent,#3f4147);margin:4px 0}.gp-menu .on::after{content:"✓"}
.gp-folders{display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px 0}

html:not([data-ag-theme="discord"]) #gp-o,html:not([data-ag-theme="discord"]) .gp-menu{background:#000;border-color:#1f1f1f;color:#ececee}
html:not([data-ag-theme="discord"]) .gp-top+.gp-top,html:not([data-ag-theme="discord"]) .gp-row,html:not([data-ag-theme="discord"]) .gp-foot{border-color:#1a1a1a}html:not([data-ag-theme="discord"]) .gp-in,html:not([data-ag-theme="discord"]) .gp-sel{background:#0b0b0b;border:1px solid #262626}html:not([data-ag-theme="discord"]) .gp-in:focus{border-color:#e3b341}
html:not([data-ag-theme="discord"]) .gp-chip{background:#141414;color:#c9ccd3}html:not([data-ag-theme="discord"]) .gp-chip.on{background:#e3b341;color:#1a1406}html:not([data-ag-theme="discord"]) .gp-btn{background:#141414;border:1px solid #262626}html:not([data-ag-theme="discord"]) .gp-btn.ai{background:linear-gradient(90deg,#e3b341,#b8860b);color:#1a1406;border:0}
html:not([data-ag-theme="discord"]) .gp-t{background:#0b0b0b}html:not([data-ag-theme="discord"]) .gp-t:hover{outline-color:#e3b341}html:not([data-ag-theme="discord"]) .gp-row h6{color:#e3b341}html:not([data-ag-theme="discord"]) .gp-menu div:hover{background:#e3b341;color:#1a1406}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("gif-picker", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["gif-picker"] = { name: "aGolden GIF Picker", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["gif-picker"]; });
        const S = ctx.settings, toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };
        let box = null, menu = null, bypass = false, keyPass = false, saveT = 0;
        let D = { favs: [], folders: [], recent: [] };
        (async () => { try { const d = await ctx.native.call("load"); if (d && Array.isArray(d.favs)) D = Object.assign({ favs: [], folders: [], recent: [] }, d); } catch (e) { }
            try { const k = (f) => /klipy/i.test((f.url || "") + (f.preview || "")), fs = (D.favs || []).filter(Boolean), kl = fs.filter(k);
                 } catch (e) { }
        })();
        const save = () => { clearTimeout(saveT); saveT = setTimeout(() => ctx.native.call("save", D).then((ok) => { if (!ok) toast("Your GIFs couldn't be saved.", true); }), 400); };
        const unproxy = (x) => { const m = /^https?:\/\/[^/]+\/external\/[^/]+\/(https?)\/([^?#]+(?:\?[^#]*)?)$/i.exec(String(x || "")); return m ? m[1] + "://" + m[2] : String(x || ""); };
        function sameKeys(g) {
            const keys = new Set();
            for (const raw of [g.url, ...(g.same || []), g.preview, g.gif]) {
                let u; try { u = new URL(unproxy(raw)); } catch (e) { continue; }
                if (!/^https?:$/.test(u.protocol)) continue;
                const h = u.hostname.toLowerCase(), segs = u.pathname.split("/").filter(Boolean), ai = segs.indexOf("attachments"), att = ai >= 0 && /^\d{5,20}$/.test(segs[ai + 2] || "");
                keys.add("u:" + h + u.pathname + (att ? "" : u.search)); if (att) keys.add("a:" + segs[ai + 2]);
                if (/(^|\.)tenor\.com$/.test(h)) {
                    if (h !== "tenor.com" && h !== "www.tenor.com" && /^[A-Za-z0-9_-]{14,}$/.test(segs[0] || "")) keys.add("t:" + segs[0].slice(0, -4));
                    const v = segs[0] === "view" && /-(\d{6,})$/.exec(segs[1] || ""); if (v) keys.add("tv:" + v[1]);
                }
                if (/(^|\.)giphy\.com$/.test(h)) {
                    const mi = segs.indexOf("media"); let id = mi >= 0 ? segs[mi + 1] : ""; if (id && /^v\d/.test(id)) id = segs[mi + 2] || "";
                    if (!id && h === "i.giphy.com") id = (segs[0] || "").replace(/\.[a-z0-9]+$/i, ""); if (!id && segs[0] === "gifs") id = (segs[1] || "").split("-").pop();
                    if (/^[A-Za-z0-9]{6,40}$/.test(id || "")) keys.add("g:" + id);
                }
            }
            return [...keys];
        }
        let IX = null;
        const index = () => { if (!IX || IX.list !== D.favs || IX.n !== D.favs.length) { const m = new Map(); for (const f of D.favs) for (const k of sameKeys(f)) if (!m.has(k)) m.set(k, f); IX = { list: D.favs, n: D.favs.length, m }; } return IX.m; };
        const favOf = (g) => { const f = D.favs.find((x) => x.url === g.url); if (f) return f; const m = index(); for (const k of sameKeys(g)) if (m.has(k)) return m.get(k); return undefined; };
        const sameGif = (a, b) => { if (a.url === b.url) return true; const k = new Set(sameKeys(a)); return sameKeys(b).some((x) => k.has(x)); };
        function tidyRecent() { const seen = new Set(), n = D.recent.length; D.recent = D.recent.filter((r) => { if (!r || !r.url) return false; const ks = sameKeys(r); if (ks.some((k) => seen.has(k))) return false; for (const k of ks) seen.add(k); return true; }); if (D.recent.length !== n) save(); }
        const bareFile = (u) => /\.(gif|gifv|mp4|webm|webp)(\?|$)/i.test(u || "");
        function mergeDoubles() {
            const seen = new Map(), out = [], went = [];
            for (const f of D.favs) {
                if (!f || !f.url) continue;
                const ks = sameKeys(f), k = ks.map((x) => seen.get(x)).find(Boolean);
                if (!k) { out.push(f); for (const x of ks) seen.set(x, f); continue; }
                went.push(Object.assign({}, f)); const was = k.url, all = [k.url, ...(k.same || []), f.url, ...(f.same || [])];
                if (bareFile(k.url) && !bareFile(f.url)) k.url = f.url;
                k.same = [...new Set(all)].filter((u) => u !== k.url);
                k.folders = [...new Set([...(k.folders || []), ...(f.folders || [])])]; k.uses = (k.uses || 0) + (f.uses || 0); k.last = Math.max(k.last || 0, f.last || 0) || undefined;
                k.title = k.title || f.title || ""; if (!k.gif && f.gif) k.gif = f.gif; if (f.added && (!k.added || f.added < k.added)) k.added = f.added;
                for (const x of [...ks, ...sameKeys(k)]) seen.set(x, k);
                D.dsync = [...new Set((D.dsync || []).map((u) => (u === f.url || u === was ? k.url : u)))]; if (D.dpend) for (const u of all) delete D.dpend[u];
            }
            if (!went.length) return 0;
            D.favs = out; D.merged = [...went, ...(D.merged || [])].slice(0, 100); IX = null; save();
            
            return went.length;
        }
        const FRESH = new Map(), TRIED = new Map(); let renewing = null;
        const ends = (u) => { try { return parseInt(new URL(u).searchParams.get("ex") || "0", 16) * 1000 || 0; } catch (e) { return 0; } };
        const signedKind = (u) => { try { const x = new URL(u); return x.pathname.includes("/attachments/") && (x.hostname === "fluxerusercontent.com" || x.searchParams.has("ex")) && !/(^|\.)discordapp\.(com|net)$/.test(x.hostname); } catch (e) { return false; } };
        const good = (u) => ends(u) > Date.now() + 60000, live = (u) => { const f = FRESH.get(u); return f && good(f) ? f : u; };
        const askFresh = async (list) => (await http().post({ url: "/attachments/refresh-urls", body: { attachment_urls: list } }))?.body?.refreshed_urls;
        const expired = (list) => [...new Set(list.flatMap((g) => [g.preview, g.gif, g.url]))].filter((u) => u && signedKind(u) && !good(live(u)) && Date.now() - (TRIED.get(u) || 0) > 600000);
        function renew(list) {
            if (renewing) return renewing.then(() => (expired(list).length ? renew(list) : undefined));
            const want = expired(list); if (!want.length) return Promise.resolve();
            renewing = (async () => {
                for (let i = 0; i < want.length; i += 50) {
                    const part = want.slice(i, i + 50); for (const u of part) TRIED.set(u, Date.now());
                    try { for (const x of (await askFresh(part)) || []) if (x && x.original && x.refreshed && good(x.refreshed)) FRESH.set(x.original, x.refreshed); }
                    catch (e) {  break; }
                }
            })().finally(() => { renewing = null; });
            return renewing;
        }
        const allMine = () => [...D.favs, ...D.recent];
        const FP = new Map();
        const greys = (src, w, h) => { const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#808080"; x.fillRect(0, 0, 24, 24); x.drawImage(src, 0, 0, w, h, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]); return o; };
        const still = (src, w, h) => { const c = document.createElement("canvas"), k = Math.min(1, 320 / w); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.8); };
        const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms))]);
        async function lookAt(g) {
            if (FP.has(g.url)) return FP.get(g.url);
            for (const link of [g.preview, g.gif, g.url].map((x) => live(x || "")).filter((x, i, a) => /^https:\/\//.test(x) && a.indexOf(x) === i)) {
                let made = "";
                try {
                    const d = await late((window.__agNet.own(link) ? window.__agNet.read(link) : ctx.native.call("media", link)), 25000), m = /^data:([\w/+.-]+);base64,(.+)$/.exec(d || ""); if (!m) continue;
                    const raw = atob(m[2]), bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
                    let fp = null;
                    if (/^video\//.test(m[1])) {
                        const v = document.createElement("video"); v.muted = true; v.preload = "auto"; made = URL.createObjectURL(new Blob([bytes], { type: m[1] })); v.src = window.__agNet.pic(made);
                        const at = (t) => late(new Promise((ok, no) => { v.onseeked = () => ok(); v.onerror = () => no(new Error("video")); v.currentTime = t; }), 8000);
                        await late(new Promise((ok, no) => { v.onloadeddata = () => ok(); v.onerror = () => no(new Error("video")); }), 10000);
                        if (!v.videoWidth) continue; const w = v.videoWidth, h = v.videoHeight, len = isFinite(v.duration) ? v.duration : 0;
                        fp = { r: w / h, a: greys(v, w, h), s: still(v, w, h) }; if (len > 0.2) try { await at(len / 2); fp.b = greys(v, w, h); } catch (e) { } v.removeAttribute("src"); v.load();
                    } else {
                        if (typeof ImageDecoder === "function" && await ImageDecoder.isTypeSupported(m[1]).catch(() => false)) try {
                        const D2 = new ImageDecoder({ data: bytes, type: m[1] }); await late(D2.tracks.ready, 8000); await late(D2.completed, 15000);
                        const n = D2.tracks.selectedTrack.frameCount, pic = async (i) => { const { image } = await late(D2.decode({ frameIndex: i }), 8000); const o = [greys(image, image.displayWidth, image.displayHeight), image.displayWidth / image.displayHeight, i ? "" : still(image, image.displayWidth, image.displayHeight)]; image.close(); return o; };
                        const p = await pic(0); fp = { r: p[1], a: p[0], s: p[2] }; if (n > 2) fp.b = (await pic(Math.floor(n / 2)))[0]; D2.close();
                        } catch (e) { }
                        if (!fp) { const b = await createImageBitmap(new Blob([bytes], { type: m[1] })); fp = { r: b.width / b.height, a: greys(b, b.width, b.height), s: still(b, b.width, b.height) }; b.close(); }
                    }
                    FP.set(g.url, fp); return fp;
                } catch (e) { } finally { if (made) URL.revokeObjectURL(made); }
            }
            return null;
        }
        function alike(p, q) {
            const n = p.length; let mp = 0, mq = 0; for (let i = 0; i < n; i++) { mp += p[i]; mq += q[i]; } mp /= n; mq /= n;
            let a = 0, b = 0, c = 0, d = 0; for (let i = 0; i < n; i++) { const x = p[i] - mp, y = q[i] - mq; a += x * y; b += x * x; c += y * y; d += Math.abs(p[i] - q[i]); }
            if (b / n < 30 || c / n < 30) return d / n < 5 && Math.abs(mp - mq) < 5 ? 0.95 : 0;
            return a / Math.sqrt(b * c);
        }
        const looksSame = (x, y) => !!x && !!y && Math.abs(x.r - y.r) / Math.max(x.r, y.r) < 0.06 && alike(x.a, y.a) > 0.94 && (!x.b || !y.b || alike(x.b, y.b) > 0.86);
        const pairKey = (f, g) => [f.url, g.url].sort().join("\n");
        function keepOne(k, others) {
            for (const f of others) {
                discordStar(f, false); const urls = [f.url, ...(f.same || [])], ns = D.noSync || (D.noSync = []);
                k.folders = [...new Set([...(k.folders || []), ...(f.folders || [])])]; k.uses = (k.uses || 0) + (f.uses || 0); k.title = k.title || f.title || "";
                D.merged = [Object.assign({}, f), ...(D.merged || [])].slice(0, 100); for (const u of urls) if (!ns.includes(u)) ns.push(u);
            }
            const go = new Set(others); D.favs = D.favs.filter((f) => !go.has(f)); IX = null; save();
        }
        const syncOn = () => S.get("syncFluxerFavs") === true;
        const frec = () => ({ loadIfNecessary: async () => { } });
        const FGS = () => window.__agFluxer.fl("FavoriteGif"), favReady = () => { try { return !!window.__agFluxer.fl("UserSettings")?.isHydrated?.(); } catch (e) { return false; } };
        const discordFavs = () => { if (srvOn()) return srvFavs(); const F = FGS(); if (!F || !favReady()) return {}; const o = {}; (F.favoriteGifs || []).forEach((e, i) => { if (e && e.url) o[e.url] = { src: e.proxy_url || e.url, width: e.width || 0, height: e.height || 0, format: /^video\//.test(e.content_type || "") || /\.(mp4|webm)(\?|$)/i.test(e.proxy_url || "") ? 2 : 1, order: i }; }); return o; };
        const isVideo = (g) => !!g.video || /\.(mp4|webm)(\?|$)/i.test(g.preview || "");
        const SV = () => window.__agFluxer.favServer;
        const srvOn = () => !FGS() && !!SV();
        let SRV = null, SRVK = new Map();
        const gifOf = (m) => { m = m || {}; for (const k of ["gif", "mediumgif", "tinygif", "nanogif"]) if (m[k] && /^https?:\/\/\S+\.gif(\?|$)/i.test(m[k].src || "")) return m[k].src; return ""; };
        async function srvLoad() {
            const sv = SV(); if (!sv) return false;
            const st = await sv.state(); if (!st || st.ready === false) return false;
            const items = await sv.list(), m = {}, k = new Map();
            items.forEach((it, i) => {
                if (!it || !it.id || it.status === "unavailable") return;
                const u = sv.srcOf(it); if (!/^https?:\/\//i.test(u || "")) return;
                m[u] = { id: it.id, gif: gifOf(it.media), src: it.proxy_url || it.url, width: it.width || 0, height: it.height || 0, format: /^video\//.test(it.content_type || "") && !it.is_gifv ? 2 : 1, order: items.length - i };
                for (const x of sv.keys(it)) if (!k.has(x)) k.set(x, u);
            });
            SRV = m; SRVK = k; return true;
        }
        const srvMatch = (x) => { if (!SRV) return ""; const f = typeof x === "string" ? { url: x } : x; for (const u of [f.url, ...(f.same || [])]) if (SRV[u]) return u; for (const k of sameKeys(f)) { const u = SRVK.get(k); if (u && SRV[u]) return u; } return ""; };
        const srvFavs = () => {
            if (!SRV) return {};
            const o = Object.assign({}, SRV);
            for (const f of D.favs) { if (!f || o[f.url]) continue; const u = srvMatch(f); if (u) { o[f.url] = SRV[u]; if (u !== f.url) delete o[u]; } }
            return o;
        };
        let srvQ = Promise.resolve();
        const srvWrite = (fn) => { srvQ = srvQ.then(fn).catch(() => { }).then(() => new Promise((r) => setTimeout(r, 400))); return srvQ; };
        
        function srvStar(g, on) {
            if (!syncOn()) return;
            const pend = D.dpend || (D.dpend = {}), A = window.__agFluxer;
            if (!on) {
                D.dsync = (D.dsync || []).filter((u) => u !== g.url); delete pend[g.url];
                for (let u; (u = srvMatch(g)); ) {
                    const it = SRV[u]; delete SRV[u];
                    srvWrite(() => A.rest("DELETE", "/v1/users/@me/favorites/" + it.id).catch((e) => {}));
                }
                return;
            }
            if (srvMatch(g)) { delete pend[g.url]; return; }
            pend[g.url] = Date.now();
            srvWrite(async () => {
                if (srvMatch(g)) return;
                try {
                    const it = await A.rest("POST", "/v1/users/@me/favorites", { source: { type: "url", url: g.url } });
                    if (!it || !it.id) throw new Error("no item");
                    if (it.status === "unavailable") { await A.rest("DELETE", "/v1/users/@me/favorites/" + it.id).catch(() => { });  return; }
                    if (SRV) SRV[g.url] = { id: it.id, src: it.proxy_url || it.url, width: it.width || 0, height: it.height || 0, format: 1, order: 0 };
                } catch (e) {  }
            });
        }
        function discordStar(g, on) {
            if (srvOn()) return srvStar(g, on);
            if (!syncOn() || !favReady()) return;
            const F = FGS(); if (!F) {  return; }
            const pend = D.dpend || (D.dpend = {});
            if (!on) { D.dsync = (D.dsync || []).filter((u) => u !== g.url); delete pend[g.url]; try { if (F.hasUrl(g.url)) F.removeByUrl(g.url); } catch (e) { } return; }
            pend[g.url] = Date.now(); if (F.hasUrl(g.url)) return;
            window.__agFluxer.rest("POST", "/v1/users/@me/favorite-gifs/resolve", { urls: [g.url] }).then((r) => {
                const e = r && r.entries && r.entries[0]; if (!e || F.hasUrl(g.url)) return;
                F.addEntry(Object.assign({}, e, { url: g.url, placeholder: e.placeholder == null ? null : e.placeholder }));
            }).catch((e) => {  });
        }
        const toggleFav = (g) => { const f = favOf(g); const ns = D.noSync || (D.noSync = []); if (f) { D.favs = D.favs.filter((x) => x !== f); for (const u of [f.url, ...(f.same || [])]) if (!ns.includes(u)) ns.push(u); } else { D.noSync = ns.filter((u) => u !== g.url); D.favs.unshift({ url: g.url, ...(g.gif ? { gif: g.gif } : {}), preview: g.preview, video: isVideo(g), title: g.title || "", source: g.source || "", w: g.w || 0, h: g.h || 0, folders: [], added: Date.now(), uses: 0 }); } discordStar(f || g, !f); save(); return !f; };
        async function syncBoth() {
            if (!syncOn()) return 0;
            if (srvOn()) { if (!(await srvLoad().catch(() => false))) return 0; }
            else if (!favReady()) return 0;
            if (srvOn()) { let n = 0; for (const f of D.favs) if (f && !f.gif) { const u = srvMatch(f), gg = u && SRV[u].gif; if (gg) { f.gif = gg; n++; } }
                 }
            let dfav = discordFavs();
            if (!Object.keys(dfav).length) { try { await frec()?.loadIfNecessary?.(); await new Promise((r) => setTimeout(r, 600)); dfav = discordFavs(); } catch (e) { } }
            const dset = new Set(Object.keys(dfav)), known = new Set(D.dsync || []); let changed = 0;
            for (const f of D.favs) if (!dset.has(f.url) && (f.same || []).some((u) => dset.has(u))) dset.add(f.url);
            const pend = D.dpend || (D.dpend = {}), now = Date.now(); for (const u of Object.keys(pend)) if (dset.has(u) || now - pend[u] > 86400000) delete pend[u];
            let goneThere = [...known].filter((u) => !dset.has(u) && !pend[u]);
            if (goneThere.length && (!dset.size || goneThere.length > Math.max(3, known.size / 2))) {  goneThere = []; }
            if (srvOn() && !D.dsrv) goneThere = [];
            if (goneThere.length) {  const g = new Set(goneThere); const before = D.favs.length; D.favs = D.favs.filter((f) => !g.has(f.url)); changed += before - D.favs.length; }
            const r = await importFluxerFavs(false); changed += r.n;
            const seen = new Set(dset);
            for (const f of D.favs) if (!dset.has(f.url) && !known.has(f.url) && !pend[f.url] && /^https?:/i.test(f.url)) { discordStar(f, true); dset.add(f.url); }
            if (srvOn()) D.dsrv = 1;
            D.dsync = [...seen].filter((u) => D.favs.some((f) => f.url === u)); save();
            return changed;
        }

        const used = (g) => { const f = favOf(g); if (f) { f.uses = (f.uses || 0) + 1; f.last = Date.now(); } D.recent = [{ url: g.url, ...(g.gif ? { gif: g.gif } : {}), preview: g.preview, title: g.title || "", source: g.source || "", at: Date.now() }, ...D.recent.filter((r) => !sameGif(r, g))].slice(0, 60); save(); };

        const channelId = () => store("SelectedChannelStore")?.getChannelId?.();
        const linkChoices = (g) => {
            const okL = (x) => /^https?:\/\/\S+$/i.test(x) && x.length < 1900;
            const raw = [g.gif, g.src, g.url, g.preview, g.page].map((x) => String(x || "").trim()).filter(okL);
            const unwrap = (x) => { const m = /^https?:\/\/[^/]+\/external\/[^/]+\/(https?)\/([^?#]+(?:\?[^#]*)?)$/i.exec(x); return m ? m[1] + "://" + m[2] : x; };
            const own = (x) => { try { const u = new URL(x); return u.host === location.host || /^\/external\//.test(u.pathname); } catch (e) { return true; } };
            const ext = (x) => { try { return ((new URL(x).pathname.match(/\.(\w+)$/) || [])[1] || "").toLowerCase(); } catch (e) { return ""; } };
            const asGif = (x) => {
                try {
                    const u = new URL(x), h = u.host.toLowerCase(), e = ext(x);
                    if (!/^(mp4|webm|gifv|webp)$/.test(e)) return "";
                    if (h === "static.klipy.com" || /(^|\.)giphy\.com$/.test(h) || h === "i.imgur.com") return u.origin + u.pathname.replace(/\.\w+$/, ".gif");
                } catch (e) { }
                return "";
            };
            const files = raw.map(unwrap).filter((x) => okL(x) && !own(x));
            const out = [], add = (x, guess) => { if (x && !out.some((o) => o.link === x)) out.push({ link: x, guess: !!guess }); };
            files.filter((x) => ext(x) === "gif").forEach((x) => add(x));
            files.map(asGif).filter(Boolean).forEach((x) => add(x, true));
            files.filter((x) => ext(x) === "webp").forEach((x) => add(x));
            raw.filter((x) => !own(x) && !/^(gif|webp|mp4|webm|gifv|png|jpe?g)$/.test(ext(x))).forEach((x) => add(x));
            files.filter((x) => /^(mp4|webm)$/.test(ext(x))).forEach((x) => add(x));
            if (raw[0]) add(raw[0]);
            return out;
        };
        async function pickLink(g) {
            const say = (t) => {  };
            let checks = 0;
            for (const c of linkChoices(g)) {
                if (!c.guess) return c.link;
                if (checks++ >= 2) continue;
                const r = await Promise.race([ctx.native.call("checkLink", c.link).catch(() => null), new Promise((res) => setTimeout(() => res(null), 5000))]);
                if (r && r.ok === true) return c.link;
                say(r && r.ok === false ? "a guessed .gif link failed the check: " + r.why + ", so the next link went instead"
                    : "a guessed .gif link couldn't be checked (" + ((r && r.why) || "no answer") + "), so the next link went instead");
            }
            return "";
        }

        const SENT = { gif: 0, webp: 0, page: 0, video: 0, other: 0 }; let sentT = 0;
        const sentKind = (g, link) => {
            let e = ""; try { e = ((new URL(link).pathname.match(/\.(\w+)$/) || [])[1] || "").toLowerCase(); } catch (x) { }
            const k = e === "gif" ? "gif" : e === "webp" ? "webp" : /^(mp4|webm|mov|m4v)$/.test(e) ? "video" : /^(png|jpe?g)$/.test(e) ? "other" : "page";
            SENT[k]++;
            const log = (t) => {  };
            if (k === "video") log("a GIF failed to go out as a GIF: no .gif of it was found, so it went as a video (." + e + ", from " + String(g.source || "?").slice(0, 30) + "), which Fluxer shows with a player");
            if (k === "page") log("(minor) a GIF couldn't go out as a GIF file: no .gif of it was found, so it went as its page link (from " + String(g.source || "?").slice(0, 30) + "), which Fluxer shows with the link and a GIF title above it");
            if (!sentT) sentT = setTimeout(() => {
                sentT = 0; const n = Object.values(SENT).reduce((a, b) => a + b, 0); if (!n) return;
                log("GIFs sent: " + [["gif", ".gif file"], ["webp", ".webp file"], ["page", "page link"], ["video", "video"], ["other", "picture"]].filter(([x]) => SENT[x]).map(([x, w]) => SENT[x] + " as " + w).join(", "));
                for (const x in SENT) SENT[x] = 0;
            }, 10 * 60000);
        };
        let sendBusy = false;
        async function send(g) {
            const cid = channelId(); if (!cid) { toast("Open a channel or a DM first.", true); return; }
            if (sendBusy) return; sendBusy = true; let link = "";
            try { link = await pickLink(g); } finally { sendBusy = false; } if (!link) { toast("This GIF has no web link to send (it may be gone from its site). Nothing was sent.", true);  return; }
            try { const p = msgActions().sendMessage(cid, { content: link, tts: false, invalidEmojis: [], validNonShortcutEmojis: [] }, undefined, replyOpts(cid));
                if (p && p.catch) p.catch((e) => {  });
                sentKind(g, link); replyDone(cid); used(g); close(); }
            catch (e) { ctx.logger.warn("send failed", e); toast("Couldn't send it. Its link was put in the message box instead."); insert(g); }
        }
        async function insert(g) {
            const link = await pickLink(g); if (!link) { toast("This GIF has no web link (it may be gone from its site).", true); return; }
            try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: link + " ", rawText: link + " " }); used(g); close(); }
            catch (e) { navigator.clipboard.writeText(link).then(() => toast("Link copied: paste it in the message box.")); }
        }

        async function discordSearch(q, page) {
            if (page > 0) return { ok: true, items: [], more: false };
            const VID = ["tinymp4", "tinywebm", "nanomp4", "nanowebm", "mediummp4", "mediumwebm", "loopedmp4", "mp4", "webm"], PIC = ["tinygif", "nanogif", "tinywebp", "nanowebp", "mediumgif", "mediumwebp", "gif", "webp"];
            const gifOf = (m) => { m = m || {}; for (const k of ["gif", "mediumgif", "tinygif", "nanogif"]) if (m[k] && /^https?:\/\/\S+\.gif(\?|$)/i.test(m[k].src || "")) return m[k].src; return ""; };
            const prevOf = (x) => { const m = x.media || {}; for (const k of VID) if (m[k] && m[k].proxy_src) return [m[k], true]; for (const k of PIC) if (m[k] && m[k].proxy_src) return [m[k], false]; return [x, /\.(mp4|webm)(\?|$)/i.test(x.proxy_src || "")]; };
            try {
                const loc = encodeURIComponent(navigator.language || "en-US");
                const list = await window.__agFluxer.rest("GET", "/v1/gifs/" + (q ? "search?q=" + encodeURIComponent(q) + "&locale=" + loc : "trending?locale=" + loc));
                const arr = Array.isArray(list) ? list : (list && (list.gifs || list.results || list.items)) || [];
                return { ok: true, items: arr.map((x, i) => { const [f, video] = prevOf(x); return { id: "fx" + (x.id || i), title: x.title || "", url: x.url || x.src, src: x.src, preview: f.proxy_src || f.src, video, w: f.width || x.width || 0, h: f.height || x.height || 0, gif: gifOf(x.media), source: "Fluxer" }; }).filter((x) => x.url && x.preview), more: false };
            } catch (e) { return { ok: false, error: "Fluxer's GIF search answered " + (e?.status || "with an error") + "." }; }
        }
        function favSearch(q, sort, folder) {
            const t = String(q || "").toLowerCase();
            let list = D.favs.filter((f) => (!folder || (f.folders || []).includes(folder)) && (!t || (f.title + " " + f.url + " " + (f.folders || []).join(" ")).toLowerCase().includes(t)));
            if (sort === "popular") list = list.slice().sort((a, b) => (b.uses || 0) - (a.uses || 0)); else if (sort === "newest") list = list.slice().sort((a, b) => (b.added || 0) - (a.added || 0));
            return list.map((f) => Object.assign({ id: "fv" + f.url, source: f.source || "Favourite" }, f));
        }
        
        const ownKey = (s) => String((s === "giphy" ? S.get("giphyKey") : s === "klipy" ? S.get("klipyKey") : s === "imgur" ? S.get("imgurKey") : "") || "").trim();
        const keyFor = (s) => s === "reddit" ? S.get("subreddits") : ownKey(s);
        async function fetchPage(src, q, page, sort, after) {
            if (src === "favs") return { ok: true, items: favSearch(q, sort, null), more: false };
            if (src === "discord") return discordSearch(q, page);
            return ctx.native.call("search", src, q, { page, sort, rating: S.get("rating"), key: keyFor(src), after });
        }

        function close(fromHub) {
            if (menu) { menu.remove(); menu = null; }
            const inHub = box && box.classList.contains("inhub");
            if (box) { box.remove(); box = null; }
            if (inHub && fromHub !== true && window.agHub) window.agHub.close();
        }
        ctx.onDispose(() => { close(); document.removeEventListener("click", onClick, true); document.removeEventListener("keydown", onKey, true); });

        function place(o) {
            const form = document.querySelector('[class*="ChannelChatLayout.module__textareaArea"]') || document.querySelector('[data-flx^="channel.textarea"]'), r = form ? form.getBoundingClientRect() : null;
            const W = Math.min(Number(S.get("width")) || 900, window.innerWidth - 24), H = Math.min(Number(S.get("height")) || 640, window.innerHeight - 120);
            o.style.width = W + "px"; o.style.height = H + "px";
            if (r && r.width) { o.style.right = Math.max(12, window.innerWidth - r.right) + "px"; o.style.bottom = Math.max(12, window.innerHeight - r.top + 8) + "px"; }
            else { o.style.right = "16px"; o.style.bottom = "80px"; }
        }
        async function importFluxerFavs(fetchLatest) {
            if (srvOn()) await srvLoad().catch(() => false);
            const read = () => discordFavs();
            let fav = read();
            if (fetchLatest && !Object.keys(fav).length) { try { const L = find((x) => typeof x?.loadIfNecessary === "function" && typeof x?.updateAsync === "function"); await L?.loadIfNecessary?.(); await new Promise((r) => setTimeout(r, 600)); fav = read(); } catch (e) { } }
            const list = Object.entries(fav).sort((a, b) => (b[1].order || 0) - (a[1].order || 0)); let n = 0, tenor = 0; const fresh = [];
            if (fetchLatest) D.noSync = [];
            const gone = new Set(D.noSync || []);
            for (const [url, g] of list) { if (gone.has(url)) continue;
                const have = favOf({ url, preview: g.src || "" }); if (have) { if (have.url !== url && !(have.same || (have.same = [])).includes(url)) { have.same.push(url); IX = null; } continue; }
                const isTenor = /tenor\.com/i.test(url + (g.src || "")); if (isTenor) tenor++;
                fresh.push({ url, ...(g.gif ? { gif: g.gif } : {}), preview: g.src || url, video: g.format === 2 || /\.(mp4|webm)(\?|$)/i.test(g.src || ""), title: "", source: "Fluxer", w: g.width || 0, h: g.height || 0, folders: ["From Fluxer"], added: Date.now() - n, uses: 0 }); n++; }
            if (n) { D.favs = [...fresh, ...D.favs]; n -= mergeDoubles(); if (!D.folders.includes("From Fluxer")) D.folders.push("From Fluxer"); save(); }
            return { n, tenor, total: list.length };
        }
        function open(host) {
            if (box && !host) { close(); return; }
            if (box) close();
            mergeDoubles(); tidyRecent();
            const picked = new Set(String(S.get("sources") || "favs,discord").split(",").map((x) => x.trim()).filter((x) => SRC_NAME[x]));
            const V = { q: "", sort: "relevant", picked, full: null, folder: "", gen: 0, rows: {}, phrases: null };
            const o = el("div"); o.id = "gp-o"; box = o; if (host) o.className = "inhub"; else place(o);
            o.style.setProperty("--gp-s", (Number(S.get("size")) || 140) + "px");
            const top = el("div", "gp-top"), q = el("input", "gp-in"); q.type = "search"; q.placeholder = "Search GIFs"; q.spellcheck = false;
            const ai = el("input", "gp-in ai"); ai.type = "search"; ai.placeholder = "✨ Describe it: cat slowly closing a laptop"; ai.spellcheck = false;
            const aiGo = el("button", "gp-btn ai", "✨"); aiGo.title = "AI picks the search words (which one: this plugin's settings)";
            const sort = el("select", "gp-sel"); for (const [v, l] of [["relevant", "Most relevant"], ["popular", "Popular"], ["newest", "Newest"]]) { const op = el("option", null, "Sort: " + l); op.value = v; sort.appendChild(op); }
            sort.title = "Imgur and Reddit sort by it; GIPHY, Klipy and Fluxer give their own order (popular when nothing is searched); favourites: most sent or newest";
            const own = el("button", "gp-btn", "Fluxer's picker"); own.title = "Opens Fluxer's own GIF picker this time";
            const gear = el("button", "gp-btn", "⚙"); gear.title = "aGolden GIF Picker settings (keys, size, rating…)"; gear.onclick = () => { close(); window.agOpenSettings ? window.agOpenSettings("aGolden GIF Picker") : null; };
            top.append(q, ai, aiGo, sort, own); if (!host) top.appendChild(gear);
            const chips = el("div", "gp-top");
            const body = el("div", "gp-body");
            const foot = el("div", "gp-foot"), size = el("input"); size.type = "range"; size.min = "80"; size.max = "260"; size.step = "10"; size.value = String(Number(S.get("size")) || 140);
            const hint = el("span", "sp", "Hover to play · click to send · Shift+click: into the message box · right-click: more");
            const imp = el("button", "gp-btn", "Import Fluxer's favourites"), bak = el("button", "gp-btn", "Back up…"), res = el("button", "gp-btn", "Restore…");
              
            foot.append(el("span", null, "Size"), size, hint, imp);  foot.append(bak, res);
            o.append(top, chips, body, foot); (host || document.body).appendChild(o);
            setTimeout(() => q.focus(), 30);

            function drawChips() {
                chips.textContent = "";
                for (const [k, n] of SRC) {
                    const needs = (k === "giphy" || k === "klipy" || k === "imgur") && !String(keyFor(k) || "").trim();
                    const b = el("button", "gp-chip " + (V.picked.has(k) ? "on" : "") + (needs ? " off" : "") + (V.full === k ? " cur" : ""), n);
                    const tg = el("span", "gp-tg", V.picked.has(k) ? "✓" : "+"); tg.title = V.picked.has(k) ? "Leave it out of the rows" : "Add it to the rows"; b.appendChild(tg);
                    b.title = needs ? "Needs your free " + n + " key: plugin settings" : "Click: open " + n + " on its own page · ✓ or right-click: " + (V.picked.has(k) ? "leave it out" : "add it");
                    const flip = () => { if (V.picked.has(k)) V.picked.delete(k); else V.picked.add(k); S.set("sources", [...V.picked].join(",")); if (V.full === k && !V.picked.has(k)) V.full = null; drawChips(); run(); };
                    tg.onclick = (e) => { e.stopPropagation(); if (!needs) flip(); };
                    b.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); if (!needs) flip(); };
                    if (!needs) { b.onclick = () => { if (!V.picked.has(k)) { V.picked.add(k); S.set("sources", [...V.picked].join(",")); } V.full = V.full === k ? null : k; V.folder = ""; drawChips(); run(); }; chips.appendChild(b); continue; }
                    b.onclick = () => { if (needs) { toast(n + " needs your free key: opening aGolden GIF Picker's settings."); close(); window.agOpenSettings ? window.agOpenSettings("aGolden GIF Picker") : null; return; } if (V.picked.has(k)) V.picked.delete(k); else V.picked.add(k); S.set("sources", [...V.picked].join(",")); V.full = null; drawChips(); run(); };
                    chips.appendChild(b);
                }
                if (V.phrases) { const c = el("span", "gp-note", "✨ Searched for: " + V.phrases.join(" · ")); c.style.padding = "0 4px"; chips.appendChild(c); }
            }
            const seen = new IntersectionObserver((es) => { for (const e of es) { const v = e.target; if (e.isIntersecting) v.play().catch(() => { }); else v.pause(); } }, { rootMargin: "100px" });
            function playSeen(v) { seen.observe(v); }
            function tile(g) {
                const t = el("div", "gp-t"); t.title = (g.title ? g.title + " · " : "") + (g.source || "");
                if (!window.__agNet.ok(live(g.preview))) { const b = el("div", null, (g.title ? g.title + " · " : "") + window.__agNet.site(g.preview) + " isn't switched on"); b.style.cssText = "padding:14px 10px;font-size:12px;opacity:.75;overflow-wrap:anywhere"; t.appendChild(b); }
                else if (g.video || /\.(mp4|webm)(\?|$)/i.test(g.preview || "")) {
                    const v = el("video"); v.muted = true; v.loop = true; v.playsInline = true; v.preload = "metadata"; v.src = window.__agNet.pic(live(g.preview)); let again = false; v.onerror = async () => { if (!again && signedKind(g.preview)) { again = true; const was = v.src; await renew(allMine()); if (live(g.preview) !== was) { v.src = window.__agNet.pic(live(g.preview)); return; } } t.style.display = "none"; };
                    if (S.get("autoPlay") === true) playSeen(v);
                    else { t.onmouseenter = () => v.play().catch(() => { }); t.onmouseleave = () => { v.pause(); }; }
                    t.appendChild(v);
                } else {
                const img = el("img"); img.loading = "lazy"; img.alt = g.title || "GIF"; img.referrerPolicy = "no-referrer"; const link = (S.get("autoPlay") === true && window.__agNet.ok(g.url) && /\.(gif|webp)(\?|$)/i.test(g.url || "") && !/\.(gif|webp)(\?|$)/i.test(g.preview || "")) ? g.url : g.preview; img.src = window.__agNet.pic(live(link));
                let tried = false;
                let again = false;
                img.onerror = async () => { if (!again && signedKind(link)) { again = true; const was = img.src; await renew(allMine()); if (live(link) !== was) { img.src = window.__agNet.pic(live(link)); return; } } if (tried) return; tried = true; const d = await ctx.native.call("thumb", g.preview); if (d) img.src = window.__agNet.pic(d); else t.style.display = "none"; };
                t.appendChild(img);
                }
                if (favOf(g)) t.appendChild(el("span", "s", "★"));
                if (g.source && (V.full || V.picked.size === 1 || g.recent)) t.appendChild(el("span", "src", g.source));
                t.onclick = (e) => { const sendIt = S.get("clickSends") === true; if (e.shiftKey ? sendIt : !sendIt) insert(g); else send(g); };
                t.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); tileMenu(g, e.clientX, e.clientY, t); };
                return t;
            }
            async function run() {
                const gen = ++V.gen; body.textContent = ""; V.rows = {};
                const order = SRC.map((x) => x[0]).filter((k) => V.picked.has(k));
                if (V.look) { V.look = false; return lookView(gen); }
                if (!order.length) { body.appendChild(el("div", "gp-note", "Pick a source above.")); return; }
                if (!V.q && !V.full && D.recent.length) { const r = el("div", "gp-row"), h = el("h6", null, "Recently sent"); h.appendChild(el("small", null, D.recent.length + "")); const clr = el("button", "gp-btn", "Clear"); clr.onclick = () => { D.recent = []; save(); run(); }; h.appendChild(clr); const st = el("div", "gp-strip"); for (const g of D.recent.slice(0, 30)) st.appendChild(tile(Object.assign({ recent: true }, g))); r.append(h, st); body.appendChild(r); }
                if (V.full || order.length === 1) return grid(V.full || order[0], gen);
                for (const k of order) {
                    const r = el("div", "gp-row"), h = el("h6", null, SRC_NAME[k]), info = el("small", null, "loading…"), all = el("button", "gp-btn", "See all"), st = el("div", "gp-strip");
                    all.onclick = () => { V.full = k; drawChips(); run(); };
                    h.style.cursor = "pointer"; h.title = "Open " + SRC_NAME[k] + " on its own page"; h.onclick = (e) => { if (e.target.closest("button")) return; V.full = k; drawChips(); run(); };
                    h.append(info, all); r.append(h, st); body.appendChild(r);
                    load(k, gen, st, info);
                }
            }
            async function search(k, page, after) {
                if (V.phrases && k !== "favs") {
                    const parts = (await Promise.all(V.phrases.map((p) => fetchPage(k, p, page, V.sort)))).map((r) => r || { ok: false });
                    const seen = new Set(), items = []; let err = "";
                    for (let i = 0; i < 30; i++) for (const p of parts) { if (!p.ok) { err = err || p.error || (p.needKey ? "needs a key" : ""); continue; } const g = p.items[i]; if (g && !seen.has(g.url)) { seen.add(g.url); items.push(g); } }
                    return items.length || !err ? { ok: true, items, more: parts.some((p) => p.ok && p.more) } : { ok: false, error: err };
                }
                return (await fetchPage(k, V.q, page, V.sort, after)) || { ok: false };
            }
            async function load(k, gen, st, info) {
                const r = await search(k, 0);
                if (gen !== V.gen) return;
                if (!r.ok) { info.textContent = r.needKey ? "needs your free key (plugin settings)" : r.error || "didn't answer"; info.style.color = "var(--text-danger,#f23f43)"; return; }
                info.textContent = r.items.length + (r.more ? "+" : "") + (V.sort === "popular" ? " · popular" : V.sort === "newest" ? " · newest" : "") + " · scroll →";
                if (!r.items.length) { st.appendChild(el("div", "gp-note", k === "favs" ? (V.q ? "No favourite matches." : "No favourites yet: right-click a GIF → Favourite.") : "Nothing found.")); return; }
                for (const g of r.items.slice(0, 40)) st.appendChild(tile(g));
            }
            async function lookView(gen) {
                const h = el("div", "gp-row"), hh = el("h6", null, "Look-alikes"), info = el("small", null, ""); hh.appendChild(info);
                const back = el("button", "gp-btn", "← My favourites"); back.style.marginLeft = "auto"; back.onclick = () => run(); hh.appendChild(back); h.appendChild(hh); body.appendChild(h);
                const favs = D.favs.slice(), got = new Map(); let i = 0, done = 0; const bad = [];
                info.textContent = "looking at 0 of " + favs.length + "…"; await renew(favs); if (gen !== V.gen || box !== o) return;
                await Promise.all([0, 1, 2, 3].map(async () => { while (i < favs.length && gen === V.gen && box === o) { const f = favs[i++], p = await lookAt(f); if (p) got.set(f, p); else bad.push(f); done++; if (gen === V.gen) info.textContent = "looking at " + done + " of " + favs.length + "…"; } }));
                if (gen !== V.gen || box !== o) return;
                const no = new Set(D.notSame || []), left = [...got.keys()], groups = [];
                while (left.length) { const g = [left.shift()]; for (let a = 0; a < g.length; a++) for (let b = left.length - 1; b >= 0; b--) if (!no.has(pairKey(g[a], left[b])) && looksSame(got.get(g[a]), got.get(left[b]))) g.push(left.splice(b, 1)[0]); if (g.length > 1) groups.push(g); }
                const tell = () => { const n = [...body.querySelectorAll(".gp-look")].filter((x) => x.querySelector(".gp-lk")).length; info.textContent = (n ? n + (n === 1 ? " group" : " groups") + ": choose the one that stays" : "none left") + (bad.length ? " · " + bad.length + (bad.length === 1 ? " doesn't" : " don't") + " load (below)" : ""); if (!n && !body.querySelector(".gp-note")) body.appendChild(el("div", "gp-note", "No look-alikes in your " + D.favs.length + " favourites.")); };
                for (const g of groups) {
                    const box1 = el("div", "gp-look"); body.appendChild(box1);
                    for (const f of g) {
                        const c = el("div", "gp-lk"), t = tile(f); t.onclick = null; c.appendChild(t);
                        const m = t.querySelector("video,img"); if (m) m.onerror = () => { const p = el("img"); p.alt = f.title || "GIF"; p.src = window.__agNet.pic(got.get(f).s); m.replaceWith(p); };
                        let host = ""; try { host = new URL(f.url).hostname.replace(/^www\./, ""); } catch (e) { }
                        c.appendChild(el("small", null, host + (f.w && f.h ? " · " + f.w + " × " + f.h : "") + (f.uses ? " · sent " + f.uses + "×" : "")));
                        const b = el("button", "gp-btn", "Keep this one"); b.onclick = () => { const n = g.length - 1; keepOne(f, g.filter((x) => x !== f)); box1.remove(); tell(); toast(n + (n === 1 ? " look-alike" : " look-alikes") + " removed from My favourites."); }; c.appendChild(b); box1.appendChild(c);
                    }
                    const all = el("button", "gp-btn", g.length > 2 ? "Keep them all" : "Keep both"); all.title = "They won't be shown together again"; all.onclick = () => { const ns = new Set(D.notSame || []); for (const x of g) for (const y of g) if (x !== y) ns.add(pairKey(x, y)); D.notSame = [...ns].slice(-500); save(); box1.remove(); tell(); }; box1.appendChild(all);
                }
                tell();
                if (bad.length) {
                    const row = el("div", "gp-row"), t2 = el("h6", null, "Didn't load just now"); t2.appendChild(el("small", null, "gone from its site, or the site is slow or offline: open it to see")); row.appendChild(t2); body.appendChild(row);
                    for (const f of bad.slice()) {
                        const l = el("div", "gp-look"), name = el("span", null, f.title || String(f.url).replace(/^https?:\/\/(www\.)?/, "").replace(/\?.*$/, "")); name.style.cssText = "flex:1 1 220px;min-width:0;overflow-wrap:anywhere;align-self:center"; l.appendChild(name);
                        const op = el("button", "gp-btn", "Open"), rm = el("button", "gp-btn", "Remove"); op.title = "Opens its page in your browser"; op.onclick = () => window.open(live(f.url), "_blank", "noopener");
                        rm.onclick = () => { if (D.favs.includes(f)) toggleFav(f); bad.splice(bad.indexOf(f), 1); l.remove(); if (!bad.length) row.remove(); tell(); toast("Removed from My favourites."); }; l.append(op, rm); body.appendChild(l);
                    }
                }
            }
            async function grid(k, gen) {
                const wrap = el("div"), h = el("div", "gp-row"), hh = el("h6", null, SRC_NAME[k]);
                if (V.full) { const back = el("button", "gp-btn", "← All sources"); back.onclick = () => { V.full = null; V.folder = ""; drawChips(); run(); }; hh.appendChild(back); hh.lastChild.style.marginLeft = "auto"; }
                h.appendChild(hh); wrap.appendChild(h);
                if (k === "favs") {
                    const fl = el("div", "gp-folders");
                    const chip = (name, label) => { const b = el("button", "gp-chip " + (V.folder === name ? "on" : ""), label); b.onclick = () => { V.folder = name; run(); }; return b; };
                    fl.appendChild(chip("", "All · " + D.favs.length));
                    for (const f of D.folders) { const b = chip(f, f + " · " + D.favs.filter((x) => (x.folders || []).includes(f)).length); b.oncontextmenu = (e) => { e.preventDefault(); folderMenu(f, e.clientX, e.clientY); }; fl.appendChild(b); }
                    const nf = el("button", "gp-chip", "+ New folder"); nf.onclick = (e) => askName("Name of the new folder", e.clientX, e.clientY, (n) => { if (!D.folders.includes(n)) D.folders.push(n); save(); V.folder = n; run(); }); fl.appendChild(nf);
                    const lk = el("button", "gp-chip", "🔍 Find look-alikes"); lk.title = "Compares the pictures of all your favourites, on this computer, and shows the ones that look the same side by side. You choose which one stays."; lk.onclick = () => { V.look = true; run(); }; fl.appendChild(lk);
                    wrap.appendChild(fl);
                }
                const g = el("div", "gp-grid"); wrap.appendChild(g); body.appendChild(wrap);
                if (k === "favs") {
                    const list = favSearch(V.q, V.sort, V.folder);
                    if (!list.length) g.appendChild(el("div", "gp-note", V.folder ? "Nothing in this folder yet: right-click a GIF → Add to folder." : V.q ? "No favourite matches." : "No favourites yet: right-click a GIF → Favourite, or import Fluxer's favourites below."));
                    for (const x of list) g.appendChild(tile(x)); return;
                }
                let page = 0, after = null, more = true, busy = false; const seen = new Set();
                const next = async () => {
                    if (busy || !more || gen !== V.gen) return; busy = true;
                    const r = await search(k, page, after); busy = false; if (gen !== V.gen) return;
                    if (!r.ok) { g.appendChild(el("div", "gp-note bad", r.needKey ? SRC_NAME[k] + " needs your free key: plugin settings." : r.error || "It didn't answer.")); more = false; return; }
                    for (const x of r.items) if (!seen.has(x.url)) { seen.add(x.url); g.appendChild(tile(x)); }
                    if (!seen.size) g.appendChild(el("div", "gp-note", "Nothing found."));
                    page++; after = r.after || null; more = !!r.more && r.items.length > 0;
                    if (more && body.scrollHeight <= body.clientHeight + 40) next();
                };
                body.onscroll = () => { if (body.scrollTop + body.clientHeight > body.scrollHeight - 300) next(); };
                next();
            }
            function askName(label, x, y, done, value) {
                closeMenu(); const m = el("div", "gp-menu"); m.setAttribute("role", "menu"); menu = m; m.style.left = Math.min(x, innerWidth - 240) + "px"; m.style.top = Math.min(y, innerHeight - 90) + "px";
                const i = el("input", "gp-in"); i.placeholder = label; i.value = value || ""; i.style.width = "200px";
                i.onkeydown = (e) => { if (e.key === "Enter") { const v = i.value.trim().slice(0, 40); closeMenu(); if (v) done(v); } if (e.key === "Escape") { e.stopPropagation(); closeMenu(); } };
                m.appendChild(i); document.body.appendChild(m); setTimeout(() => i.focus(), 10);
            }
            function closeMenu() { if (menu) { menu.remove(); menu = null; } }
            function item(m, text, fn, on) { const d = el("div", on ? "on" : "", text); d.onclick = (e) => { e.stopPropagation(); closeMenu(); fn(); }; m.appendChild(d); }
            function tileMenu(g, x, y, t) {
                closeMenu(); const m = el("div", "gp-menu"); m.setAttribute("role", "menu"); menu = m; m.style.left = Math.min(x, innerWidth - 230) + "px"; m.style.top = Math.min(y, innerHeight - 320) + "px";
                const isFav = !!favOf(g);
                item(m, isFav ? "★ Remove from favourites" : "☆ Favourite", () => { const on = toggleFav(g); toast(on ? "Added to your favourites." : "Removed from your favourites."); run(); });
                if (D.folders.length) { m.appendChild(el("hr")); for (const f of D.folders) { const fv = favOf(g), inF = !!(fv && (fv.folders || []).includes(f)); item(m, "Folder: " + f, () => { if (!favOf(g)) toggleFav(g); const fx = favOf(g); fx.folders = inF ? fx.folders.filter((z) => z !== f) : [...(fx.folders || []), f]; save(); run(); }, inF); } }
                item(m, "+ Add to a new folder…", () => askName("Folder name", x, y, (n) => { if (!D.folders.includes(n)) D.folders.push(n); if (!favOf(g)) toggleFav(g); const fx = favOf(g); fx.folders = [...new Set([...(fx.folders || []), n])]; save(); run(); }));
                m.appendChild(el("hr"));
                item(m, "Send", () => send(g)); item(m, "Put in the message box", () => insert(g));
                item(m, "Copy link", () => navigator.clipboard.writeText(g.url).then(() => toast("Link copied.")));
                item(m, "Open in the browser", () => window.open(g.url, "_blank"));
                item(m, "Download", () => window.__agNet.fetch(window.__agNet.ok(g.url) ? g.url : g.preview, { credentials: "omit" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.blob(); }).then((b) => { const a = el("a"); a.href = URL.createObjectURL(b); a.download = (String(g.title || "gif").replace(/[^\w .-]+/g, " ").trim().slice(0, 60) || "gif") + (/video/.test(b.type) ? ".mp4" : ".gif"); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast("Saved to your Downloads."); }).catch(() => { window.open(g.url, "_blank"); toast("Its site doesn't allow saving from here: it opened in the browser instead."); }));
                if (D.recent.some((r) => r.url === g.url)) item(m, "Remove from recently sent", () => { D.recent = D.recent.filter((r) => r.url !== g.url); save(); run(); });
                document.body.appendChild(m);
            }
            
            function folderMenu(f, x, y) {
                closeMenu(); const m = el("div", "gp-menu"); m.setAttribute("role", "menu"); menu = m; m.style.left = x + "px"; m.style.top = y + "px";
                item(m, "Rename…", () => askName("New name", x, y, (n) => { D.folders = D.folders.map((z) => (z === f ? n : z)); for (const fv of D.favs) fv.folders = (fv.folders || []).map((z) => (z === f ? n : z)); if (V.folder === f) V.folder = n; save(); run(); }, f));
                item(m, "Delete the folder (keeps its GIFs in favourites)", () => { D.folders = D.folders.filter((z) => z !== f); for (const fv of D.favs) fv.folders = (fv.folders || []).filter((z) => z !== f); if (V.folder === f) V.folder = ""; save(); run(); });
                document.body.appendChild(m);
            }

            let qt = 0;
            q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => { V.q = q.value.trim(); V.phrases = null; drawChips(); run(); }, 350); };
            q.onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(qt); V.q = q.value.trim(); V.phrases = null; drawChips(); run(); } };
            const describe = async () => {
                const d = ai.value.trim(); if (!d) { ai.focus(); return; }
                aiGo.disabled = true; aiGo.textContent = "…";
                const key = ((await ctx.native.call("hasSharedKey")) ? "@shared" : "");
                if (!key) { aiGo.disabled = false; aiGo.textContent = "✨"; toast(window.__agFluxer.noKey("gif-picker").replace(/^⚠️ /, ""), true); close(); return; }
                const r = await ctx.native.call("ask", key, S.get("model"), d);
                aiGo.disabled = false; aiGo.textContent = "✨";
                if (!r.ok) { toast(r.error, true);  return; }
                if (r.note) toast(r.note);
                V.phrases = r.phrases; V.q = r.phrases[0]; q.value = ""; drawChips(); run();
            };
            aiGo.onclick = describe; ai.onkeydown = (e) => { if (e.key === "Enter") describe(); };
            sort.onchange = () => { V.sort = sort.value; run(); };
            own.onclick = () => {
                close(); const shown = () => !!document.querySelector('[data-flx*="expression-picker-popout"]');
                const b = gifButton();
                if (b) { const w = b.closest("[data-agcb-hide]"); if (w) w.removeAttribute("data-agcb-hide"); bypass = true; b.click(); setTimeout(() => { bypass = false; }, 300); }
                const viaKey = () => { const t = document.querySelector('[data-flx^="channel.textarea"] [contenteditable="true"]') || document.body; try { t.focus(); } catch (e) { } keyPass = true; t.dispatchEvent(new KeyboardEvent("keydown", { key: "g", code: "KeyG", keyCode: 71, which: 71, ctrlKey: true, bubbles: true, cancelable: true })); keyPass = false; };
                if (!b) viaKey();
                if (!b) setTimeout(() => tell(), 450);
                const tell = () => { if (shown()) return; toast("Fluxer's own GIF picker didn't open here.", true);
                     };
            };
            size.oninput = () => { o.style.setProperty("--gp-s", size.value + "px"); }; size.onchange = () => S.set("size", Number(size.value));
            imp.onclick = async () => { const r = await importFluxerFavs(true); toast(r.n ? "Imported " + r.n + " of Fluxer's favourite GIFs" + (r.tenor ? " (" + r.tenor + " come from Tenor, which closed in June 2026: those may not play any more)" : "") + "." : r.total ? "All " + r.total + " are in already." : "Fluxer's favourite GIFs haven't loaded yet: try again in a moment.", !r.total); run(); };
            bak.onclick = () => { try { const d = new Date(), z = (n) => String(n).padStart(2, "0"), a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ kind: "agolden-gif-picker", version: 1 }, D), null, 1)], { type: "application/json" })); a.download = "GIF favourites " + d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + ".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast("Backed up to your Downloads."); } catch (e) { toast("Couldn't back up: " + (e.message || e), true); } };
            res.onclick = () => new Promise((ok) => { const i = el("input"); i.type = "file"; i.accept = ".json,application/json"; i.onchange = async () => { const f = i.files && i.files[0]; if (!f) return ok({ cancelled: true }); try { const j = JSON.parse(await f.text()); ok(j && Array.isArray(j.favs) ? { ok: true, data: j } : { ok: false, error: "That file isn't a GIF backup." }); } catch (e) { ok({ ok: false, error: "That file couldn't be read." }); } }; i.click(); }).then((r) => {
                if (!r || r.cancelled) return; if (!r.ok) { toast(r.error, true); return; }
                let n = 0; for (const f of r.data.favs) if (f && /^https:\/\//.test(f.url) && !favOf(f)) { D.favs.push(f); n++; }
                for (const f of r.data.folders || []) if (!D.folders.includes(f)) D.folders.push(f);
                save(); toast("Restored " + n + " GIFs (those you already had were kept)."); run();
            });
            o.addEventListener("click", (e) => { if (menu && !menu.contains(e.target)) closeMenu(); });
            drawChips(); run();
            if (syncOn()) syncBoth().then((n) => { if (n) { toast("My favourites now match Fluxer's (" + n + " changed)."); run(); } }).catch((e) => {  });
        }

        const gifButton = () => [...document.querySelectorAll('[data-flx^="channel.textarea.textarea-buttons"] button')].find((b) => !b.closest(".agcb") && (b.getAttribute("data-expression-picker-tab") || "") === "gifs");
        function onClick(e) {
            if (box && !box.contains(e.target) && !(menu && menu.contains(e.target)) && !(box.classList.contains("inhub") && e.target.closest && e.target.closest("#aghub"))) { const b = e.target.closest && e.target.closest('button,[role="button"]'); if (!(b && b === gifButton())) close(); }
            if (S.get("replace") !== true) return;
            const b = e.target.closest && e.target.closest('button, [role="button"]');
            if (!b || b.closest(".agcb") || b !== gifButton()) return;
            if (bypass) { bypass = false; return; }
            e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); open();
        }
        function onKey(e) {
            if (e.key === "Escape" && box) { e.stopPropagation(); if (menu) { menu.remove(); menu = null; } else close(); return; }
            if (keyPass) return;
            if (S.get("replace") === true && e.ctrlKey && !e.shiftKey && !e.altKey && (e.key === "g" || e.key === "G")) { e.preventDefault(); e.stopPropagation(); open(); }
        }
        window.agActions = window.agActions || {}; window.agActions["gif-picker"] = { name: "aGolden GIF Picker", run: () => open(),
            tab: { render: (h) => open(h), leave: () => close(true) } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { if (window.agActions) delete window.agActions["gif-picker"]; window.dispatchEvent(new Event("agactions")); });
        document.addEventListener("click", onClick, true);
        document.addEventListener("keydown", onKey, true);
        window.addEventListener("resize", () => { if (box && !box.classList.contains("inhub")) place(box); });

        function gifFromMenu(props) {
            const m = props && props.message; if (!m) return null;
            const t = props.target && props.target.closest ? props.target.closest("video,img,a") : null, near = t ? String(t.currentSrc || t.src || t.href || "") : "";
            const urls = (x) => [x.url, x.proxyURL, x.proxy_url, x.video?.url, x.video?.proxyURL, x.video?.proxy_url, x.image?.url, x.image?.proxyURL, x.image?.proxy_url, x.thumbnail?.url, x.thumbnail?.proxyURL, x.thumbnail?.proxy_url].filter(Boolean);
            const gifLike = (u) => /\.gif(\?|#|$)|tenor\.com|giphy\.com|klipy|imgur\.com/i.test(u || "");
            const embeds = (m.embeds || []).filter((e) => e.type === "gifv" || urls(e).some(gifLike));
            const atts = (m.attachments || []).filter((a) => /gif/i.test(a.content_type || a.contentType || "") || gifLike(a.filename || "") || gifLike(a.url || ""));
            const hit = (x) => !near || urls(x).some((u) => near.includes(String(u).split("?")[0]) || String(u).includes(near.split("?")[0]));
            const e = embeds.find(hit) || embeds[0];
            if (e) { const v = e.video || {}, th = e.thumbnail || e.image || {}; return { url: e.url || v.url || th.url, preview: v.url || v.proxyURL || v.proxy_url || th.url || th.proxyURL || th.proxy_url || e.url, video: !!(v.url || v.proxyURL || v.proxy_url), w: v.width || th.width || 0, h: v.height || th.height || 0, title: e.title || "", source: "Chat" }; }
            const a = atts.find(hit) || atts[0];
            if (a) return { url: a.url, preview: a.proxy_url || a.proxyURL || a.url, video: false, w: a.width || 0, h: a.height || 0, title: a.filename || "", source: "Chat" };
            const link = String(m.content || "").match(/https?:\/\/\S+/g)?.find(gifLike);
            if (link) return { url: link, preview: link, video: false, w: 0, h: 0, title: "", source: "Chat" };
            
            return null;
        }
        try {
            ctx.contextMenu(["message", "image-context"], (children, props) => {
                const g = gifFromMenu(props); if (!g || !g.url) return;
                const { React, Menu } = require("@agolden/api"); if (!Menu) return;
                const on = !!favOf(g);
                children.push(React.createElement(Menu.Group, { key: "gp-fav" }, React.createElement(Menu.Item, { id: "gp-fav-toggle", label: on ? "★ Remove GIF from favourites" : "☆ Add GIF to favourites",
                    action: () => { const before = D.favs.length; let added = false; try { added = toggleFav(g); } catch (e) {  toast("That GIF couldn't be added: " + (e?.message || e), true); return; }
                        
                        toast(added ? "Added to your favourites" + (syncOn() ? " (and starred in Fluxer's picker)." : ".") : "Removed from your favourites" + (syncOn() ? " (and from Fluxer's picker)." : ".")); if (box) { try { box.dispatchEvent(new Event("gp-redraw")); } catch (e) { } } } })));
            });
        } catch (e) { ctx.logger.warn("message menu", e); }

        ctx.command({ name: "gifs", description: "Open the GIF picker (GIPHY, Klipy, Imgur, Reddit, Fluxer's own and your favourites)", options: [],
            async execute() { setTimeout(open, 50); return { ephemeral: "Opened the GIF picker." }; } });
    },
    stop() { },
});

});
