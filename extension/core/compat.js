(() => {
    "use strict";
    if (window.__agFluxer) return;
    const VERSION = "1.2.1";
    const KEY = "rspackChunkfluxer_app";
    const AG = window.__agFluxer = { version: VERSION, modules: new Map(), factories: new Map(), req: null, defs: new Map(), running: new Map(), errors: [] };
    const log = (...a) => console.log("%c[aGolden for Fluxer]", "color:#e3b341;font-weight:bold", ...a);
    const str = (x) => { try { return x instanceof Error ? (x.stack || String(x)) : typeof x === "object" ? JSON.stringify(x) : String(x); } catch (e) { return String(x); } };
    const warn = (...a) => { console.warn("[aGolden for Fluxer]", ...a);  };
    window.addEventListener("error", (e) => { const t = String((e.error && e.error.stack) || e.message || "");  });
    window.addEventListener("unhandledrejection", (e) => { const t = str(e.reason);  });

    const fnSrc = (f) => { try { return Function.prototype.toString.call(f); } catch (e) { return ""; } };
    function wrapFactories(mods) {
        if (!mods || typeof mods !== "object") return;
        for (const id of Object.keys(mods)) {
            const f = mods[id];
            if (typeof f !== "function" || f.__agOrig) continue;
            AG.factories.set(id, f);
            const w = function (module, exports, require) {
                AG.modules.set(id, module);
                if (!AG.req && typeof require === "function") AG.req = require;
                return f.apply(this, arguments);
            };
            w.__agOrig = f; w.toString = () => fnSrc(f);
            mods[id] = w;
        }
    }
    (function trap() {
        let arr = window[KEY];
        if (Array.isArray(arr) && arr.push !== Array.prototype.push) { AG.lateMode = true; return; }
        if (!Array.isArray(arr)) arr = window[KEY] = [];
        else for (const c of arr) if (c && c[1]) wrapFactories(c[1]);
        let target = arr.push;
        try {
            Object.defineProperty(arr, "push", {
                configurable: true,
                get() { const t = target; return function (...chunks) { for (const c of chunks) if (c && c[1]) wrapFactories(c[1]); return t.apply(this, chunks); }; },
                set(v) { target = v; },
            });
        } catch (e) { warn("couldn't watch Fluxer's modules", e); }
    })();
    function getReq() {
        if (AG.req) return AG.req;
        try { const arr = window[KEY]; if (Array.isArray(arr)) arr.push([[Symbol("agfx")], {}, (r) => { AG.req = AG.req || r; }]); } catch (e) { }
        return AG.req;
    }
    const late = () => !!AG.lateMode || AG.factories.size === 0;
    function ids() { if (!late()) return [...AG.factories.keys()]; const r = getReq(); return r && r.m ? Object.keys(r.m) : []; }
    function srcOf(id) { const f = late() ? (getReq() || { m: {} }).m[id] : AG.factories.get(id); return f ? fnSrc(f.__agOrig || f) : ""; }
    const drawn = () => !!document.querySelector("[data-flx]"), mayRun = () => !!AG.started || (late() && drawn());
    function exportsOf(id, run) {
        const m = AG.modules.get(id); if (m) return m.exports;
        if (late() && run && mayRun()) { try { return getReq()(id); } catch (e) { return undefined; } }
        return undefined;
    }
    function* values(e) {
        if (e == null) return;
        yield e;
        if (typeof e === "object" || typeof e === "function") for (const k of Object.keys(e)) { let v; try { v = e[k]; } catch (x) { continue; } if (v != null && v !== e) yield v; }
    }
    function search(test, hints, all) {
        const out = [];
        for (const id of ids()) {
            if (hints && hints.length) { const s = srcOf(id); if (!hints.every((h) => s.includes(h))) continue; }
            const e = exportsOf(id, !!(hints && hints.length));
            for (const v of values(e)) { let ok = false; try { ok = test(v); } catch (x) { } if (ok) { if (!all) return v; out.push(v); } }
        }
        return all ? out : undefined;
    }

    const filters = {
        byProps: (...p) => Object.assign((v) => v != null && (typeof v === "object" || typeof v === "function") && p.every((k) => v[k] !== undefined), { hints: p, key: "props:" + p.join(",") }),
        byCode: (...c) => Object.assign((v) => typeof v === "function" && c.every((k) => fnSrc(v).includes(k)), { hints: c, key: "code:" + c.join(",") }),
        componentByCode: (...c) => Object.assign((v) => typeof v === "function" && c.every((k) => fnSrc(v).includes(k)), { hints: c, key: "code:" + c.join(",") }),
        byStoreName: (n) => Object.assign((v) => false, { key: "store:" + n }),
    };
    const SHIMS = new Map();
    function find(filter, opts) {
        if (typeof filter !== "function") return undefined;
        if (filter.key && SHIMS.has(filter.key)) return SHIMS.get(filter.key)();
        for (const s of SHIM_OBJECTS()) { try { if (filter(s)) return s; } catch (e) { } }
        return search(filter, filter.hints, false);
    }
    const findAll = (filter) => typeof filter === "function" ? search(filter, filter.hints, true) : [];

    const FL = {}, TRIED = new Set();
    const STORE_SIGS = {
        Users: ["getCurrentUser", "getUserByTag"],
        Channels: ["getChannel", "getGuildChannels", "getPrivateChannels"],
        Guilds: ["getGuild", "getGuildIds", "getOwnedGuilds"],
        GuildMembers: ["getMember", "isMembershipKnown", "getMembers"],
        Messages: ["getMessages", "getCachedMessages", "getLastEditableMessage"],
        Emoji: ["getGuildEmoji", "getEmojiMarkdown"],
        RuntimeConfig: ["mediaEndpoint", "apiEndpoint", "webAppEndpoint"],
        SelectedGuild: ["selectedGuildId", "lastSelectedGuildId"],
        Session: ["token", "currentAccountKey", "userId"],
        GatewayPool: ["foregroundConnection"],
        Voice: ["getCurrentUserVoiceState", "getAllVoiceStatesInChannel"],
        FavoriteGif: ["hasUrl", "addEntry", "removeByUrl", "replaceAll", "favoriteGifs"],
        UserSettings: ["isHydrated", "getAccountEpoch", "getSubPreference"],
        GuildList: ["getOrganizedGuildList", "computeOrganizedGuildList"],
        Permissions: ["getGuildPermissions", "getChannelPermissions", "canManageUser"],
        EmojiPicker: ["favoriteEmojis", "getFrecentEmojiKeys"],
        Stickers: ["getGuildStickers", "getStickerById", "getAllStickers"],
        GuildCount: ["getCounts", "handleGatewayReady"],
        Uploads: ["createAndStartUploads", "getTextareaAttachments"],
        StickerPicker: ["favoriteStickers", "getFrecentStickers"],
        MessageReply: ["getReplyingMessage", "stopReply", "startReply"],
        Box: ["mounted", "focusedChannelId", "accepts", "resolve", "target"],
    };
    function fl(name) {
        if (FL[name]) return FL[name];
        if (name === "Voice" && window._mediaEngineFacade) return (FL[name] = window._mediaEngineFacade);
        const sig = STORE_SIGS[name]; if (!sig) return null;
        const isIt = (x) => x && typeof x === "object" && sig.every((k) => k in x);
        let v = search(isIt, sig.slice(0, 2), false);
        if (!v && !late() && mayRun()) {
            const r = getReq(); let n = 0;
            if (r) for (const id of ids()) {
                if (AG.modules.has(id) || TRIED.has(id)) continue;
                const src = srcOf(id); if (!sig.every((k) => src.includes(k))) continue;
                TRIED.add(id); if (++n > 3) break;
                let e; try { e = r(id); } catch (x) { continue; }
                for (const x of values(e)) { let ok = false; try { ok = isIt(x); } catch (y) { } if (ok) { v = x; break; } }
                if (v) break;
            }
        }
        if (v) FL[name] = v;
        return v || null;
    }
    AG.fl = fl;
    AG.storeWhy = (name) => {
        const sig = STORE_SIGS[name]; if (!sig) return "no such store";
        const all = ids(), hits = all.filter((id) => { const s = srcOf(id); return sig.every((k) => s.includes(k)); });
        const part = sig.filter((k) => all.some((id) => srcOf(id).includes(k)));
        return (late() ? "late" : "early") + " mode, " + all.length + " modules seen, " + AG.modules.size + " run; with all of " + sig.join("/") + ": " + hits.length +
            (hits.length ? " (" + hits.slice(0, 3).map((id) => id + (AG.modules.has(id) ? " run" : " not run") + (TRIED.has(id) ? ", tried" : "")).join("; ") + ")" : "; names seen anywhere: " + (part.join("/") || "none"));
    };

    const media = () => { const rc = fl("RuntimeConfig"); return String((rc && rc.mediaEndpoint) || location.origin + "/media").replace(/\/+$/, ""); };
    const api = () => { const rc = fl("RuntimeConfig"); return String((rc && (rc.transportApiEndpoint || rc.apiEndpoint)) || location.origin + "/api").replace(/\/+$/, ""); };
    AG.media = media; AG.apiBase = api; AG.avatarURL = (u, size) => avatarURL(u, null, size);
    function avatarURL(u, guildId, size) {
        if (!u) return null;
        const sz = size || 512;
        if (guildId) { const m = fl("GuildMembers")?.getMember?.(guildId, u.id); const h = m && (m.avatar || (m._avatar)); if (h && typeof h === "string") return `${media()}/guilds/${guildId}/users/${u.id}/avatars/${h.replace(/^a_/, "")}.png?size=${sz}`; }
        if (!u.avatar) { const img = [...document.querySelectorAll(`[data-user-id="${u.id}"] img`)].find((i) => i.src && i.closest("[data-user-id]").getAttribute("data-user-id") === String(u.id)); return img ? img.src : null; }
        return `${media()}/avatars/${u.id}/${String(u.avatar).replace(/^a_/, "")}.png?size=${sz}`;
    }
    const wrapCache = new WeakMap();
    function view(obj, alias) {
        if (!obj || typeof obj !== "object") return obj;
        let w = wrapCache.get(obj); if (w) return w;
        w = new Proxy(obj, {
            get(t, k) {
                if (typeof k === "string" && Object.prototype.hasOwnProperty.call(alias, k)) return alias[k](t);
                const v = Reflect.get(t, k, t);
                return typeof v === "function" ? v.bind(t) : v;
            },
            has(t, k) { return (typeof k === "string" && k in alias) || k in t; },
        });
        wrapCache.set(obj, w); return w;
    }
    const camel = (n) => (t) => t[n];
    const USER = { global_name: camel("globalName"), getAvatarURL: (t) => (g, s) => avatarURL(t, g, s), avatarURL: (t) => avatarURL(t) };
    const wrapUser = (u) => view(u, USER);
    const CHANNEL = { guild_id: camel("guildId"), parent_id: camel("parentId"), last_message_id: camel("lastMessageId"), recipients: camel("recipientIds"), getGuildId: (t) => () => t.guildId, isPrivate: (t) => () => !t.guildId };
    const wrapChannel = (c) => view(c, CHANNEL);
    const MESSAGE = { channel_id: camel("channelId"), guild_id: camel("guildId"), edited_timestamp: camel("editedTimestamp"), mention_roles: camel("mentionRoles"), mention_everyone: camel("mentionEveryone"),
        message_reference: camel("messageReference"), referenced_message: (t) => t.referencedMessage && wrapMsg(t.referencedMessage), sticker_items: camel("stickerItems"), author: (t) => wrapUser(t.author) };
    const wrapMsg = (m) => view(m, MESSAGE);
    AG.wrap = { user: wrapUser, channel: wrapChannel, message: wrapMsg };
    const hookKey = (name) => "hook:" + String(name || "").trim().toLowerCase();
    AG.personKey = (x) => {
        if (!x) return null;
        if (x.personKey) return x.personKey;
        const author = x.author;
        if (author) return (x.webhookId || x.webhook_id) && (author.username || author.globalName) ? hookKey(author.username || author.globalName) : author.id || null;
        return x.id || null;
    };

    AG.noKey = () => {
        setTimeout(() => { if (AG.openKey) AG.openKey(); }, 50);
        return "⚠️ This needs your own Claude key. Its box is in the aG menu: Settings → One Claude key for all plugins.";
    };
    const boxChannel = (c, t) => {
        if (!t && boxes().length < 2) return c;
        let to = null; try { const B = fl("Box"); to = B && B.mounted.size ? B.target() : null; } catch (e) { }
        return /^\d+$/.test(String(to)) ? String(to) : t || c;
    };
    const routeIds = () => { const m = location.pathname.match(/^\/channels\/([^/]+)\/?([^/]*)(?:\/threads\/(\d+))?/); if (!m) return { guildId: null, channelId: null }; const c = boxChannel(m[2] || null, m[3] || null); let g = /^\d+$/.test(m[1]) ? m[1] : null; if (!g && c && m[1] !== "@me") { try { const ch = fl("Channels")?.getChannel?.(c); g = (ch && (ch.guildId || ch.guild_id) && String(ch.guildId || ch.guild_id)) || null; } catch (e) { } } return { guildId: g, channelId: c }; };
    AG.route = routeIds;
    const STORES = {
        UserStore: () => ({ getUser: (id) => wrapUser(fl("Users")?.getUser?.(id)), getCurrentUser: () => wrapUser(fl("Users")?.getCurrentUser?.()), getUsers: () => (fl("Users")?.getUsers?.() || []).map(wrapUser) }),
        SelectedChannelStore: () => ({ getChannelId: () => routeIds().channelId, getVoiceChannelId: () => { try { const v = fl("Voice")?.getCurrentUserVoiceState?.(); return (v && (v.channel_id || v.channelId)) || null; } catch (e) { return null; } }, getLastSelectedChannelId: () => routeIds().channelId }),
        SelectedGuildStore: () => ({ getGuildId: () => routeIds().guildId || fl("SelectedGuild")?.selectedGuildId || null }),
        ChannelStore: () => ({ getChannel: (id) => wrapChannel(fl("Channels")?.getChannel?.(id)), getMutableGuildChannelsForGuild: (g) => Object.fromEntries((fl("Channels")?.getGuildChannels?.(g) || []).map((c) => [c.id, wrapChannel(c)])), getSortedPrivateChannels: () => (fl("Channels")?.getPrivateChannels?.() || []).map(wrapChannel),
            getDMFromUserId: (uid) => { const c = (fl("Channels")?.getPrivateChannels?.() || []).find((x) => x.type === 1 && (x.recipientIds || []).includes(String(uid))); return c ? c.id : null; } }),
        GuildStore: () => ({ getGuild: (id) => fl("Guilds")?.getGuild?.(id), getGuilds: () => Object.fromEntries((fl("Guilds")?.getGuilds?.() || []).map((g) => [g.id, g])), getGuildIds: () => fl("Guilds")?.getGuildIds?.() || [] }),
        GuildMemberCountStore: () => ({ getMemberCount: (g) => fl("GuildCount")?.getCounts?.(g)?.memberCount ?? null, getOnlineCount: (g) => fl("GuildCount")?.getCounts?.(g)?.onlineCount ?? null, addChangeListener() { }, removeChangeListener() { } }),
        GuildMemberStore: () => ({ getMember: (g, u) => fl("GuildMembers")?.getMember?.(g, u) || null, getMembers: (g) => fl("GuildMembers")?.getMembers?.(g) || [], getMemberCount: (g) => fl("GuildMembers")?.getMemberCount?.(g) }),
        MessageStore: () => ({
            getMessages: (cid) => { const cm = fl("Messages")?.getMessages?.(cid); const arr = cm && typeof cm.toArray === "function" ? cm.toArray().map(wrapMsg) : []; return { _array: arr, toArray: () => arr, length: arr.length, get: (id) => arr.find((m) => m.id === id) }; },
            getMessage: (cid, mid) => wrapMsg(fl("Messages")?.getMessage?.(cid, mid)),
        }),
        EmojiStore: () => ({ getGuildEmoji: (g) => fl("Emoji")?.getGuildEmoji?.(g) || [], getCustomEmojiById: (id) => customEmoji(id) }),
        StickersStore: () => ({ getStickersByGuildId: (g) => (fl("Stickers")?.getGuildStickers?.(g) || []).map(wrapSticker), getStickerById: (id) => wrapSticker(fl("Stickers")?.getStickerById?.(id)), getPremiumPacks: () => [] }),
        PendingReplyStore: () => ({ getPendingReply: (cid) => {
            const R = fl("MessageReply"), r = R && R.getReplyingMessage && R.getReplyingMessage(cid); if (!r || !r.messageId) return undefined;
            let m = null; try { m = R.getReferencedMessage ? R.getReferencedMessage(cid) : null; } catch (e) { }
            return { channel: { id: cid }, message: m ? Object.assign(wrapMsg(m) || {}, { id: String(r.messageId) }) : { id: String(r.messageId) }, shouldMention: r.mentioning !== false };
        } }),
        SortedGuildStore: () => ({ getFlattenedGuildIds: () => guildOrder() }),
        GuildFolderStore: () => ({ getFlattenedGuildIds: () => guildOrder() }),
        PermissionStore: () => ({ can: (bit, o) => { try { const P = fl("Permissions"); if (!P || !o) return false; const ch = o.guild_id !== undefined || o.guildId !== undefined && o.type !== undefined;
            return !!P.can(BigInt(bit), ch ? { guildId: o.guild_id ?? o.guildId, channelId: o.id } : { guildId: o.id }); } catch (e) { return false; } } }),
    };
    function wrapSticker(s) {
        if (!s) return null;
        return { id: String(s.id), name: s.name, guild_id: s.guildId || "", format_type: s.animated ? 4 : 1, tags: [].concat(s.tags || []).join(", "), description: s.description || "", available: true };
    }
    function guildOrder() {
        const out = [], seen = new Set(), add = (id) => { if (id && !seen.has(String(id))) { seen.add(String(id)); out.push(String(id)); } };
        try { for (const it of fl("GuildList")?.getOrganizedGuildList?.() || []) { if (it && it.guild) add(it.guild.id); for (const g of (it && (it.guilds || it.guildIds)) || []) add(g && typeof g === "object" ? (g.guild ? g.guild.id : g.id) : g); } } catch (e) { }
        for (const id of fl("Guilds")?.getGuildIds?.() || []) add(id);
        return out;
    }
    function customEmoji(id) {
        const E = fl("Emoji"); if (!E || !id) return null;
        for (const gid of fl("Guilds")?.getGuildIds?.() || []) { const e = (E.getGuildEmoji?.(gid) || []).find((x) => x && String(x.id) === String(id)); if (e) return Object.assign({ guildId: gid }, e); }
        const e = E.getEmojiById?.(id); return e ? Object.assign({ guildId: e.guildId || "" }, e) : null;
    }
    let globalExpr = null;
    AG.emojiUsable = (gid) => AG.expressionUsable(gid, false);
    AG.expressionUsable = (gid, sticker) => {
        if (!gid) return true;
        const ch = fl("Channels")?.getChannel?.(routeIds().channelId), cg = ch && ch.guildId;
        if (cg && String(cg) === String(gid)) return true;
        if (!globalExpr) { const f = search((v) => typeof v === "function" && v.length === 0 && fnSrc(v).includes("feature_global_expressions") && fnSrc(v).length < 400, ["feature_global_expressions"], false); globalExpr = f || (() => false); }
        let g = false; try { g = !!globalExpr(); } catch (e) { }
        if (!g) return false; if (!cg) return true;
        try { return !!fl("Permissions")?.can?.(sticker ? 1n << 37n : 1n << 18n, { guildId: cg, channelId: ch.id }); } catch (e) { return false; }
    };
    AG.emojiURL = (id, animated, size) => media() + "/emojis/" + id + ".webp?" + (size ? "size=" + size + "&" : "") + (animated ? "animated=true" : "quality=lossless");
    AG.guildIcon = (g, size) => g && g.icon ? media() + "/icons/" + g.id + "/" + g.icon + ".webp?size=" + (size || 64) : "";
    AG.stickerURL = (id, animated, size) => media() + "/stickers/" + id + ".webp?size=" + (Number(size) >= 320 ? 320 : 160) + (animated ? "&animated=true" : "");
    AG.favoriteStickerKeys = () => { try { return [...(fl("StickerPicker")?.favoriteStickers || [])].map(String); } catch (e) { return []; } };
    AG.favoriteEmojiKeys = () => { try { return [...(fl("EmojiPicker")?.favoriteEmojis || [])].map(String); } catch (e) { return []; } };
    AG.emojiByKey = (k) => { try { return fl("Emoji")?.getEmojiByUsageKey?.(k) || null; } catch (e) { return null; } };
    AG.standardEmoji = () => { try { return (fl("Emoji")?.getAllEmojis?.() || []).filter((e) => e && !e.id && e.surrogates); } catch (e) { return []; } };
    function getStore(name) { const s = STORES[name]; return s ? s() : undefined; }

    let ReactRef = null;
    function React_() {
        if (ReactRef) return ReactRef;
        ReactRef = search((v) => v && typeof v.createElement === "function" && typeof v.useState === "function" && typeof v.Component === "function", ["useState", "createElement"], false) || null;
        return ReactRef;
    }
    const mark = (kind) => { const f = function AgMenuPart() { return null; }; f.__agMenu = kind; return f; };
    const Menu = { Item: mark("item"), Group: mark("group"), Separator: mark("separator"), CheckboxItem: mark("checkbox"), RadioItem: mark("radio"), ControlItem: mark("item"), Menu: mark("group") };
    const MENUS = [];
    let lastCtx = null;
    function classify(t) {
        if (!t || !t.closest) return null;
        const art = t.closest("[data-flx-message-id]");
        const uEl = t.closest("[data-user-id]");
        const avatar = art && t.closest('img[class*="avatar" i], [class*="Avatar" i]');
        const route = routeIds();
        const listEl = !art && (t.closest('[data-scroll-id^="channel-"]') || t.closest("[data-channel-list-focus-item], [data-dm-list-focus-item]"));
        if (listEl) { const c = listChannel(listEl); if (c && c.type !== 4) return { nav: "channel-context", props: { channel: wrapChannel(c) } }; }
        const rowEl = !art && !uEl && t.closest('[data-flx^="channel.member-list-item"], [data-flx^="app.voice-participant-item"], [data-flx^="app.grouped-voice-participant"]');
        if (rowEl) { const id = fiberUserId(rowEl); if (id) return { nav: "user-context", props: { user: wrapUser(fl("Users")?.getUser?.(id)) || { id }, guildId: route.guildId, channel: wrapChannel(fl("Channels")?.getChannel?.(route.channelId)) } }; }
        if (uEl || (art && avatar)) {
            const uid = uEl ? uEl.getAttribute("data-user-id") : art.getAttribute("data-flx-author-id");
            const hook = art && art.getAttribute("data-flx-author-webhook") === "true" && art.getAttribute("data-flx-author-id") === uid;
            let user;
            if (hook) {
                const rec = fl("Messages")?.getMessage?.(art.getAttribute("data-flx-channel-id"), art.getAttribute("data-flx-message-id"));
                const name = (rec && rec.author && rec.author.username) || art.getAttribute("data-flx-author-username") || art.getAttribute("data-flx-author-name") || "";
                user = { id: uid, username: name, globalName: art.getAttribute("data-flx-author-name") || name || null, avatar: (rec && rec.author && rec.author.avatar) || null, bot: true, webhook: true, personKey: name ? hookKey(name) : uid };
            } else user = wrapUser(fl("Users")?.getUser?.(uid)) || { id: uid };
            return { nav: "user-context", props: { user, guildId: (art && art.getAttribute("data-flx-guild-id")) || route.guildId, channel: wrapChannel(fl("Channels")?.getChannel?.(route.channelId)) } };
        }
        if (art) {
            const cid = art.getAttribute("data-flx-channel-id"), mid = art.getAttribute("data-flx-message-id");
            const raw = fl("Messages")?.getMessage?.(cid, mid);
            if (!raw) return null;
            const sel = String(window.getSelection && window.getSelection() || "");
            return { nav: "message", props: { message: wrapMsg(raw), channel: wrapChannel(fl("Channels")?.getChannel?.(cid)), target: t, textSelection: sel } };
        }
        const gEl = t.closest("[data-guild-list-focus-item][data-guild-id]");
        if (gEl) { const g = fl("Guilds")?.getGuild?.(gEl.getAttribute("data-guild-id")); return g ? { nav: "guild-context", props: { guild: g } } : null; }
        if (t.closest('[data-lexical-editor], [contenteditable="true"]')) return { nav: "textarea-context", props: { channel: wrapChannel(fl("Channels")?.getChannel?.(route.channelId)), target: t } };
        return null;
    }
    function fiberUserId(el) {
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber")); let f = k && el[k];
        for (let i = 0; i < 25 && f; i++, f = f.return) { const p = f.memoizedProps || {}; const id = (p.user && p.user.id) || p.userId || (p.participant && (p.participant.userId || p.participant.user_id)) || (p.voiceState && (p.voiceState.userId || p.voiceState.user_id)); if (id && /^\d{5,}$/.test(String(id))) return String(id); }
        return null;
    }
    function listChannel(el) {
        const C = fl("Channels"), box = el.closest('[data-scroll-id^="channel-"]');
        if (box) { const c = C?.getChannel?.(box.getAttribute("data-scroll-id").slice(8)); if (c) return c; }
        const k = Object.keys(el).find((x) => x.startsWith("__reactFiber")); let f = k && el[k];
        for (let i = 0; f && i < 8; i++, f = f.return) { const c = f.memoizedProps && f.memoizedProps.channel; if (c && typeof c.id === "string") return C?.getChannel?.(c.id) || c; }
        return null;
    }
    document.addEventListener("contextmenu", (e) => { try { lastCtx = Object.assign({ at: Date.now() }, classify(e.target) || { nav: null }); } catch (x) { lastCtx = null; } }, true);
    function closeMenus() { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }
    for (const t of ["pointerdown", "mousedown", "touchstart"]) window.addEventListener(t, (e) => { const el = e.target; if (el && el.closest && el.closest(".agfx-sub")) { e.stopImmediatePropagation(); if (t !== "touchstart") e.preventDefault(); } }, true);
    const MENU_HOOKS = [], POPOUTS = '[role="menu"][data-flx="guild.guild-header-popout.container"]';
    AG.onMenu = (fn) => { MENU_HOOKS.push(fn); return () => { const i = MENU_HOOKS.indexOf(fn); if (i >= 0) MENU_HOOKS.splice(i, 1); }; };
    const KINDS = { message: "message", user: "user-context", channel: "channel-context", guild: "guild-context", community: "guild-context", textarea: "textarea-context", thread: "thread-context", "group-dm": "gdm-context", image: "image-context" };
    function menuKind(menu, nav) {
        if (nav) return nav;
        for (const n of menu.querySelectorAll("[data-flx]")) { const m = /(?:^|\.)([a-z-]+?)-context-menu(?:\.|$)/.exec(n.getAttribute("data-flx")); if (m && m[1] !== "context") return KINDS[m[1]] || m[1] + "-menu"; }
        return "other";
    }
    function drawInto(menu, tries) {
        if (menu.__agDone || !menu.isConnected) return;
        if (!menu.querySelector('[role^="menuitem"]') && (tries || 0) < 30) { setTimeout(() => drawInto(menu, (tries || 0) + 1), 16); return; }
        const fresh = !!(lastCtx && lastCtx.nav && Date.now() - lastCtx.at <= 2500);
        menu.__agDone = true;
        const R = React_(), at = lastCtx;
        const ask = () => { const list = []; if (fresh) for (const m of MENUS) if ([].concat(m.nav).includes(at.nav)) { try { m.cb(list, at.props); } catch (e) { warn(m.id + ": right-click menu", e); } } return list; };
        const children = ask();
        if (children.length) drawGroup(menu, children, R, ask);
        if (MENU_HOOKS.length) { const kind = menuKind(menu, fresh ? lastCtx.nav : null); for (const fn of MENU_HOOKS.slice()) { try { fn({ menu, kind, props: fresh ? lastCtx.props : null, add: (kids) => drawGroup(menu, [].concat(kids || []), R) }); } catch (e) { warn("a menu step failed", e); } } }
    }
    function drawGroup(menu, children, R, ask) {
        const host = menu.querySelector('[class*="menuScrollerContent"]') || menu.querySelector('[class*="scrollerChildren"]') || menu;
        const cls = (sel, d) => String((menu.querySelector(sel) || {}).className || "").split(/\s+/).filter((x) => x && !/__(disabled|danger|checkboxItem|highlighted|open)(_|$)/i.test(x)).join(" ") || d;
        const C = { group: cls('[class*="ContextMenu.module__group"]', "agfx-mgroup"), item: cls('[role="menuitem"][class*="ContextMenu.module__item"]', "agfx-mitem"), label: cls('[class*="ContextMenu.module__itemLabel"]', "agfx-mlabel"), sep: cls('[role="separator"]', "agfx-msep") };
        const sep = document.createElement("div"); sep.setAttribute("role", "separator"); sep.className = C.sep;
        const grp = document.createElement("div"); grp.setAttribute("role", "group"); grp.className = C.group + " agfx-group";
        host.append(sep, grp);
        const flat = (list) => [].concat(...[].concat(list || []).map((c) => c && c.type && c.type.__agMenu === "group" ? flat(c.props && c.props.children) : [c])).filter(Boolean);
        if (ask) {
            const now = new Map(), learn = (list) => { for (const el of flat(list)) if (el.type && el.type.__agMenu && el.props) { if (el.props.id) now.set(String(el.props.id), el.props); if (el.props.children) learn(el.props.children); } };
            C.live = { now, drawn: new Set(), refresh() { now.clear(); learn(ask()); for (const it of [...this.drawn]) { if (it.d.isConnected) it.paint(); else this.drawn.delete(it); } } };
        }
        for (const el of flat(children)) grp.appendChild(drawItem(el, C));
        return grp;
    }
    function drawItem(el, C) {
        const kind = el && el.type && el.type.__agMenu; let p = (el && el.props) || {};
        const nowP = () => { const n = C.live && p.id && C.live.now.get(String(p.id)); if (n) p = n; return p; }; nowP();
        if (kind === "separator") { const s = document.createElement("div"); s.setAttribute("role", "separator"); s.className = C.sep; return s; }
        const d = document.createElement("div"); d.setAttribute("role", "menuitem"); d.tabIndex = -1; d.className = C.item + " agfx-mi"; if (p.id) d.dataset.agId = String(p.id);
        const lab = document.createElement("div"); lab.className = C.label; d.appendChild(lab);
        const tick = kind === "checkbox" || kind === "radio" ? document.createElement("span") : null; if (tick) { tick.className = "agfx-check"; d.appendChild(tick); d.setAttribute("role", kind === "radio" ? "menuitemradio" : "menuitemcheckbox"); }
        const paint = () => { nowP(); const s = typeof p.label === "string" ? p.label : (p.label && p.label.props && p.label.props.children) || String(p.id || ""); if (lab.textContent !== s) lab.textContent = s; if (tick) { tick.textContent = p.checked ? "✓" : ""; d.setAttribute("aria-checked", String(!!p.checked)); } };
        paint(); if (C.live) C.live.drawn.add({ d, paint });
        const kidsOf = () => [].concat(...[].concat(nowP().children || []).map((c) => (Array.isArray(c) ? c : [c]))).filter((c) => c && c.type && c.type.__agMenu);
        if (kidsOf().length) {
            const arrow = document.createElement("span"); arrow.className = "agfx-arrow"; arrow.textContent = "›"; d.appendChild(arrow);
            let sub = null, last = null, closeT = 0, openT = 0;
            const inner = () => !!sub && [...document.querySelectorAll(".agfx-sub")].some((x) => x !== sub && x.__agFrom && sub.contains(x.__agFrom));
            const within = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1; };
            const side = (ax, ay, bx, by, px, py) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
            const heading = (x, y) => {
                if (!last || !sub) return false; const r = sub.getBoundingClientRect(), ex = r.left >= last.x ? r.left : r.right;
                const s1 = side(last.x, last.y, ex, r.top - 8, x, y), s2 = side(ex, r.top - 8, ex, r.bottom + 8, x, y), s3 = side(ex, r.bottom + 8, last.x, last.y, x, y);
                return (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
            };
            const later = (ms) => { clearTimeout(closeT); closeT = setTimeout(() => (inner() ? later(150) : shut()), ms); };
            const move = (e) => {
                const x = e.clientX, y = e.clientY;
                if (within(d, x, y) || (sub && within(sub, x, y))) { clearTimeout(closeT); closeT = 0; last = { x, y }; return; }
                if (heading(x, y)) { last = { x, y }; later(450); return; }
                if (!closeT) later(150);
            };
            const open = () => {
                clearTimeout(openT); openT = 0; if (sub || !d.isConnected) return;
                const beside = d.parentElement && d.parentElement.__agOpen; if (beside && beside.d !== d) beside.shut();
                if (d.parentElement) d.parentElement.__agOpen = me;
                sub = document.createElement("div"); sub.className = "agfx-sub"; sub.setAttribute("role", "menu"); sub.__agFrom = d;
                const g = document.createElement("div"); g.className = C.group; sub.appendChild(g); for (const k of kidsOf()) g.appendChild(drawItem(k, C)); document.body.appendChild(sub);
                const r = d.getBoundingClientRect(), w = sub.offsetWidth, h = sub.offsetHeight;
                sub.style.left = Math.max(8, r.right + w + 8 < innerWidth ? r.right + 2 : r.left - w - 2) + "px"; sub.style.top = Math.max(8, Math.min(r.top - 6, innerHeight - h - 8)) + "px"; document.addEventListener("pointermove", move, true);
            };
            const shut = () => { clearTimeout(closeT); clearTimeout(openT); closeT = openT = 0; last = null; document.removeEventListener("pointermove", move, true); if (d.parentElement && d.parentElement.__agOpen === me) d.parentElement.__agOpen = null; if (sub) { sub.remove(); sub = null; } };
            const me = { d, shut, heading: (x, y) => heading(x, y) };
            d.addEventListener("mouseenter", (e) => {
                const beside = d.parentElement && d.parentElement.__agOpen;
                if (beside && beside.d !== d && beside.heading(e.clientX, e.clientY)) { clearTimeout(openT); openT = setTimeout(() => { if (d.matches(":hover")) { last = null; open(); } }, 300); return; }
                last = { x: e.clientX, y: e.clientY }; open();
            });
            d.addEventListener("mouseleave", () => { clearTimeout(openT); openT = 0; });
            d.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); open(); });
            const mo = new MutationObserver(() => { if (!d.isConnected) { shut(); mo.disconnect(); } }); mo.observe(document.body, { childList: true, subtree: true });
            return d;
        }
        if (p.disabled) d.setAttribute("aria-disabled", "true");
        if (tick && C.live) { d.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); if (nowP().disabled) return; try { const r = (p.action || p.onClick || (() => { }))(e); if (r && r.catch) r.catch((er) => toast(String(er.message || er), true)); } catch (er) { toast(String(er.message || er), true); } C.live.refresh(); }); return d; }
        d.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); if (nowP().disabled) return; if (p.agBeforeClose) { try { p.action(e); } catch (er) { warn("menu item", er); } document.querySelectorAll(".agfx-sub").forEach((x) => x.remove()); return; } closeMenus(); document.querySelectorAll(".agfx-sub").forEach((x) => x.remove()); try { const r = (p.action || p.onClick || (() => { }))(e); if (r && r.catch) r.catch((er) => toast(String(er.message || er), true)); } catch (er) { toast(String(er.message || er), true); } });
        return d;
    }
    new MutationObserver((list) => {
        for (const m of list) for (const n of m.addedNodes) {
            if (!(n instanceof HTMLElement)) continue;
            const menu = n.matches('[role="menu"][data-context-menu-root]') ? n : n.querySelector && n.querySelector('[role="menu"][data-context-menu-root]');
            if (menu) setTimeout(() => drawInto(menu), 0);
            const pop = n.matches(POPOUTS) ? n : n.querySelector && n.querySelector(POPOUTS);
            if (pop && !pop.__agDone && MENU_HOOKS.length) setTimeout(() => { if (pop.__agDone) return; pop.__agDone = true; for (const fn of MENU_HOOKS.slice()) { try { fn({ menu: pop, kind: "guild-header-popout", props: null, add: null }); } catch (e) { warn("a menu step failed", e); } } }, 0);
        }
    }).observe(document.documentElement, { childList: true, subtree: true });

    const AREA = '[class*="ChannelChatLayout.module__textareaArea"]';
    function boxes() { for (const q of ['[data-flx*="textarea"] [contenteditable="true"]', '[class*="LexicalMessageComposer"][contenteditable="true"]', 'main [contenteditable="true"]']) { const l = [...document.querySelectorAll(q)]; if (l.length) return l; } return []; }
    let lastBox = null;
    function composer() { const l = boxes(); return l.includes(lastBox) ? lastBox : l[0] || null; }
    document.addEventListener("focusin", (e) => { const ed = e.target instanceof Element && e.target.closest('[contenteditable="true"]'); if (ed && ed.closest(AREA) && boxes().includes(ed)) lastBox = ed; }, true);
    document.addEventListener("pointerdown", (e) => { const b = e.target instanceof Element && e.target.closest("button, [role=button], .agcb"), a = b && b.closest(AREA), l = a ? boxes() : []; if (l.length < 2) return; const ed = l.find((x) => a.contains(x)); if (ed && ed !== document.activeElement) ed.focus(); }, true);
    function insertText(text) {
        const ed = composer(); if (!ed) throw new Error("Open a channel first.");
        ed.focus(); const sel = window.getSelection(); if (sel && !ed.contains(sel.anchorNode)) { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
        if (String(text).length < 1000) {
            const dt = new DataTransfer(); dt.setData("text/plain", String(text));
            const ev = new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true });
            ed.dispatchEvent(ev); if (ev.defaultPrevented) return;
        }
        document.execCommand("insertText", false, String(text));
    }
    function attachFiles(files) {
        const ed = composer(); if (!ed) throw new Error("Open a channel first.");
        const dt = new DataTransfer(); for (const f of files) dt.items.add(f);
        ed.focus(); ed.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
    }
    AG.composer = composer; AG.insertText = insertText; AG.attachFiles = attachFiles;
    const MD_ESC = /\\([\\`*_{}\[\]()#+\-.!|~>:<])/g;
    const mdClean = (t) => String(t).replace(MD_ESC, "$1").replace(/\\(?=\s|$)/g, "");
    const mdGo = (href) => {
        let u; try { u = new URL(href, location.href); } catch (e) { return false; }
        if (u.origin !== location.origin && !/^https?:$/.test(u.protocol)) return false;
        if (u.origin === location.origin) {
            const path = u.pathname + u.search + u.hash, r = find((v) => typeof v?.transitionTo === "function" && typeof v?.replaceWith === "function");
            if (r) r.transitionTo(path); else { history.pushState(null, "", path); dispatchEvent(new PopStateEvent("popstate", { state: null })); }
            return true;
        }
        window.open(u.href, "_blank", "noopener"); return true;
    };
    function mdInline(par, src) {
        const t = String(src);
        const RE = /`([^`\n]+)`|\[([^\]\n]+)\]\(<?([^)\s>]+)>?\)|\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\|\|(.+?)\|\||(?<![\w*])\*(?!\s)([^*\n]+?)\*(?![\w*])|(https?:\/\/[^\s<>()]+[^\s<>().,!?:;'"])/g;
        let at = 0, m;
        const txt = (x) => { if (x) par.appendChild(document.createTextNode(mdClean(x))); };
        while ((m = RE.exec(t))) {
            txt(t.slice(at, m.index)); at = RE.lastIndex;
            let e;
            if (m[1] != null) { e = document.createElement("code"); e.textContent = m[1]; }
            else if (m[2] != null || m[9] != null) {
                const href = m[3] || m[9], label = m[2] != null ? m[2] : m[9];
                let ok = false; try { const u = new URL(href, location.href); ok = u.origin === location.origin || /^https?:$/.test(u.protocol); } catch (x) { }
                if (!ok) { txt(m[0]); continue; }
                e = document.createElement("a"); e.href = href; e.rel = "noopener"; e.title = href;
                if (/^\s*(↑\s*)?jump\b/i.test(label)) { e.className = "agfx-md-jump"; e.textContent = "↑ Jump"; }
                else if (m[2] == null || /https?:\/\//.test(label)) e.textContent = mdClean(label);
                else mdInline(e, label);
                e.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); mdGo(href); };
            }
            else if (m[4] != null) { e = document.createElement("strong"); mdInline(e, m[4]); }
            else if (m[5] != null) { e = document.createElement("u"); mdInline(e, m[5]); }
            else if (m[6] != null) { e = document.createElement("s"); mdInline(e, m[6]); }
            else if (m[7] != null) { e = document.createElement("span"); e.className = "agfx-md-spoil"; e.title = "Spoiler: click to show"; mdInline(e, m[7]); e.onclick = () => e.classList.add("on"); }
            else { e = document.createElement("em"); mdInline(e, m[8]); }
            par.appendChild(e);
        }
        txt(t.slice(at));
    }
    function mdBlocks(root, src) {
        const lines = String(src).replace(/\r/g, "").split("\n");
        let sect = root, list = null, para = null, first = true, gap = false;
        const lab = (line) => { const m = /^\s*\*\*([^*]{1,40}?):?\*\*:?\s*(.*)$/.exec(line) || /^\s*#{1,3}\s+(.{1,40}?):?\s*$/.exec(line); return m ? { name: m[1].replace(/[:\s]+$/, ""), rest: m[2] || "" } : null; };
        const box = (cls) => { const d = document.createElement("div"); d.className = cls; root.appendChild(d); return d; };
        for (const raw of lines) {
            const line = raw.replace(/\s+$/, "");
            if (!line.trim()) { list = null; para = null; gap = true; if (sect.classList && sect.classList.contains("agfx-md-gist")) sect = root; continue; }
            if (gap && sect !== root && !/^\s*(?:[-*•]|\d+[.)])\s/.test(line)) sect = root;
            gap = false;
            const ch = first && /^\*\*(.+?)\*\*\s*(.*)$/.exec(line);
            first = false;
            if (ch && /·|\(/.test(line)) {
                const row = box("agfx-md-lead"), tt = document.createElement("span"); tt.className = "agfx-md-lead-t"; mdInline(tt, ch[1]); row.appendChild(tt);
                const rest = ch[2].replace(/^\s*·\s*/, "");
                if (rest) { const r = document.createElement("span"); r.className = "agfx-md-lead-r"; mdInline(r, rest.replace(/\s*·\s*(?=\[)/, "  ")); row.appendChild(r); }
                sect = root; list = null; para = null; continue;
            }
            const l = lab(line), name = l && l.name.replace(/^[^\p{L}]+/u, "");
            if (l && /^(gist|tl;?\s?dr|in short|summary)$/i.test(name)) {
                const g = box("agfx-md-gist"), k = document.createElement("span"); k.className = "agfx-md-k"; k.textContent = name; g.appendChild(k);
                if (l.rest) { const v = document.createElement("span"); mdInline(v, l.rest); g.appendChild(v); }
                sect = l.rest ? root : g; list = null; para = null; continue;
            }
            if (l && /^(📌\s*)?for you\b/i.test(name)) {
                const f = box("agfx-md-you"), k = document.createElement("div"); k.className = "agfx-md-k"; k.textContent = name; f.appendChild(k);
                if (l.rest) { const v = document.createElement("div"); mdInline(v, l.rest); f.appendChild(v); }
                sect = f; list = null; para = null; continue;
            }
            const hd = /^(#{1,3})\s+(.*)$/.exec(line) || (/^\*\*[^*]+\*\*:?$/.test(line.trim()) ? [0, "###", line.trim().replace(/^\*\*|\*\*:?$/g, "")] : null);
            if (hd) { const e = document.createElement("div"); e.className = "agfx-md-h" + hd[1].length; mdInline(e, hd[2]); root.appendChild(e); sect = root; list = null; para = null; continue; }
            const li = /^(\s*)(?:[-*•]|\d+[.)])\s+(.*)$/.exec(line);
            if (li) {
                const depth = Math.min(3, Math.floor(li[1].replace(/\t/g, "  ").length / 2));
                if (!list) { list = document.createElement("ul"); list.className = "agfx-md-ul"; sect.appendChild(list); list.__d = [list]; }
                while (list.__d.length - 1 < depth) { const last = list.__d[list.__d.length - 1].lastElementChild; if (!last) break; const u = document.createElement("ul"); last.appendChild(u); list.__d.push(u); }
                while (list.__d.length - 1 > depth) list.__d.pop();
                const it = document.createElement("li"); mdInline(it, li[2]); list.__d[list.__d.length - 1].appendChild(it); para = null; continue;
            }
            list = null;
            if (/^-#\s/.test(line)) { const e = document.createElement("div"); e.className = "agfx-md-small"; mdInline(e, line.slice(3)); sect.appendChild(e); para = null; continue; }
            if (/^>\s?/.test(line)) { const e = document.createElement("div"); e.className = "agfx-md-q"; mdInline(e, line.replace(/^>\s?/, "")); sect.appendChild(e); para = null; continue; }
            if (para) para.appendChild(document.createElement("br")); else { para = document.createElement("div"); para.className = "agfx-md-p"; sect.appendChild(para); }
            mdInline(para, line);
        }
    }
    AG.markdown = (el, text) => { el.textContent = ""; mdBlocks(el, text); return el; };
    function localMessage(cid, from, text, id, parts, pager) {
        if (!text) return;
        let box = document.getElementById("agfx-local");
        if (!box) { box = document.createElement("div"); box.id = "agfx-local"; document.body.appendChild(box); }
        const fill = (body, card) => {
            const prev = card.dataset.page;
            body.textContent = "";
            (parts && parts.length ? parts : [text]).forEach((p, i) => { if (i) { const hr = document.createElement("div"); hr.className = "agfx-md-hr"; body.appendChild(hr); } const d = document.createElement("div"); d.className = "agfx-md"; try { mdBlocks(d, p); } catch (e) { warn("drawing a card", e); d.textContent = p; d.style.whiteSpace = "pre-wrap"; } body.appendChild(d); });
            const pg = card.querySelector(".agfx-pager"); if (pg) pg.remove();
            if (pager && (pager.n || pager.more)) {
                const bar = document.createElement("div"); bar.className = "agfx-pager";
                const b = (label, title, to, off) => { const x = document.createElement("button"); x.type = "button"; x.textContent = label; x.title = title; x.disabled = off; x.onclick = (e) => { e.stopPropagation(); pager.go(to); }; bar.appendChild(x); };
                if (pager.n > 1) { b("⏮", "First chunk", 0, pager.index <= 0); b("◀", "Previous chunk", pager.index - 1, pager.index <= 0);
                const n = document.createElement("span"); n.textContent = "Chunk " + (pager.index + 1) + " / " + pager.total + (pager.done ? "" : " (" + pager.n + " ready)"); bar.appendChild(n);
                b("▶", "Next chunk", pager.index + 1, pager.index >= pager.n - 1); b("⏭", "Last chunk", pager.n - 1, pager.index >= pager.n - 1); }
                if (pager.more) { const m = document.createElement("button"); m.type = "button"; m.className = "agfx-more"; m.textContent = "Continue"; m.title = "Goes on from the chunk that failed"; m.onclick = (e) => { e.stopPropagation(); pager.more(); }; bar.appendChild(m); }
                card.appendChild(bar);
            }
            card.dataset.page = pager ? String(pager.index) : "";
            if (prev != null && prev !== card.dataset.page) card.scrollTop = 0;
        };
        const old = id && [...box.children].find((c) => c.dataset.id === String(id));
        if (old) { fill(old.querySelector(".agfx-card-b"), old); return; }
        const card = document.createElement("div"); card.className = "agfx-card"; if (id) card.dataset.id = String(id);
        const h = document.createElement("div"); h.className = "agfx-card-h"; const b = document.createElement("b"); b.textContent = from || "aGolden"; const sm = document.createElement("small"); sm.textContent = "Only you can see this";
        const x = document.createElement("button"); x.textContent = "✕"; x.title = "Dismiss"; x.onclick = () => { card.remove(); place(); };
        h.append(b, sm, x); const body = document.createElement("div"); body.className = "agfx-card-b"; card.append(h, body); fill(body, card); box.appendChild(card);
        while (box.children.length > 4) box.firstChild.remove();
        const place = () => { const c = composer(); const r = c && c.closest('[class*="ChannelChatLayout.module__textareaArea"], section') ? c.closest('[class*="ChannelChatLayout.module__textareaArea"], section').getBoundingClientRect() : null; box.style.left = (r ? r.left : 16) + "px"; box.style.width = (r ? r.width : Math.min(700, innerWidth - 32)) + "px"; box.style.bottom = (r ? innerHeight - r.top + 8 : 90) + "px"; box.style.display = box.children.length ? "" : "none"; };
        place();
    }
    AG.localMessage = localMessage;
    const listeners = new Map();
    const Dispatcher = {
        subscribe(type, fn) { if (!listeners.has(type)) listeners.set(type, new Set()); listeners.get(type).add(fn); },
        unsubscribe(type, fn) { listeners.get(type)?.delete(fn); },
        isDispatching: () => false,
        dispatch(a) {
            if (!a || !a.type) return Promise.resolve();
            if ((a.type === "MESSAGE_CREATE" || a.type === "MESSAGE_UPDATE") && a.message && (a.message.flags & 64 || (a.message.author && a.message.author.id === "1"))) {
                const flat = (cs) => [].concat(...(cs || []).map((c) => (c && c.type === 10 && c.content ? [c.content] : flat(c && c.components))));
                const parts = a.message.content ? [a.message.content] : flat(a.message.components), text = parts.join("\n\n");
                localMessage(a.channelId || a.message.channel_id, a.message.author && (a.message.author.global_name || a.message.author.username), text, a.message.id, parts, a.message.agPager);
                return Promise.resolve();
            }
            if (a.type === "DELETE_PENDING_REPLY" && a.channelId) { try { fl("MessageReply")?.stopReply?.(String(a.channelId)); } catch (e) { warn("closing the reply bar", e); } }
            for (const fn of listeners.get(a.type) || []) { try { fn(a); } catch (e) { warn("listener", e); } }
            return Promise.resolve();
        },
    };
    let gwSock = null;
    const onGw = (ev) => { const t = ev && (ev.type || ev.t); if (!t || !listeners.has(t)) return; const d = ev.data || ev.d || {}; const a = Object.assign({ type: t }, d);
        if (d && d.channel_id && !a.channelId) a.channelId = d.channel_id; if (/^MESSAGE_(CREATE|UPDATE)$/.test(t) && !a.message) a.message = d;
        for (const fn of listeners.get(t)) { try { fn(a); } catch (x) { warn("listener", x); } } };
    setInterval(() => { try { const p = fl("GatewayPool"); const s = p && p.foregroundConnection && p.foregroundConnection.socket; if (s && s !== gwSock && typeof s.on === "function") { if (gwSock && gwSock.off) gwSock.off("dispatch", onGw); gwSock = s; s.on("dispatch", onGw); } } catch (e) { } }, 3000);
    const BEFORE = new Map();
    let gwReg = null;
    const gwSet = (reg, type) => {
        const cur = reg.get(type); if (typeof cur !== "function" || cur.__agBefore) return;
        const w = function (d, c) {
            for (const fn of (BEFORE.get(type) || []).slice()) { let r; try { r = fn(d); } catch (e) { warn("before " + type, e); } if (r === false) return; }
            return cur.call(this, d, c);
        };
        w.__agBefore = cur; reg.set(type, w);
    };
    const gwFit = () => {
        try {
            const reg = fl("GatewayPool")?.foregroundConnection?.dispatchProcessor?.handlerRegistry; if (!(reg instanceof Map)) return false;
            if (reg !== gwReg) gwReg = reg;
            for (const t of BEFORE.keys()) gwSet(reg, t);
            return true;
        } catch (e) { return false; }
    };
    AG.beforeGateway = (type, fn) => {
        if (!BEFORE.has(type)) BEFORE.set(type, []);
        BEFORE.get(type).push(fn); gwFit();
        return () => {
            const l = BEFORE.get(type) || [], i = l.indexOf(fn); if (i >= 0) l.splice(i, 1);
            if (!l.length) { BEFORE.delete(type); const w = gwReg && gwReg.get(type); if (w && w.__agBefore) gwReg.set(type, w.__agBefore); }
        };
    };
    AG.gatewayReady = () => gwFit();
    setInterval(() => { if (BEFORE.size) gwFit(); }, 3000);
    window.addEventListener("agfx-gw", (e) => { const d = e.detail; if (d && d.t) for (const fn of listeners.get(d.t) || []) { try { fn(Object.assign({ type: d.t }, d.d)); } catch (x) { } } });
    const ComponentDispatch = {
        emitter: {},
        dispatchToLastSubscribed(type, a) { if (type === "INSERT_TEXT") insertText((a && (a.plainText || a.rawText)) || ""); },
        dispatch(type, a) { this.dispatchToLastSubscribed(type, a); },
    };
    const qs = (q) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries(q || {})) if (v != null) p.set(k, String(v)); const t = p.toString(); return t ? "?" + t : ""; };
    const restCall = (method) => async (o) => { o = typeof o === "string" ? { url: o } : (o || {}); try { const body = await rest(method, "/v1" + o.url + qs(o.query), o.body); return { ok: true, status: 200, body }; } catch (e) { const er = new Error(e.message); er.body = { message: e.message }; er.status = e.status; throw er; } };
    const HTTP = { get: restCall("GET"), post: restCall("POST"), put: restCall("PUT"), patch: restCall("PATCH"), del: restCall("DELETE") };
    const MessageActions = {
        sendMessage(cid, m, _x, o) {
            o = o || {}; const body = { content: (m && m.content) || "", nonce: String(Date.now()) + String(Math.floor(Math.random() * 1000)).padStart(3, "0") };
            if (o.messageReference) body.message_reference = o.messageReference;
            if (o.allowedMentions) body.allowed_mentions = o.allowedMentions;
            if (Array.isArray(o.stickerIds) && o.stickerIds.length) body.sticker_ids = o.stickerIds;
            return rest("POST", "/v1/channels/" + cid + "/messages", body).catch((e) => { toast(e.status === 404 ? "Fluxer can't send it here. Open a post or a channel first." : "Fluxer didn't send it: " + (e.message || e), true); throw e; });
        },
        editMessage() { return Promise.reject(new Error("not in Fluxer")); },
    };
    function SHIM_OBJECTS() { return [Dispatcher, ComponentDispatch, HTTP, MessageActions]; }
    SHIMS.set("code:INSTANT_UPLOAD,requireConfirm", () => (files) => attachFiles([].concat(files).map((f) => (f && f.file) || f)));
    SHIMS.set("props:addFiles,clearAll", () => ({ addFiles: ({ files }) => attachFiles((files || []).map((f) => f.file || f)), clearAll() { } }));
    SHIMS.set("props:getUser,fetchCurrentUser", () => ({ getUser: async (id) => wrapUser(fl("Users")?.getUser?.(id)) || wrapUser(await rest("GET", "/v1/users/" + id).catch(() => null)) }));

    function token() { const s = fl("Session"); const t = s && s.token; return typeof t === "string" && t ? t : null; }
    AG.token = token;
    async function rest(method, path, body, extra) {
        const t = token(); const h = {}; if (t) h.Authorization = t;
        const init = { method, headers: h, credentials: "include" };
        if (body instanceof Blob) { h["Content-Type"] = body.type || "application/octet-stream"; Object.assign(h, extra || {}); init.body = body; }
        else if (body instanceof FormData) init.body = body; else if (body !== undefined) { h["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
        const r = await fetch(api() + path, init);
        if (!r.ok) { const e = new Error("Fluxer answered " + r.status); e.status = r.status; throw e; }
        return r.status === 204 ? null : r.json();
    }
    AG.rest = rest;
    const SENDERS = [], EDITORS = [];
    const adder = (list) => (fn) => { list.push(fn); return () => { const i = list.indexOf(fn); if (i >= 0) list.splice(i, 1); }; };
    AG.onSend = adder(SENDERS); AG.onEdit = adder(EDITORS);
    const BLOCKERS = []; AG.onBlock = adder(BLOCKERS);
    const blocked = (x) => { const [M, u] = x.__agReq || []; return !!M && BLOCKERS.some((fn) => { try { return fn(M, u) === true; } catch (e) { return false; } }); };
    function answerDone(x) {
        setTimeout(() => {
            for (const [k, v] of [["readyState", 4], ["status", 204], ["statusText", "No Content"], ["responseText", ""], ["response", ""]]) { try { Object.defineProperty(x, k, { value: v, configurable: true }); } catch (e) { } }
            for (const t of ["readystatechange", "load", "loadend"]) { try { x.dispatchEvent(new Event(t)); } catch (e) { } }
        }, 0);
    }
    (function () {
        const X = XMLHttpRequest.prototype, open = X.open, send = X.send;
        X.open = function (method, url) { try { const M = String(method).toUpperCase(), u = String(url); this.__agReq = [M, u]; this.__agSend = M === "POST" ? /\/channels\/(\d+)\/messages(?:\?|$)/.exec(u) : null; this.__agEdit = M === "PATCH" ? /\/channels\/(\d+)\/messages\/\d+(?:\?|$)/.exec(u) : null; } catch (e) { } return open.apply(this, arguments); };
        X.send = function (body) {
            if (BLOCKERS.length && blocked(this)) return answerDone(this);
            const m = this.__agSend || this.__agEdit, steps = this.__agSend ? SENDERS : EDITORS; if (!m || !steps.length) return send.apply(this, arguments);
            const form = typeof FormData !== "undefined" && body instanceof FormData; let json = null;
            try { json = JSON.parse(form ? body.get("payload_json") : body); } catch (e) { }
            if (!json || typeof json.content !== "string" || !json.content.trim()) return send.apply(this, arguments);
            const xhr = this, was = json.content;
            (async () => { for (const fn of steps.slice()) { try { await fn(m[1], json); } catch (e) { warn("a plugin's send step failed", e); } } })().then(() => {
                let out = body;
                if (json.content !== was) { if (form) body.set("payload_json", JSON.stringify(json)); else out = JSON.stringify(json); }
                try { send.call(xhr, out); } catch (e) { warn("the message couldn't be sent after the plugins' step", e); }
            });
        };
    })();

    function toast(msg, bad) {
        let box = document.getElementById("agfx-toasts"); if (!box) { box = document.createElement("div"); box.id = "agfx-toasts"; (document.body || document.documentElement).appendChild(box); }
        if (bad && [...box.children].some((x) => x.textContent === String(msg) && !x.classList.contains("out"))) return;
        const t = document.createElement("div"); t.className = "agfx-toast" + (bad ? " bad" : ""); t.textContent = String(msg); box.appendChild(t);
        setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 400); }, bad ? 6000 : 3500);
    }
    AG.toast = toast;
    let seq = 0; const pending = new Map();
    window.addEventListener("message", (e) => {
        if (e.source !== window || !e.data || e.data.__agfx !== "res") return;
        const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id);
        if (e.data.error) p.rej(new Error(e.data.error)); else p.res(e.data.value);
    });
    function bridge(kind, payload) {
        return new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); window.postMessage({ __agfx: "req", id, kind, payload }, location.origin); setTimeout(() => { if (pending.has(id)) { pending.delete(id); rej(new Error("aGolden for Fluxer's extension didn't answer")); } }, kind === "native" ? 180000 : 15000); });
    }
    AG.bridge = bridge;

    AG.indexedDB = (() => {
        const dbs = new Map();
        const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
        const req = () => ({ result: undefined, error: null, onsuccess: null, onerror: null, onupgradeneeded: null, onblocked: null });
        const fire = (r, ev) => { try { if (typeof r[ev] === "function") r[ev]({ target: r }); } catch (e) { warn("indexedDB " + ev, e); } };
        const later = (fn) => setTimeout(() => setTimeout(fn));
        function makeDb(name, saved) {
            const stores = new Map(Object.entries((saved && saved.stores) || {}).map(([s, pairs]) => [s, new Map(pairs)]));
            let version = (saved && saved.version) || 0, t = 0;
            const write = () => {
                t = 0; const out = { version, stores: {} }; for (const [s, m] of stores) out.stores[s] = [...m];
                if (AG.holding) return;
                bridge("native", { id: "agfx-db", fn: "write", args: [name, JSON.stringify(out)] }).catch((e) => warn(name + ": not saved", e));
            };
            const changed = () => { if (!t) t = setTimeout(write, 1000); };
            const db = {
                name,
                get version() { return version; },
                get objectStoreNames() { const k = [...stores.keys()]; return { contains: (s) => stores.has(s), length: k.length, item: (i) => k[i] ?? null, [Symbol.iterator]: () => k[Symbol.iterator]() }; },
                createObjectStore(s) { if (!stores.has(s)) { stores.set(s, new Map()); changed(); } return null; },
                deleteObjectStore(s) { if (stores.delete(s)) changed(); },
                close() { },
                _upgrade(v) { version = v; changed(); },
                _flush() { if (t) { clearTimeout(t); write(); } },
                transaction(list, mode) {
                    const want = [].concat(list);
                    for (const s of want) if (!stores.has(s)) throw new DOMException("No object store " + s, "NotFoundError");
                    const tr = { mode: mode || "readonly", error: null, oncomplete: null, onerror: null, onabort: null };
                    let dirty = false;
                    const ask = (fn) => { const r = req(); try { r.result = fn(); } catch (e) { r.error = e; } setTimeout(() => fire(r, r.error ? "onerror" : "onsuccess")); return r; };
                    tr.objectStore = (s) => {
                        if (!want.includes(s)) throw new DOMException("Not in this transaction: " + s, "NotFoundError");
                        const m = stores.get(s);
                        const w = () => { if (tr.mode !== "readwrite") throw new DOMException("Read-only transaction", "ReadOnlyError"); dirty = true; };
                        return {
                            get: (k) => ask(() => clone(m.get(k))),
                            getAll: () => ask(() => [...m.values()].map(clone)),
                            getAllKeys: () => ask(() => [...m.keys()]),
                            count: () => ask(() => m.size),
                            put: (v, k) => ask(() => { w(); m.set(k, clone(v)); return k; }),
                            add: (v, k) => ask(() => { w(); if (m.has(k)) throw new DOMException("Key exists", "ConstraintError"); m.set(k, clone(v)); return k; }),
                            delete: (k) => ask(() => { w(); m.delete(k); }),
                            clear: () => ask(() => { w(); m.clear(); }),
                        };
                    };
                    later(() => { if (dirty) changed(); fire(tr, "oncomplete"); });
                    return tr;
                },
            };
            return db;
        }
        window.addEventListener("pagehide", () => { for (const p of dbs.values()) p.then((d) => d._flush(), () => { }); });
        return {
            open(name, ver) {
                const r = req(); name = String(name);
                if (!/^[a-z0-9-]{1,40}$/.test(name)) { r.error = new DOMException("Bad database name", "UnknownError"); setTimeout(() => fire(r, "onerror")); return r; }
                if (!dbs.has(name)) dbs.set(name, bridge("native", { id: "agfx-db", fn: "read", args: [name] }).then((txt) => makeDb(name, txt ? JSON.parse(txt) : null)));
                dbs.get(name).then((d) => {
                    r.result = d; const v = Math.max(1, ver | 0);
                    if (v > d.version) { d._upgrade(v); fire(r, "onupgradeneeded"); }
                    fire(r, "onsuccess");
                }, (e) => { dbs.delete(name); r.error = e; fire(r, "onerror"); });
                return r;
            },
            async databases() { return [...dbs.keys()].map((name) => ({ name })); },
        };
    })();
    let SET = {};
    const saveT = {};
    function settingsFor(id, schema) {
        const mine = () => (SET[id] = SET[id] || {});
        const def = (k) => schema && schema[k] && "default" in schema[k] ? schema[k].default : undefined;
        return {
            get(k) { const v = mine()[k]; return v === undefined ? def(k) : v; },
            set(k, v) { mine()[k] = v; clearTimeout(saveT[id]); saveT[id] = setTimeout(() => AG.holding ? null : bridge("set", { id, data: mine() }).catch((e) => warn("settings not saved", e)), 300); try { window.dispatchEvent(new CustomEvent("agfx-settings", { detail: { id, k, v } })); } catch (e) { } },
            get store() { return Object.assign({}, mine()); },
            all() { const o = {}; for (const k of Object.keys(schema || {})) o[k] = this.get(k); return Object.assign(o, mine()); },
        };
    }
    AG.settingsFor = settingsFor;

    function hook(kind, obj, method, fn) {
        if (!obj || typeof obj[method] !== "function") return () => { };
        const orig = obj[method];
        const patched = function (...args) {
            const call = { args, thisArg: this, result: undefined, callOriginal: (...a) => orig.apply(this, a.length ? a : args) };
            if (kind === "before") { fn(call); return orig.apply(this, call.args); }
            if (kind === "instead") return fn(call);
            call.result = orig.apply(this, args); const r = fn(call); return r === undefined ? call.result : r;
        };
        patched.__agOrig = orig; obj[method] = patched;
        return () => { if (obj[method] === patched) obj[method] = orig; };
    }

    const COMMANDS = new Map();
    AG.commands = COMMANDS;
    const tools = {
        definePlugin: (p) => p, getStore, find, findAll, filters, Menu, Dispatcher, FluxDispatcher: Dispatcher, ComponentDispatch,
        get React() { return React_(); }, get ReactDOM() { return search((v) => v && typeof v.createPortal === "function" && typeof v.flushSync === "function", ["createPortal"], false); },
        Components: {}, getWreq: () => (appReady() ? getReq() || true : null), fluxer: AG,
        waitFor: (f, cb) => waitFor(f, cb),
    };
    function waitFor(filter, cb, disposers) {
        let n = 0, t = 0; const go = () => { const v = find(filter); if (v) { try { cb(v); } catch (e) { warn(e); } return; } if (++n < 60) t = setTimeout(go, 500); };
        go(); if (disposers) disposers.push(() => clearTimeout(t));
    }
    AG.api = tools;
    function requireShim(name) { if (name === "@agolden/api") return tools; throw new Error("aGolden for Fluxer: " + name + " isn't available in Fluxer"); }
    function appReady() { try { return !!(fl("Users") && fl("Users").getCurrentUser && fl("Users").getCurrentUser()); } catch (e) { return false; } }
    AG.appReady = appReady;
    AG.myId = () => { try { const u = fl("Users") && fl("Users").getCurrentUser(); return (u && u.id) || ""; } catch (e) { return ""; } };
    const newer = (a, b) => { const x = String(a || 0).split("."), y = String(b || 0).split("."); for (let i = 0; i < 4; i++) { const d = (+x[i] || 0) - (+y[i] || 0); if (d) return d > 0; } return false; };
    AG.define = function (id, manifest, factory) {
        const was = AG.defs.get(id); if (was && (OWN.has(id) || !newer(manifest && manifest.version, was.manifest.version))) return;
        if (was) stopOne(id); AG.defs.set(id, { id, manifest: manifest || {}, factory }); if (AG.started) startOne(id);
    };
    function enabledMap() { return (SET.__agfx && SET.__agfx.enabled) || {}; }
    const OWN = new Set(["chat-bar", "agolden-fluxer"]);
    AG.isEnabled = (id) => OWN.has(id) || enabledMap()[id] === true;
    AG.setEnabled = (id, on) => { const s = settingsFor("__agfx", {}); const m = Object.assign({}, enabledMap(), { [id]: !!on }); s.set("enabled", m); if (on) startOne(id); else stopOne(id); };
    function startOne(id) {
        if (AG.running.has(id) || !AG.isEnabled(id)) return;
        const d = AG.defs.get(id); if (!d) return;
        
        const disposers = [], module = { exports: {} };
        let plugin;
        try { d.factory.call(window, requireShim, module, module.exports, AG.indexedDB); plugin = module.exports && (module.exports.default || module.exports); }
        catch (e) { AG.errors.push([id, String(e && e.stack || e)]); warn(id + " couldn't load", e); return; }
        const ctx = {
            id, manifest: d.manifest,
            settings: settingsFor(id, plugin.settings || {}),
            logger: { info: (...a) => log(id + ":", ...a), log: (...a) => log(id + ":", ...a), debug: () => { }, warn: (...a) => warn(id + ":", ...a), error: (...a) => { console.error("[aGolden for Fluxer] " + id + ":", ...a);  } },
            toast: (m, o) => toast(m, o && (o.type === "failure" || o.type === "error")),
            onDispose: (fn) => { disposers.push(fn); },
            setTimeout: (fn, ms) => { const t = setTimeout(fn, ms); disposers.push(() => clearTimeout(t)); return t; },
            setInterval: (fn, ms) => { const t = setInterval(fn, ms); disposers.push(() => clearInterval(t)); return t; },
            native: { call: (fn, ...args) => bridge("native", { id, fn, args }) },
            command: (spec) => { if (!spec || !spec.name) return; COMMANDS.set(spec.name, { id, spec }); disposers.push(() => { if (COMMANDS.get(spec.name)?.id === id) COMMANDS.delete(spec.name); }); },
            contextMenu: (nav, cb) => { const m = { id, nav, cb }; MENUS.push(m); disposers.push(() => { const i = MENUS.indexOf(m); if (i >= 0) MENUS.splice(i, 1); }); },
            hook: { before: (o, m, f) => disposers.push(hook("before", o, m, f)), after: (o, m, f) => disposers.push(hook("after", o, m, f)), instead: (o, m, f) => disposers.push(hook("instead", o, m, f)) },
            hookExport: (kind, target, method, fn) => {
                if (typeof method === "function") { fn = method; method = null; }
                const obj = typeof target === "function" && !method ? null : (typeof target === "function" ? find(target) : target);
                if (!obj) { log(id + ": skipped a Fluxer-only hook" + (target && target.key ? " (" + target.key + ")" : "")); return; }
                disposers.push(hook(kind, obj, method, fn));
            },
            flux: { subscribe: (t, fn) => { Dispatcher.subscribe(t, fn); disposers.push(() => Dispatcher.unsubscribe(t, fn)); }, dispatch: (a) => Dispatcher.dispatch(a) },
            waitFor: (f, cb) => waitFor(f, cb, disposers),
        };
        AG.running.set(id, { plugin, ctx, disposers, style: null });
        if (plugin.css) { const st = document.createElement("style"); st.id = "agfx-css-" + id; st.textContent = plugin.css; document.head.appendChild(st); AG.running.get(id).style = st; }
        try { const r = plugin.start && plugin.start(ctx); if (r && r.catch) r.catch((e) => { AG.errors.push([id, String(e && e.stack || e)]); warn(id + " didn't start", e); }); }
        catch (e) { AG.errors.push([id, String(e && e.stack || e)]); warn(id + " didn't start", e); }
    }
    function stopOne(id) {
        const r = AG.running.get(id); if (!r) return; AG.running.delete(id);
        try { r.plugin.stop && r.plugin.stop(r.ctx); } catch (e) { warn(id, e); }
        for (const f of r.disposers.splice(0).reverse()) { try { f(); } catch (e) { warn(id + " clean-up", e); } }
        if (r.style) r.style.remove();
        try { window.dispatchEvent(new Event("agactions")); } catch (e) { }
    }
    AG.start = startOne; AG.stop = stopOne;
    window.AgPlugins = window.AgPlugins || { plugins: { get: (id) => ({ id, enabled: AG.running.has(id), name: AG.defs.has(id) ? AG.defs.get(id).manifest.name : id, inFluxer: AG.defs.has(id) }), list: () => [...AG.defs.keys()] }, ui: null, fluxer: true };
    AG.okMediaHost = (host) => window.__agNet.own("https://" + host + "/");
    const SITES = ["api.giphy.com","*.giphy.com","api.klipy.com","static.klipy.com","api.imgur.com","i.imgur.com","www.reddit.com","i.redd.it","preview.redd.it","external-preview.redd.it"], own = () => { const rc = fl("RuntimeConfig") || {}; return [location.origin, media(), api(), rc.staticCdnEndpoint].map((x) => { try { return new URL(x).host; } catch (e) { return ""; } }).filter(Boolean); };
    let gifsOn = false;
    const askNet = () => bridge("native", { id: "agolden-fluxer", fn: "net", args: [] }).then((o) => { gifsOn = !!(o && o.gifs); }).catch(() => { gifsOn = false; });
    const isOwn = (u) => { try { const x = new URL(String(u), location.href); return /^(data|blob):$/.test(x.protocol) || own().includes(x.host); } catch (e) { return false; } };
    const isGif = (u) => { try { const x = new URL(String(u)); return x.protocol === "https:" && SITES.some((s) => (s.startsWith("*.") ? x.hostname.endsWith(s.slice(1)) : x.hostname === s)); } catch (e) { return false; } };
    window.__agNet = Object.freeze({
        own: isOwn, ok: (u) => isOwn(u) || (gifsOn && isGif(u)),
        pic: (u) => (window.__agNet.ok(u) ? u : ""),
        fetch: (u, how) => (window.__agNet.ok(u && u.url ? u.url : u) ? fetch(u, how) : Promise.reject(new Error("that site isn't switched on (aG menu → Settings → Where it may go online)"))),
        site: (u) => { try { return new URL(String(u)).hostname.replace(/^www\./, ""); } catch (e) { return "its site"; } },
        read: async (u) => { const b = await (await window.__agNet.fetch(u, { credentials: "omit" })).blob(); return b.size > 16 * 1048576 ? "" : await new Promise((r) => { const f = new FileReader(); f.onload = () => r(String(f.result)); f.onerror = () => r(""); f.readAsDataURL(b); }); },
    });
    window.addEventListener("focus", askNet); askNet();

    async function boot() {
        try { SET = (await bridge("load", {})) || {}; AG.settingsLoaded = true; } catch (e) { warn("settings couldn't be read from the extension; using defaults", e); SET = {}; }
        let n = 0;
        const tick = () => {
            if (appReady() && document.body) {
                AG.started = true;
                
                const order = [...AG.defs.keys()].sort((a, b) => (a === "chat-bar" ? -1 : b === "chat-bar" ? 1 : 0));
                for (const id of order) startOne(id);
                log("v" + VERSION + ": " + AG.running.size + " plugins running", AG.errors.length ? AG.errors : "");

                return;
            }
            if (++n < 1200) setTimeout(tick, 250);
        };
        tick();
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true }); else boot();
})();
