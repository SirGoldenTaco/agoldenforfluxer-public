window.__agFluxer && window.__agFluxer.define("agolden-voice", {"id":"agolden-voice","name":"Voice","version":"1.0.0","description":"Who is in your voice channel, and buttons for it."}, function (require, module, exports, indexedDB) {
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
const h = (...a) => React.createElement(...a);

const settings = {
    width: { type: "number", label: "Pop-up width", description: "In pixels (never wider than the window)", default: 560, min: 380, max: 900, step: 20 },
    fakeKey: { type: "boolean", label: "Ctrl+Shift+D turns fake deafen on and off", description: "", default: false },
    dontMove: { type: "boolean", label: "Don't move me", description: "Puts you back in your channel when someone moves or disconnects you (not when you leave or switch yourself)", default: false },
    logMax: { type: "number", label: "Voice log: lines kept", description: "The oldest go first", default: 300, min: 50, max: 2000, step: 50 },
};

const store = (n) => { try { return getStore(n); } catch (e) { return null; } };

const P = { MOVE: 1n << 24n, MUTE: 1n << 22n, DEAF: 1n << 23n };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const hm = (t) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const mins = (ms) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; };

const CSS = `
#agv{position:fixed;z-index:1002;background:var(--background-secondary,#2b2d31);border:1px solid var(--background-tertiary,#1e1f22);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.5);color:var(--text-normal,#dbdee1);display:flex;flex-direction:column;font-family:var(--font-primary,inherit);overflow:hidden;-webkit-app-region:no-drag}
.agv-root *{-webkit-app-region:no-drag}
.agv-root .agv-in{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}.agv-root .agv-in::-webkit-scrollbar{width:8px}.agv-root .agv-in::-webkit-scrollbar-thumb{background:var(--scrollbar-thin-thumb,#1a1b1e);border-radius:4px}
.agv-root h6{margin:0;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--header-secondary,#b5bac1);display:flex;gap:8px;align-items:center}.agv-root h6 small{text-transform:none;letter-spacing:0;font-weight:500;color:var(--text-muted,#949ba4)}.agv-root h6 .sp{flex:1}
.agv-root .b{background:var(--background-modifier-accent,#4e5058);color:#fff;border:0;border-radius:4px;padding:4px 9px;font-size:12px;font-weight:600;cursor:pointer}.agv-root .b:hover{filter:brightness(1.2)}.agv-root .b.on{background:#e3b341;color:#1a1406}.agv-root .b.red{background:#da373c}.agv-root .b.ic{background:none;color:var(--interactive-normal,#b5bac1);padding:2px 6px;font-size:16px}
.agv-root .ppl{display:flex;flex-direction:column;gap:4px}.agv-root .pr{display:grid;grid-template-columns:28px minmax(70px,1fr) minmax(60px,1.2fr) 56px auto;gap:8px;align-items:center;padding:5px 6px;border-radius:4px;background:var(--background-secondary-alt,#232428)}
.agv-root .pr img{width:28px;height:28px;border-radius:50%}.agv-root .pr b{font-size:14px;color:var(--header-primary,#f2f3f5);display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.agv-root .pr small{display:block;color:var(--text-muted,#949ba4);font-size:12px}.agv-root .pr .acts{display:flex;gap:3px}
.agv-root .log{display:flex;flex-direction:column;gap:2px;font-size:13px}.agv-root .log div{display:grid;grid-template-columns:62px 14px minmax(0,1fr);gap:6px;padding:3px 6px;border-radius:4px}.agv-root .log div:nth-child(odd){background:var(--background-secondary-alt,#232428)}.agv-root .log span{color:var(--text-muted,#949ba4)}.agv-root .log .in{color:#23a55a}.agv-root .log .out{color:#f23f43}.agv-root .log .mv{color:#faa61a}
.agv-root input[type=search]{background:var(--input-background,#1e1f22);border:0;border-radius:4px;padding:6px 8px;color:var(--text-normal,#dbdee1);font-size:13px;width:100%}
.agv-menu{position:fixed;z-index:1003;background:var(--background-floating,#111214);border-radius:4px;padding:6px;min-width:220px;max-height:60vh;overflow:auto;box-shadow:0 8px 16px rgba(0,0,0,.4);font-size:14px}.agv-menu b{display:block;padding:4px 8px;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--text-muted,#949ba4)}.agv-menu div{padding:6px 8px;border-radius:2px;cursor:pointer;color:var(--interactive-normal,#b5bac1)}.agv-menu div:hover{background:var(--brand-500,#5865f2);color:#fff}.agv-menu div.red:hover{background:#da373c}

html:not([data-ag-theme="discord"]) #agv,html:not([data-ag-theme="discord"]) .agv-menu{background:#000!important;border-color:#1f1f1f!important}html:not([data-ag-theme="discord"]) .agv-root{color:#ececee}
html:not([data-ag-theme="discord"]) .agv-root h6{color:#e3b341}html:not([data-ag-theme="discord"]) .agv-root .pr,html:not([data-ag-theme="discord"]) .agv-root .log div:nth-child(odd){background:#0b0b0b}html:not([data-ag-theme="discord"]) .agv-root .pr b{color:#fff}
html:not([data-ag-theme="discord"]) .agv-root .b{background:#141414;border:1px solid #262626}html:not([data-ag-theme="discord"]) .agv-root .b.red{background:#da373c;border-color:#da373c}html:not([data-ag-theme="discord"]) .agv-root .b.ic{background:none;border:0}html:not([data-ag-theme="discord"]) .agv-root .b.on{background:#e3b341;border-color:#e3b341;color:#1a1406}
html:not([data-ag-theme="discord"]) .agv-root input[type=search]{background:#0b0b0b;border:1px solid #262626}html:not([data-ag-theme="discord"]) .agv-menu div:hover{background:#e3b341;color:#1a1406}
.agv-root .sws{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.agv-root .swr{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px;border-radius:12px;background:var(--background-secondary-alt,#232428);border:1px solid var(--background-modifier-accent,#3f4147);color:inherit;cursor:pointer;font:inherit;min-width:0}
.agv-root .swr .ci{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:21px;background:var(--background-modifier-accent,#4e5058)}
.agv-root .swr b{font-size:12.5px;color:var(--header-primary,#f2f3f5);text-align:center;line-height:1.2}.agv-root .swr small{font-size:11.5px;color:var(--text-muted,#949ba4)}
.agv-root .swr.on{background:rgba(35,165,90,.15);border-color:rgba(35,165,90,.55)}.agv-root .swr.on .ci{background:#23a55a}.agv-root .swr.on small{color:#23a55a;font-weight:700}
.agv-root .pr .tb{height:9px;border-radius:5px;background:var(--background-tertiary,#1e1f22);position:relative;overflow:hidden}.agv-root .pr .tb i{position:absolute;right:0;top:0;bottom:0;border-radius:5px;background:#5865f2}
.agv-root .pr .tm{text-align:right;white-space:nowrap}.agv-root .ppl.hasacts .acts{min-width:150px;justify-content:flex-end}
.agv-root .evt{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:6px}
.agv-root .et{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:10px;background:var(--background-modifier-accent,#4e5058);border:0;color:#fff;cursor:pointer;font:inherit}.agv-root .et span{font-size:17px}.agv-root .et small{font-size:11px;text-align:center;line-height:1.2}.agv-root .et:hover{filter:brightness(1.2)}.agv-root .et.red{background:#da373c}
html:not([data-ag-theme="discord"]) .agv-root .swr{background:#0b0b0b;border-color:#262626}html:not([data-ag-theme="discord"]) .agv-root .swr .ci{background:#1a1a1a}
html:not([data-ag-theme="discord"]) .agv-root .swr.on{background:rgba(227,179,65,.12);border-color:#e3b341}html:not([data-ag-theme="discord"]) .agv-root .swr.on .ci{background:#e3b341}html:not([data-ag-theme="discord"]) .agv-root .swr.on small{color:#e3b341}
html:not([data-ag-theme="discord"]) .agv-root .pr .tb{background:#1a1a1a}html:not([data-ag-theme="discord"]) .agv-root .pr .tb i{background:#e3b341}
html:not([data-ag-theme="discord"]) .agv-root .et{background:#141414;border:1px solid #262626}html:not([data-ag-theme="discord"]) .agv-root .et.red{background:#da373c;border-color:#da373c}
`;

const FD = { on: false, committer: null };
const fakeFlags = (st) => Object.assign({}, st, { selfDeaf: true, selfMute: true });

module.exports = definePlugin({
    settings,
    css: CSS,
    captureCommitter(c) { if (c && typeof c.forceUpdate === "function") FD.committer = c; },
    localState(st) { return FD.on && st ? fakeFlags(st) : st; },
    start(ctx) { return agWait("agolden-voice", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-voice"] = { name: "aGolden Voice", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["agolden-voice"]; });
        const S = ctx.settings, toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };
        const me = () => store("UserStore")?.getCurrentUser?.()?.id;
        const vcId = () => store("SelectedChannelStore")?.getVoiceChannelId?.() || null;
        const chan = (id) => store("ChannelStore")?.getChannel?.(id);
        const AGF = window.__agFluxer, VE = () => AGF.fl("Voice");
        const gidOf = (cid) => { const c = chan(cid); return (c && c.guild_id) || null; };
        const statesIn = (cid) => { try { const r = VE()?.getAllVoiceStatesInChannel?.(gidOf(cid), cid) || {}; const by = new Map(); for (const s of Object.values(r)) if (s && s.channel_id === cid && s.user_id && !by.has(s.user_id)) by.set(s.user_id, { userId: s.user_id, selfDeaf: !!s.self_deaf, deaf: !!s.deaf, selfMute: !!s.self_mute, mute: !!s.mute, selfStream: !!s.self_stream }); return [...by.values()]; } catch (e) { return []; } };
        const nameOf = (uid, gid) => { const u = AGF.fl("Users")?.getUser?.(uid); let m = null; try { m = gid && AGF.fl("GuildMembers")?.getMember?.(gid, uid); } catch (e) { } return (m && m.nick) || u?.globalName || u?.username || "someone"; };
        const avatar = (uid) => { const u = AGF.fl("Users")?.getUser?.(uid); try { return (u && AGF.avatarURL(u, 64)) || ""; } catch (e) { return ""; } };
        const can = (perm, c) => { try { return !!store("PermissionStore")?.can?.(perm, c); } catch (e) { return false; } };

        const since = new Map(), movedIn = new Set(); let log = [], fake = false, wantChan = null, lastChan = vcId(), panel = null, open = false, menu = null, tick = 0;
        const add = (k, text) => { log.push({ t: Date.now(), k, text }); try { (window.agFeed = window.agFeed || []).push({ t: Date.now(), id: "agolden-voice", icon: "🔊", text: "Voice: " + text }); if (window.agFeed.length > 100) window.agFeed.splice(0, window.agFeed.length - 100); window.dispatchEvent(new Event("agfeed")); } catch (e) { } const max = Number(S.get("logMax")) || 300; if (log.length > max) log = log.slice(-max); draw(); };
        function seed() { since.clear(); movedIn.clear(); const c = vcId(); if (c) for (const s of statesIn(c)) since.set(s.userId, Date.now()); }
        let sockProto = null, origVSU = null, lastReal = null, fakeUntil = 0;
        function hookSocket() {
            const s = AGF.fl("GatewayPool")?.foregroundConnection?.socket, p = s && Object.getPrototypeOf(s);
            if (!p || typeof p.updateVoiceStateExplicit !== "function" || p === sockProto) return !!sockProto;
            if (sockProto && origVSU) sockProto.updateVoiceStateExplicit = origVSU;
            sockProto = p; origVSU = p.updateVoiceStateExplicit;
            p.updateVoiceStateExplicit = function (params, ...rest) {
                if (params && typeof params === "object" && params.channel_id != null) { lastReal = Object.assign({}, params); if (FD.on) params = Object.assign({}, params, { self_deaf: true, self_mute: true }); }
                return origVSU.call(this, params, ...rest);
            };
            return true;
        }
        hookSocket(); const sockTimer = setInterval(hookSocket, 5000);
        const redrawMine = () => { };
        function resendState() {
            hookSocket();
            try {
                const s = AGF.fl("GatewayPool")?.foregroundConnection?.socket, cur = VE()?.getCurrentUserVoiceState?.();
                if (s && cur && cur.channel_id && typeof s.updateVoiceStateExplicit === "function") {
                    const base = lastReal && lastReal.channel_id === cur.channel_id && lastReal.connection_id === cur.connection_id ? lastReal
                        : { guild_id: cur.guild_id ?? null, channel_id: cur.channel_id, self_mute: !!cur.self_mute, self_deaf: !!cur.self_deaf, self_video: !!cur.self_video, self_stream: !!cur.self_stream, viewer_stream_keys: cur.viewer_stream_keys || [], connection_id: cur.connection_id ?? null };
                    if (s.updateVoiceStateExplicit(Object.assign({}, base)) !== false) return "sent";
                }
            } catch (e) { }
            return vcId() ? "pending" : "none";
        }
        function setFake(on) {
            if (on && !vcId()) { toast("Join a voice channel first."); return; }
            fake = on; FD.on = on; if (!on) fakeUntil = Date.now() + 8000; const r = resendState(); redrawMine();
            toast(!on ? "Fake deafen off: others see your real mute and deafen." : r === "sent" ? "Fake deafen on: others see you deafened and muted; you still hear them." : "Fake deafen on: it applies the next time you mute, deafen or rejoin (Fluxer's connection wasn't reachable just now).", on && r !== "sent");
            draw();
        }

        function onVoice(e) {
            const mine = me(), cur = vcId();
            for (const s of e.voiceStates || []) {
                const uid = s.userId, gid = s.guildId;
                if (uid === mine) {
                    const was = lastChan, now = s.channelId || null; lastChan = now;
                    if (was !== now) {
                        if (now && was && S.get("dontMove") === true && wantChan === was) { add("mv", "You were moved out: put back"); setTimeout(() => joinVoice(was), 300); lastChan = was; continue; }
                        if (!now && was && S.get("dontMove") === true && wantChan === was) { add("mv", "You were disconnected: put back"); setTimeout(() => joinVoice(was), 600); continue; }
                        if (fake && !now) { fake = false; FD.on = false; redrawMine(); }
                        wantChan = now; seed(); log = []; if (now) add("in", "You joined " + (chan(now)?.name || "voice")); draw();
                    }
                    continue;
                }
                if (!cur) continue;
                const before = s.oldChannelId, inNow = s.channelId === cur;
                if (inNow && before !== cur) { since.set(uid, Date.now()); if (before) { movedIn.add(uid); add("mv", nameOf(uid, gid) + (before ? " came in from " + (chan(before)?.name || "another channel") : " joined")); } else add("in", nameOf(uid, gid) + " joined"); }
                else if (!inNow && before === cur) { const t = since.get(uid); since.delete(uid); movedIn.delete(uid); add("out", nameOf(uid, gid) + (s.channelId ? " went to " + (chan(s.channelId)?.name || "another channel") : " left") + (t ? " · stayed " + mins(Date.now() - t) : "")); }
            }
            draw();
        }
        const V1 = VE();
        const joinVoice = (cid) => { try { VE()?.connectToVoiceChannel?.(gidOf(cid), cid); } catch (e) { } };
        if (V1) {
            ctx.hook.before(V1, "connectToVoiceChannel", (call) => { wantChan = call.args[1] || null; });
            ctx.hook.before(V1, "disconnectFromVoiceChannel", (call) => { if ((call.args[0] || "user") === "user") wantChan = null; });
            ctx.hook.instead(V1, "handleGatewayVoiceStateUpdate", (call) => {
                const gid = call.args[0]; let vs = call.args[1];
                if (!vs || !vs.user_id) return call.callOriginal(...call.args);
                let before = null, myConn = null; const mine = vs.user_id === me();
                try { before = V1.getVoiceState?.(gid ?? null, vs.user_id) || null; myConn = V1.getCurrentUserVoiceState?.()?.connection_id || null; } catch (e) { }
                if (mine && lastReal && (FD.on || Date.now() < fakeUntil) && vs.connection_id && vs.connection_id === lastReal.connection_id)
                    vs = Object.assign({}, vs, { self_deaf: !!lastReal.self_deaf, self_mute: !!lastReal.self_mute });
                const wantSnap = wantChan, r = call.callOriginal(gid, vs, ...call.args.slice(2));
                if (mine && myConn && vs.connection_id && vs.connection_id !== myConn) return r;
                if (mine) wantChan = wantSnap;
                try { onVoice({ voiceStates: [{ userId: vs.user_id, guildId: gid ?? vs.guild_id ?? null, channelId: vs.channel_id || null, oldChannelId: before ? before.channel_id || null : null }] }); } catch (e) { }
                return r;
            });
        } else ctx.logger.warn("Fluxer's voice engine wasn't found: the log and Don't move me won't work");

        function place() {
            if (!open) { if (panel) { panel.remove(); panel = null; } return; }
            if (!panel) { panel = el("div", "agv-root"); panel.id = "agv"; document.body.appendChild(panel); }
            const form = document.querySelector('[class*="ChannelChatLayout.module__textareaArea"]') || document.querySelector('main [role="textbox"][contenteditable="true"]') || document.querySelector("main form"), r = form ? form.getBoundingClientRect() : null;
            const head = document.querySelector('main [role="banner"], main header'), hr = head ? head.getBoundingClientRect() : null;
            const topLimit = (hr && hr.bottom > 0 ? hr.bottom : 60) + 8, bottomEdge = r && r.width ? r.top - 8 : innerHeight - 80;
            const W = Math.min(Number(S.get("width")) || 560, innerWidth - 24);
            panel.style.width = W + "px"; panel.style.maxHeight = Math.max(220, bottomEdge - topLimit) + "px";
            panel.style.right = (r && r.width ? Math.max(12, innerWidth - r.right) : 16) + "px"; panel.style.bottom = Math.max(12, innerHeight - bottomEdge) + "px";
        }
        function closeMenu() { if (menu) { menu.remove(); menu = null; } }
        function popMenu(x, y, title, items) {
            closeMenu(); const m = el("div", "agv-menu"); menu = m; m.appendChild(el("b", null, title));
            for (const it of items) { const d = el("div", it.red ? "red" : "", it.label); d.onclick = (e) => { e.stopPropagation(); closeMenu(); it.run(); }; m.appendChild(d); }
            document.body.appendChild(m); m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + "px"; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + "px";
        }
        async function member(gid, uid, body, what) {
            try { await AGF.rest("PATCH", `/v1/guilds/${gid}/members/${uid}`, body); return true; }
            catch (e) { toast("Couldn't " + what + " " + nameOf(uid, gid) + (e?.status === 403 ? ": you're not allowed" : "") + ".", true); return false; }
        }
        function otherVoice(c) { return (AGF.fl("Channels")?.getGuildChannels?.(c.guild_id) || []).filter((x) => x && (x.type === 2 || x.type === 13) && x.id !== c.id).sort((a, b) => (a.position || 0) - (b.position || 0)); }
        function moveMenu(c, uids, x, y) {
            const list = otherVoice(c); if (!list.length) return toast("There's no other voice channel to move to.");
            popMenu(x, y, "Move " + (uids.length > 1 ? "everyone (" + uids.length + ")" : nameOf(uids[0], c.guild_id)) + " to", list.map((v) => ({ label: "🔊 " + v.name, run: async () => { for (const u of uids) await member(c.guild_id, u, { channel_id: v.id }, "move"); } })));
        }
        const everyone = (c) => statesIn(c.id).map((s) => s.userId);
        async function all(c, body, what) { let n = 0; for (const u of everyone(c)) if (await member(c.guild_id, u, body, what)) n++; toast(what[0].toUpperCase() + what.slice(1) + ": " + n + " people."); }
        let hubBox = null;
        function draw() { if (hubBox && hubBox.isConnected) render(hubBox, true); else hubBox = null; if (panel) render(panel, false); }
        function render(host, inHub) {
            const cid = vcId(), c = cid ? chan(cid) : null;
            const gid = c ? c.guild_id : null, mine = me(), canMove = gid && can(P.MOVE, c), canMute = gid && can(P.MUTE, c), canDeaf = gid && can(P.DEAF, c);
            const keepScroll = host.querySelector(".agv-in")?.scrollTop || 0;
            host.textContent = "";
            const box = el("div", "agv-in"); host.appendChild(box);
            const states = (c ? statesIn(cid) : []).sort((a, b) => (since.get(a.userId) || 0) - (since.get(b.userId) || 0));
            const h = el("h6", null, c ? "🔊 " + (c.name || "Voice") + " · " + states.length + (states.length === 1 ? " person" : " people") : "🔊 Not in a voice channel"); h.appendChild(el("span", "sp")); if (!inHub) { const g = el("button", "b", "⚙"); g.title = "aGolden Voice settings"; g.onclick = () => { open = false; place(); window.agOpenSettings ? window.agOpenSettings("aGolden Voice") : (window.AgPlugins?.ui?.openTab?.("plugins", "installed")); }; h.appendChild(g); const x = el("button", "b ic", "✕"); x.title = "Close (Esc)"; x.onclick = () => { open = false; place(); }; h.appendChild(x); } box.appendChild(h);
            if (!c) box.appendChild(el("small", null, "Join one to see who's there and move or mute them. Your switches work from here."));
            const sws = el("div", "sws");
            const sw = (ic, label, sub, on, fn) => { const b = el("button", "swr" + (on ? " on" : "")); b.type = "button"; b.title = sub; b.setAttribute("aria-pressed", on ? "true" : "false");
                b.append(el("span", "ci", ic), el("b", null, label), el("small", null, on ? "on" : "off")); b.onclick = () => { fn(); setTimeout(draw, 150); }; sws.appendChild(b); };
            sw("👻", "Fake deafen", "Others see you deafened and muted; you still hear them" + (S.get("fakeKey") === true ? " · Ctrl+Shift+D" : ""), fake, () => setFake(!fake));
            sw("🛡", "Don't move me", "Put back in this channel if someone moves or disconnects you", S.get("dontMove") === true, () => { S.set("dontMove", S.get("dontMove") !== true); draw(); });
            box.appendChild(sws);
            if (states.length) box.appendChild(el("h6", null, "Who's here"));
            const ppl = el("div", "ppl"), now = Date.now(), longest = Math.max(60000, ...states.map((s) => now - (since.get(s.userId) || now)));
            for (const s of states) {
                const uid = s.userId, r = el("div", "pr"), img = el("img"); img.src = window.__agNet.pic(avatar(uid)); img.alt = "";
                const t = el("div", "who"); t.appendChild(el("b", null, nameOf(uid, gid) + (uid === mine ? " (you)" : "")));
                const bits = []; if (movedIn.has(uid)) bits.push("moved in"); if (s.selfDeaf || s.deaf) bits.push("deafened"); else if (s.selfMute || s.mute) bits.push("muted"); if (s.selfStream) bits.push("streaming");
                if (bits.length) t.appendChild(el("small", null, bits.join(" · ")));
                const st = since.get(uid), bar = el("div", "tb"), fill = el("i"); fill.style.width = (st ? Math.max(4, 100 * (now - st) / longest) : 0) + "%"; bar.appendChild(fill);
                const tm = el("small", "tm", st ? mins(now - st) : "");
                const acts = el("div", "acts");
                if (uid !== mine && gid) {
                    if (canMove) { const b = el("button", "b", "Move"); b.onclick = (e) => moveMenu(c, [uid], e.clientX, e.clientY); acts.appendChild(b); }
                    if (canMute) { const b = el("button", "b", s.mute ? "Unmute" : "Mute"); b.onclick = () => member(gid, uid, { mute: !s.mute }, s.mute ? "unmute" : "mute"); acts.appendChild(b); }
                    if (canMove) { const b = el("button", "b red", "✕"); b.title = "Disconnect"; b.onclick = () => member(gid, uid, { channel_id: null }, "disconnect"); acts.appendChild(b); }
                }
                r.append(img, t, bar, tm, acts); ppl.appendChild(r);
            }
            ppl.classList.toggle("hasacts", !!(gid && (canMove || canMute)));
            box.appendChild(ppl);
            if (gid && (canMove || canMute || canDeaf) && states.length > 1) {
                const row = el("div", "evt"), tile = (ic, label, red, fn) => { const b = el("button", "et" + (red ? " red" : "")); b.type = "button"; b.append(el("span", null, ic), el("small", null, label)); b.onclick = fn; row.appendChild(b); };
                if (canMove) { tile("⇢", "Move everyone", false, (e) => moveMenu(c, everyone(c).filter((u) => u !== mine), e.clientX, e.clientY)); tile("✕", "Disconnect everyone", true, () => all(c, { channel_id: null }, "disconnected")); }
                if (canMute) { tile("🔇", "Mute everyone", false, () => all(c, { mute: true }, "muted")); tile("🎙", "Unmute everyone", false, () => all(c, { mute: false }, "unmuted")); }
                if (canDeaf) tile("🎧", "Deafen everyone", false, () => all(c, { deaf: true }, "deafened"));
                box.appendChild(row);
            }
            const lh = el("h6", null, "Voice log"); lh.appendChild(el("small", null, log.length + " · memory only")); lh.appendChild(el("span", "sp"));
            const cp = el("button", "b", "Copy"); cp.onclick = () => navigator.clipboard.writeText(log.map((l) => hm(l.t) + "  " + l.text).join("\n")).then(() => toast("Voice log copied.")); const clr = el("button", "b", "Clear"); clr.onclick = () => { log = []; draw(); };
            lh.append(cp, clr); box.appendChild(lh);
            if (log.length > 12) { const q = el("input"); q.type = "search"; q.placeholder = "Search the log"; q.value = draw.q || ""; q.oninput = () => { draw.q = q.value; const t = q.value.toLowerCase(); for (const d of box.querySelectorAll(".log>div")) d.style.display = !t || d.textContent.toLowerCase().includes(t) ? "" : "none"; }; box.appendChild(q); }
            const lg = el("div", "log"); const t = (draw.q || "").toLowerCase();
            for (const l of log.slice().reverse()) { const d = el("div"); d.append(el("span", null, hm(l.t)), el("span", l.k, l.k === "in" ? "→" : l.k === "out" ? "←" : "↔"), el("b", null, l.text)); d.lastChild.style.fontWeight = "500"; if (t && !d.textContent.toLowerCase().includes(t)) d.style.display = "none"; lg.appendChild(d); }
            if (!log.length) lg.appendChild(el("span", null, "Nobody came or went yet."));
            box.appendChild(lg); box.scrollTop = keepScroll;
        }
        const timer = setInterval(() => { if (panel && ++tick % 30 === 0) draw(); }, 1000);
        const relayout = () => place(); window.addEventListener("resize", relayout);
        const nav = setInterval(() => { if (panel) place(); }, 2000);

        let lastXY = [200, 200];
        function onCtx(e) { lastXY = [e.clientX, e.clientY]; }
        ctx.contextMenu("channel-context", (children, props) => {
            const e = { clientX: lastXY[0], clientY: lastXY[1] };
            const id = props && props.channel && props.channel.id, c = id && chan(id); if (!c || (c.type !== 2 && c.type !== 13) || !c.guild_id || !Menu) return;
            const n = statesIn(id).length; if (!n) return;
            {
                const items = [];
                if (can(P.MOVE, c)) { items.push({ label: "Move everyone (" + n + ") to…", run: () => moveMenu(c, everyone(c), e.clientX + 230, e.clientY) }); items.push({ label: "Disconnect everyone", red: true, run: () => all(c, { channel_id: null }, "disconnected") }); }
                if (can(P.MUTE, c)) items.push({ label: "Server mute everyone", run: () => all(c, { mute: true }, "muted") }, { label: "Server unmute everyone", run: () => all(c, { mute: false }, "unmuted") });
                if (can(P.DEAF, c)) items.push({ label: "Server deafen everyone", run: () => all(c, { deaf: true }, "deafened") }, { label: "Server undeafen everyone", run: () => all(c, { deaf: false }, "undeafened") });
                if (items.length) children.push(h(Menu.Group, { key: "agv" }, h(Menu.Item, { id: "agv-all", label: "🔊 Everyone in it (" + n + ")" }, ...items.map((it, k) => h(Menu.Item, { id: "agv-all-" + k, label: it.label, color: it.red ? "danger" : undefined, action: it.run })))));
            }
        });
        const outside = (e) => {
            if (menu && !menu.contains(e.target)) { closeMenu(); return; }
            if (open && panel && !panel.contains(e.target) && !(e.target.closest && e.target.closest('.agcb, [class*="contextMenu"], [role="menu"]'))) { open = false; place(); }
        };
        const keys = (e) => {
            if (e.key === "Escape" && menu) { closeMenu(); return; }
            if (e.key === "Escape" && open) { open = false; place(); return; }
            if (e.ctrlKey && e.shiftKey && !e.altKey && (e.key === "D" || e.key === "d") && S.get("fakeKey") === true) { e.preventDefault(); e.stopPropagation(); setFake(!fake); }
            if (e.ctrlKey && e.shiftKey && !e.altKey && (e.key === "V" || e.key === "v")) { e.preventDefault(); e.stopPropagation(); window.agActions["agolden-voice"].run(); }
        };
        function togglePanel() { open = !open; place(); draw(); }
        document.addEventListener("contextmenu", onCtx, true); document.addEventListener("mousedown", outside, true); document.addEventListener("keydown", keys, true);

        window.agActions = window.agActions || {};
        window.agActions["agolden-voice"] = { name: "aGolden Voice", run: () => (window.agHub ? window.agHub.open("agolden-voice") : togglePanel()),
            tab: { render: (box) => { hubBox = box; box.classList.add("agv-root"); render(box, true); }, leave: () => { hubBox = null; } },
            summary: () => { const c = vcId() && chan(vcId()); const on = [fake && "fake deafen", S.get("dontMove") === true && "don't move me"].filter(Boolean); return (c ? statesIn(c.id).length + " in " + (c.name || "voice") : "Not in voice") + (on.length ? " · " + on.join(", ") : ""); },
            now: () => { const c = vcId() && chan(vcId()); if (!c) return null; const n = statesIn(c.id).length, on = [fake && "fake deafen", S.get("dontMove") === true && "don't move me"].filter(Boolean);
                return { title: (c.name || "Voice") + " · " + n + (n === 1 ? " person" : " people"), sub: on.join(", ") || "you're in this call", buttons: [["Open", () => window.agActions["agolden-voice"].run()], ...(ca && ca.disconnect ? [["Leave", () => ca.disconnect()]] : [])] }; },
            quick: [
                { label: "👻 Fake deafen", on: () => fake, toggle: () => setFake(!fake) },
                { label: "🛡 Don't move me", on: () => S.get("dontMove") === true, toggle: () => { S.set("dontMove", S.get("dontMove") !== true); draw(); } },
                ] };
        window.dispatchEvent(new Event("agactions"));
        ctx.command({ name: "voice", description: "Open or close the aGolden Voice pop-up", options: [], async execute() { setTimeout(() => window.agActions["agolden-voice"].run(), 50); return { ephemeral: "aGolden Voice." }; } });

        seed(); place(); draw();
        ctx.onDispose(() => {
            if (fake) { fake = false; FD.on = false; resendState(); redrawMine(); } FD.committer = null; if (sockProto && origVSU && sockProto.updateVoiceStateExplicit !== origVSU) sockProto.updateVoiceStateExplicit = origVSU; clearInterval(sockTimer);
            clearInterval(timer); clearInterval(nav); window.removeEventListener("resize", relayout);
            document.removeEventListener("contextmenu", onCtx, true); document.removeEventListener("mousedown", outside, true); document.removeEventListener("keydown", keys, true);
            closeMenu(); if (panel) panel.remove();
            if (window.agActions) delete window.agActions["agolden-voice"]; window.dispatchEvent(new Event("agactions"));
        });
    },
    stop() { },
});

});
