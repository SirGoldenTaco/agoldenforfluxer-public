window.__agFluxer && window.__agFluxer.define("chat-summary", {"id":"chat-summary","name":"Chat Summary","version":"1.0.0","description":"Claude sums up the chat since your last message."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, find, getStore } = require("@agolden/api");

let CTX;

const PRICES = {
    "claude-haiku-5-5": { in: 0.10, out: 0.50, bigIn: 0.50, bigOut: 2.50 },
    "claude-sonnet-5-5": { in: 2, out: 10 },
    "claude-opus-5-5": { in: 4, out: 20 },
};
function costOf(model, usage) {
    if (/^local/.test(model)) return 0;
    const p = PRICES[model], u = usage || {};
    if (!p) return 0;
    const input = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    const big = p.bigIn && input > 100000;
    return (input * (big ? p.bigIn : p.in) + (u.output_tokens || 0) * (big ? p.bigOut : p.out)) / 1e6;
}
const LS = (() => { try { return window.localStorage; } catch { return null; } })();
const lsGet = (k, d) => { try { const v = LS && LS.getItem("chat-summary:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { LS && LS.setItem("chat-summary:" + k, JSON.stringify(v)); } catch { } };
function spend(usd) {
    const month = new Date().toISOString().slice(0, 7);
    lsSet("month:" + month, lsGet("month:" + month, 0) + usd);
    lsSet("sinceBalance", lsGet("sinceBalance", 0) + usd);
}
const money = v => v < 0.01 ? `$${v.toFixed(4)}` : `$${v.toFixed(2)}`;
function costLine(usd, tokens) {
    const month = lsGet("month:" + new Date().toISOString().slice(0, 7), 0);
    let line = `-# 💳 This summary ~${money(usd)} (${(tokens / 1000).toFixed(1)}K tokens) · this month ~${money(month)}`;
    const bal = Number(CTX?.settings.get("balance")) || 0;
    if (bal > 0) {
        if (lsGet("balanceSeen", null) !== bal) { lsSet("balanceSeen", bal); lsSet("sinceBalance", usd); }
        line += ` · ~${money(Math.max(0, bal - lsGet("sinceBalance", 0)))} left`;
    }
    return line;
}

const settings = {
    model: {
        type: "select", label: "Model", description: "Which AI writes the summary", default: "claude-haiku-5-5",
        options: [
            { label: "Claude Haiku 5.5 (fastest, cheapest)", value: "claude-haiku-5-5" }, 
            { label: "Claude Sonnet 5.5 (better for long or busy chats)", value: "claude-sonnet-5-5" },
            { label: "Claude Opus 5.5 (best, most expensive)", value: "claude-opus-5-5" },
        ],
    },
    maxMessages: { type: "number", label: "Max messages", description: "Most messages to read back (keeps cost down if you haven't talked in ages)", default: 1500, min: 1500, max: 3000, step: 50 },
    chunk: {
        type: "select", label: "Summarize in chunks", description: "Split long summaries into one summary per block of messages or of time (/summary chunk: overrides this)", default: "0",
        options: [
            { label: "Off (one summary)", value: "0" },
            { label: "Every 25 messages", value: "25" },
            { label: "Every 50 messages", value: "50" },
            { label: "Every 75 messages", value: "75" },
            { label: "Every 100 messages", value: "100" },
            { label: "Every 30 minutes", value: "30m" },
            { label: "Every hour", value: "1h" },
            { label: "Every 2 hours", value: "2h" },
        ],
    },
    chunkStyle: {
        type: "select", label: "Chunk summaries look like", default: "card",
        options: [
            { label: "One card with ◀ ▶ buttons (Components V2)", value: "card" },
            { label: "Separate messages", value: "messages" },
        ],
    },
    balance: {
        type: "number", label: "Credit balance ($)", min: 0, max: 100000, step: 0.01, default: 0,
        description: "Optional: your balance from platform.claude.com → Billing. aGolden Chat Summary subtracts what it spends since you set it and shows what's left (an estimate; Anthropic has no API for the real balance). 0 = don't show.",
    },
    language: { type: "string", label: "Language", description: "Language to write the summary in. Empty means English. Type auto to match the language of the chat.", default: "English", placeholder: "English" },
};

const http = () => find(v => typeof v?.get === "function" && typeof v?.del === "function"
    && typeof v?.patch === "function" && !("getXHR" in v) && !("Request" in v));

async function fetchPage(channelId, before, after) {
    const client = http();
    if (!client) throw new Error("Fluxer's HTTP client wasn't found");
    const query = { limit: 100 };
    if (before) query.before = before;
    if (after) query.after = after;
    const res = await client.get({ url: `/channels/${channelId}/messages`, query, oldFormErrors: true });
    return res?.body ?? [];
}

async function collectSinceMyLast(channelId, myId, cap) {
    const collected = [];
    let before;
    let startId;
    outer: while (collected.length < cap) {
        const page = await fetchPage(channelId, before);
        if (!page.length) break;
        for (const m of page) {
            if (m.author.id === myId && collected.some(c => c.author.id !== myId)) {
                startId = m.id;
                break outer;
            }
            collected.push(m);
            if (collected.length >= cap) break outer;
        }
        if (page.length < 100) break;
        before = page[page.length - 1].id;
    }
    return { messages: collected.reverse(), startId, capped: !startId && collected.length >= cap };
}

async function collectLastN(channelId, n) {
    const out = [];
    let before;
    while (out.length < n) {
        const page = await fetchPage(channelId, before);
        if (!page.length) break;
        out.push(...page.slice(0, n - out.length));
        if (page.length < 100) break;
        before = page[page.length - 1].id;
    }
    return out.reverse();
}

async function collectSince(channelId, since, cap) {
    const out = [];
    let before;
    outer: while (out.length < cap) {
        const page = await fetchPage(channelId, before);
        if (!page.length) break;
        for (const m of page) {
            if (Date.parse(m.timestamp) < since) break outer;
            out.push(m);
            if (out.length >= cap) break outer;
        }
        if (page.length < 100) break;
        before = page[page.length - 1].id;
    }
    return out.reverse();
}

function parseTime(input) {
    const t = String(input).trim().toLowerCase().replace(/\s+/g, "");
    if (/^\d+(\.\d+)?$/.test(t)) return Number(t) * 3600000;
    const re = /(\d+(?:\.\d+)?)(d|h|m)/g, unit = { d: 86400000, h: 3600000, m: 60000 };
    let ms = 0, used = "", m;
    while ((m = re.exec(t))) { ms += Number(m[1]) * unit[m[2]]; used += m[0]; }
    return used === t && ms > 0 ? ms : NaN;
}

function describeTime(ms) {
    const d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.round(ms % 3600000 / 60000);
    return [d && `${d} day${d > 1 ? "s" : ""}`, h && `${h} hour${h > 1 ? "s" : ""}`, m && `${m} minute${m > 1 ? "s" : ""}`].filter(Boolean).join(" ") || "0 minutes";
}

async function collectAfter(channelId, afterId, cap) {
    const out = [];
    let after = afterId;
    while (out.length < cap) {
        const page = (await fetchPage(channelId, undefined, after)).reverse();
        if (!page.length) break;
        out.push(...page.slice(0, cap - out.length));
        if (page.length < 100) break;
        after = page[page.length - 1].id;
    }
    return out;
}

const cut = (str, n) => Array.from(str || "").slice(0, n).join("");

const nameOf = m => m.member?.nick || m.author.global_name || m.author.username;

function readable(m, text) {
    if (!text) return "";
    const users = new Map((m.mentions ?? []).map(u => [u.id, u.member?.nick || u.global_name || u.username]));
    let channels;
    try { channels = getStore("ChannelStore"); } catch { }
    return text
        .replace(/<@!?(\d+)>/g, (all, id) => `@${users.get(id) ?? "someone"}`)
        .replace(/<#(\d+)>/g, (all, id) => `#${channels?.getChannel?.(id)?.name ?? "channel"}`)
        .replace(/<@&(\d+)>/g, "@role")
        .replace(/<a?:(\w+):\d+>/g, ":$1:")
        .replace(/<t:(\d+)(?::\w)?>/g, (all, t) => new Date(Number(t) * 1000).toLocaleString());
}

const isChat = m => [0, 19, 20, 23].includes(m.type);

function toTranscript(messages) {
    return messages
        .filter(isChat)
        .map(m => {
            const time = new Date(m.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
            let line = `[${time}] ${nameOf(m)}${m.author.bot && !m.webhook_id ? " (bot)" : ""}`;
            if (m.referenced_message) line += ` (replying to ${nameOf(m.referenced_message)}: "${cut(readable(m.referenced_message, m.referenced_message.content), 80)}")`;
            if (m.interaction_metadata?.user || m.interaction?.user) {
                const u = m.interaction_metadata?.user ?? m.interaction.user;
                line += ` (answering ${u.global_name || u.username}'s ${m.interaction?.name ? "/" + m.interaction.name : "command"})`;
            }
            line += `: ${readable(m, m.content)}`;
            const extras = [
                ...(m.attachments ?? []).map(a => `[attachment: ${a.filename}]`),
                ...(m.sticker_items ?? []).map(s => `[sticker: ${s.name}]`),
                ...(m.embeds ?? []).filter(e => e.title || e.description).map(e => `[embed: ${e.title ?? ""} ${cut(e.description, 200)}]`),
            ];
            if (extras.length) line += " " + extras.join(" ");
            return line;
        })
        .join("\n");
}

const parseMessageId = input => String(input).trim().match(/(\d{17,20})\/?$/)?.[1];

async function summarize(ctx, args, channel, guild, reply) {
    const apiKey = ((await ctx.native.call("hasSharedKey")) ? "@shared" : "");
    if (!apiKey) return window.__agFluxer.noKey("chat-summary");
    const cap = Math.max(1500, Math.min(ctx.settings.get("maxMessages") || 1500, 3000));
    const me = getStore("UserStore").getCurrentUser();
    const channelId = channel.id;

    let messages, scope, startId, windowStart;
    try {
        if (args.from) {
            startId = parseMessageId(args.from);
            if (!startId) return "⚠️ That doesn't look like a message link or ID.";
            messages = await collectAfter(channelId, startId, cap);
            scope = `since that message (${messages.length} messages)`;
        } else if (args.time != null && String(args.time).trim()) {
            const ms = parseTime(args.time);
            if (!(ms >= 60000) || ms > 30 * 86400000) return "⚠️ time: try something like 6h, 12h, 30m, 2d or 1h30m (a plain number means hours, up to 30 days).";
            windowStart = Date.now() - ms;
            messages = await collectSince(channelId, windowStart, cap);
            scope = `last ${describeTime(ms)} (${messages.length} messages${messages.length >= cap ? ", Max messages reached" : ""})`;
        } else if (args.count != null) {
            const n = Math.floor(Number(args.count));
            if (!(n >= 1)) return "⚠️ count: needs to be 1 or more.";
            messages = await collectLastN(channelId, Math.min(n, cap));
            scope = `last ${messages.length} messages`;
        } else {
            const r = await collectSinceMyLast(channelId, me.id, cap);
            messages = r.messages;
            startId = r.startId;
            scope = r.startId
                ? `since your last message (${messages.length} messages)`
                : r.capped
                    ? `last ${messages.length} messages (Max messages reached before your last message)`
                    : `whole channel (${messages.length} messages, you haven't posted here)`;
        }
    } catch (e) {
        ctx.logger.error("Reading messages failed", e);
        return `⚠️ Couldn't read the messages: ${String(e?.body?.message ?? e)}`;
    }

    const chat = messages.filter(isChat);
    if (!chat.length) return "Nothing new to summarize.";
    const chunkRaw = String(args.chunk ?? ctx.settings.get("chunk") ?? "0").trim().toLowerCase();
    const byTime = /[dhm]/.test(chunkRaw);
    const chunkMs = byTime ? parseTime(chunkRaw) : 0;
    const chunkSize = byTime ? 0 : (Math.floor(Number(chunkRaw)) || 0);
    if (byTime && !(chunkMs >= 5 * 60000)) return "⚠️ chunk: for time, try 15m, 30m, 1h, 2h or 6h (5 minutes at least).";
    if (!byTime && chunkSize && (chunkSize < 10 || chunkSize > 500)) return "⚠️ chunk: use a number of messages (25, 50, 75, 100) or a time (30m, 1h, 2h).";

    const language = String(ctx.settings.get("language") || "").trim() || "English";
    const system = (limit, part) => [
        "You summarize Fluxer chat logs for someone catching up on what they missed.",
        `The reader is ${me.globalName || me.username}; refer to them as "you".`,
        part ? `This is ${part} of a longer conversation; summarize only this part, without repeating earlier parts.` : "",
        "Write in Markdown: a first line that starts with **Gist:** and gives the gist, then short bullet points grouped by topic. If anything is aimed at the reader, end with a line **For you:** and bullets under it.",
        "Name who said what. Call out questions or mentions aimed at the reader, decisions, plans, times and links.",
        `Skip small talk unless it's all there is. Keep it under ${limit} characters.`,
        /^auto$/i.test(language) ? "Write in the main language of the chat." : `Write the whole summary in ${language}, headings and labels included (but keep the two labels **Gist:** and **For you:** exactly like that, in English), even when the chat is in another language. Translate what people said into ${language}; keep names and usernames as they are.`,
    ].filter(Boolean).join(" ");
    const prompt = transcript => `${args.focus ? `Focus especially on: ${args.focus}\n\n` : ""}Chat log (oldest first):\n\n${transcript}`;
    const link = id => `${location.origin}/channels/${guild?.id ?? "@me"}/${channelId}/${id}`;

    const spanMs = chat.length ? Date.parse(chat[chat.length - 1].timestamp) - (windowStart ?? Date.parse(chat[0].timestamp)) : 0;
    if (byTime ? spanMs < chunkMs : (!chunkSize || chat.length <= chunkSize)) {
        reply(`⏳ Summarizing ${scope}…`);
        const r = await ask(ctx, apiKey, system(1800), prompt(toTranscript(chat)));
        if (r.error) return r.error;
        const jump = startId ? `[↑ Jump to ${args.from ? "start message" : "your last message"}](${link(startId)})\n` : "";
        return cut(`**Summary: ${scope}**\n${jump}\n${r.text}`, 3700) + "\n\n" + costLine(r.usd, r.tokens);
    }

    const MAX_CHUNKS = 24;
    const clock = t => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    const when = m => new Date(m.timestamp).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    let blocks = [];
    if (byTime) {
        const t0 = windowStart ?? Date.parse(chat[0].timestamp);
        const map = new Map();
        for (const m of chat) {
            const i = Math.max(0, Math.floor((Date.parse(m.timestamp) - t0) / chunkMs));
            if (!map.has(i)) map.set(i, []);
            map.get(i).push(m);
        }
        blocks = [...map.keys()].sort((x, y) => x - y).map(i => ({ msgs: map.get(i), label: `${clock(t0 + i * chunkMs)} – ${clock(Math.min(Date.now(), t0 + (i + 1) * chunkMs))}` }));
    } else {
        for (let i = 0; i < chat.length; i += chunkSize) blocks.push({ msgs: chat.slice(i, i + chunkSize) });
        if (blocks.length > 1 && blocks[blocks.length - 1].msgs.length < chunkSize / 4) {
            const tail = blocks.pop(); blocks[blocks.length - 1].msgs = blocks[blocks.length - 1].msgs.concat(tail.msgs);
        }
        let n = 1;
        for (const bl of blocks) { bl.label = `messages ${n}–${n + bl.msgs.length - 1}`; n += bl.msgs.length; }
    }
    let skipped = 0;
    if (blocks.length > MAX_CHUNKS) { skipped = blocks.length - MAX_CHUNKS; blocks = blocks.slice(-MAX_CHUNKS); }
    const unit = byTime ? `of ${describeTime(chunkMs)}` : `of ${chunkSize} messages`;
    const note = skipped ? ` (the oldest ${skipped} are skipped: at most ${MAX_CHUNKS} at a time)` : "";
    const card = ctx.settings.get("chunkStyle") !== "messages" && Card.ok(channelId);
    const c = card ? Card.create(channelId, `📝 **Summary: ${scope}** · ${blocks.length} chunks ${unit}${note}`, blocks.length) : null;
    if (!card) reply(`⏳ Summarizing ${scope} in ${blocks.length} chunks ${unit}…` + note);
    let usd = 0, tokens = 0;
    const run = async (k, c) => {
        for (; k < blocks.length; k++) {
            const b = blocks[k].msgs;
            const head = byTime
                ? `**Chunk ${k + 1}/${blocks.length} · ${blocks[k].label}** · ${b.length} messages · [↑ Jump](${link(b[0].id)})`
                : `**Chunk ${k + 1}/${blocks.length} · ${blocks[k].label}** (${when(b[0])} → ${when(b[b.length - 1])}) · [↑ Jump](${link(b[0].id)})`;
            const r = await ask(ctx, apiKey, system(900, `part ${k + 1} of ${blocks.length}`), prompt(toTranscript(b)))
                .catch(e => ({ error: `⚠️ aGolden Chat Summary failed: ${e?.message ?? e}` }));
            if (r.error) {
                const at = c || (Card.ok(channelId) ? Card.create(channelId, `📝 **Summary: ${scope}** · the rest, from chunk ${k + 1}`, blocks.length - k) : null);
                if (!at) return `${head}\n${r.error}`;
                at.stop(costLine(usd, tokens), `${r.error}\nStopped at chunk ${k + 1} of ${blocks.length}. **Continue** goes on from there.`, () => run(k, at));
                return;
            }
            usd += r.usd; tokens += r.tokens;
            if (c) { c.add(`${head}\n${r.text}`); continue; }
            if (k < blocks.length - 1) reply(cut(`${head}\n${r.text}`, 3900));
            else return cut(`${head}\n${r.text}\n\n✅ Done: ${blocks.length} chunks.`, 3700) + "\n\n" + costLine(usd, tokens);
        }
        if (c) c.finish(costLine(usd, tokens));
    };
    return run(0, c);
}

const IS_COMPONENTS_V2 = 1 << 15, EPHEMERAL = 1 << 6, GOLD = 0xE3B341;
const cards = new Map();
const snowflake = () => ((BigInt(Date.now()) - 1420070400000n) << 22n | BigInt(Math.floor(Math.random() * 4096))).toString();
const Card = {
    ok(channelId) { return !!(channelId && CTX?.flux?.dispatch); },
    create(channelId, title, total) {
        const card = {
            id: snowflake(), channelId, title, total, chunks: [], index: 0, follow: true, footer: "", error: "", done: false, more: null,
            raw() {
                const body = this.chunks.length ? cut(this.chunks[this.index], 3300) : this.error ? "Nothing summarized yet." : "⏳ Reading the first chunk…";
                const status = this.error || (this.done ? `✅ Done: ${this.chunks.length} chunks` : `⏳ Working… ${this.chunks.length}/${this.total}`);
                return {
                    id: this.id, channel_id: this.channelId, type: 0, content: "", embeds: [], attachments: [], mentions: [], mention_roles: [],
                    mention_everyone: false, pinned: false, tts: false, timestamp: new Date(Number((BigInt(this.id) >> 22n) + 1420070400000n)).toISOString(),
                    edited_timestamp: null, flags: EPHEMERAL | IS_COMPONENTS_V2, state: "SENT",
                    agPager: this.chunks.length > 1 || this.more ? { index: this.index, n: this.chunks.length, total: this.total, done: this.done, go: (i) => this.go(i), more: this.more ? () => this.goOn() : null } : null,
                    author: { id: "1", username: "aGolden Chat Summary", global_name: "aGolden Chat Summary", discriminator: "0000", avatar: null, bot: true },
                    components: [{ type: 17, accent_color: GOLD, components: [
                        { type: 10, content: this.title },
                        { type: 14, divider: true, spacing: 1 },
                        { type: 10, content: body },
                        { type: 14, divider: true, spacing: 1 },
                        { type: 10, content: status + (this.footer ? "\n" + this.footer : "") },
                    ] }],
                };
            },
            push(create) { CTX.flux.dispatch(create ? { type: "MESSAGE_CREATE", channelId: this.channelId, message: this.raw(), optimistic: false, isPushNotification: false } : { type: "MESSAGE_UPDATE", message: this.raw() }); },
            add(text) { this.chunks.push(text); if (this.follow) this.index = this.chunks.length - 1; this.push(false); },
            go(i) { this.index = Math.max(0, Math.min(this.chunks.length - 1, i)); this.follow = this.index === this.chunks.length - 1; this.push(false); },
            finish(footer) { this.footer = footer; this.error = ""; this.more = null; this.done = true; this.push(false); },
            stop(footer, error, more) { this.footer = footer; this.error = error; this.more = more; this.done = true; this.push(false); },
            goOn() {
                const more = this.more; if (!more) return;
                this.more = null; this.error = ""; this.done = false; this.push(false);
                more();
            },
        };
        cards.set(card.id, card);
        card.push(true);
        return card;
    },
};

function Pager({ card }) {
    const { React } = require("@agolden/api");
    const h = React.createElement;
    const n = card.chunks.length;
    const btn = (label, title, to, off) => h("button", {
        type: "button", title, disabled: off,
        onClick: e => { e.stopPropagation(); card.go(to); },
        style: { minWidth: 34, height: 30, padding: "0 10px", borderRadius: 4, border: "1px solid rgba(227,179,65,.55)", background: off ? "transparent" : "rgba(227,179,65,.12)",
            color: off ? "var(--text-muted, #80848e)" : "#e3b341", fontWeight: 700, fontSize: 14, cursor: off ? "default" : "pointer", opacity: off ? 0.45 : 1 },
    }, label);
    return h("div", { style: { display: "flex", alignItems: "center", gap: 6, marginTop: 6, userSelect: "none" } },
        btn("⏮", "First chunk", 0, card.index <= 0),
        btn("◀", "Previous chunk", card.index - 1, card.index <= 0),
        h("span", { style: { minWidth: 120, textAlign: "center", color: "var(--header-primary, #f2f3f5)", fontWeight: 600, fontSize: 14 } },
            n ? `Chunk ${card.index + 1} / ${card.total}${card.done ? "" : ` (${n} ready)`}` : card.more ? "Stopped" : "Starting…"),
        btn("▶", "Next chunk", card.index + 1, card.index >= n - 1),
        btn("⏭", "Last chunk", n - 1, card.index >= n - 1),
        card.more && h("button", {
            type: "button", title: "Goes on from the chunk that failed",
            onClick: e => { e.stopPropagation(); card.goOn(); },
            style: { height: 30, padding: "0 14px", marginLeft: 6, borderRadius: 4, border: "1px solid #e3b341", background: "#e3b341", color: "#14161a", fontWeight: 700, fontSize: 14, cursor: "pointer" },
        }, "Continue"));
}

async function ask(ctx, apiKey, system, prompt) {
    const { status, data } = await ctx.native.call("ask", apiKey, ctx.settings.get("model"), system, prompt);
    if (status !== 200) {
        let msg = data;
        try { msg = JSON.parse(data).error?.message ?? data; } catch { }
        const hint = status === 401 ? "\nYour API key looks wrong; check it in the plugin settings." : "";
        return { error: `⚠️ aGolden Chat Summary failed (${status === -1 ? "network error" : `error ${status}`}): ${msg}${hint}` };
    }
    let body;
    try { body = JSON.parse(data); } catch { return { error: "⚠️ aGolden Chat Summary got a reply it couldn't read from the Claude API. Try again in a moment." }; }
    let text = (body.content ?? []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    if (!text) {
        const kinds = (body.content ?? []).map(b => b.type).join(", ") || "none";
        ctx.logger.warn("Empty reply from Claude", body);
        text = body.stop_reason === "refusal"
            ? "⚠️ Claude declined to summarize this chat. Try a smaller range with count: or from:."
            : `⚠️ Claude sent back no text (stop reason: ${body.stop_reason ?? "unknown"}, blocks: ${kinds}). Send a screenshot of this to get it fixed.`;
    }
    const usd = costOf(PRICES[body.model] || /^local/.test(body.model || "") ? body.model : ctx.settings.get("model"), body.usage), tok = (body.usage?.input_tokens || 0) + (body.usage?.output_tokens || 0);
    spend(usd);
    return { text, usd, tokens: tok };
}

module.exports = definePlugin({
    settings,
    start(ctx) { return agWait("chat-summary", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["chat-summary"] = { name: "aGolden Chat Summary", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["chat-summary"]; });
    const agCommand = (spec) => { ctx.command(spec); try { window.agActions = window.agActions || {}; const a = window.agActions["chat-summary"] = window.agActions["chat-summary"] || { name: "aGolden Chat Summary" }; a.name = a.name || "aGolden Chat Summary"; a.commands = (a.commands || []).filter((c) => c.name !== spec.name).concat([spec]); window.dispatchEvent(new Event("agactions")); } catch (e) { } };
    ctx.onDispose(() => { try { if (window.agActions && window.agActions["chat-summary"]) { delete window.agActions["chat-summary"].commands; if (Object.keys(window.agActions["chat-summary"]).length <= 1) delete window.agActions["chat-summary"]; window.dispatchEvent(new Event("agactions")); } } catch (e) { } });
        CTX = ctx;
        try {
            const { filters, React } = require("@agolden/api");
            ctx.hookExport("after", filters.byCode("channelMessageProps:{message:", "isAutomodBlockedMessage:"), ({ args, result }) => {
                const card = cards.get(args?.[0]?.channelMessageProps?.message?.id);
                if (!card || args[0].isMessageSnapshot) return;
                return React.createElement(React.Fragment, null, result, React.createElement(Pager, { key: "chat-summary-pager", card }));
            });
        } catch (e) { ctx.logger.warn("Pager hook unavailable", e); }
        agCommand({
            name: "summary",
            description: "Summarize what you missed since your last message (only you see it)",
            options: [
                { name: "count", description: "Summarize the last N messages instead", type: "integer" },
                { name: "time", description: "Summarize a time span instead: 6h, 12h, 30m, 2d, 1h30m (a plain number = hours)", type: "string" },
                { name: "from", description: "Start from this message instead (paste a message link or ID)", type: "string" },
                { name: "chunk", description: "Chunks of messages (25, 50, 100) or of time (30m, 1h, 2h); 0 = one summary", type: "string" },
                { name: "focus", description: "Anything to focus on, e.g. \"plans for Saturday\"", type: "string" },
            ],
            async execute(args, { channel, guild, reply }) {
                return { ephemeral: await summarize(ctx, args, channel, guild, reply) };
            },
        });
        try {
            let busy = false;
            ctx.contextMenu("message", (children, props) => {
                const m = props && props.message; if (!m || !m.id || !m.channel_id || !/^\d+$/.test(String(m.id))) return;
                const { React, Menu } = require("@agolden/api"); if (!Menu) return;
                children.push(React.createElement(Menu.Group, { key: "agcs-from" }, React.createElement(Menu.Item, { id: "agcs-from-here", label: "📝 Summarize from here to now", action: () => setTimeout(async () => {
                    if (busy) { ctx.toast("A summary is already being made."); return; }
                    busy = true;
                    const channel = getStore("ChannelStore")?.getChannel?.(m.channel_id) || { id: m.channel_id }, guild = channel.guild_id ? getStore("GuildStore")?.getGuild?.(channel.guild_id) : null;
                    let noteId = null;
                    const raw = (id, text) => ({ id, channel_id: m.channel_id, type: 0, content: text, embeds: [], attachments: [], mentions: [], mention_roles: [], mention_everyone: false, pinned: false, tts: false,
                        timestamp: new Date(Number((BigInt(id) >> 22n) + 1420070400000n)).toISOString(), edited_timestamp: null, flags: EPHEMERAL, state: "SENT",
                        author: { id: "1", username: "aGolden Chat Summary", global_name: "aGolden Chat Summary", discriminator: "0000", avatar: null, bot: true } });
                    const say = (text) => {
                        const parts = []; let rest = String(text || "");
                        while (rest.length > 1900) { let at = rest.lastIndexOf("\n", 1900); if (at < 800) at = 1900; parts.push(rest.slice(0, at)); rest = rest.slice(at).replace(/^\n/, ""); }
                        parts.push(rest);
                        try {
                            if (noteId) ctx.flux.dispatch({ type: "MESSAGE_UPDATE", message: raw(noteId, parts[0]) });
                            else { noteId = snowflake(); ctx.flux.dispatch({ type: "MESSAGE_CREATE", channelId: m.channel_id, message: raw(noteId, parts[0]), optimistic: false, isPushNotification: false }); }
                            for (const p of parts.slice(1)) ctx.flux.dispatch({ type: "MESSAGE_CREATE", channelId: m.channel_id, message: raw(snowflake(), p), optimistic: false, isPushNotification: false });
                        } catch (e) { ctx.toast(String(text).slice(0, 180)); }
                    };
                    try {
                        say("⏳ Reading the messages from there to now…");
                        const from = (BigInt(m.id) - 1n).toString();
                        const out = await summarize(ctx, { from }, channel, guild, (t) => say(t));
                        if (out) say(out);
                    } catch (e) { say("⚠️ aGolden Chat Summary: " + (e?.message ?? e)); }
                    busy = false;
                }, 0) })));
            });
        } catch (e) {  }
    },
});

});
