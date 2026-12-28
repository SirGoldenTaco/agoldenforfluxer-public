window.__agFluxer && window.__agFluxer.define("agolden-stickers", {"id":"agolden-stickers","name":"Stickers","version":"1.0.0","description":"Every server's stickers in one picker."}, function (require, module, exports, indexedDB) {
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
const KIND = "sticker";
const ID = "agolden-stickers", NAME = "aGolden Stickers";

const settings = {
    replace: { type: "boolean", label: "Open this instead of Fluxer's sticker picker", description: "Fluxer's sticker button opens this one. Off: only its tile in the aG menu opens it", default: false },
    clickSends: { type: "boolean", label: "Click sends it right away", description: "Off: a click puts it in the message box instead (Shift+click does the other)", default: false },
    onlyUsable: { type: "boolean", label: "Only show the ones I can use here", description: "Off: every server's stickers show, the ones you can't use here marked 🔒 (they aren't sent)", default: false },
    size: { type: "number", label: "Tile size", description: "Also the slider at the bottom", default: 112, min: 64, max: 220, step: 4 },
    width: { type: "number", label: "Picker width", description: "In pixels (never wider than the window)", default: 820, min: 480, max: 1400, step: 20 },
    height: { type: "number", label: "Picker height", description: "In pixels", default: 600, min: 360, max: 1100, step: 20 },
    syncFluxerFavs: { type: "boolean", label: "Bring in Fluxer's favourite stickers by themselves", description: "New ones only, in a \"From Fluxer\" folder; none are ever removed", default: false },
};

const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
const http = () => find((v) => typeof v?.get === "function" && typeof v?.del === "function" && typeof v?.patch === "function" && typeof v?.post === "function" && !("getXHR" in v) && !("Request" in v));
const msgActions = () => find((v) => typeof v?.sendMessage === "function" && typeof v?.editMessage === "function");
const dispatcher = () => find((v) => typeof v?.dispatchToLastSubscribed === "function" && typeof v?.emitter === "object");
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
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const MANAGE_EXPRESSIONS = 1n << 30n;

const here = () => { const c = store("ChannelStore")?.getChannel?.(store("SelectedChannelStore")?.getChannelId?.()); return c || null; };

function guilds() {
    const G = store("GuildStore")?.getGuilds?.() || {}, order = store("SortedGuildStore")?.getFlattenedGuildIds?.() || store("GuildFolderStore")?.getFlattenedGuildIds?.() || Object.keys(G);
    return order.map((id) => G[id]).filter(Boolean);
}
const iconOf = (g) => window.__agFluxer.guildIcon(g, 64);
const stickerOf = (s, gid) => ({ kind: "sticker", id: String(s.id), name: s.name, gid: gid || s.guild_id || "", fmt: s.format_type, animated: s.format_type === 2 || s.format_type === 3 || s.format_type === 4, available: s.available !== false, alias: String(s.tags || "") + " " + String(s.description || "") });
const itemsOf = (g) => (store("StickersStore")?.getStickersByGuildId?.(g.id) || []).filter((s) => s && s.id).map((s) => stickerOf(s, g.id));
function usableHere(x) { if (x.available === false || !x.id) return false; const real = store("StickersStore")?.getStickerById?.(x.id); if (!real) return false; if (!store("GuildStore")?.getGuild?.(real.guild_id)) return false; return window.__agFluxer.expressionUsable(real.guild_id, true); }
const match = (x, t) => String(x.name).toLowerCase().includes(t) || (x.alias || "").toLowerCase().includes(t);
const imageOf = (x, big, file) => window.__agFluxer.stickerURL(x.id, x.animated, file || big ? 320 : 160);
const extOf = (x) => x.animated ? "gif" : "webp";
function packs() { return []; }
const extraSections = (t, only) => packs().map(([n, list]) => ["p" + n, "Fluxer: " + n, list.filter((x) => (!t || match(x, t)) && (!only || usableHere(x))), "🎁"]);
function favFromFluxer(k) { const s = store("StickersStore")?.getStickerById?.(k); return s ? stickerOf(s, s.guild_id || "pack") : null; }

const CSS = `
#xp-o{position:fixed;z-index:1002;background:#000;color:#ececee;border:1px solid #262626;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font-primary,"gg sans",sans-serif)}
#xp-o.inhub{position:relative;z-index:auto;width:auto!important;height:min(620px,calc(100vh - 230px))!important;border:0;border-radius:0;box-shadow:none;margin:-4px -2px}
#xp-o *{-webkit-app-region:no-drag}
#xp-o .xt{display:flex;gap:8px;align-items:center;padding:10px;border-bottom:1px solid #1a1a1a;flex-wrap:wrap}
#xp-o .xin{flex:1 1 220px;background:#0b0b0b;border:1px solid #e3b341;border-radius:4px;padding:8px 10px;color:#ececee;font:inherit;font-size:14px;outline:none;min-width:0}
#xp-o .xb{background:#141414;border:1px solid #262626;color:#ececee;border-radius:4px;padding:5px 10px;font-size:12.5px;font-weight:600;white-space:nowrap;cursor:pointer}#xp-o .xb.on{background:#e3b341;color:#111;border-color:#e3b341}#xp-o .xb:disabled{opacity:.45;cursor:default}
#xp-o .xbody{display:grid;grid-template-columns:56px minmax(0,1fr);min-height:0;flex:1}
#xp-o .xr{background:#050505;border-right:1px solid #1a1a1a;display:flex;flex-direction:column;gap:6px;padding:8px 0;align-items:center;overflow-y:auto;scrollbar-width:none}#xp-o .xr::-webkit-scrollbar{display:none}
#xp-o .xr button{width:36px;height:36px;flex:none;border-radius:50%;border:0;display:grid;place-items:center;font-size:12px;font-weight:800;color:#fff;background:#1a1a1a center/cover no-repeat;cursor:pointer;transition:border-radius .15s}
#xp-o .xr button:hover,#xp-o .xr button.on{border-radius:12px}#xp-o .xr button.on{box-shadow:0 0 0 2px #e3b341}#xp-o .xr .gold{background:#e3b341;color:#111}
#xp-o .xs{overflow-y:auto;padding:8px 10px 12px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#2a2a2a transparent}#xp-o .xs::-webkit-scrollbar{width:8px}#xp-o .xs::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:4px}
#xp-o h6{margin:0;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:#e3b341;display:flex;gap:8px;align-items:center;position:sticky;top:-8px;background:#000;padding:4px 0;z-index:1}#xp-o h6 small{color:#8a8a8a;text-transform:none;letter-spacing:0;font-weight:500}
#xp-o .xg{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--xs,44px),1fr));gap:6px}
#xp-o .xe{aspect-ratio:1;border-radius:8px;position:relative;display:grid;place-items:center;cursor:pointer;background:#0b0b0b;overflow:hidden}#xp-o .xe:hover{outline:2px solid #e3b341}
#xp-o .xe img{width:82%;height:82%;object-fit:contain}#xp-o .xe .gl{font-size:calc(var(--xs,44px)*.62);line-height:1}#xp-o .xe .nm{font-size:10px;color:#9a9a9a;padding:2px;text-align:center;word-break:break-all}
#xp-o .xe .lk{position:absolute;right:1px;bottom:0;font-size:11px}#xp-o .xe .st{position:absolute;right:2px;top:0;font-size:11px;color:#e3b341}
#xp-o .xe.dim{opacity:.55}
#xp-o .xp{display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-top:1px solid #1a1a1a;min-height:56px}
#xp-o .xp .pv{width:52px;height:52px;border-radius:8px;background:#0b0b0b;display:grid;place-items:center;overflow:hidden}#xp-o .xp .pv img{width:90%;height:90%;object-fit:contain}#xp-o .xp .pv .gl{font-size:34px}
#xp-o .xp b{font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xp-o .xp small{display:block;color:#8a8a8a;font-size:12px}#xp-o .xp .acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
#xp-o .xf{display:flex;gap:10px;align-items:center;padding:8px 10px;border-top:1px solid #1a1a1a;font-size:12.5px;color:#8a8a8a;flex-wrap:wrap}#xp-o .xf input[type=range]{width:110px;accent-color:#e3b341}#xp-o .xf .sp{flex:1}
#xp-o .xnote{color:#8a8a8a;font-size:13px;padding:6px 2px;grid-column:1/-1}
.xp-menu{position:fixed;z-index:1005;background:#0b0b0b;border:1px solid #262626;border-radius:6px;padding:6px;min-width:230px;box-shadow:0 8px 16px rgba(0,0,0,.5);font-size:13.5px;color:#ececee;max-height:70vh;overflow:auto}
.xp-menu div{padding:6px 8px;border-radius:4px;cursor:pointer}.xp-menu div:hover{background:#e3b341;color:#111}.xp-menu div.off{opacity:.45;cursor:default}.xp-menu div.off:hover{background:none;color:inherit}.xp-menu hr{border:0;border-top:1px solid #1f1f1f;margin:4px 0}.xp-menu b{display:block;padding:4px 8px;color:#e3b341;font-size:12px}
.xp-ask{position:fixed;inset:0;z-index:1006;background:rgba(0,0,0,.6);display:grid;place-items:center}.xp-ask>div{background:#000;border:1px solid #262626;border-radius:8px;padding:16px;width:min(420px,calc(100vw - 32px));display:flex;flex-direction:column;gap:10px;color:#ececee;font-size:14px}
.xp-ask b{color:#e3b341}.xp-ask input{background:#0b0b0b;border:1px solid #262626;border-radius:4px;padding:8px;color:#ececee;font:inherit}.xp-ask input:focus{outline:none;border-color:#e3b341}.xp-ask .r{display:flex;gap:8px;justify-content:flex-end}.xp-ask small{color:#8a8a8a}.xp-ask .bad{color:#f23f43}
.xp-ask button{background:#141414;border:1px solid #262626;color:#ececee;border-radius:4px;padding:6px 12px;font-weight:600;cursor:pointer}.xp-ask button.y{background:#e3b341;color:#111;border-color:#e3b341}
`.replace(/#xp-o/g, "#" + ID + "-o").replace(/\.xp-menu/g, ".x" + KIND + "-menu").replace(/\.xp-ask/g, ".x" + KIND + "-ask");

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("agolden-stickers", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        const S = ctx.settings, toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };
        window.agPrefs = window.agPrefs || {}; window.agPrefs[ID] = { name: NAME, schema: settings, get: (k) => S.get(k), set: (k, v) => S.set(k, v) };
        const OID = ID + "-o", MENU = "x" + KIND + "-menu", ASK = "x" + KIND + "-ask";
        let box = null, menu = null, bypass = false, saveT = 0;

        let D = { favs: [], folders: [], recent: [] };
        (async () => { try { const d = await ctx.native.call("load"); if (d && Array.isArray(d.favs)) D = Object.assign({ favs: [], folders: [], recent: [] }, d); } catch (e) { } })();
        const save = () => { clearTimeout(saveT); saveT = setTimeout(() => ctx.native.call("save", D).then((ok) => { if (!ok) toast("Your " + "stickers" + " couldn't be saved.", true); }), 400); };
        const keyOf = (x) => x.id || x.name;
        const favOf = (x) => D.favs.find((f) => f.key === keyOf(x));
        const toggleFav = (x) => { const f = favOf(x), k = keyOf(x); D.unfav = (D.unfav || []).filter((y) => y !== k); if (f) { D.favs = D.favs.filter((y) => y !== f); D.unfav.push(k); } else D.favs.unshift({ key: k, item: slim(x), folders: [], added: Date.now(), uses: 0 }); save(); };
        const unRecent = (x) => { const k = keyOf(x); D.recent = (D.recent || []).filter((r) => r.key !== k); save(); };
        const slim = (x) => ({ kind: x.kind, id: x.id, name: x.name, gid: x.gid, animated: !!x.animated, fmt: x.fmt, glyph: x.glyph || "" });
        const used = (x) => { const f = favOf(x); if (f) { f.uses = (f.uses || 0) + 1; f.last = Date.now(); } D.recent = [{ key: keyOf(x), item: slim(x), at: Date.now() }, ...D.recent.filter((r) => r.key !== keyOf(x))].slice(0, 48); save(); };
        function discordFavIds() { return window.__agFluxer.favoriteStickerKeys(); }
        function loadFluxerFavs() { }
        function importFluxerFavs() {
            const ids = discordFavIds(); let n = 0;
            for (const id of ids) {
                if (D.favs.some((f) => f.key === id) || (D.unfav || []).includes(id)) continue;
                const it = favFromFluxer(id) || { kind: "sticker", id, name: "Sticker", gid: "", fmt: 0, animated: false };
                D.favs.push({ key: keyOf(it), item: slim(it), folders: ["From Fluxer"], added: Date.now() - n, uses: 0 }); n++;
            }
            if (n) { if (!D.folders.includes("From Fluxer")) D.folders.push("From Fluxer"); save(); }
            return { n, total: ids.length };
        }
        async function importFluxerFavsNow() { let r = importFluxerFavs(); if (r.total) return r; loadFluxerFavs(); for (let i = 0; i < 6 && !r.total; i++) { await sleepMs(500); r = importFluxerFavs(); } return r; }
        const sleepMs = (ms) => new Promise((z) => setTimeout(z, ms));

        const channelId = () => store("SelectedChannelStore")?.getChannelId?.();
        const pictureOf = (x) => window.__agFluxer.stickerURL(x.id, x.animated, 160);
        function textOf(x) { return pictureOf(x); }
        function send(x, intoBox) {
            const cid = channelId(); if (!cid) { toast("Open a channel or a DM first.", true); return; }
            const ok = usableHere(x);
            if (!ok) { toast("You can't use that one here.", true); return; }
            if (KIND === "sticker" && ok && !intoBox) {
                try { const p = msgActions().sendMessage(cid, { content: "", tts: false, invalidEmojis: [], validNonShortcutEmojis: [] }, undefined, Object.assign({ stickerIds: [x.id] }, replyOpts(cid)));
                    if (p && p.catch) p.catch((e) => toast("Fluxer refused that sticker: " + ((e && e.body && e.body.message) || (e && e.message) || e), true));
                    replyDone(cid); used(x); close(); return; }
                catch (e) { ctx.logger.warn("sticker send failed", e); }
            }
            const text = textOf(x);
            if (!text) { toast("That one can't be sent.", true); return; }
            if (intoBox) { try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: text + " ", rawText: text + " " }); used(x); close(); } catch (e) { navigator.clipboard.writeText(text).then(() => toast("Copied: paste it in the message box.")); } return; }
            try { msgActions().sendMessage(cid, { content: text, tts: false, invalidEmojis: [], validNonShortcutEmojis: [] }, undefined, replyOpts(cid)); replyDone(cid); used(x); close(); }
            catch (e) { ctx.logger.warn("send failed", e); send(x, true); }
        }

        const manageable = () => guilds().filter((g) => { try { return store("PermissionStore")?.can?.(MANAGE_EXPRESSIONS, g); } catch (e) { return false; } });
        function slotsLeft(g, x) { const all = store("StickersStore")?.getStickersByGuildId?.(g.id) || []; return Math.max(0, (Number(g.maxStickers) || 500) - all.length); }
        const slotsNote = (gid) => { const g = manageable().find((y) => y.id === gid); return g ? " · " + slotsLeft(g, {}) + " slots left" : ""; };
        const cleanName = (n) => { let s = String(n || "").trim().slice(0, 30); while (s.length < 2) s += "_"; return s; };
        const nameProblem = (n, g) => n.length < 2 || n.length > 30 ? "2 to 30 characters." : (store("StickersStore")?.getStickersByGuildId?.(g.id) || []).some((s) => s.name === n) ? g.name + " already has a sticker called " + n + "." : "";
        function addTo(x) {
            const gs = manageable(); if (!gs.length) { toast("You can't add " + "stickers" + " to any of your servers (Manage Expressions is needed).", true); return; }
            const o = el("div", ASK), w = el("div"); o.appendChild(w);
            w.appendChild(el("b", null, "Add " + (KIND === "emoji" ? ":" + x.name + ":" : "“" + x.name + "”") + " to a server"));
            const sel = el("select"); sel.style.cssText = "background:#0b0b0b;border:1px solid #262626;border-radius:4px;padding:8px;color:#ececee;font:inherit";
            for (const g of gs) { const s = slotsLeft(g, x); const op = el("option", null, g.name + " · " + (s < 0 ? "?" : s) + " left"); op.value = g.id; op.disabled = s === 0; sel.appendChild(op); }
            const nm = el("input"); nm.value = cleanName(x.name); nm.maxLength = 32; const msg = el("small", null, "2 to 30 characters");
            const r = el("div", "r"), no = el("button", null, "Cancel"), yes = el("button", "y", "Add it"); r.append(no, yes);
            w.append(sel, nm, msg, r); document.body.appendChild(o); nm.focus(); nm.select();
            const shut = () => o.remove(); no.onclick = shut; o.onclick = (e) => { if (e.target === o) shut(); };
            nm.onkeydown = (e) => { if (e.key === "Enter") yes.click(); if (e.key === "Escape") { e.stopPropagation(); shut(); } };
            yes.onclick = async () => {
                const name = nm.value.trim(), g = gs.find((y) => y.id === sel.value);
                const bad = nameProblem(name, g); if (bad) { msg.textContent = bad; msg.className = "bad"; return; }
                yes.disabled = true; yes.textContent = "Adding…";
                try { await upload(x, name, g); shut(); toast("Added " + name + " to " + g.name + "."); feed("Added " + name + " to " + g.name); }
                catch (e) { yes.disabled = false; yes.textContent = "Add it"; msg.textContent = "Fluxer said no: " + ((e && (e.body && (e.body.message || JSON.stringify(e.body.errors || {}).slice(0, 140)))) || e.message || e); msg.className = "bad"; }
            };
        }
        const feed = (text) => { try { window.agFeed = window.agFeed || []; window.agFeed.unshift({ at: Date.now(), from: ID, icon: "🏷", text }); window.agFeed.length = Math.min(window.agFeed.length, 60); window.dispatchEvent(new Event("agfeed")); } catch (e) { } };
        async function upload(x, name, g) {
            const r = await http().post({ url: "/guilds/" + g.id + "/stickers/clone", body: { source_sticker_id: x.id } });
            const made = r && r.body && r.body.id; if (made && name !== x.name) await http().patch({ url: "/guilds/" + g.id + "/stickers/" + made, body: { name } }).catch(() => toast("Added, but as “" + x.name + "” (the new name didn't take).", true));
            return r;
        }

        function closeMenu() { if (menu) { menu.remove(); menu = null; } }
        function close(fromHub) { closeMenu(); const inHub = box && box.classList.contains("inhub"); if (box) { box.remove(); box = null; } if (inHub && fromHub !== true && window.agHub) window.agHub.close(); }
        function place(o) {
            const form = document.querySelector('[class*="ChannelChatLayout.module__textareaArea"]') || document.querySelector('[data-flx^="channel.textarea"]'), r = form ? form.getBoundingClientRect() : null;
            const W = Math.min(Number(S.get("width")) || 820, innerWidth - 24), H = Math.min(Number(S.get("height")) || 600, innerHeight - 120);
            o.style.width = W + "px"; o.style.height = H + "px";
            if (r && r.width) { o.style.right = Math.max(12, innerWidth - r.right) + "px"; o.style.bottom = Math.max(12, innerHeight - r.top + 8) + "px"; } else { o.style.right = "16px"; o.style.bottom = "80px"; }
        }
        function open(host) {
            if (box && !host) { close(); return; } if (box) close(true);
            if (S.get("syncFluxerFavs") === true) importFluxerFavsNow().then((r) => { if (r.n && typeof draw === "function") try { draw(true); } catch (e) { } });
            const o = el("div"); o.id = OID; box = o; if (host) o.className = "inhub"; else place(o);
            o.style.setProperty("--xs", (Number(S.get("size")) || 112) + "px");
            const top = el("div", "xt"), q = el("input", "xin"); q.type = "search"; q.placeholder = "Search every server's stickers"; q.spellcheck = false;
            const allB = el("button", "xb", "All servers"), useB = el("button", "xb", "Only ones I can use");
            const paintF = () => { const u = S.get("onlyUsable") === true; allB.classList.toggle("on", !u); useB.classList.toggle("on", u); };
            allB.onclick = () => { S.set("onlyUsable", false); paintF(); draw(); }; useB.onclick = () => { S.set("onlyUsable", true); paintF(); draw(); }; paintF();
            const own = el("button", "xb", "Fluxer's picker"); own.title = "Opens Fluxer's own sticker picker this time";
            own.onclick = () => { close(); const b = discordButton(); if (!b) { toast("Fluxer's sticker button isn't in this message bar.", true); return; } const w = b.closest("[data-agcb-hide]"); if (w) w.removeAttribute("data-agcb-hide"); bypass = true; b.click(); };
            top.append(q, allB, useB, own); if (!host) { const g = el("button", "xb", "⚙"); g.title = "Settings"; g.onclick = () => { close(); window.agOpenSettings ? window.agOpenSettings(NAME) : null; }; top.appendChild(g); }
            const body = el("div", "xbody"), rail = el("div", "xr"), sc = el("div", "xs"); body.append(rail, sc);
            const pv = el("div", "xp"), foot = el("div", "xf"), size = el("input"); size.type = "range"; size.min = "64"; size.max = "220"; size.step = "4"; size.value = String(Number(S.get("size")) || 112);
            const imp = el("button", "xb", "Import Fluxer's favourites");
            imp.onclick = async () => { imp.disabled = true; const r = await importFluxerFavsNow().finally(() => { imp.disabled = false; }); toast(r.n ? "Imported " + r.n + "." : r.total ? "All " + r.total + " are in already." : "Fluxer's favourites weren't found (star some in Fluxer's picker first)."); draw(); };
            foot.append(el("span", null, "Size"), size, el("span", "sp", "Click: " + (S.get("clickSends") !== true ? "into the message box" : "send") + " · Shift+click: " + (S.get("clickSends") !== true ? "send" : "into the message box") + " · right-click: more"), imp);
            o.append(top, body, pv, foot); (host || document.body).appendChild(o);
            size.oninput = () => o.style.setProperty("--xs", size.value + "px"); size.onchange = () => S.set("size", Number(size.value));
            setTimeout(() => q.focus(), 30);

            const cur = here(), gid = cur?.guild_id || null;
            function preview(x) {
                pv.textContent = ""; if (!x) { pv.appendChild(el("div", "pv")); pv.appendChild(el("small", null, "Point at one to see it here.")); return; }
                const p = el("div", "pv"); p.appendChild(face(x, true)); const t = el("div"); const ok = usableHere(x), g = x.gid && store("GuildStore")?.getGuild?.(x.gid);
                t.append(el("b", null, KIND === "emoji" && x.id ? ":" + x.name + ":" : x.name), el("small", null, (g ? g.name : x.gid === "pack" ? "Fluxer's own" : "Standard") + (x.animated ? " · animated" : "") + (ok ? "" : " · 🔒 not usable here") + ((favOf(x) || {}).uses ? " · sent " + favOf(x).uses + " times" : "")));
                const a = el("div", "acts"), s1 = el("button", "xb on", "Send"), s2 = el("button", "xb", favOf(x) ? "★" : "☆"), s3 = el("button", "xb", "Add to a server…"), s4 = el("button", "xb", "Save");
                s1.onclick = () => send(x, false); s2.onclick = () => { toggleFav(x); preview(x); draw(true); }; s3.onclick = () => addTo(x); s4.onclick = () => saveOne(x);
                if (!x.id) { s3.disabled = s4.disabled = true; } a.append(s1, s2, s3, s4); pv.append(p, t, a);
            }
            function face(x, big) {
                if (x.glyph) return el("span", "gl", x.glyph);
                const u = imageOf(x, big); if (!u) return el("span", "nm", x.name);
                const i = el("img"); i.loading = "lazy"; i.alt = x.name;
                if (!x.fmt && x.kind === "sticker") { i.src = window.__agNet.pic(window.__agFluxer.stickerURL(x.id, true, 160)); i.onerror = () => { i.onerror = () => i.replaceWith(el("span", "nm", x.name)); i.src = window.__agNet.pic(u); }; return i; }
                i.src = window.__agNet.pic(u); i.onerror = () => i.replaceWith(el("span", "nm", x.name)); return i;
            }
            function tile(x) {
                const ok = usableHere(x), t = el("div", "xe" + (ok ? "" : " dim")), gname = x.gid && x.gid !== "pack" ? (store("GuildStore")?.getGuild?.(x.gid)?.name || "a server you're not in") : ""; t.title = (KIND === "emoji" && x.id ? ":" + x.name + ":" : x.name) + (gname ? " · from " + gname : "") + (ok ? "" : " (🔒 not usable here)");
                t.appendChild(face(x)); if (!ok) t.appendChild(el("span", "lk", "🔒")); if (favOf(x)) t.appendChild(el("span", "st", "★"));
                t.onmouseenter = () => preview(x);
                t.onclick = (e) => { const sends = S.get("clickSends") === true; send(x, e.shiftKey ? sends : !sends); };
                t.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); itemMenu(x, e.clientX, e.clientY); };
                return t;
            }
            function itemMenu(x, cx, cy) {
                closeMenu(); const m = el("div", MENU); menu = m;
                for (const ev of ["pointerdown", "mousedown"]) m.addEventListener(ev, (e) => { e.stopPropagation(); if (e.target.closest("div:not(.off)") && e.target !== m) e.preventDefault(); }, true);
                const add = (label, fn, off) => { const d = el("div", off ? "off" : null, label); if (!off) { let done = false; const go = (e) => { if (done) return; done = true; e.preventDefault(); e.stopPropagation(); closeMenu(); fn(); }; d.addEventListener("pointerup", (e) => { if (e.button === 0) go(e); }); d.onclick = go; } m.appendChild(d); };
                add("Send", () => send(x, false)); add("Into the message box", () => send(x, true));
                m.appendChild(el("hr")); const f = favOf(x); add(f ? "★ Take out of my favourites" : "☆ Add to my favourites", () => { toggleFav(x); draw(true); }); if ((D.recent || []).some((r) => r.key === keyOf(x))) add("🕘 Take out of Used lately", () => { unRecent(x); draw(true); });
                if (f) { m.appendChild(el("b", null, "Folders")); for (const fo of D.folders) { const on = (f.folders || []).includes(fo); add((on ? "✓ " : "　") + fo, () => { f.folders = on ? f.folders.filter((y) => y !== fo) : [...(f.folders || []), fo]; save(); draw(true); }); }
                    add("＋ New folder…", async () => { const n = (await askName("New folder", "") || "").trim().slice(0, 32); if (!n) return; if (!D.folders.includes(n)) D.folders.push(n); f.folders = [...(f.folders || []), n]; save(); draw(true); }); }
                m.appendChild(el("hr")); add("Add to a server…", () => addTo(x), !x.id); add("Save it", () => saveOne(x), !x.id); add("Copy its link", () => navigator.clipboard.writeText(pictureOf(x) || x.name).then(() => toast("Copied.")), !x.id);
                document.body.appendChild(m); m.style.left = Math.min(cx, innerWidth - 250) + "px"; m.style.top = Math.min(cy, innerHeight - m.offsetHeight - 8) + "px";
            }
            function askName(title, value) {
                return new Promise((res) => { const o2 = el("div", ASK), w = el("div"); o2.appendChild(w); w.appendChild(el("b", null, title)); const i = el("input"); i.value = value || ""; i.maxLength = 32;
                    const r = el("div", "r"), no = el("button", null, "Cancel"), yes = el("button", "y", "OK"); r.append(no, yes); w.append(i, r); document.body.appendChild(o2); i.focus();
                    const done = (v) => { o2.remove(); res(v); }; no.onclick = () => done(""); yes.onclick = () => done(i.value); i.onkeydown = (e) => { if (e.key === "Enter") done(i.value); if (e.key === "Escape") { e.stopPropagation(); done(""); } }; });
            }
            
            function draw(keep) {
                const t = q.value.trim().toLowerCase().replace(/^:|:$/g, ""), only = S.get("onlyUsable") === true, st = keep ? sc.scrollTop : 0;
                sc.textContent = ""; rail.textContent = "";
                const sections = [];
                for (const f of D.favs) if (f.item && f.item.kind === "sticker" && f.item.name === "Sticker") { const real = favFromFluxer(f.item.id); if (real) { f.item = slim(real); save(); } else if (f.item.fmt === 1) f.item.fmt = 0; }
                const favs = D.favs.map((f) => Object.assign({}, f.item, { _f: f })).filter((x) => (!t || match(x, t)) && (!only || usableHere(x)));
                const folderNow = draw.folder || "";
                const favShown = folderNow ? favs.filter((x) => (x._f.folders || []).includes(folderNow)) : favs;
                sections.push(["fav", "★", "My favourites", favShown, D.folders.length ? D.folders : null]);
                if (!t) sections.push(["lately", "🕘", "Used lately", D.recent.map((r) => r.item).filter((x) => !only || usableHere(x))]);
                for (const g of guilds()) { const list = itemsOf(g).filter((x) => (!t || match(x, t)) && (!only || usableHere(x))); if (list.length) sections.push(["g" + g.id, g, g.name, list]); }
                for (const [k, label, list, icon] of extraSections(t, only)) if (list.length) sections.push([k, icon, label, list]);
                let shown = 0;
                for (const [k, icon, label, list, folders] of sections) {
                    const b = el("button", k === "fav" ? "gold" : ""); b.title = label;
                    if (icon && typeof icon === "object") { const u = iconOf(icon); if (u) b.style.backgroundImage = "url(" + u + ")"; else { const w = label.split(/\s+/).filter(Boolean); b.textContent = w.length > 1 ? w.map((x) => x[0]).join("").slice(0, 3) : label.slice(0, 2); } } else b.textContent = icon;
                    rail.appendChild(b);
                    const h = el("h6", null, (typeof icon === "string" ? icon + " " : "") + label); const lockedN = list.filter((x) => !usableHere(x)).length;
                    h.appendChild(el("small", null, list.length + (lockedN && !only ? " · 🔒 " + lockedN : "") + (k.startsWith("g") ? slotsNote(k.slice(1)) : "")));
                    const sec = el("div"); sec.dataset.k = k; sec.appendChild(h);
                    if (folders) { const fr = el("div"); fr.style.cssText = "display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 6px"; for (const fo of ["", ...folders]) { const fb = el("button", "xb" + (folderNow === fo ? " on" : ""), fo || "All"); fb.onclick = () => { draw.folder = fo; draw(true); }; fr.appendChild(fb); } sec.appendChild(fr); }
                    const grid = el("div", "xg"); const LIM = t ? 400 : k === "fav" ? 1000 : 240;
                    for (const x of list.slice(0, LIM)) grid.appendChild(tile(x)); shown += Math.min(list.length, LIM);
                    if (!list.length) grid.appendChild(el("div", "xnote", k === "fav" ? (t ? "No favourite matches." : "None yet: right-click one → Add to my favourites (or Import Fluxer's favourites below).") : "Nothing yet."));
                    if (list.length > LIM) { const more = el("button", "xb", "Show all " + list.length); more.onclick = () => { grid.textContent = ""; for (const x of list) grid.appendChild(tile(x)); more.remove(); }; sec.append(grid, more); } else sec.appendChild(grid);
                    sc.appendChild(sec);
                    b.onclick = () => { sec.scrollIntoView({ block: "start" }); rail.querySelectorAll("button").forEach((y) => y.classList.toggle("on", y === b)); };
                }
                if (!shown && t) sc.appendChild(el("div", "xnote", "Nothing called “" + t + "”" + (only ? " that you can use here." : ".")));
                if (keep) sc.scrollTop = st;
            }
            q.oninput = () => draw(); q.onkeydown = (e) => { if (e.key === "Enter") { const f = sc.querySelector(".xe"); if (f) f.click(); } };
            o.addEventListener("click", (e) => { if (menu && !menu.contains(e.target)) closeMenu(); });
            preview(null); draw();
        }
        async function saveOne(x) { const u = imageOf(x, true, true); if (!u) return; try { const r = await window.__agNet.fetch(u); if (!r.ok) throw new Error("Fluxer answered " + r.status); const a = el("a"); a.href = URL.createObjectURL(await r.blob()); a.download = x.name + "." + extOf(x); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast("Saved to your Downloads."); } catch (e) { toast("Couldn't save it: " + (e.message || e), true); } }

        const discordButton = () => [...document.querySelectorAll('[data-flx^="channel.textarea.textarea-buttons"] button')].find((b) => !b.closest(".agcb") && ((b.getAttribute("data-expression-picker-tab") || "") === "stickers" || /sticker/i.test(b.getAttribute("aria-label") || "")));
        function onClick(e) {
            if (box && !box.classList.contains("inhub") && !box.contains(e.target) && !(menu && menu.contains(e.target)) && !e.target.closest?.("." + ASK)) { const b = e.target.closest && e.target.closest('button,[role="button"]'); if (!(b && b === discordButton())) close(); }
            if (S.get("replace") !== true) return;
            const b = e.target.closest && e.target.closest('button, [role="button"]');
            if (!b || b.closest(".agcb") || b !== discordButton()) return;
            if (bypass) { bypass = false; return; }
            e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); open();
        }
        function onKey(e) {
            if (e.key === "Escape" && box) { e.stopPropagation(); if (menu) closeMenu(); else close(); return; }
            
        }
        document.addEventListener("click", onClick, true); document.addEventListener("keydown", onKey, true);
        const onResize = () => { if (box && !box.classList.contains("inhub")) place(box); }; addEventListener("resize", onResize);

        window.agActions = window.agActions || {};
        window.agActions[ID] = { name: NAME, run: () => open(), tab: { render: (h) => open(h), leave: () => close(true) },
            summary: () => (D.favs.length ? D.favs.length + " favourites · " : "") + "every server's stickers" };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { close(true); document.removeEventListener("click", onClick, true); document.removeEventListener("keydown", onKey, true); removeEventListener("resize", onResize); if (window.agActions) delete window.agActions[ID]; if (window.agPrefs) delete window.agPrefs[ID]; window.dispatchEvent(new Event("agactions")); });
        ctx.command({ name: "stickers", description: "Open aGolden Stickers (every server's stickers, favourites, add to a server)", options: [], async execute() { setTimeout(() => open(), 50); return { ephemeral: "Opened aGolden Stickers." }; } });
    },
    stop() { },
});

});
