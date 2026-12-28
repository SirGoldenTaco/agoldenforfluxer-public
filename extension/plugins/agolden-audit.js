window.__agFluxer && window.__agFluxer.define("agolden-audit", {"id":"agolden-audit","name":"Audit Log","version":"1.0.0","description":"A server's audit log you can read, search and export."}, function (require, module, exports, indexedDB) {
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
    pageSize: { type: "select", label: "Loaded at a time", default: "100", options: [{ value: "50", label: "50" }, { value: "100", label: "100 (Fluxer's most)" }] },
    clock: { type: "select", label: "Times", default: "auto", options: [{ value: "auto", label: "Like my PC" }, { value: "12", label: "12-hour" }, { value: "24", label: "24-hour" }] },
};
const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
const http = () => find((v) => typeof v?.get === "function" && typeof v?.del === "function" && typeof v?.patch === "function" && !("getXHR" in v) && !("Request" in v));
const VIEW_AUDIT_LOG = 1n << 7n;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

const KINDS = {
    1: ["Server", "changed the server settings"],
    10: ["Channels", "made a channel"], 11: ["Channels", "changed a channel"], 12: ["Channels", "deleted a channel"],
    13: ["Channels", "added channel permissions"], 14: ["Channels", "changed channel permissions"], 15: ["Channels", "removed channel permissions"],
    20: ["Members", "kicked"], 21: ["Members", "pruned members"], 22: ["Members", "banned"], 23: ["Members", "unbanned"],
    24: ["Members", "changed a member"], 25: ["Members", "changed the roles of"], 26: ["Members", "moved members in voice"], 27: ["Members", "disconnected from voice"], 28: ["Members", "added a bot"],
    30: ["Roles", "made a role"], 31: ["Roles", "changed a role"], 32: ["Roles", "deleted a role"],
    40: ["Invites", "made an invite"], 41: ["Invites", "changed an invite"], 42: ["Invites", "deleted an invite"],
    50: ["Webhooks", "made a webhook"], 51: ["Webhooks", "changed a webhook"], 52: ["Webhooks", "deleted a webhook"],
    60: ["Emoji & stickers", "added an emoji"], 61: ["Emoji & stickers", "renamed an emoji"], 62: ["Emoji & stickers", "deleted an emoji"],
    72: ["Messages", "deleted a message"], 73: ["Messages", "deleted messages in bulk"], 74: ["Messages", "pinned a message"], 75: ["Messages", "unpinned a message"],
    80: ["Apps", "added an integration"], 81: ["Apps", "changed an integration"], 82: ["Apps", "removed an integration"],
    83: ["Channels", "started a stage"], 84: ["Channels", "changed a stage"], 85: ["Channels", "ended a stage"],
    90: ["Emoji & stickers", "added a sticker"], 91: ["Emoji & stickers", "changed a sticker"], 92: ["Emoji & stickers", "deleted a sticker"],
    100: ["Events", "made an event"], 101: ["Events", "changed an event"], 102: ["Events", "cancelled an event"],
    110: ["Channels", "made a thread"], 111: ["Channels", "changed a thread"], 112: ["Channels", "deleted a thread"],
    121: ["Apps", "changed command permissions"],
    130: ["Emoji & stickers", "added a sound"], 131: ["Emoji & stickers", "changed a sound"], 132: ["Emoji & stickers", "deleted a sound"],
    140: ["AutoMod", "made an AutoMod rule"], 141: ["AutoMod", "changed an AutoMod rule"], 142: ["AutoMod", "deleted an AutoMod rule"],
    143: ["AutoMod", "AutoMod blocked a message of"], 144: ["AutoMod", "AutoMod flagged a message of"], 145: ["AutoMod", "AutoMod timed out"],
    150: ["Server", "asked for monetization"], 151: ["Server", "accepted monetization terms"],
    163: ["Server", "added an onboarding question"], 164: ["Server", "changed an onboarding question"], 165: ["Server", "deleted an onboarding question"], 166: ["Server", "set up onboarding"], 167: ["Server", "changed onboarding"],
    190: ["Server", "set up the server guide"], 191: ["Server", "changed the server guide"],
    192: ["Channels", "set a voice channel status"], 193: ["Channels", "cleared a voice channel status"],
};
const GROUPS = ["Members", "Roles", "Channels", "Messages", "Server", "Invites", "Emoji & stickers", "Webhooks"];
const KEYS = { name: "name", nick: "nickname", communication_disabled_until: "timed out until", roles: "roles", $add: "roles added", $remove: "roles removed", permissions: "permissions", allow: "allowed", deny: "denied", topic: "topic", rate_limit_per_user: "slow mode (s)", nsfw: "age-restricted", color: "colour", hoist: "shown separately", mentionable: "mentionable", position: "position", bitrate: "bitrate", user_limit: "user limit", max_uses: "max uses", max_age: "expires after (s)", code: "code", channel_id: "channel", deaf: "server deafened", mute: "server muted", avatar_hash: "avatar", icon_hash: "icon", banner_hash: "banner", description: "description", owner_id: "owner", verification_level: "verification level", afk_channel_id: "AFK channel", afk_timeout: "AFK timeout", vanity_url_code: "vanity link", archived: "archived", locked: "locked", auto_archive_duration: "auto-archive", status: "status", tags: "tags", enabled: "on", type: "type" };

function when(ms, clock) { const d = new Date(ms); return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short", hour12: clock === "12" ? true : clock === "24" ? false : undefined }); }
const snowTime = (id) => { try { return Number(BigInt(id) >> 22n) + 1420070400000; } catch (e) { return 0; } };
const val = (v, k) => v === undefined || v === null || v === "" ? "–" : Array.isArray(v) ? v.map((x) => x && typeof x === "object" ? (x.name || x.id || JSON.stringify(x)) : String(x)).join(", ") : typeof v === "object" ? JSON.stringify(v) : k === "color" && typeof v === "number" ? "#" + v.toString(16).padStart(6, "0") : typeof v === "boolean" ? (v ? "yes" : "no") : String(v);

const CSS = `
#agal-o{position:fixed;inset:60px 60px 60px 60px;z-index:1003;background:#000;color:#ececee;border:1px solid #262626;border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.7);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font-primary,"gg sans",sans-serif)}
#agal-o.inhub{position:relative;inset:auto;z-index:auto;height:min(640px,calc(100vh - 230px));border:0;border-radius:0;box-shadow:none;margin:-4px -2px}
#agal-o .at{display:flex;gap:8px;align-items:center;padding:10px;border-bottom:1px solid #1a1a1a;flex-wrap:wrap}#agal-o .at b{color:#e3b341;font-size:15px;margin-right:4px}
#agal-o input,#agal-o select{background:#0b0b0b;border:1px solid #262626;border-radius:4px;padding:6px 8px;color:#ececee;font:inherit;font-size:13px;min-width:0}#agal-o input:focus,#agal-o select:focus{outline:none;border-color:#e3b341}
#agal-o .q{flex:1 1 220px;border-color:#e3b341}
#agal-o .ab{background:#141414;border:1px solid #262626;color:#ececee;border-radius:4px;padding:5px 10px;font-size:12.5px;font-weight:600;cursor:pointer;white-space:nowrap}#agal-o .ab.on{background:#e3b341;color:#111;border-color:#e3b341}#agal-o .ab:disabled{opacity:.45;cursor:default}
#agal-o .ak{display:flex;gap:4px;flex-wrap:wrap;padding:8px 10px;border-bottom:1px solid #1a1a1a}
#agal-o .al{flex:1;overflow-y:auto;padding:6px 10px;scrollbar-width:thin;scrollbar-color:#2a2a2a transparent}#agal-o .al::-webkit-scrollbar{width:8px}#agal-o .al::-webkit-scrollbar-thumb{background:#2a2a2a;border-radius:4px}
#agal-o .ar{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:10px;align-items:center;padding:7px 6px;border-bottom:1px solid #111;cursor:pointer}#agal-o .ar:hover{background:#0b0b0b}
#agal-o .ar img{width:28px;height:28px;border-radius:50%}#agal-o .ar .w{font-size:13.5px;line-height:1.4}#agal-o .ar .w b{color:#fff}#agal-o .ar .w i{font-style:normal;color:#e3b341}#agal-o .ar .w .r{color:#9a9a9a}#agal-o .ar .t{color:#8a8a8a;font-size:12px;white-space:nowrap}
#agal-o .ad{grid-column:2/-1;display:grid;grid-template-columns:minmax(120px,200px) minmax(0,1fr) minmax(0,1fr);gap:2px 10px;font-size:12.5px;padding:4px 0 2px}#agal-o .ad span{word-break:break-word}#agal-o .ad .o{color:#f26d6d;text-decoration:line-through;text-decoration-color:rgba(242,109,109,.5)}#agal-o .ad .n{color:#7fc79a}#agal-o .ad .k{color:#9a9a9a}
#agal-o .af{display:flex;gap:8px;align-items:center;padding:8px 10px;border-top:1px solid #1a1a1a;font-size:12.5px;color:#8a8a8a;flex-wrap:wrap}#agal-o .af .sp{flex:1}
#agal-o .note{padding:14px 6px;color:#8a8a8a;font-size:13px}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("agolden-audit", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        const S = ctx.settings, toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };
        window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-audit"] = { name: "aGolden Audit Log", schema: settings, get: (k) => S.get(k), set: (k, v) => S.set(k, v) };
        let box = null, keyH = null;
        const canSee = (g) => { try { return !!store("PermissionStore")?.can?.(VIEW_AUDIT_LOG, g); } catch (e) { return false; } };
        const guildsICanSee = () => Object.values(store("GuildStore")?.getGuilds?.() || {}).filter(canSee).sort((a, b) => a.name.localeCompare(b.name));
        function close(fromHub) { const inHub = box && box.classList.contains("inhub"); if (box) { box.remove(); box = null; } if (keyH) { document.removeEventListener("keydown", keyH, true); keyH = null; } if (inHub && fromHub !== true && window.agHub) window.agHub.close(); }

        function open(gid, host) {
            close(true);
            const gs = guildsICanSee(); if (!gs.length) { if (!host) toast("You can't see the audit log of any of your servers (View Audit Log is needed).", true); }
            let g = gs.find((x) => x.id === gid) || gs.find((x) => x.id === store("SelectedGuildStore")?.getGuildId?.()) || gs[0];
            const o = el("div"); o.id = "agal-o"; box = o; if (host) o.className = "inhub";
            const top = el("div", "at"); top.appendChild(el("b", null, "📜 Audit log"));
            const pick = el("select"); for (const x of gs) { const op = el("option", null, x.name); op.value = x.id; pick.appendChild(op); } if (g) pick.value = g.id;
            const q = el("input", "q"); q.type = "search"; q.placeholder = "Search: a name, a reason, a channel, a word in what changed";
            const who = el("input"); who.type = "search"; who.placeholder = "Only by… (name or ID)"; who.style.width = "170px"; who.setAttribute("list", "agal-people");
            const people = el("datalist"); people.id = "agal-people";
            const from = el("input"), to = el("input"); from.type = to.type = "date"; from.title = "From"; to.title = "To";
            top.append(pick, q, who, people, from, to); if (!host) { const x = el("button", "ab", "✕"); x.title = "Close (Esc)"; x.onclick = () => close(); top.appendChild(x); }
            const kinds = el("div", "ak"); let kind = "";
            for (const k of ["", ...GROUPS]) { const b = el("button", "ab" + (k === kind ? " on" : ""), k || "Everything"); b.onclick = () => { kind = k; kinds.querySelectorAll(".ab").forEach((y) => y.classList.toggle("on", y === b)); draw(); }; kinds.appendChild(b); }
            const list = el("div", "al"), foot = el("div", "af"), count = el("span", "sp"), more = el("button", "ab", "More"), csv = el("button", "ab", "Export CSV"), json = el("button", "ab", "Export JSON");
            foot.append(count, more, csv, json); o.append(top, kinds, list, foot); (host || document.body).appendChild(o);
            if (!host) { keyH = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }; document.addEventListener("keydown", keyH, true); }
            if (!g) { list.appendChild(el("div", "note", "You can't see the audit log of any of your servers (View Audit Log is needed).")); more.disabled = csv.disabled = json.disabled = true; return; }

            let entries = [], users = new Map(), extra = { threads: new Map(), webhooks: new Map(), integrations: new Map(), events: new Map(), rules: new Map() }, done = false, busy = false, open1 = new Set();
            const userName = (id) => { const u = users.get(id) || store("UserStore")?.getUser?.(id); return u ? (u.global_name || u.globalName || u.username) : id ? "someone (" + id + ")" : "Fluxer"; };
            const avatar = (id) => window.__agFluxer.avatarURL(users.get(id) || { id }, 64) || "";
            const chanName = (id) => { const c = store("ChannelStore")?.getChannel?.(id) || extra.threads.get(id); return c ? "#" + c.name : id ? "a channel (" + id + ")" : ""; };
            const roleName = (id) => { const r = store("GuildRoleStore")?.getRole?.(g.id, id) || store("GuildStore")?.getRole?.(g.id, id) || (store("GuildStore")?.getGuild?.(g.id)?.roles || {})[id]; return r ? "@" + r.name : "a role (" + id + ")"; };
            const target = (e) => {
                const k = e.action_type, id = e.target_id; if (!id) return "";
                if ((k >= 20 && k <= 28) || (k >= 143 && k <= 145)) return userName(id);
                if (k >= 72 && k <= 75) return "";
                if ((k >= 10 && k <= 15) || (k >= 110 && k <= 112) || k === 192 || k === 193) { const nm = (e.changes || []).find((c) => c.key === "name"), had = nm && (nm.new_value ?? nm.old_value); return store("ChannelStore")?.getChannel?.(id) || extra.threads.get(id) || !had ? chanName(id) : "#" + had; }
                if (k >= 30 && k <= 32) return roleName(id).replace(/^a role.*/, "@" + ((e.changes || []).find((c) => c.key === "name")?.new_value || (e.changes || []).find((c) => c.key === "name")?.old_value || id));
                if (k >= 50 && k <= 52) return (extra.webhooks.get(id) || {}).name || "";
                if (k >= 100 && k <= 102) return (extra.events.get(id) || {}).name || "";
                if (k >= 140 && k <= 142) return (extra.rules.get(id) || {}).name || "";
                const nm = (e.changes || []).find((c) => c.key === "name" || c.key === "code"); return nm ? String(nm.new_value ?? nm.old_value ?? "") : "";
            };
            const extraBits = (e) => { const op = e.options || {}, out = []; if (op.channel_id) out.push("in " + chanName(op.channel_id)); if (op.count) out.push(op.count + " " + (e.action_type === 21 ? "members" : "messages")); if (op.delete_member_days) out.push("inactive for " + op.delete_member_days + " days"); if (op.role_name) out.push(op.role_name); if (op.auto_moderation_rule_name) out.push("rule: " + op.auto_moderation_rule_name); return out.join(" · "); };
            const line = (e) => { const k = KINDS[e.action_type] || ["Other", "did something (" + e.action_type + ")"]; return { who: userName(e.user_id), what: k[1], target: target(e), extra: extraBits(e), reason: e.reason || "", at: snowTime(e.id), group: k[0] }; };
            const text = (e) => { const l = line(e); return (l.who + " " + l.what + " " + l.target + " " + l.extra + " " + l.reason + " " + (e.changes || []).map((c) => (KEYS[c.key] || c.key) + " " + val(c.old_value) + " " + val(c.new_value)).join(" ")).toLowerCase(); };
            function shown() {
                const t = q.value.trim().toLowerCase(), w = who.value.trim().toLowerCase(), f = from.value ? new Date(from.value + "T00:00").getTime() : 0, tt = to.value ? new Date(to.value + "T23:59:59").getTime() : Infinity;
                return entries.filter((e) => { const l = line(e); if (kind && l.group !== kind) return false; if (l.at < f || l.at > tt) return false; if (w && !(e.user_id === w || l.who.toLowerCase().includes(w))) return false; return !t || text(e).includes(t); });
            }
            function draw() {
                const st = list.scrollTop; list.textContent = ""; const rows = shown(), clock = S.get("clock");
                for (const e of rows.slice(0, 1500)) {
                    const l = line(e), r = el("div", "ar"), i = el("img"); i.src = window.__agNet.pic(avatar(e.user_id)); i.alt = ""; i.loading = "lazy";
                    const w = el("div", "w"); w.append(el("b", null, l.who), " " + l.what + " "); if (l.target) w.appendChild(el("i", null, l.target)); if (l.extra) w.append(" · " + l.extra); if (l.reason) w.appendChild(el("span", "r", " · “" + l.reason + "”"));
                    r.append(i, w, el("span", "t", when(l.at, clock))); r.title = (e.changes || []).length ? "Click to see what changed" : "";
                    if (open1.has(e.id) && (e.changes || []).length) { const d = el("div", "ad"); for (const c of e.changes) { d.append(el("span", "k", KEYS[c.key] || c.key), el("span", "o", val(c.old_value, c.key)), el("span", "n", val(c.new_value, c.key))); } r.appendChild(d); }
                    r.onclick = () => { if (!(e.changes || []).length) return; open1.has(e.id) ? open1.delete(e.id) : open1.add(e.id); draw(); };
                    list.appendChild(r);
                }
                if (!rows.length) list.appendChild(el("div", "note", busy ? "Loading…" : entries.length ? "Nothing matches in what's loaded" + (done ? "." : ": More loads older ones.") : "Nothing in this server's audit log."));
                list.scrollTop = st;
                count.textContent = rows.length + " shown of " + entries.length + " loaded" + (done ? " (all of them)" : "") + " · " + g.name;
                more.disabled = done || busy; more.textContent = busy ? "Loading…" : done ? "All loaded" : "More (older)";
                people.textContent = ""; for (const [id, u] of users) { const op = el("option"); op.value = u.global_name || u.username; op.label = "@" + u.username; people.appendChild(op); }
            }
            async function load() {
                if (busy || done) return; busy = true; draw();
                try {
                    const before = entries.length ? entries[entries.length - 1].id : undefined;
                    const r = await http().get({ url: "/guilds/" + g.id + "/audit-logs", query: Object.assign({ limit: Number(S.get("pageSize")) || 100 }, before ? { before } : {}), oldFormErrors: true });
                    const b = r && r.body || {}; const got = b.audit_log_entries || [];
                    for (const u of b.users || []) users.set(u.id, u); for (const t of b.threads || []) extra.threads.set(t.id, t); for (const w of b.webhooks || []) extra.webhooks.set(w.id, w);
                    for (const ev of b.guild_scheduled_events || []) extra.events.set(ev.id, ev); for (const ru of b.auto_moderation_rules || []) extra.rules.set(ru.id, ru);
                    entries = entries.concat(got.filter((e) => !entries.some((x) => x.id === e.id))); if (got.length < (Number(S.get("pageSize")) || 100)) done = true;
                } catch (e) { toast("Fluxer didn't give the audit log: " + (e?.body?.message || e?.status || e?.message || e), true); done = true; }
                busy = false; draw();
            }
            async function exp(kindOf) {
                const rows = shown().map((e) => { const l = line(e); return { when: new Date(l.at).toISOString(), who: l.who, who_id: e.user_id || "", did: l.what, to: l.target, details: l.extra, reason: l.reason, changes: (e.changes || []).map((c) => (KEYS[c.key] || c.key) + ": " + val(c.old_value, c.key) + " → " + val(c.new_value, c.key)).join("; "), entry_id: e.id }; });
                const body = kindOf === "json" ? JSON.stringify(rows, null, 1) : [Object.keys(rows[0] || { when: 0 }).join(",")].concat(rows.map((r) => Object.values(r).map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(","))).join("\r\n");
                const r = (() => { try { const a = el("a"); a.href = URL.createObjectURL(new Blob([(kindOf === "csv" ? "\ufeff" : "") + body], { type: kindOf === "csv" ? "text/csv" : "application/json" })); a.download = (g.name + " audit log").replace(/[^\w .-]+/g, " ").trim() + "." + kindOf; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return { ok: true }; } catch (e) { return { ok: false, error: String(e.message || e) }; } })();
                if (r && r.ok) toast("Saved " + rows.length + " lines to your Downloads."); else if (r && !r.cancelled) toast(r.error || "Couldn't save it.", true);
            }
            more.onclick = load; csv.onclick = () => exp("csv"); json.onclick = () => exp("json");
            q.oninput = who.oninput = from.onchange = to.onchange = draw;
            pick.onchange = () => { g = gs.find((x) => x.id === pick.value); entries = []; users = new Map(); done = false; open1.clear(); load(); };
            list.onscroll = () => { if (!done && !busy && list.scrollTop + list.clientHeight > list.scrollHeight - 200 && !q.value && !who.value && !kind) load(); };
            setTimeout(() => q.focus(), 30); load();
        }

        ctx.contextMenu("guild-context", (children, props) => { const g = props?.guild; if (!g?.id || !canSee(g) || !Menu) return; children.push(React.createElement(Menu.Group, { key: "agal" }, React.createElement(Menu.Item, { id: "agal-open", label: "📜 Audit log", action: () => open(g.id) }))); });
        ctx.command({ name: "auditlog", description: "This server's audit log you can read and search (only you see it)", options: [], async execute(a, { guild }) { if (!guild) return { ephemeral: "Use it in a server." }; setTimeout(() => open(guild.id), 50); return { ephemeral: "Opened the audit log of " + guild.name + "." }; } });
        window.agActions = window.agActions || {};
        window.agActions["agolden-audit"] = { name: "aGolden Audit Log",
            icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
            summary: () => { const n = guildsICanSee().length; return n ? n + " server" + (n === 1 ? "" : "s") + " you can see" : "No server you can see"; },
            tab: { render: (h) => open(null, h), leave: () => close(true) } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { close(true); if (window.agActions) delete window.agActions["agolden-audit"]; if (window.agPrefs) delete window.agPrefs["agolden-audit"]; window.dispatchEvent(new Event("agactions")); });
    },
    stop() { },
});

});
