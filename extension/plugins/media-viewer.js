window.__agFluxer && window.__agFluxer.define("media-viewer", {"id":"media-viewer","name":"Media Viewer","version":"1.0.0","description":"Every picture, GIF, video and file of a channel or server in one grid."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, getStore, find, React, Menu } = require("@agolden/api");

const settings = {
    size: { type: "number", label: "Tile size", description: "How big each tile is in the grid (also a slider in the viewer)", default: 160, min: 90, max: 320, step: 10 },
    embeds: { type: "boolean", label: "Pictures and GIFs from links too", description: "Also shows what links in messages show (Tenor GIFs, pictures from websites), not only uploaded files", default: false },
    hoverPlay: { type: "boolean", label: "Play videos and GIFs on hover", description: "Off: they only play once opened", default: false },
    model: { type: "select", label: "AI search model", description: "Which AI looks at the pictures", default: "claude-haiku-5-5",
        options: [{ label: "Claude Haiku 5.5 (fastest, cheapest)", value: "claude-haiku-5-5" }, { label: "Claude Sonnet 5.5 (better at details and text)", value: "claude-sonnet-5-5" }, { label: "Claude Opus 5.5 (best, most expensive)", value: "claude-opus-5-5" }] },
    aiMax: { type: "number", label: "AI search: pictures to look through", description: "How many pictures (and GIFs) an AI search checks, newest first (or oldest first). It loads more of the channel by itself until it has that many or there are no more (more = slower and costs more)", default: 1000, min: 20, max: 5000, step: 20 },
    max: { type: "number", label: "Most to load", description: "Stops loading more after this many messages with media (Fluxer's search goes back up to 10,000)", default: 5000, min: 200, max: 10000, step: 100 },
};

const IMG = /\.(png|jpe?g|webp|gif|avif|bmp|heic)$/i, VID = /\.(mp4|webm|mov|m4v|mkv)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
const http = () => find((v) => typeof v?.get === "function" && typeof v?.del === "function" && typeof v?.patch === "function" && !("getXHR" in v) && !("Request" in v));
const router = () => find((v) => typeof v?.transitionTo === "function" && typeof v?.replaceWith === "function");
const nameOf = (m) => m.member?.nick || m.author?.global_name || m.author?.username || "someone";
const fmtSize = (b) => (!b ? "" : b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(0) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(2) + " GB");
const when = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) + " " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); };
function sized(url, w, h, want, fmt) {
    let u; try { u = new URL(url); } catch (e) { return url; }
    if (u.origin !== new URL(window.__agFluxer.media()).origin) return url;
    const W = w || want, H = h || want, s = Math.min(1, (want * 2) / Math.max(W, H));
    u.searchParams.set("width", String(Math.max(1, Math.round(W * s)))); u.searchParams.set("height", String(Math.max(1, Math.round(H * s))));
    if (fmt) u.searchParams.set("format", fmt);
    return u.toString();
}

function itemsOf(m, guildId, embeds) {
    const out = [], base = { mid: m.id, cid: m.channel_id, gid: guildId, author: nameOf(m), aid: m.author?.id, at: m.timestamp };
    for (const a of m.attachments || []) {
        const ct = a.content_type || "", gif = /gif$/i.test(ct) || /\.gif$/i.test(a.filename);
        const kind = gif ? "gif" : ct.startsWith("image/") || IMG.test(a.filename) ? "pic" : ct.startsWith("video/") || VID.test(a.filename) ? "vid" : "file";
        out.push(Object.assign({ key: "a" + a.id, kind, name: a.filename, size: a.size, w: a.width, h: a.height, url: a.url, proxy: a.proxy_url || a.url,
            thumb: kind === "pic" || kind === "gif" ? sized(a.proxy_url || a.url, a.width, a.height, 200, kind === "gif" ? null : "webp") : kind === "vid" ? sized(a.proxy_url || a.url, a.width, a.height, 200, "webp") : "" }, base));
    }
    if (embeds) for (const e of m.embeds || []) {
        if (e.type === "gifv" && e.video) { out.push(Object.assign({ key: "e" + m.id + (e.video.url || e.url), kind: "gif", name: "GIF from " + (e.provider?.name || "a link"), url: e.url || e.video.url, proxy: e.video.proxy_url || e.video.url, video: true, w: e.video.width, h: e.video.height, thumb: e.thumbnail?.proxy_url ? sized(e.thumbnail.proxy_url, e.thumbnail.width, e.thumbnail.height, 200, "webp") : "" }, base)); continue; }
        if (e.type === "video" && e.video?.proxy_url) { out.push(Object.assign({ key: "e" + m.id + e.video.url, kind: "vid", name: e.title || "Video from a link", url: e.url || e.video.url, proxy: e.video.proxy_url, w: e.video.width, h: e.video.height, thumb: e.thumbnail?.proxy_url ? sized(e.thumbnail.proxy_url, e.thumbnail.width, e.thumbnail.height, 200, "webp") : "" }, base)); continue; }
        const pic = e.image?.proxy_url ? e.image : e.thumbnail?.proxy_url && e.type === "image" ? e.thumbnail : null;
        if (pic) { const gif = /\.gif($|\?)/i.test(pic.url || ""); out.push(Object.assign({ key: "e" + m.id + pic.proxy_url.split("?")[0], kind: gif ? "gif" : "pic", name: e.title || "Picture from a link", url: pic.url || e.url, proxy: pic.proxy_url, w: pic.width, h: pic.height, thumb: sized(pic.proxy_url, pic.width, pic.height, 200, gif ? null : "webp") }, base)); }
    }
    return out;
}

function makeSource(scope, has, order, content) {
    const A = window.__agFluxer;
    let cursor = null, page = 1, total = Infinity, before = null, mode = "search", done = false;
    return {
        get done() { return done; }, get total() { return total; },
        async next() {
            if (done) return [];
            if (mode === "search") {
                const body = { hits_per_page: 25, has: [has], sort_by: "timestamp", sort_order: order, include_nsfw: true, scope: "current" };
                if (scope.guildId) body.context_guild_id = scope.guildId;
                if (scope.channelId) { body.context_channel_id = scope.channelId; body.channel_id = [scope.channelId]; }
                if (content) body.content = content;
                if (cursor) body.cursor = cursor; else body.page = page;
                for (let attempt = 0; attempt < 30; attempt++) {
                    let res;
                    try { res = await A.rest("POST", "/v1/search/messages", body); }
                    catch (e) {
                        if (e?.status === 429) { await sleep(3000); continue; }
                        if (scope.channelId && (e?.status === 403 || e?.status === 404 || e?.status === 400)) { mode = "history"; return this.next(); }
                        throw e;
                    }
                    if (res?.indexing) { await sleep(2000); continue; }
                    const list = res?.messages || [];
                    total = Number(res?.total ?? 0); page++;
                    cursor = Array.isArray(res?.cursor) && res.cursor.length ? res.cursor : null;
                    if (!list.length || (page - 1) * 25 >= total || (!cursor && page > 400)) done = true;
                    return list;
                }
                throw new Error("Fluxer kept asking to wait. Try again in a minute.");
            }
            let res; try { res = await A.rest("GET", "/v1/channels/" + scope.channelId + "/messages?limit=100" + (before ? "&before=" + before : "")); }
            catch (e) { if (e?.status === 404 || e?.status === 400) throw new Error("This channel has no messages of its own (a forum: each post is a thread). Open a post and view its media, or the whole server's."); throw e; }
            const list = Array.isArray(res) ? res : [];
            if (list.length < 100) done = true;
            if (list.length) before = list[list.length - 1].id;
            const words = content ? content.toLowerCase() : "";
            return list.filter((m) => ((m.attachments && m.attachments.length) || (m.embeds && m.embeds.length)) && (!words || String(m.content || "").toLowerCase().includes(words)));
        },
    };
}
const MV_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
async function mvPics(batch) {
    return Promise.all(batch.map(async (b) => {
        try {
            const r = await window.__agNet.fetch(b.url); if (!r.ok) return { n: b.n };
            const type = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(); if (!MV_TYPES.has(type)) return { n: b.n };
            const buf = new Uint8Array(await r.arrayBuffer()); if (!buf.length || buf.length > 3500000) return { n: b.n };
            let bin = ""; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768));
            return { n: b.n, type, data: btoa(bin) };
        } catch (e) { return { n: b.n }; }
    }));
}

const AI_SYSTEM = [
    "You help someone find a picture in a Fluxer chat. You get numbered pictures and a description of what they're looking for.",
    "Judge each picture on what is actually visible: subjects, text written in the image, colours, setting, art style, memes and characters.",
    'Answer with JSON only, no other text: {"matches":[{"n":<picture number>,"score":<0-100>,"why":"<what in it matches, under 12 words>"}]}.',
    'List only pictures that plausibly fit (score 40 or more), best first. 90+ means it clearly is the described picture. If none fit, answer {"matches":[]}.',
].join(" ");
function parseMatches(text, max) {
    const a = text.indexOf("{"), b = text.lastIndexOf("}"); if (a < 0 || b <= a) return [];
    let d; try { d = JSON.parse(text.slice(a, b + 1)); } catch (e) { return []; }
    return (Array.isArray(d?.matches) ? d.matches : []).map((m) => ({ n: Number(m?.n), score: Math.max(0, Math.min(100, Math.round(Number(m?.score)))), why: String(m?.why ?? "").replace(/\s+/g, " ").trim().slice(0, 140) }))
        .filter((m) => Number.isInteger(m.n) && m.n >= 1 && m.n <= max && Number.isFinite(m.score));
}

const CSS = `
[data-mvc]{margin-bottom:62px!important}body.mv-pre [id^="message-accessories-"]>:has(video):not([data-mvnc]){margin-bottom:62px!important}[data-mvhid]{display:none!important}.mv-pb.ov{background:rgba(0,0,0,.72);border:0;border-radius:0 0 8px 8px}
.mv-pb{position:fixed;left:0;top:0;z-index:5;contain:layout style;will-change:transform;overflow:visible;box-sizing:border-box;background:#1e1f22;border:1px solid #2b2d31;border-top:0;border-radius:0 0 8px 8px;padding:7px 10px 6px;color:#ececee;font-size:12px;user-select:none}
.mv-pb .sk{position:relative;height:14px;cursor:pointer;margin-bottom:4px}.mv-pb .sk>div{position:absolute;left:0;right:0;top:5px;height:4px;border-radius:2px;background:rgba(255,255,255,.18)}
.mv-pb .sk .bf{right:auto;background:rgba(255,255,255,.28)}.mv-pb .sk .fl{right:auto;background:#e3b341}.mv-pb .sk .hd{position:absolute;top:1px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px rgba(227,179,65,.45)}
.mv-pb .sk .mk{position:absolute;top:1px;width:2px;height:12px;margin-left:-1px;background:#fff}.mv-pb .sk .mk.b{background:#e3b341}
.mv-pb .sk .tip{position:absolute;bottom:18px;z-index:2;font-weight:700;transform:translateX(-50%);background:#111;border:1px solid #e3b341;padding:1px 6px;border-radius:4px;white-space:nowrap;display:none;pointer-events:none}.mv-pb .sk:hover .tip{display:block}
.mv-pb .rw{display:flex;gap:3px;align-items:center;white-space:nowrap}.mv-pb .rw .sp{flex:1}
.mv-pb button,.mv-pb select{background:#141414;border:1px solid #262626;color:#ececee;border-radius:3px;padding:2px 6px;font:inherit;font-weight:600;cursor:pointer;line-height:18px}.mv-pb button.on{background:#e3b341;color:#000;border-color:#e3b341}.mv-pb button.ab{border-color:#e3b341;color:#e3b341}.mv-pb select{padding:1px 2px}
.mv-pb input[type=range]{width:64px;accent-color:#e3b341}.mv-pb .t{font-variant-numeric:tabular-nums;padding:0 5px;color:#ddd}.mv-pb.n1 [data-w1],.mv-pb.narrow [data-w1],.mv-pb.narrow [data-wide],.mv-pb.n3 [data-w1],.mv-pb.n3 [data-wide],.mv-pb.n3 [data-w4],.mv-pb.n3 .t{display:none}.mv-pb.n3 button,.mv-pb.n3 select{padding:2px 4px}

#mv-o,#mv-o *,#mv-lb,#mv-lb *{-webkit-app-region:no-drag!important;app-region:no-drag!important}
#mv-o{position:fixed;inset:0;z-index:2000;background:var(--background-primary,#1e1f22);color:var(--text-normal,#dbdee1);display:flex;flex-direction:column;font-family:var(--font-primary,inherit)}
#mv-o .mv-top{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--background-modifier-accent,#3f4147);flex-wrap:wrap}
#mv-o .mv-title{font-weight:700;font-size:16px;margin-right:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:36vw}
#mv-o .mv-tabs{display:flex;gap:4px}#mv-o .mv-tabs button,#mv-o .mv-btn{background:var(--background-secondary,#2b2d31);color:var(--text-normal,#dbdee1);border:1px solid var(--background-modifier-accent,#3f4147);border-radius:4px;padding:5px 10px;font-size:13px;font-weight:600;cursor:pointer}
#mv-o .mv-tabs button.on{background:var(--brand-500,#5865f2);border-color:var(--brand-500,#5865f2);color:#fff}
#mv-o input[type=search],#mv-o select{background:var(--background-tertiary,#1e1f22);color:var(--text-normal,#dbdee1);border:1px solid var(--background-modifier-accent,#3f4147);border-radius:4px;padding:5px 8px;font-size:13px}
#mv-o .mv-sp{flex:1}#mv-o .mv-row2{display:flex;gap:8px;align-items:center;padding:6px 14px;border-bottom:1px solid var(--background-modifier-accent,#3f4147);flex-wrap:wrap;font-size:13px}
#mv-o .mv-row2 input{min-width:220px}#mv-o .mv-ai{background:linear-gradient(90deg,#8a5cf6,#5865f2);color:#fff;border:0}
#mv-o .mv-airesult{position:absolute;right:4px;top:4px;background:#5865f2;color:#fff;font-size:10px;font-weight:700;padding:1px 5px;border-radius:3px}
#mv-o .mv-note{opacity:.8}#mv-o .mv-count{font-size:12px;opacity:.7;white-space:nowrap}
#mv-o .mv-grid{flex:1;overflow:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--mv-size,160px),1fr));gap:6px;align-content:start;grid-auto-rows:var(--mv-size,160px)}
#mv-o .mv-tile{position:relative;height:100%;min-height:0;background:var(--background-secondary,#2b2d31);border-radius:4px;overflow:hidden;cursor:zoom-in}
#mv-o .mv-tile img,#mv-o .mv-tile video{width:100%;height:100%;object-fit:cover;display:block}
#mv-o .mv-tile .mv-badge{position:absolute;left:4px;top:4px;background:rgba(0,0,0,.65);color:#fff;font-size:10px;font-weight:700;padding:1px 5px;border-radius:3px;pointer-events:none}
#mv-o .mv-tile .mv-who{position:absolute;left:0;right:0;bottom:0;padding:14px 6px 4px;font-size:11px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.75));opacity:0;transition:opacity .12s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
#mv-o .mv-tile:hover .mv-who{opacity:1}
#mv-o .mv-file{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:8px;box-sizing:border-box;text-align:center;font-size:12px;gap:4px;word-break:break-all}
#mv-o .mv-file b{font-size:20px;opacity:.6}
#mv-o .mv-more{grid-column:1/-1;align-self:start;text-align:center;padding:14px;opacity:.7;font-size:13px}
#mv-lb{position:fixed;inset:0;z-index:2001;background:rgba(0,0,0,.92);display:flex;flex-direction:column}
#mv-lb .mv-stage{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;position:relative}
#mv-lb .mv-stage img,#mv-lb .mv-stage video{max-width:92vw;max-height:calc(100vh - 110px);object-fit:contain}
#mv-lb .mv-nav{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.08);color:#fff;border:0;font-size:30px;width:52px;height:80px;border-radius:6px;cursor:pointer}
#mv-lb .mv-nav:hover{background:rgba(255,255,255,.18)}#mv-lb .mv-prev{left:10px}#mv-lb .mv-next{right:10px}
#mv-lb .mv-bar{display:flex;gap:8px;align-items:center;padding:10px 14px;color:#fff;font-size:13px;flex-wrap:wrap}
#mv-lb .mv-bar .mv-info{flex:1;min-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mv-vbar{position:fixed;z-index:1001;display:none;gap:3px;align-items:center;flex-wrap:nowrap;white-space:nowrap;padding:3px;background:rgba(0,0,0,.82);border:1px solid #262626;border-radius:6px;font-size:12px;color:#ececee}
.mv-vbar button,.mv-vbar select{background:#141414;border:1px solid #262626;color:#ececee;border-radius:4px;padding:2px 6px;font:inherit;font-weight:600;cursor:pointer;line-height:18px}.mv-vbar.narrow .t{display:none}.mv-vbar select{padding:1px 2px}.mv-vbar button.on{background:#e3b341;color:#111;border-color:#e3b341}.mv-vbar .t{padding:0 4px;color:#b5b5b5;font-variant-numeric:tabular-nums}
#mv-lb .mv-btn{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:6px 12px;font-weight:600;cursor:pointer}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("media-viewer", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["media-viewer"] = { name: "aGolden Media Viewer", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["media-viewer"]; });
    let overlay = null, lightbox = null, keyHandler = null;
        const toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };

        function close() {
            if (lightbox) { lightbox.remove(); lightbox = null; }
            if (overlay) { overlay.remove(); overlay = null; }
            if (keyHandler) { document.removeEventListener("keydown", keyHandler, true); keyHandler = null; }
        }
        ctx.onDispose(close);

        function open(scope) {
            close();
            const S = { tab: "all", order: "desc", q: "", content: "", ai: null, items: [], keys: new Set(), sources: [], loading: false, size: Number(ctx.settings.get("size")) || 160, err: "" };
            const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
            const o = el("div"); o.id = "mv-o"; overlay = o;
            const top = el("div", "mv-top"); const title = el("div", "mv-title", "Media · " + scope.label);
            const tabs = el("div", "mv-tabs");
            for (const [k, label] of [["all", "All media"], ["pic", "Pictures"], ["gif", "GIFs"], ["vid", "Videos"], ["file", "Files"]]) { const b = el("button", k === S.tab ? "on" : "", label); b.type = "button"; b.dataset.k = k; tabs.appendChild(b); }
            const q = el("input"); q.type = "search"; q.placeholder = "Filter: name or who posted it"; q.spellcheck = false;
            const order = el("select"); for (const [v, l] of [["desc", "Newest first"], ["asc", "Oldest first"]]) { const op = el("option", null, l); op.value = v; order.appendChild(op); }
            const size = el("input"); size.type = "range"; size.min = "90"; size.max = "320"; size.step = "10"; size.value = String(S.size); size.title = "Tile size";
            const count = el("span", "mv-count"); const shut = el("button", "mv-btn", "Close (Esc)"); shut.type = "button";
            top.append(title, tabs, q, order, size, el("span", "mv-sp"), count, shut);
            const row2 = el("div", "mv-row2");
            const words = el("input"); words.type = "search"; words.placeholder = "Words in the message (Enter)"; words.spellcheck = false;
            const aiIn = el("input"); aiIn.type = "search"; aiIn.placeholder = "✨ Describe the picture, e.g. orange cat with sunglasses"; aiIn.spellcheck = false; aiIn.style.flex = "1";
            const aiGo = el("button", "mv-btn mv-ai", "✨ AI search"); aiGo.type = "button";
            const aiClear = el("button", "mv-btn", "Clear AI results"); aiClear.type = "button"; aiClear.hidden = true;
            const note = el("span", "mv-note");
            row2.append(words, aiIn, aiGo, aiClear, note);
            const grid = el("div", "mv-grid"); grid.style.setProperty("--mv-size", S.size + "px");
            o.append(top, row2, grid); document.body.appendChild(o);

            const wants = () => (S.tab === "file" ? ["file"] : S.tab === "vid" ? ["video"] : S.tab === "pic" || S.tab === "gif" ? ["image"] : ["image", "video"]);
            const shown = () => {
                const t = S.q.toLowerCase();
                let list = S.items.filter((it) => (S.tab === "all" ? it.kind !== "file" : it.kind === S.tab) && (!t || (it.name || "").toLowerCase().includes(t) || (it.author || "").toLowerCase().includes(t)));
                if (S.ai && S.ai.done) list = list.filter((it) => S.ai.hits.has(it.key)).sort((a, b) => S.ai.hits.get(b.key).score - S.ai.hits.get(a.key).score);
                return list;
            };
            function restart() {
                S.items = []; S.keys = new Set(); S.err = ""; S.gen = (S.gen || 0) + 1;
                S.sources = wants().map((h) => ({ src: makeSource(scope, h, S.order, S.content), buf: [] }));
                S.ai = null; aiClear.hidden = true; note.textContent = S.content ? "Messages with “" + S.content + "”" : "";
                grid.scrollTop = 0; draw(); more();
            }
            async function more(need) {
                if (S.loading) return; S.loading = true; const gen = S.gen; let messages = 0;
                try {
                    const embeds = !!ctx.settings.get("embeds"), max = Number(ctx.settings.get("max")) || 5000;
                    while (gen === S.gen && S.items.length < max) {
                        const live = S.sources.filter((s) => !s.src.done || s.buf.length);
                        if (!live.length) break;
                        for (const s of live) if (!s.buf.length && !s.src.done) s.buf.push(...(await s.src.next()));
                        if (gen !== S.gen) return;
                        const edge = (s) => (s.buf.length ? s.buf[s.buf.length - 1].timestamp : null);
                        const ends = S.sources.filter((s) => !s.src.done).map(edge).filter(Boolean);
                        const limit = ends.length ? (S.order === "desc" ? ends.reduce((a, b) => (a > b ? a : b)) : ends.reduce((a, b) => (a < b ? a : b))) : null;
                        const take = [];
                        for (const s of S.sources) { const keep = []; for (const m of s.buf) (!limit || (S.order === "desc" ? m.timestamp >= limit : m.timestamp <= limit) ? take : keep).push(m); s.buf = keep; }
                        take.sort((a, b) => (S.order === "desc" ? (a.timestamp < b.timestamp ? 1 : -1) : a.timestamp < b.timestamp ? -1 : 1));
                        for (const m of take) for (const it of itemsOf(m, scope.guildId, embeds)) if (!S.keys.has(it.key)) { S.keys.add(it.key); S.items.push(it); }
                        messages += take.length;
                        draw();
                        if (need ? need() : grid.scrollHeight > grid.clientHeight + 1500 && messages > 0) break;
                    }
                } catch (e) {
                    S.err = String(e?.body?.message || e?.message || e);
                    if (e?.quiet) ctx.logger.warn("aGolden Media Viewer: " + e.message);
                    else ctx.logger.error("aGolden Media Viewer", e?.status ? new Error("Fluxer answered " + e.status + (e.body?.message ? ": " + e.body.message : "") + (e.body?.code ? " (code " + e.body.code + ")" : "")) : e);
                }
                finally { if (gen === S.gen) { S.loading = false; draw(); } }
            }
            const allDone = () => S.sources.every((s) => s.src.done && !s.buf.length);
            function tile(it, i) {
                const t = el("div", "mv-tile"); t.title = (it.name || "") + "\n" + it.author + " · " + when(it.at) + (it.size ? " · " + fmtSize(it.size) : "");
                if (it.kind === "file") { const f = el("div", "mv-file"); f.append(el("b", null, (/\.([a-z0-9]{1,6})$/i.exec(it.name || "") || [, "FILE"])[1].toUpperCase()), el("span", null, it.name || "file"), el("span", null, fmtSize(it.size))); t.appendChild(f); }
                else {
                    const img = el("img"); img.loading = "lazy"; img.decoding = "async"; img.alt = it.name || ""; img.src = window.__agNet.pic(it.thumb || it.proxy); t.appendChild(img);
                    if ((it.kind === "vid" || it.video) && ctx.settings.get("hoverPlay")) {
                        let v = null;
                        t.onmouseenter = () => { v = el("video"); v.src = window.__agNet.pic(it.proxy); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.style.position = "absolute"; v.style.inset = "0"; t.appendChild(v); };
                        t.onmouseleave = () => { if (v) { v.pause(); v.remove(); v = null; } };
                    }
                }
                if (it.kind !== "pic") t.appendChild(el("span", "mv-badge", it.kind === "gif" ? "GIF" : it.kind === "vid" ? "VIDEO" : "FILE"));
                t.appendChild(el("div", "mv-who", it.author + " · " + when(it.at)));
                const hit = S.ai && S.ai.done && S.ai.hits.get(it.key); if (hit) { const b = el("span", "mv-airesult", hit.score + "%"); t.appendChild(b); t.title += "\n✨ " + hit.why; }
                t.onclick = () => view(i);
                return t;
            }
            let drawn = 0, lastKey = "";
            function draw() {
                const list = shown(), key = S.tab + "|" + S.q + "|" + S.order + "|" + (S.ai && S.ai.done ? S.ai.id : "");
                if (key !== lastKey || list.length < drawn) { grid.textContent = ""; drawn = 0; lastKey = key; }
                const tail = grid.querySelector(".mv-more"); if (tail) tail.remove();
                const frag = document.createDocumentFragment();
                for (let i = drawn; i < list.length; i++) frag.appendChild(tile(list[i], i));
                drawn = list.length; grid.appendChild(frag);
                const msg = S.ai && S.ai.done ? (list.length ? "✨ The best matches for “" + S.ai.desc + "” (" + (S.ai.all ? "all " + S.ai.looked + " pictures here looked through" : "the " + S.ai.looked + " " + (S.order === "desc" ? "newest" : "oldest") + " pictures looked through; raise “AI search: pictures to look through” in the plugin settings to look at more") + "). Clear AI results to see everything." : "✨ Nothing matched “" + S.ai.desc + "” in the " + S.ai.looked + " pictures looked through. Scroll the full list further and search again to look further back.")
                    : S.err ? "Couldn't load more: " + S.err : S.loading ? "Loading…" : allDone() ? (list.length ? "That's everything." : "Nothing here.") : "Scroll for more";
                grid.appendChild(el("div", "mv-more", msg));
                count.textContent = list.length.toLocaleString() + " shown" + (S.loading ? " · loading…" : "");
            }
            grid.onscroll = () => { if (S.ai && S.ai.done) return; if (!S.loading && !allDone() && grid.scrollTop + grid.clientHeight > grid.scrollHeight - 1200) more(); };
            tabs.onclick = (e) => { const b = e.target.closest("button[data-k]"); if (!b) return; const was = wants().join(); S.tab = b.dataset.k; for (const x of tabs.children) x.classList.toggle("on", x === b); if (wants().join() !== was) restart(); else { draw(); grid.scrollTop = 0; } };
            q.oninput = () => { S.q = q.value.trim(); draw(); };
            order.onchange = () => { S.order = order.value; restart(); };
            size.oninput = () => { S.size = Number(size.value); grid.style.setProperty("--mv-size", S.size + "px"); };
            shut.onclick = close;
            words.onkeydown = (e) => { if (e.key === "Enter") { S.content = words.value.trim(); restart(); } };
            words.onsearch = () => { if (!words.value.trim() && S.content) { S.content = ""; restart(); } };
            aiClear.onclick = () => { S.ai = null; aiClear.hidden = true; note.textContent = S.content ? "Messages with “" + S.content + "”" : ""; draw(); };
            aiIn.onkeydown = (e) => { if (e.key === "Enter") aiGo.click(); };
            aiGo.onclick = async () => {
                const desc = aiIn.value.trim(); if (desc.length < 3) { note.textContent = "Describe the picture first."; return; }
                const key = (await ctx.native.call("hasSharedKey") ? "@shared" : "");
                if (!key) { note.textContent = window.__agFluxer.noKey("media-viewer").replace(/^⚠️ /, ""); return; }
                if (S.aiBusy) return; S.aiBusy = true; aiGo.disabled = true;
                const want = Number(ctx.settings.get("aiMax")) || 1000;
                const pics = () => S.items.filter((it) => (it.kind === "pic" || it.kind === "gif") && it.thumb && (S.tab === "all" || it.kind === S.tab)).length;
                if (pics() < want && !allDone()) {
                    note.textContent = "✨ Loading the channel's pictures first…";
                    while (S.loading) await sleep(200);
                    await more(() => { note.textContent = "✨ Loading the channel's pictures first… " + pics() + " so far"; return pics() >= want || allDone(); });
                }
                const cand = S.items.filter((it) => (it.kind === "pic" || it.kind === "gif") && it.thumb && (S.tab === "all" || it.kind === S.tab)).slice(0, want)
                    .map((it, i) => ({ it, n: i + 1, url: it.kind === "gif" ? sized(it.proxy, it.w, it.h, 192, "webp") : sized(it.proxy, it.w, it.h, 192, "webp") }));
                if (!cand.length) { note.textContent = "No pictures loaded yet to look through."; S.aiBusy = false; aiGo.disabled = false; return; }
                const hits = new Map(), model = ctx.settings.get("model") || "claude-haiku-5-5"; let next = 0, done = 0, failed = "", skipped = 0;
                const batches = []; for (let i = 0; i < cand.length; i += 20) batches.push(cand.slice(i, i + 20));
                note.textContent = "✨ Looking through " + cand.length + " pictures…";
                await Promise.all(Array.from({ length: Math.min(2, batches.length) }, async () => {
                    while (next < batches.length && !failed) {
                        const b = batches[next++];
                        let r; try { r = await ctx.native.call("look", key, model, AI_SYSTEM, desc, await mvPics(b)); } catch (e) { failed = String(e?.message || e); return; }
                        skipped += (r.skipped || []).length;
                        if (r.status !== 200) { let m = r.data; try { m = JSON.parse(r.data).error?.message || r.data; } catch (e) { } failed = (r.status === -1 ? "network error" : "error " + r.status) + ": " + String(m).slice(0, 200) + (r.status === 401 ? " (check the key in the plugin settings)" : ""); return; }
                        let text = ""; try { text = (JSON.parse(r.data).content || []).filter((c) => c.type === "text").map((c) => c.text).join("\n"); } catch (e) { }
                        for (const m of parseMatches(text, cand.length)) { const c = cand[m.n - 1]; if (c && b.includes(c) && (!hits.has(c.it.key) || hits.get(c.it.key).score < m.score)) hits.set(c.it.key, { score: m.score, why: m.why }); }
                        done += b.length; note.textContent = "✨ Looked through " + done + " of " + cand.length + "…";
                    }
                }));
                S.aiBusy = false; aiGo.disabled = false;
                if (failed && !hits.size) { note.textContent = "✨ AI search failed: " + failed; return; }
                S.ai = { desc, hits, looked: cand.length, all: allDone() && cand.length >= pics(), done: true, id: Date.now() }; aiClear.hidden = false;
                note.textContent = "✨ " + hits.size + " match" + (hits.size === 1 ? "" : "es") + (skipped ? " · " + skipped + " couldn't be loaded" : "") + (failed ? " · part of it failed (" + failed.slice(0, 80) + ")" : "");
                grid.scrollTop = 0; draw();
            };

            function view(i) {
                const list = shown(); if (!list[i]) return;
                if (lightbox) lightbox.remove();
                const it = list[i], lb = el("div"); lb.id = "mv-lb"; lightbox = lb;
                const stage = el("div", "mv-stage");
                if (it.kind === "file") stage.appendChild(el("div", "mv-file", it.name + " · " + fmtSize(it.size)));
                else if (it.kind === "vid" || it.video) { const v = el("video"); v.src = window.__agNet.pic(it.proxy); v.controls = !it.video; v.autoplay = true; v.loop = !!it.video; v.muted = !!it.video; stage.appendChild(v); }
                else { const img = el("img"); img.src = window.__agNet.pic(it.kind === "gif" ? it.proxy : sized(it.proxy, it.w, it.h, 1600, "webp")); img.onerror = () => { img.onerror = null; if (window.__agNet.own(it.url)) img.src = window.__agNet.pic(it.url); }; stage.appendChild(img); }
                const prev = el("button", "mv-nav mv-prev", "‹"), next = el("button", "mv-nav mv-next", "›");
                prev.disabled = i === 0; next.disabled = i >= list.length - 1;
                prev.onclick = () => view(i - 1); next.onclick = () => { view(i + 1); if (i + 6 > list.length && !allDone()) more(); };
                stage.append(prev, next);
                stage.onclick = (e) => { if (e.target === stage) closeLb(); };
                const bar = el("div", "mv-bar");
                bar.appendChild(el("div", "mv-info", (i + 1) + " / " + list.length + " · " + (it.name || "") + " · " + it.author + " · " + when(it.at) + (it.size ? " · " + fmtSize(it.size) : "")));
                const b = (label, fn) => { const x = el("button", "mv-btn", label); x.type = "button"; x.onclick = fn; bar.appendChild(x); };
                b("Jump to message", () => {
                    const path = `/channels/${it.gid || "@me"}/${it.cid}/${it.mid}`, r = router();
                    if (r) { r.transitionTo(path); close(); } else { history.pushState(null, "", path); dispatchEvent(new PopStateEvent("popstate", { state: null })); close(); }
                });
                b("Open", () => window.open(it.url));
                b("Download", () => download(it));
                b("Copy link", () => { (window.DiscordNative?.clipboard?.copy ? Promise.resolve(window.DiscordNative.clipboard.copy(it.url)) : navigator.clipboard.writeText(it.url)).then(() => toast("Link copied.")).catch(() => toast("Couldn't copy it.", true)); });
                b("Close (Esc)", closeLb);
                lb.append(stage, bar); document.body.appendChild(lb);
                lb.__i = i;
            }
            const closeLb = () => { if (lightbox) { lightbox.remove(); lightbox = null; } };
            async function download(it) {
                try {
                    const r = await window.__agNet.fetch((it.kind === "gif" && it.video) || !window.__agNet.own(it.url) ? it.proxy : it.url); if (!r.ok) throw new Error("Fluxer answered " + r.status);
                    const bytes = new Uint8Array(await r.arrayBuffer());
                    const name = (it.name && /\.\w{2,5}$/.test(it.name) ? it.name : (it.name || "media").replace(/[^\w.-]+/g, "_") + (it.video ? ".mp4" : it.kind === "gif" ? ".gif" : it.kind === "vid" ? ".mp4" : ".png"));
                    const fm = window.DiscordNative?.fileManager;
                    if (typeof fm?.saveWithDialog === "function") await fm.saveWithDialog(bytes, name);
                    else { const u = URL.createObjectURL(new Blob([bytes])); const a = el("a"); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); }
                } catch (e) { toast("Couldn't download it: " + (e?.message || e), true); }
            }
            keyHandler = (e) => {
                if (!overlay) return;
                if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (lightbox) closeLb(); else close(); return; }
                if (lightbox && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); e.stopPropagation(); const i = lightbox.__i + (e.key === "ArrowRight" ? 1 : -1); if (i >= 0 && i < shown().length) { view(i); if (i + 6 > shown().length && !allDone()) more(); } }
            };
            document.addEventListener("keydown", keyHandler, true);
            restart();
            if (scope.find) { aiIn.value = scope.find; aiGo.click(); }
        }

        const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
        const CDN = window.__agFluxer.media() + "/";
        const big = (u) => u ? u.replace(/([?&])size=\d+/, "$1size=4096").replace(/\.webp(\?|$)/, (m, q) => ".png" + q) + (/[?&]size=/.test(u) ? "" : (u.includes("?") ? "&" : "?") + "size=4096") : "";
        const anim = (h) => String(h || "").startsWith("a_");
        const pic = (path, h) => h ? CDN + path + "/" + String(h).replace(/^a_/, "") + (anim(h) ? ".webp?size=4096&animated=true" : ".png?size=4096") : "";
        function pictures(title, list) {
            list = list.filter((x) => x && x.url); if (!list.length) { toast("Nothing to show: no picture set.", true); return; }
            close(); let i = 0; const lb = el("div"); lb.id = "mv-lb"; lightbox = lb; overlay = lb;
            const stage = el("div", "mv-stage"), bar = el("div", "mv-bar"); lb.append(stage, bar); document.body.appendChild(lb);
            const show = () => {
                stage.textContent = ""; const it = list[i], img = el("img"); img.src = window.__agNet.pic(it.url); img.style.maxWidth = "min(92vw,1600px)"; stage.appendChild(img);
                stage.onclick = (e) => { if (e.target === stage) close(); };
                bar.textContent = ""; bar.appendChild(el("div", "mv-info", title + " · " + it.label));
                for (const [k, x] of list.entries()) { const b = el("button", "mv-btn", x.label); if (k === i) b.style.cssText = "background:#e3b341;color:#111;border-color:#e3b341"; b.onclick = () => { i = k; show(); }; bar.appendChild(b); }
                const act = (label, fn) => { const b = el("button", "mv-btn", label); b.onclick = fn; bar.appendChild(b); };
                act("Open", () => window.open(it.url)); act("Download", () => download({ url: it.url, name: (title + " " + it.label).replace(/[^\w.-]+/g, "_") + (/\.gif\?/.test(it.url) ? ".gif" : ".png") }));
                act("Copy link", () => { (window.DiscordNative?.clipboard?.copy ? Promise.resolve(window.DiscordNative.clipboard.copy(it.url)) : navigator.clipboard.writeText(it.url)).then(() => toast("Link copied.")); });
                act("Close (Esc)", close);
            };
            keyHandler = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); i = (i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length; show(); } };
            document.addEventListener("keydown", keyHandler, true); show();
        }
        async function download(it) {
            try { const r = await window.__agNet.fetch(it.url); if (!r.ok) throw new Error("Fluxer answered " + r.status); const bytes = new Uint8Array(await r.arrayBuffer()); const fm = window.DiscordNative?.fileManager;
                if (typeof fm?.saveWithDialog === "function") await fm.saveWithDialog(bytes, it.name); else { const u = URL.createObjectURL(new Blob([bytes])); const a = el("a"); a.href = u; a.download = it.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); } }
            catch (e) { toast("Couldn't download it: " + (e?.message || e), true); }
        }
        async function userPictures(u, gid) {
            const list = [{ label: "Avatar", url: u.avatar ? pic("avatars/" + u.id, u.avatar) : String(window.__agFluxer.avatarURL(u) || "").replace(/([?&])size=\d+/, "$1size=4096") }];
            const m = gid && store("GuildMemberStore")?.getMember?.(gid, u.id); if (m?.avatar) list.push({ label: "Server avatar", url: pic("guilds/" + gid + "/users/" + u.id + "/avatars", m.avatar) });
            let banner = u.banner || store("UserProfileStore")?.getUserProfile?.(u.id)?.banner, gBanner = gid && store("UserProfileStore")?.getGuildMemberProfile?.(u.id, gid)?.banner;
            if (!banner) { try { const r = await http().get({ url: "/users/" + u.id + "/profile", query: gid ? { guild_id: gid } : {}, oldFormErrors: true }); banner = r?.body?.user?.banner || r?.body?.user_profile?.banner; gBanner = gBanner || r?.body?.guild_member_profile?.banner; } catch (e) { } }
            if (banner) list.push({ label: "Banner", url: pic("banners/" + u.id, banner) });
            if (gBanner) list.push({ label: "Server banner", url: pic("guilds/" + gid + "/users/" + u.id + "/banners", gBanner) });
            const deco = u.avatarDecorationData?.asset; if (deco) list.push({ label: "Avatar decoration", url: CDN + "avatar-decoration-presets/" + deco + ".png?size=4096&passthrough=true" });
            pictures(u.globalName || u.username || "Profile", list);
        }
        const guildPictures = (g) => pictures(g.name, [{ label: "Icon", url: pic("icons/" + g.id, g.icon) }, { label: "Banner", url: pic("banners/" + g.id, g.banner) }, { label: "Invite background", url: pic("splashes/" + g.id, g.splash) }, { label: "Discovery picture", url: g.discoverySplash ? CDN + "discovery-splashes/" + g.id + "/" + g.discoverySplash + ".png?size=4096" : "" }]);
        const onProfileClick = (e) => {
            return;
            const box = e.target.closest?.('[class*="userProfile"],[class*="userPopout"],[class*="profilePanel"],[class*="userPanelOuter"],[class*="biteSize"],[class*="fullSize"]'); if (!box) return;
            let n = e.target, url = "";
            for (let k = 0; n && n !== box && k < 4; k++, n = n.parentElement) {
                if (n.tagName === "IMG" && /cdn\.discordapp\.com\/(avatars|banners|guilds\/\d+\/users)\//.test(n.src) && /avatar|banner/i.test(n.className + " " + (n.parentElement?.className || ""))) { url = n.src; break; }
                const bg = n.style && n.style.backgroundImage; if (bg && /banners\//.test(bg) && /banner/i.test(String(n.className))) { url = bg.replace(/^url\(["']?|["']?\)$/g, ""); break; }
            }
            if (!url) return;
            e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
            pictures("Profile", [{ label: /banners\//.test(url) ? "Banner" : "Avatar", url: big(url).replace(/\.png\?/, anim((url.match(/\/(a_[0-9a-f]+)\./) || [])[1]) ? ".gif?" : ".png?") }]);
        };
        document.addEventListener("click", onProfileClick, true); ctx.onDispose(() => document.removeEventListener("click", onProfileClick, true));

        const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3];
        let vcur = null;
        const inChat = (v) => false && v && v.tagName === "VIDEO" && !v.closest("#mv-o,#mv-lb,#gif-picker-o,[id$='-o'].inhub") && v.getBoundingClientRect().width > 120
            && !!v.closest('li[id^="chat-messages-"],[class*="messageListItem"],[id^="message-accessories-"]') && !v.closest('[class*="nameplate"],[class*="members"],[class*="memberList"],[class*="profileEffects"],[class*="userPopout"],[class*="banner"]');
        const gifLike = (v) => !!v.closest('[class*="gifv"],[class*="gifFavorite"],[class*="imageAccessory"]') || (v.loop && v.autoplay) || (v.loop && v.muted && !(v.duration > 30));
        function frameStep(v, dir) {
            v.pause(); v._mvHold = Date.now();
            if (!v._mvHoldOn) { v._mvHoldOn = true; v.addEventListener("play", () => { if (v._mvHold && Date.now() - v._mvHold < 1500) v.pause(); }); }
            const fps = v._mvFps || 30; v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 0.001, v.currentTime + dir / fps));
            if (!v._mvFps && v.requestVideoFrameCallback) { let n = 0, t0 = 0; const cb = (now, md) => { if (!n) t0 = md.mediaTime; n++; if (n < 6 && !v.paused) v.requestVideoFrameCallback(cb); else if (n > 2 && md.mediaTime > t0) v._mvFps = Math.round((n - 1) / (md.mediaTime - t0)); }; try { v.requestVideoFrameCallback(cb); } catch (e) { } }
        }
        const bars = new Map();
        const fmtT = (s) => !isFinite(s) ? "–" : Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
        const fmtF = (s) => !isFinite(s) ? "–" : fmtT(s) + "." + String(Math.floor((s % 1) * 100)).padStart(2, "0");
        function boxOf(v) {
            let n = v, w = v.getBoundingClientRect().width;
            for (let k = 0; k < 5 && n.parentElement; k++) { const p = n.parentElement, r = p.getBoundingClientRect(); if (Math.abs(r.width - w) > 6 || /message|scroller|content_/i.test(p.className || "")) break; n = p; }
            return n;
        }
        function scrollerOf(el) {
            for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) { const oy = getComputedStyle(n).overflowY; if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1 && n.clientHeight > 150) return n; }
            return null;
        }
        function keepView(el, change) {
            const sc = scrollerOf(el); if (!sc) return change();
            const sr = sc.getBoundingClientRect(), r0 = el.getBoundingClientRect(), h0 = el.offsetHeight + (parseFloat(getComputedStyle(el).marginBottom) || 0);
            change();
            if (r0.top >= sr.top + 2) return;
            const d = el.offsetHeight + (parseFloat(getComputedStyle(el).marginBottom) || 0) - h0; if (d) sc.scrollTop += d;
        }
        function hideDiscordControls(box, v) {
            const vr = v.getBoundingClientRect(); let n = v.parentElement;
            for (let k = 0; k < 7 && n && !n.matches('li[id^="chat-messages-"],[id^="message-accessories-"]'); k++, n = n.parentElement) {
                for (const c of n.querySelectorAll('[class*="ontrol"],[class*="mediaBar"],[class*="playPause"],[class*="durationTime"],[class*="videoButton"],[class*="volume"],[class*="progressBar"],[class*="seekBar"],[class*="timeline"],[class*="playButton"],[class*="playIcon"],[class*="playCenter"],[class*="centerPlay"],[class*="playPill"],[class*="cover_"][class*="play"],[role="slider"],[aria-label="Play"],[aria-label="Pause"]')) {
                    if (c === v || c.contains(v) || c.closest(".mv-pb,[data-mvhid]")) continue;
                    let top = c; while (top.parentElement && top.parentElement !== n && !top.parentElement.contains(v)) top = top.parentElement;
                    if (top.contains(v) || top.querySelector("video")) continue;
                    const r = top.getBoundingClientRect(); if (r.width && vr.width && (r.bottom < vr.top - 4 || r.top > vr.bottom + 4 || r.right < vr.left || r.left > vr.right)) continue;
                    if (top.dataset.mvhid !== "1") top.dataset.mvhid = "1";
                }
                if (vr.width > 80 && vr.height > 60) for (const c of n.querySelectorAll('button,[role="button"],svg')) {
                    if (c.contains(v) || c.closest(".mv-pb,[data-mvhid]")) continue;
                    const r = c.getBoundingClientRect(); if (!r.width || r.width > vr.width * 0.4 || r.height > vr.height * 0.6) continue;
                    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
                    if (Math.abs(cx - (vr.left + vr.width / 2)) > vr.width * 0.15 || Math.abs(cy - (vr.top + vr.height / 2)) > vr.height * 0.15) continue;
                    let top = c; while (top.parentElement && top.parentElement !== n && !top.parentElement.contains(v)) { const pr = top.parentElement.getBoundingClientRect(); if (pr.width > vr.width * 0.6) break; top = top.parentElement; }
                    if (!top.contains(v) && top.dataset.mvhid !== "1") top.dataset.mvhid = "1";
                }
            }
        }
        function spaceOf(v) {
            const acc = v.closest('[id^="message-accessories-"]'); if (acc) { let n = v; while (n.parentElement && n.parentElement !== acc) n = n.parentElement; if (n.parentElement === acc) return n; }
            const li = v.closest('li[id^="chat-messages-"]'); let n = v, best = boxOf(v);
            while (n.parentElement && n.parentElement !== li) { n = n.parentElement; if (getComputedStyle(n).display === "grid" || /mosaic|attachment|embed/i.test(n.className || "")) best = n; }
            return best;
        }
        function playToggle(v) { v._mvHold = 0; v.paused ? v.play().catch(() => { }) : v.pause(); }
        function snapshot(v) {
            try { const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d").drawImage(v, 0, 0);
                c.toBlob((bl) => { if (!bl) return toast("This video doesn't allow a snapshot.", true); navigator.clipboard.write([new ClipboardItem({ "image/png": bl })]).then(() => toast("📷 Frame copied: paste it anywhere."), () => toast("Couldn't copy the frame.", true)); }, "image/png");
            } catch (e) { toast("This video doesn't allow a snapshot (Fluxer's server doesn't let it be read).", true); }
        }
        function row(v, o) {
            const r = o.row; r.textContent = "";
            const btn = (label, title, fn, cls, wide) => { const x = el("button", cls || null, label); x.title = title; x.onclick = (e) => { e.stopPropagation(); fn(); row(v, o); }; if (wide) x.dataset.wide = "1"; r.appendChild(x); return x; };
            btn(v.paused ? "▶" : "⏸", "Play / pause (Space or K)", () => playToggle(v));
            btn("⟲10", "Back 10 s (J)", () => v.currentTime = Math.max(0, v.currentTime - 10), null, 1); btn("10⟳", "Forward 10 s (L)", () => v.currentTime = Math.min(v.duration || 1e9, v.currentTime + 10), null, 1);
            btn("◀|", "One frame back (,)", () => frameStep(v, -1)); r.lastChild.dataset.w3 = "1"; btn("|▶", "One frame forward (.)", () => frameStep(v, 1)); r.lastChild.dataset.w3 = "1";
            const sp = el("select"); sp.title = "Speed (< and >)"; for (const x of SPEEDS) { const op = el("option", null, x + "×"); op.value = String(x); sp.appendChild(op); } sp.value = String(v.playbackRate); sp.onchange = () => { v.playbackRate = Number(sp.value); }; sp.onclick = (e) => e.stopPropagation(); r.appendChild(sp);
            btn(o.b.classList.contains("n3") ? "⟲" : "⟲ Loop", "Loop", () => v.loop = !v.loop, v.loop ? "on" : null);
            const A = v._mvA, B = v._mvB;
            btn(A == null ? "A–B" : B == null ? "A✓ B?" : "A–B ✕", A == null ? "Loop a part: press here at its start…" : B == null ? "…then here at its end" : "Stop looping " + fmtT(A) + " – " + fmtT(B), () => { if (v._mvA == null) v._mvA = v.currentTime; else if (v._mvB == null) { if (v.currentTime > v._mvA + 0.1) v._mvB = v.currentTime; else toast("Play past the start first, then press again at the end.", true); } else { v._mvA = v._mvB = null; } }, A != null ? "on" : "ab"); r.lastChild.dataset.w1 = "1";
            btn(v.muted || !v.volume ? "🔇" : "🔊", "Mute (M)", () => v.muted = !v.muted, null);
            const vol = el("input"); vol.type = "range"; vol.min = "0"; vol.max = "1"; vol.step = "0.02"; vol.value = String(v.muted ? 0 : v.volume); vol.title = "Volume (↑ ↓)"; vol.oninput = () => { v.volume = Number(vol.value); v.muted = v.volume === 0; }; vol.onclick = (e) => e.stopPropagation(); vol.dataset.w1 = "1"; r.appendChild(vol);
            o.t = el("span", "t", fmtT(v.currentTime) + " / " + fmtT(v.duration)); r.appendChild(o.t);
            r.appendChild(el("span", "sp"));
            btn("📷", "Copy this frame as a picture", () => snapshot(v)); r.lastChild.dataset.w1 = "1";
            if (document.pictureInPictureEnabled) btn("⧉", "Picture in picture (P)", () => document.pictureInPictureElement === v ? document.exitPictureInPicture() : v.requestPictureInPicture().catch(() => toast("Picture in picture isn't available for this one.", true)), document.pictureInPictureElement === v ? "on" : null); r.lastChild.dataset.w4 = "1";
            btn("⛶", "Full screen (F); double-click the video does it too", () => fullT(v));
            seekPaint(v, o);
        }
        function fullT(v) { if (document.fullscreenElement) document.exitFullscreen(); else { v.controls = true; v.requestFullscreen?.().catch(() => { v.controls = false; }); } }
        function seekPaint(v, o) {
            if (o.b.style.display === "none") return;
            const d = v.duration, f = isFinite(d) && d > 0 ? v.currentTime / d : 0, pc = (x) => (Math.round(Math.max(0, Math.min(1, x)) * 1000) / 10) + "%";
            const set = (n, k, val) => { if (n.style[k] !== val) n.style[k] = val; };
            set(o.fl, "width", pc(f)); set(o.hd, "left", pc(f));
            try { const br = v.buffered; set(o.bf, "width", br.length && isFinite(d) ? pc(br.end(br.length - 1) / d) : "0%"); } catch (e) { }
            set(o.ma, "display", v._mvA != null && isFinite(d) ? "" : "none"); if (v._mvA != null) set(o.ma, "left", pc(v._mvA / d));
            set(o.mb, "display", v._mvB != null && isFinite(d) ? "" : "none"); if (v._mvB != null) set(o.mb, "left", pc(v._mvB / d));
            if (o.t) { const t = fmtT(v.currentTime) + " / " + fmtT(d); if (o.t.textContent !== t) o.t.textContent = t; }
        }
        function attach(v) {
            const box = spaceOf(v), over = box.querySelectorAll("video").length > 1;
            if (over && box.dataset.mvnc !== "1") keepView(box, () => { box.dataset.mvnc = "1"; });
            if (!over && box.dataset.mvc !== "1") keepView(box, () => { box.dataset.mvc = "1"; }); hideDiscordControls(box, v);
            const b = el("div", "mv-pb"), sk = el("div", "sk"), rw = el("div", "rw");
            const o = { b, box, over, row: rw, bf: el("div", "bf"), fl: el("div", "fl"), hd: el("span", "hd"), ma: el("span", "mk"), mb: el("span", "mk b"), tip: el("span", "tip") };
            sk.append(el("div"), o.bf, o.fl, o.ma, o.mb, o.hd, o.tip); b.append(sk, rw); document.body.appendChild(b);
            const at = (e) => { const r = sk.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (v.duration || 0); };
            sk.onmousemove = (e) => { const r = sk.getBoundingClientRect(), x = at(e); o.tip.style.left = (e.clientX - r.left) + "px"; o.tip.textContent = fmtF(x) + (v._mvFps ? " · frame " + Math.round(x * v._mvFps) : ""); };
            sk.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); sk.setPointerCapture(e.pointerId); v._mvHold = 0; const go = (ev) => { if (isFinite(v.duration)) { v.currentTime = at(ev); seekPaint(v, o); } }; go(e); sk.onpointermove = go; sk.onpointerup = () => { sk.onpointermove = null; }; };
            b.onmouseenter = () => { vcur = v; };
            v.addEventListener("mouseenter", () => { vcur = v; });
            v.addEventListener("dblclick", (e) => { if (bars.has(v)) { e.preventDefault(); fullT(v); } });
            for (const ev of ["play", "pause", "ratechange", "volumechange", "ended", "loadedmetadata"]) v.addEventListener(ev, () => { const x = bars.get(v); if (x) { row(v, x); x.w = 0; x.k = ""; place(v, x); } });
            v.addEventListener("timeupdate", () => { const x = bars.get(v); if (!x) return; if (v._mvA != null && v._mvB != null && (v.currentTime >= v._mvB || v.currentTime < v._mvA - 0.3)) v.currentTime = v._mvA; seekPaint(v, x); });
            v.addEventListener("progress", () => { const x = bars.get(v); if (x) seekPaint(v, x); });
            const msg = v.closest('li[id^="chat-messages-"]') || box; let mq = false;
            o.mo = new MutationObserver(() => { if (mq) return; mq = true; queueMicrotask(() => { mq = false; if (bars.has(v)) hideDiscordControls(o.box, v); }); });
            o.mo.observe(msg, { childList: true, subtree: true });
            bars.set(v, o); row(v, o); place(v, o);
        }
        function detach(v) { const o = bars.get(v); if (!o) return; o.b.remove(); try { o.mo && o.mo.disconnect(); } catch (e) { } if (o.box.isConnected && ![...bars.values()].some((x) => x !== o && x.box === o.box)) { keepView(o.box, () => { delete o.box.dataset.mvc; }); for (const h of o.box.querySelectorAll("[data-mvhid]")) delete h.dataset.mvhid; } bars.delete(v); if (vcur === v) vcur = null; }
        function place(v, o) {
            const r = v.getBoundingClientRect(), sc = (o.sc && o.sc.isConnected) ? o.sc : (o.sc = scrollerOf(v)), clip = sc ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight };
            let pl = r.left, pw = r.width, top = r.bottom; if (v.videoWidth && v.videoHeight && r.height > 0) { const ar = v.videoWidth / v.videoHeight; if (r.width / r.height > ar + 0.01) { pw = Math.max(240, r.height * ar); pl = r.left + (r.width - pw) / 2; } }
            const h = o.h || (o.h = o.b.offsetHeight || 56);
            if (o.over) { const vh = (v.videoWidth && v.videoHeight && r.width / r.height < v.videoWidth / v.videoHeight - 0.01) ? r.width * v.videoHeight / v.videoWidth : r.height; top = r.top + (r.height + vh) / 2 - h; o.b.classList.add("ov"); }
            const hide = !v.isConnected || r.width < 40 || top + h < clip.top + 4 || top > clip.bottom - 4 || document.fullscreenElement === v;
            const cut = hide ? 0 : Math.round(Math.max(0, clip.top - top)), cutB = hide ? 0 : Math.round(Math.max(0, top + h - clip.bottom));
            const key = hide ? "x" : Math.round(pl) + "," + Math.round(top) + "," + Math.round(pw) + "," + cut + "," + cutB;
            if (key === o.k) return; o.k = key;
            if (hide) { o.b.style.display = "none"; return; }
            o.b.style.display = ""; o.b.style.transform = "translate(" + Math.round(pl) + "px," + Math.round(top) + "px)"; o.b.style.width = Math.round(pw) + "px";
            o.b.style.clipPath = cut || cutB ? `inset(${cut}px 0 ${cutB}px 0)` : "";
            if (o.w !== Math.round(pw)) { o.w = Math.round(pw); o.b.classList.remove("narrow", "n1", "n3"); const over = () => o.row.scrollWidth > o.row.clientWidth + 1; if (over()) { o.b.classList.add("n1"); if (over()) { o.b.classList.replace("n1", "narrow"); if (over()) { o.b.classList.replace("narrow", "n3"); row(v, o); } } } o.h = 0; }
        }
        let scanN = 0;
        function scan() {
            const on = false, gifs = false;
            if (document.body.classList.contains("mv-pre") !== (on && gifs)) document.body.classList.toggle("mv-pre", on && gifs);
            const want = (v) => inChat(v) && (gifs || !gifLike(v));
            for (const v of [...bars.keys()]) if (!on || !v.isConnected || !want(v)) detach(v);
            if (on) for (const v of document.querySelectorAll('li[id^="chat-messages-"] video')) if (!bars.has(v) && want(v)) attach(v);
            const re = ++scanN % 4 === 0;
            for (const [v, o] of bars) { if (re && o.box.isConnected) hideDiscordControls(o.box, v); place(v, o); }
        }
        let raf = 0; const placeSoon = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; for (const [v, o] of bars) place(v, o); }); };
        const scanT = setInterval(scan, 1000); scan();
        ctx.onDispose(() => document.body.classList.remove("mv-pre"));
        const onMedia = (e) => { const v = e.target; if (!v || v.tagName !== "VIDEO" || ctx.settings.get("videoBar") !== true) return;
            if (!bars.has(v)) { if (inChat(v) && (ctx.settings.get("gifBar") === true || !gifLike(v))) attach(v); }
            else { const o = bars.get(v); o.k = ""; o.w = 0; place(v, o); } };
        for (const ev of ["loadstart", "loadedmetadata", "loadeddata", "play"]) document.addEventListener(ev, onMedia, true);
        ctx.onDispose(() => { for (const ev of ["loadstart", "loadedmetadata", "loadeddata", "play"]) document.removeEventListener(ev, onMedia, true); });
        const onFs = () => { for (const v of bars.keys()) if (document.fullscreenElement !== v) v.controls = false; placeSoon(); };
        const onOver = (e) => {
            const v = e.target && e.target.tagName === "VIDEO" ? e.target : null; if (!v || !inChat(v)) return;
            if (gifLike(v)) { if (ctx.settings.get("chatHoverPlay") === true && v.paused && !v.dataset.mvHp) { v.dataset.mvHp = "1"; v.play().catch(() => { }); v.addEventListener("mouseleave", () => { if (v.dataset.mvHp === "1") { v.pause(); delete v.dataset.mvHp; } }, { once: true }); } }
            vcur = v; if (!bars.has(v)) scan();
        };
        const paintBar = () => { const o = vcur && bars.get(vcur); if (o) row(vcur, o); };
        const onVKey = (e) => {
            const v = vcur; if (!v || ctx.settings.get("videoKeys") !== true || e.ctrlKey || e.metaKey || e.altKey) return;
            const a = document.activeElement; if (a && (a.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return;
            const k = e.key, go = (fn) => { e.preventDefault(); e.stopPropagation(); fn(); paintBar(); };
            if (k === " " || k === "k" || k === "K") go(() => { v._mvHold = 0; v.paused ? v.play() : v.pause(); });
            else if (k === "j" || k === "J") go(() => v.currentTime = Math.max(0, v.currentTime - 10)); else if (k === "l" || k === "L") go(() => v.currentTime += 10);
            else if (k === "ArrowLeft") go(() => v.currentTime = Math.max(0, v.currentTime - 5)); else if (k === "ArrowRight") go(() => v.currentTime += 5);
            else if (k === "ArrowUp") go(() => { v.muted = false; v.volume = Math.min(1, v.volume + .05); }); else if (k === "ArrowDown") go(() => v.volume = Math.max(0, v.volume - .05));
            else if (k === "m" || k === "M") go(() => v.muted = !v.muted); else if (k === "f" || k === "F") go(() => fullT(v));
            else if (k === "p" || k === "P") go(() => document.pictureInPictureElement === v ? document.exitPictureInPicture() : v.requestPictureInPicture?.());
            else if (k === ",") go(() => frameStep(v, -1)); else if (k === ".") go(() => frameStep(v, 1));
            else if (k === "<" || k === ">") go(() => { const i = SPEEDS.indexOf(v.playbackRate); v.playbackRate = SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, (i < 0 ? 3 : i) + (k === ">" ? 1 : -1)))]; });
            else if (/^[0-9]$/.test(k) && isFinite(v.duration)) go(() => v.currentTime = v.duration * Number(k) / 10);
        };
        document.addEventListener("mouseover", onOver, true); document.addEventListener("keydown", onVKey, true); document.addEventListener("scroll", placeSoon, true); addEventListener("resize", placeSoon); document.addEventListener("fullscreenchange", onFs);
        ctx.onDispose(() => { clearInterval(scanT); document.removeEventListener("mouseover", onOver, true); document.removeEventListener("keydown", onVKey, true); document.removeEventListener("scroll", placeSoon, true); removeEventListener("resize", placeSoon); document.removeEventListener("fullscreenchange", onFs); for (const v of [...bars.keys()]) detach(v); });

        const item = (key, label, action) => React.createElement(Menu.Group, { key }, React.createElement(Menu.Item, { id: key, label, action }));
        const dmLabel = (ch) => {
            if (!ch) return "this DM";
            if (ch.name) return ch.name;
            const users = store("UserStore"); const ids = ch.recipients || ch.rawRecipients?.map((r) => r.id) || [];
            const names = ids.map((id) => { const u = users?.getUser?.(id); return u ? u.globalName || u.username : null; }).filter(Boolean);
            return names.length ? "DM with " + names.join(", ") : "this DM";
        };
        ctx.contextMenu("guild-context", (children, props) => {
            const g = props?.guild; if (!g?.id) return;
            children.push(item("mv-guild", "View media", () => open({ guildId: g.id, channelId: null, label: g.name })));
            children.push(item("mv-gicons", "🖼 Server icon & banner", () => guildPictures(g)));
        });
        ctx.contextMenu(["channel-context", "thread-context"], (children, props) => {
            const c = props?.channel; if (!c?.id) return;
            children.push(item("mv-channel", "View media in this channel", () => open({ guildId: c.guild_id || null, channelId: c.id, label: c.guild_id ? "#" + (c.name || "channel") : dmLabel(c) })));
        });
        ctx.contextMenu("user-context", (children, props) => { const u = props?.user; if (!u?.id) return; const gid = props?.guildId || store("ChannelStore")?.getChannel?.(store("SelectedChannelStore")?.getChannelId?.())?.guild_id; children.push(item("mv-uicons", "🖼 Avatar & banner", () => userPictures(u, gid))); });
        ctx.contextMenu(["user-context", "gdm-context"], (children, props) => {
            let c = props?.channel;
            if (!c && props?.user?.id) { const id = store("ChannelStore")?.getDMFromUserId?.(props.user.id); c = id ? store("ChannelStore")?.getChannel?.(id) : null; }
            if (!c?.id || c.guild_id) return;
            children.push(item("mv-dm", "View media in this DM", () => open({ guildId: null, channelId: c.id, label: dmLabel(c) })));
        });
        const here = (channel, guild) => ({ guildId: guild?.id || null, channelId: channel.id, label: guild ? "#" + (channel.name || "channel") : dmLabel(channel) });
        const cur = () => { const cid = store("SelectedChannelStore")?.getChannelId?.(), ch = cid && store("ChannelStore")?.getChannel?.(cid), g = ch?.guild_id && store("GuildStore")?.getGuild?.(ch.guild_id); return ch ? { ch, g } : null; };
        window.agActions = window.agActions || {};
        window.agActions["media-viewer"] = { name: "aGolden Media Viewer", items: [
            { label: "This channel's media", run: () => { const c = cur(); if (!c) return toast("Open a channel or a DM first.", true); open(here(c.ch, c.g)); } },
            { label: "🖼 My avatar & banner", run: () => { const u = store("UserStore")?.getCurrentUser?.(); if (u) userPictures(u, cur()?.g?.id); } },
            { label: "This whole server's media", run: () => { const c = cur(); if (!c) return toast("Open a channel first.", true); if (!c.g) return open(here(c.ch, null)); open({ guildId: c.g.id, channelId: null, label: c.g.name }); } }] };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { if (window.agActions) delete window.agActions["media-viewer"]; window.dispatchEvent(new Event("agactions")); });
        ctx.command({
            name: "media",
            description: "See every picture, GIF, video and file of this channel or DM in one grid, or find one (only you see it)",
            options: [{ name: "find", description: "Describe a picture to find it, e.g. \"orange cat wearing sunglasses\"", type: "string" }],
            async execute(args, { channel, guild }) { const find = String((args && args.find) || "").trim(); open(Object.assign(here(channel, guild), { find })); return { ephemeral: find.length > 2 ? "Looking for “" + find + "”." : "Opened the media of " + (guild ? "#" + channel.name : "this DM") + "." }; },
        });
        ctx.command({
            name: "servermedia",
            description: "See every picture, GIF, video and file of this whole server in one grid (only you see it)",
            options: [],
            async execute(args, { channel, guild }) {
                if (!guild) { open(here(channel, guild)); return { ephemeral: "This is a DM: opened its media." }; }
                open({ guildId: guild.id, channelId: null, label: guild.name }); return { ephemeral: "Opened the media of " + guild.name + "." };
            },
        });
    },
    stop() { },
});

});
