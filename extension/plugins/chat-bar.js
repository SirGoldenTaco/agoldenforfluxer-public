window.__agFluxer && window.__agFluxer.define("chat-bar", {"id":"chat-bar","name":"aGolden Bar","version":"1.0.1","description":"One aG button beside the message box: your plugins, the plugin store and every setting."}, function (require, module, exports, indexedDB) {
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

const DISCORD = [
    ["hideStickers", "Stickers", /sticker/i],
    ["hideGif", "GIF", /\bgifs?\b/i],
    ["hideEmoji", "Emoji", /emoji/i],
    ["hideMemes", "Media (saved memes)", /memes|^ ?media\b|favou?rites/i],
];
const P = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PLUGINS = [
    ["gif-picker", "aGolden GIF Picker", P('<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M9.5 10.2a2 2 0 1 0 0 3.6h.8v-1.6M13 10v4M15.5 14v-4h2.2M15.5 12h1.8"/>'), "/gifs"],
    ["chat-summary", "aGolden Chat Summary", P('<path d="M5 5h14v10H9l-4 4z"/><path d="M8.5 9h7M8.5 12h4.5"/>'), "/summary"],
    ["image-finder", "aGolden Image Finder", P('<rect x="3" y="4" width="13" height="11" rx="2"/><path d="m5 13 3.2-3.5 2.5 2.6 1.6-1.6L15 13"/><circle cx="17" cy="16.5" r="3"/><path d="m19.2 18.7 2 2"/>'), "/findimage "],
    ["media-viewer", "aGolden Media Viewer", P('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'), "/media"],
    ["petpet", "aGolden PetPet", P('<path d="M7 13V7.5a1.5 1.5 0 0 1 3 0V12M10 11V6a1.5 1.5 0 0 1 3 0v5M13 11V7a1.5 1.5 0 0 1 3 0v6"/><path d="M16 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4.6 15.6a1.5 1.5 0 0 1 2.3-1.9L7 13.8"/>'), "/petpet "],
    ["tomatomato", "aGolden TomaTomato", P('<circle cx="12" cy="13.5" r="7"/><path d="M12 6.5V4M9 7.2 7.5 5.5M15 7.2l1.5-1.7M9.5 7c1.5.8 3.5.8 5 0"/>'), "/tomatomato "],
    ["agolden-reverse", "aGolden Reverse", P('<path d="M4 8h11a5 5 0 0 1 0 10H8"/><path d="M8 4 4 8l4 4"/><path d="M11 14.5v-3h1.6a1 1 0 0 1 0 2H11m2.2 1L12 13.5"/>'), "/reversegif "],
    ["agolden-bonk", "aGolden Bonk", P('<rect x="12" y="3" width="6" height="9" rx="1.5" transform="rotate(40 15 7.5)"/><path d="m12.5 10-7 7.5"/><path d="M4 21h8M7.5 18.5l-1-1.5M10 18.5l1-1.5"/>'), "/bonk "],
    ["agolden-slap", "aGolden Slap", P('<path d="M9 13V6.5a1.4 1.4 0 0 1 2.8 0V11M11.8 10.5V5a1.4 1.4 0 0 1 2.8 0v6M14.6 11V6.5a1.4 1.4 0 0 1 2.8 0V15a6 6 0 0 1-6 6 6 6 0 0 1-4.8-2.4L4.4 15a1.4 1.4 0 0 1 2.2-1.7L9 15.5"/><path d="M20 5l1.5-1M20.5 9H22"/>'), "/slap "],
    ["agolden-jail", "aGolden Jail", P('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8.5 3v18M12 3v18M15.5 3v18M4 8h16M4 16h16"/>'), "/jail "],
    ["agolden-party", "aGolden Party", P('<path d="M4 20 9 7l8 8z"/><path d="M13 4v2M18 6l-1.5 1.5M20 11h-2M15.5 3.5l.5 1M21 8l-1 .5"/>'), "/party "],
    ["agolden-bubble", "aGolden Speech Bubble", P('<path d="M3 4h18v8a3 3 0 0 1-3 3h-7l-4 4v-4H6a3 3 0 0 1-3-3z"/>'), "/bubble "],
    ["agolden-triggered", "aGolden Triggered", P('<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>'), "/triggered "],
    ["agolden-spin", "aGolden Spin", P('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>'), "/spin "],
    ["agolden-wanted", "aGolden Wanted", P('<rect x="5" y="3" width="14" height="18" rx="1"/><rect x="8" y="8" width="8" height="7"/><path d="M8 5.5h8M9 18h6"/>'), "/wanted "],
    ["agolden-rip", "aGolden RIP", P('<path d="M6 21V10a6 6 0 0 1 12 0v11z"/><path d="M3 21h18M12 9v6M9.5 11.5h5"/>'), "/rip "],
    ["agolden-emoji", "aGolden Emoji", P('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9.5 9.5h.01M14.5 9.5h.01"/>'), "/emojis"],
    ["agolden-stickers", "aGolden Stickers", P('<path d="M5 4h10l4 4v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M15 4v4h4M9 13a3.5 3.5 0 0 0 6 0"/>'), "/stickers"],
    ["emoji-downloader", "aGolden Emoji Downloader", P('<circle cx="12" cy="11" r="7"/><path d="M9.5 13a3.5 3.5 0 0 0 5 0M9.5 9h.01M14.5 9h.01M12 18v3M10 19.5l2 1.8 2-1.8"/>'), ""],
    ["auto-translate", "aGolden Auto Translate", P('<path d="M4 6h8M8 4v2M5.5 6c.5 3 2.5 5 5 6M10.5 6c-.5 3-2.5 5-5 6"/><path d="m13 20 3.5-8 3.5 8M14.2 17.3h4.6"/>'), ""],
    ["agolden-audit", "aGolden Audit Log", P('<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h3"/>'), "/auditlog"],
    ["agolden-menus", "aGolden Menus", P('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/>'), ""],
    ["agolden-messages", "aGolden Messages", P('<path d="M4 5h16v11H9l-5 4z"/><path d="M9 9.5h6M9 12.5h3.5"/>'), ""],
    ["agolden-people", "aGolden People", P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'), ""],
    ["agolden-privacy", "aGolden Privacy", P('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'), "/silenttyping"],
    ["agolden-voice", "aGolden Voice", P('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'), "/voice"],
];

const GROUPS = [
    ["pics", "Pictures and GIFs", P('<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 10.5v3M11 10.5l2 3M13 10.5l-2 3M16 10.5v3"/>'), ["gif-picker", "media-viewer", "agolden-reverse", "petpet", "tomatomato", "agolden-bonk", "agolden-slap", "agolden-jail", "agolden-party", "agolden-bubble", "agolden-triggered", "agolden-spin", "agolden-wanted", "agolden-rip"]],
    ["emoji", "Emoji and stickers", P('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0M9.5 9.5h.01M14.5 9.5h.01"/>'), ["agolden-emoji", "agolden-stickers", "emoji-downloader"]],
    ["chat", "Chat", P('<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>'), ["chat-summary", "image-finder", "auto-translate", "agolden-messages"]],
    ["people", "People and voice", P('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>'), ["agolden-people", "agolden-voice", "agolden-privacy", "agolden-audit"]],
    ["discord", "Fluxer itself", P('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>'), ["agolden-menus"]],
];
const FUN = ["agolden-reverse", "petpet", "tomatomato", "agolden-bonk", "agolden-slap", "agolden-jail", "agolden-party", "agolden-bubble", "agolden-triggered", "agolden-spin", "agolden-wanted", "agolden-rip"];
const ABOUT = {
    "gif-picker": ["A bigger GIF picker.", [["Open aGolden GIF Picker", "run"]]],
    "chat-summary": ["Claude sums up the chat since your last message.", [["Summarize this channel", "/summary"]]],
    "image-finder": ["Describe a picture and Claude finds it in the channel.", [["Find a picture…", "/findimage "]]],
    "media-viewer": ["Every picture, GIF, video and file of a channel or server in one grid.", [["This channel's media", "run"]]],
    "petpet": ["A petting-hand GIF of someone's avatar or a picture.", [["Make one…", "/petpet "]]],
    "tomatomato": ["Tomatoes thrown at someone's avatar or a picture.", [["Make one…", "/tomatomato "]]],
    "agolden-reverse": ["A GIF played backwards, or forwards then back.", [["Reverse a GIF…", "/reversegif "]]],
    "agolden-bonk": ["A wooden mallet bonks someone's avatar or a picture.", [["Make one…", "/bonk "]]],
    "agolden-slap": ["A giant backhand slap for someone's avatar or a picture.", [["Make one…", "/slap "]]],
    "agolden-jail": ["Prison bars slam down over someone's avatar or a picture.", [["Make one…", "/jail "]]],
    "agolden-party": ["Someone's avatar or a picture bounces through every colour with confetti.", [["Make one…", "/party "]]],
    "agolden-bubble": ["The speech-bubble meme: a see-through bubble cut out of a picture.", [["Make one…", "/bubble "]]],
    "agolden-triggered": ["Someone's avatar or a picture shakes over a red TRIGGERED bar.", [["Make one…", "/triggered "]]],
    "agolden-spin": ["Someone's avatar or a picture, cut round, spins in a loop.", [["Make one…", "/spin "]]],
    "agolden-wanted": ["An old wanted poster with someone's avatar or a picture.", [["Make one…", "/wanted "]]],
    "agolden-rip": ["Someone's avatar or a picture on a gravestone.", [["Make one…", "/rip "]]],
    "agolden-emoji": ["Every server's emoji in one picker.", [["Open", "run"]]],
    "agolden-stickers": ["Every server's stickers in one picker.", [["Open", "run"]]],
    "emoji-downloader": ["Save a server's emoji and stickers.", []],
    "auto-translate": ["Messages in other languages, translated under them.", []],
    "agolden-audit": ["A server's audit log you can read, search and export.", []],
    "agolden-menus": ["Hide, fold or rename right-click options.", []],
    "agolden-messages": ["Deleted and edited messages stay readable, for you only.", []],
    "agolden-people": ["Role colours, who reacted, member count, time zones.", []],
    "agolden-privacy": ["Silent typing, clean links, clean pictures.", []],
    "agolden-voice": ["Who is in your voice channel, and buttons for it.", [["Open", "run"]]],
};
const settings = Object.assign(
    Object.fromEntries(DISCORD.map(([k, n]) => [k, { type: "boolean", label: "Hide Fluxer's " + n + " button", description: "", default: false }])),
    { quickHidden: { type: "string", label: "Switches left out of Home", description: "", default: "", hidden: true } },
    Object.fromEntries(PLUGINS.filter(([id]) => window.__agFluxer.defs.has(id)).map(([id, n]) => ["leave:" + id, { type: "boolean", label: "Leave out " + n, description: "While each plugin has its own icon", default: false }])),
    { gold: { type: "boolean", label: "Gold when the mouse is over an icon", description: "Off: Fluxer's own white", default: false } },
    { ownIcons: { type: "boolean", label: "An icon for each plugin instead of one aG icon", description: "Off: the aG icon opens the menu. On: every plugin you added has its own icon in the message bar", default: false } },
    { motion: { type: "select", label: "Motion", description: "In the aG menu: buttons light up near the mouse, the gold tab glides, pages slide. Off by itself while your system's own animations are off", default: "off", options: [{ label: "Full", value: "full" }, { label: "Calm", value: "calm" }, { label: "Off", value: "off" }] },
      look: { type: "select", label: "Look", description: "For the menu and the plugins' windows", default: "amoled", options: [{ label: "AMOLED (black and gold)", value: "amoled" }, { label: "Fluxer's own colours", value: "discord" }] } },
    { pinned: { type: "string", label: "Pinned in the message bar", description: "Plugins with their own icon beside the aG icon, for a one-click open. Right-click a tile in the aG menu → Pin to the message bar (right-click a pinned icon to unpin it). Comma-separated ids", default: "" } },
    { hubWidth: { type: "number", label: "aGolden pop-up width", description: "In pixels (never wider than the window)", default: 820, min: 520, max: 1200, step: 20 } },
);

const store = (n) => { try { return getStore(n); } catch (e) { return null; } };
const flux = () => find((v) => typeof v?.subscribe === "function" && typeof v?.unsubscribe === "function" && typeof v?.dispatch === "function" && typeof v?.isDispatching === "function");
const dispatcher = () => find((v) => typeof v?.dispatchToLastSubscribed === "function" && typeof v?.emitter === "object");
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const CSS = `
.agcb{display:flex;align-items:center;gap:2px;margin-right:4px}
.agcb button{background:none;border:0;padding:4px;margin:0;color:var(--interactive-normal,#b5bac1);cursor:pointer;display:grid;place-items:center;border-radius:4px;height:32px;width:32px}
.agcb button:hover{color:var(--interactive-hover,#dbdee1)}.agcb.gold button:hover{color:#e3b341}
.agcb-menu{position:fixed;z-index:1003;background:var(--background-floating,#111214);border-radius:4px;padding:6px;min-width:230px;box-shadow:0 8px 16px rgba(0,0,0,.4);font-size:14px;max-height:70vh;overflow:auto}
.agcb-menu b{display:block;padding:6px 8px 4px;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--text-muted,#949ba4)}
.agcb-menu div{padding:6px 8px;border-radius:2px;cursor:pointer;color:var(--interactive-normal,#b5bac1);display:flex;gap:10px;align-items:center;justify-content:space-between}.agcb-menu div:hover{background:var(--brand-500,#5865f2);color:#fff}.agcb-menu div.on::after{content:"✓"}
#aghub{position:fixed;z-index:1002;background:var(--background-secondary,#2b2d31);border:1px solid var(--background-tertiary,#1e1f22);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.5);color:var(--text-normal,#dbdee1);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font-primary,inherit);-webkit-app-region:no-drag}
#aghub *{-webkit-app-region:no-drag}#aghub .hh{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--background-tertiary,#1e1f22)}#aghub .hh b{font-size:14px;color:var(--header-primary,#f2f3f5);flex:1}
#aghub .hb{background:var(--background-modifier-accent,#4e5058);color:#fff;border:0;border-radius:4px;padding:4px 10px;font-size:12.5px;font-weight:600;cursor:pointer}#aghub .hb:hover{filter:brightness(1.2)}#aghub .hb.on{background:#e3b341;color:#1a1406}#aghub .hb.x{background:none;color:var(--interactive-normal,#b5bac1);font-size:16px;padding:2px 6px}
#aghub .hbody{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}#aghub .hbody::-webkit-scrollbar{width:8px}#aghub .hbody::-webkit-scrollbar-thumb{background:var(--scrollbar-thin-thumb,#1a1b1e);border-radius:4px}
#aghub h6{margin:0;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--header-secondary,#b5bac1);display:flex;gap:8px;align-items:center}#aghub h6 small{text-transform:none;letter-spacing:0;font-weight:500;color:var(--text-muted,#949ba4)}#aghub h6 .sp{flex:1}
#aghub .agq{width:100%;box-sizing:border-box;margin:0 0 8px;padding:8px 10px;border:1px solid #2a2a2a;border-radius:6px;background:#0b0b0b;color:inherit;font:inherit}#aghub .agq:focus{outline:none;border-color:#e3b341}
#aghub .qk{display:flex;gap:6px;flex-wrap:wrap}#aghub .feed{display:flex;flex-direction:column;gap:2px;font-size:13px}#aghub .feed div{display:grid;grid-template-columns:62px 22px minmax(0,1fr);gap:6px;padding:4px 6px;border-radius:4px;cursor:pointer}#aghub .feed div:nth-child(odd){background:var(--background-secondary-alt,#232428)}#aghub .feed span{color:var(--text-muted,#949ba4)}
#aghub .cf{display:flex;flex-direction:column;gap:8px}#aghub .cf .ct{display:flex;gap:6px;flex-wrap:wrap}#aghub .cf label,#aghub .cf .fr{display:grid;grid-template-columns:130px minmax(0,1fr);gap:4px 10px;align-items:center;font-size:13.5px}#aghub .cf label small,#aghub .cf .fr small{grid-column:2;color:var(--text-muted,#949ba4);font-size:12px;font-weight:400}#aghub .cf input:not([type=file]){background:var(--input-background,#1e1f22);color:inherit;border:1px solid transparent;border-radius:4px;padding:6px 8px;font:inherit;min-width:0}#aghub .cf input:focus{outline:none;border-color:#e3b341}#aghub .cf b.req{color:#e3b341}
html:not([data-ag-theme="discord"]) #aghub .cf input:not([type=file]){background:#0b0b0b;border-color:#262626}
#aghub .agcb-q,#aghub .agcb-sel{background:var(--input-background,#1e1f22);color:inherit;border:1px solid transparent;border-radius:4px;padding:6px 8px;font:inherit;min-width:0}#aghub .agcb-q:focus,#aghub .agcb-sel:focus{outline:none;border-color:#e3b341}
html:not([data-ag-theme="discord"]) #aghub .agcb-q,html:not([data-ag-theme="discord"]) #aghub .agcb-sel{background:#0b0b0b;border-color:#262626}
#aghub .about{font-size:14px;line-height:1.5;color:var(--text-normal,#dbdee1)}#aghub .note{font-size:13px;color:var(--text-muted,#949ba4)}
.agcb-menu hr{border:0;border-top:1px solid var(--background-modifier-accent,#3f4147);margin:4px 0}

#aghub .hh.pg{flex-wrap:wrap}#aghub .hh .sp{flex:1}#aghub .hh .lg{font-weight:700;font-size:16px;color:var(--header-primary,#f2f3f5);white-space:nowrap}#aghub .hh .lg i{font-style:normal;color:#e3b341}#aghub .hh .ver{color:var(--text-muted,#949ba4);font-size:12px}
#aghub .seg{display:inline-flex;border:1px solid var(--background-modifier-accent,#4e5058);border-radius:6px;overflow:hidden}#aghub .seg button{all:unset;padding:5px 12px;font-size:13px;font-weight:600;cursor:pointer;color:var(--interactive-normal,#b5bac1);white-space:nowrap}#aghub .seg button.on{background:#e3b341;color:#1a1406}#aghub .seg button:focus-visible,#aghub .ln:focus-visible,#aghub .rail button:focus-visible,#aghub .sw:focus-visible{outline:2px solid #e3b341;outline-offset:-2px}
#aghub .agq{flex:none;margin:0}#aghub .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 20px;align-items:start}#aghub .sec{margin-bottom:12px}
#aghub .ln{display:flex;gap:10px;align-items:center;padding:7px 4px;border-top:1px solid var(--background-modifier-accent,#3f4147);min-width:0;font-size:13.5px}#aghub .ln.go{cursor:pointer}#aghub .ln.go:hover{background:rgba(227,179,65,.07)}#aghub .ln.cur{background:rgba(227,179,65,.12)}#aghub .ln .lt{flex:1;min-width:0;overflow-wrap:anywhere}#aghub .ln .lt>*{display:block}#aghub .ln .lt small{color:var(--text-muted,#949ba4);font-size:12px;line-height:1.35}#aghub .ln .lt small.of{color:#e3b341}#aghub .ln .ar{color:var(--text-muted,#949ba4);white-space:nowrap}#aghub .ln.pl .lt small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#aghub .ln .ti,#aghub .card .ti,#aghub .det .ti,#aghub .pin .ti{color:#e3b341;display:grid;place-items:center;flex:none}
#aghub .sw{all:unset;flex:none;width:36px;height:20px;border-radius:10px;background:var(--background-modifier-accent,#4e5058);cursor:pointer;position:relative;box-sizing:border-box}#aghub .sw i{position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#c9ccd2;transition:left .12s}#aghub .sw.on{background:#e3b341}#aghub .sw.on i{left:19px;background:#1a1406}@media (prefers-reduced-motion:reduce){#aghub .sw i{transition:none}}
#aghub .now{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}#aghub .card,#aghub .det{border:1px solid var(--background-modifier-accent,#3f4147);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:7px;min-width:0}#aghub .ct{display:flex;gap:8px;align-items:center;min-width:0}#aghub .ct b{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px}#aghub .card small{color:var(--text-muted,#949ba4);overflow-wrap:anywhere}#aghub .pin{display:inline-flex;gap:6px;align-items:center}
#aghub .plugs{display:flex;flex-direction:column;gap:10px;min-width:0}#aghub .plugs.mid{display:grid;grid-template-columns:165px minmax(0,1fr);align-items:start}#aghub .plugs.big{display:grid;grid-template-columns:165px minmax(0,1fr) 270px;align-items:start}#aghub .rail{display:flex;flex-direction:column;gap:2px;min-width:0}#aghub .plugs:not(.mid):not(.big) .rail{flex-direction:row;flex-wrap:wrap}#aghub .rail button{all:unset;display:flex;gap:8px;align-items:center;padding:7px 10px;border-radius:6px;cursor:pointer;font-size:13.5px;box-sizing:border-box}#aghub .rail button span{flex:1}#aghub .rail button small{color:var(--text-muted,#949ba4)}#aghub .rail button:hover{background:rgba(227,179,65,.07)}#aghub .rail button.on{background:rgba(227,179,65,.13);color:#e3b341;font-weight:700}#aghub .det .about{font-size:13px;color:var(--text-muted,#949ba4)}#aghub .num{width:84px}#aghub select.agcb-sel{max-width:210px}
html:not([data-ag-theme="discord"]) #aghub :is(.ln,.card,.det,.seg){border-color:#1f1f1f}html:not([data-ag-theme="discord"]) #aghub .sw:not(.on){background:#26282d}

#aghub .seg button{position:relative;z-index:0}#aghub .seg button.on{background:none}#aghub .seg button.on::before{content:"";position:absolute;inset:0;z-index:-1;background:#e3b341;border-radius:5px}
#aghub[data-mo] :is(.hb,.sw,.seg button,.rail button,.ln.go){transition:transform .12s,box-shadow .16s}#aghub[data-mo] :is(.hb,.seg button,.rail button):active{transform:scale(.96)}
#aghub[data-mo] .agnear{box-shadow:0 0 0 1px rgba(227,179,65,calc(var(--n,0)*.7)),inset 0 0 0 100px rgba(227,179,65,calc(var(--n,0)*.12))}
#aghub[data-mo] .sw i{transition:left .18s cubic-bezier(.3,1.35,.5,1),transform .18s cubic-bezier(.3,1.35,.5,1)}

html:not([data-ag-theme="discord"]) #aghub,html:not([data-ag-theme="discord"]) .agcb-menu{background:#000!important;border-color:#1f1f1f!important;color:#ececee}
html:not([data-ag-theme="discord"]) #aghub .hh{border-color:#1a1a1a}html:not([data-ag-theme="discord"]) #aghub .hh b{color:#fff}
html:not([data-ag-theme="discord"]) #aghub .note,html:not([data-ag-theme="discord"]) #aghub h6 small,html:not([data-ag-theme="discord"]) #aghub .feed span{color:#8a909c}
html:not([data-ag-theme="discord"]) #aghub h6{color:#e3b341}html:not([data-ag-theme="discord"]) #aghub .hb{background:#141414;border:1px solid #262626;color:#ececee}html:not([data-ag-theme="discord"]) #aghub .hb.on{background:#e3b341;border-color:#e3b341;color:#1a1406}html:not([data-ag-theme="discord"]) #aghub .hb.x{background:none;border:0}
html:not([data-ag-theme="discord"]) #aghub .feed div:nth-child(odd){background:#0b0b0b}html:not([data-ag-theme="discord"]) #aghub .hbody::-webkit-scrollbar-thumb{background:#2a2a2a}
html:not([data-ag-theme="discord"]) .agcb-menu div:hover{background:#e3b341;color:#1a1406}html:not([data-ag-theme="discord"]) .agcb-menu b{color:#e3b341}html:not([data-ag-theme="discord"]) .agcb-menu hr{border-color:#1f1f1f}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("chat-bar", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        const S = ctx.settings, toast = (m, bad) => { try { ctx.toast(m, bad ? { type: "failure" } : undefined); } catch (e) { } };
        window.agActions = window.agActions || {};
        
        const applyLook = () => document.documentElement.setAttribute("data-ag-theme", S.get("look") === "discord" ? "discord" : "amoled"); applyLook();
        window.agPrefs = window.agPrefs || {};
        window.agPrefs["chat-bar"] = { name: "aGolden Bar", schema: settings, get: (k) => S.get(k), set: (k, v) => { S.set(k, v); applyLook(); draw(); } };
        window.agHasSettings = (name) => Object.entries(window.agPrefs || {}).some(([id, pr]) => id === name || pr.name === name || (PLUGINS.find((x) => x[0] === id) || [])[1] === name);
        Object.defineProperty(window, "agIcons", { configurable: true, get: () => ICON });
        window.agOpenSettings = function (name) {
            const hit = Object.entries(window.agPrefs || {}).find(([id, pr]) => id === name || pr.name === name || (PLUGINS.find((x) => x[0] === id) || [])[1] === name);
            if (hit) { hubOpen("set:" + hit[0]); return; }
            hubOpen("home"); toast("Its options are on the Plugins page once you added it.");
        };
        let menu = null, obs = null, raf = 0;
        const style = el("style"); style.id = "agcb-hide"; document.head.appendChild(style);

        function hideRules() {
            const out = [];
            for (const b of document.querySelectorAll('[data-flx^="channel.textarea.textarea-buttons"] button')) {
                if (b.closest(".agcb")) continue;
                const lab = ((b.getAttribute("data-expression-picker-tab") || "") + " " + (b.getAttribute("aria-label") || "")).trim(), hit = DISCORD.find(([k, , re]) => re.test(lab));
                const wrap = b.parentElement && b.parentElement.children.length === 1 && !b.parentElement.matches('[class*="buttons"]') ? b.parentElement : b;
                if (hit && S.get(hit[0]) === true) wrap.setAttribute("data-agcb-hide", ""); else wrap.removeAttribute("data-agcb-hide");
            }
            const EMO = '[data-expression-picker-tab="emojis"]';
            out.push("[data-agcb-hide]:not(" + EMO + "):not(:has(" + EMO + ")){display:none!important}",
                "[data-agcb-hide]:is(" + EMO + ",:has(" + EMO + ")){position:absolute!important;right:0;top:0;margin:0!important;visibility:hidden!important}",
                '[data-flx^="channel.textarea.textarea-buttons.button-container"]:has([data-agcb-hide]){position:relative}');
            style.textContent = out.join("\n");
        }
        const pluginOn = (id) => {
            if (window.agActions[id]) return true;
            try { const pl = window.AgPlugins?.plugins?.get?.(id); if (pl) return pl.enabled !== false; } catch (e) { }
            return true;
        };
        function run(id, name, cmd, btn) {
            const a = window.agActions[id];
            if (a && Array.isArray(a.items) && a.items.length) return actionMenu(name, a.items, btn);
            if (a && typeof a.run === "function") { try { a.run(); } catch (e) { toast(name + ": " + (e.message || e), true); } return; }
            if (cmd) { try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: cmd, rawText: cmd }); } catch (e) { toast("Type " + cmd.trim() + " in the message box.", true); } return; }
            toast(name + " works from right-click menus (on an emoji, a sticker, a server or a message).");
        }
        function closeMenu() { if (menu) { menu.remove(); menu = null; } }
        function at(m, btn) { const r = btn.getBoundingClientRect(); document.body.appendChild(m); const h = m.offsetHeight, w = m.offsetWidth; m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px"; m.style.top = Math.max(8, r.top - h - 8) + "px"; }
        function actionMenu(name, items, btn) {
            closeMenu(); const m = el("div", "agcb-menu"); menu = m; m.appendChild(el("b", null, name));
            for (const it of items) { const d = el("div", null, it.label); d.onclick = () => { closeMenu(); try { it.run(); } catch (e) { toast(String(e.message || e), true); } }; m.appendChild(d); }
            at(m, btn);
        }
        function editMenu(btn) {
            closeMenu(); const m = el("div", "agcb-menu"); menu = m;
            const row = (label, key, isHide) => { const v = S.get(key) === true, on = isHide ? !v : v; const d = el("div", on ? "on" : "", label); d.onclick = (e) => { e.stopPropagation(); S.set(key, !v); editMenu(btn); draw(); hideRules(); }; m.appendChild(d); };
            m.appendChild(el("b", null, "Message bar"));
            row("An icon for each plugin", "ownIcons");
            if (S.get("ownIcons") === true) {
                m.appendChild(el("hr")); m.appendChild(el("b", null, "Your plugins in the bar"));
                for (const [id, n] of PLUGINS) if (window.__agFluxer.defs.has(id)) row(n, "leave:" + id, true);
            }
            m.appendChild(el("hr")); m.appendChild(el("b", null, "Fluxer's buttons shown"));
            for (const [k, n] of DISCORD) row(n, k, true);
            at(m, btn);
        }
        function moveIcon(id, to) {
            let o = String(S.get("pinned") || "").split(",").filter(Boolean); if (!o.includes("aG")) o.push("aG");
            const i = o.indexOf(id); if (i < 0) return; o.splice(i, 1); o.splice(Math.max(0, Math.min(o.length, to)), 0, id);
            S.set("pinned", o.join(",")); const b = bar(); const box = b && b.querySelector(":scope > .agcb"); if (box) box.dataset.k = ""; draw();
        }
        function dragIcon(btn, id, order) {
            btn.draggable = true;
            const ours = (e) => [...(e.dataTransfer && e.dataTransfer.types || [])].includes("text/x-agicon");
            btn.addEventListener("dragstart", (e) => { e.stopPropagation(); try { e.dataTransfer.setData("text/x-agicon", id); e.dataTransfer.effectAllowed = "move"; } catch (x) { } btn.style.opacity = ".4"; });
            btn.addEventListener("dragenter", (e) => { if (ours(e)) { e.preventDefault(); e.stopPropagation(); } });
            btn.addEventListener("dragend", (e) => { e.stopPropagation(); btn.style.opacity = ""; });
            btn.addEventListener("dragover", (e) => { if (ours(e)) { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = "move"; btn.style.outline = "2px solid #e3b341"; } });
            btn.addEventListener("dragleave", () => { btn.style.outline = ""; });
            btn.addEventListener("drop", (e) => { btn.style.outline = ""; let from = ""; try { from = e.dataTransfer.getData("text/x-agicon"); } catch (x) { } if (!from || from === id) return; e.preventDefault(); e.stopPropagation(); moveIcon(from, order.indexOf(id)); });
        }
        function bar() { return document.querySelector('[data-flx^="channel.textarea.textarea-buttons.button-container"]'); }
        function draw() {
            const b = bar(); if (!b) return;
            let box = b.querySelector(":scope > .agcb");
            if (!box) { box = el("div", "agcb"); b.insertBefore(box, b.firstChild); }
            box.classList.toggle("gold", S.get("gold") === true);
            const one = S.get("ownIcons") !== true;
            let pinned = String(S.get("pinned") || "").split(",").filter((id) => id && (id === "aG" || (PLUGINS.some((p) => p[0] === id) && window.__agFluxer.defs.has(id)) || window.agActions[id]));
            if (!pinned.includes("aG")) pinned.push("aG");
            const want = one ? "aG|" + pinned.join(",") : PLUGINS.filter(([id]) => S.get("leave:" + id) !== true && pluginOn(id)).map((p) => p[0]).join(",");
            if (box.dataset.k === want) return; box.dataset.k = want; box.textContent = "";
            if (one) {
                const mkAg = () => {
                    const btn = el("button"); btn.type = "button"; btn.title = "Your aGolden plugins (drag to move it)"; btn.setAttribute("aria-label", "aGolden plugins");
                    btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="2" width="20" height="20" rx="6" fill="#e3b341"/><text x="12" y="16.2" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="10.5" fill="#1a1406">aG</text></svg>';
                    btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); if (hub) hubClose(); else hubOpen("home"); };
                    btn.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); editMenu(btn); };
                    return btn;
                };
                for (const id of pinned) {
                    if (id === "aG") { const b = mkAg(); dragIcon(b, id, pinned); box.appendChild(b); continue; }
                    const pl = PLUGINS.find((p) => p[0] === id) || [id, (window.agActions[id] && window.agActions[id].name) || id, (window.agActions[id] && window.agActions[id].icon) || P('<rect x="4" y="4" width="16" height="16" rx="4"/>'), ""];
                    const pb = el("button"); pb.type = "button"; pb.title = pl[1] + " (pinned · right-click to unpin)"; pb.setAttribute("aria-label", pl[1]); pb.innerHTML = pl[2];
                    pb.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const a = window.agActions[id]; if (a && a.tab) { if (hub && hubView === id) hubClose(); else hubOpen(id); } else if (a && typeof a.run === "function" && !ABOUT[id]) run(id, pl[1], pl[3], pb); else hubOpen(id); };
                    pb.oncontextmenu = (e) => plugMenu(id, pl[1], e);
                    pb.title = pl[1] + " (pinned · drag to move it · right-click for more)";
                    dragIcon(pb, id, pinned); box.appendChild(pb);
                }
                return;
            }
            for (const [id, name, icon, cmd] of PLUGINS) {
                if (S.get("leave:" + id) === true || !pluginOn(id)) continue;
                const btn = el("button"); btn.type = "button"; btn.title = name; btn.setAttribute("aria-label", name); btn.innerHTML = icon;
                btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); run(id, name, cmd, btn); };
                btn.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); editMenu(btn); };
                box.appendChild(btn);
            }
            if (!box.children.length) { const btn = el("button"); btn.type = "button"; btn.title = "aGolden Bar: choose icons"; btn.innerHTML = P('<path d="M12 5v14M5 12h14"/>'); btn.onclick = (e) => { e.preventDefault(); editMenu(btn); }; box.appendChild(btn); }
        }
        let hub = null, hubView = "home", hubLeave = null;
        const ICON = Object.fromEntries(PLUGINS.map((p) => [p[0], p[2]]));
        function hubPlace() {
            if (!hub) return;
            const form = document.querySelector('[class*="ChannelChatLayout.module__textareaArea"]') || document.querySelector('[data-flx^="channel.textarea"]'), r = form ? form.getBoundingClientRect() : null;
            const head = document.querySelector('main [role="banner"]'), hr = head ? head.getBoundingClientRect() : null;
            const topLimit = (hr && hr.bottom > 0 ? hr.bottom : 60) + 8, bottomEdge = r && r.width ? r.top - 8 : innerHeight - 80;
            hub.style.width = Math.max(320, Math.min(Number(S.get("hubWidth")) || 820, innerWidth - 24, (r && r.width ? r.right : innerWidth) - 12)) + "px"; hub.style.maxHeight = Math.max(240, bottomEdge - topLimit) + "px";
            hub.style.right = (r && r.width ? Math.max(12, innerWidth - r.right) : 16) + "px"; hub.style.bottom = Math.max(12, innerHeight - bottomEdge) + "px";
        }
        const motion = () => { const v = S.get("motion"); return v === "off" || v === "calm" ? (v === "off" || matchMedia("(prefers-reduced-motion:reduce)").matches ? "" : "calm") : matchMedia("(prefers-reduced-motion:reduce)").matches ? "" : "full"; };
        const EASE = "cubic-bezier(.2,.9,.25,1)", quick = (ms) => (motion() === "calm" ? ms * .55 : ms);
        function hubNear(box) {
            let q = 0, pt = null, lit = [];
            const clear = () => { for (const b of lit) { b.classList.remove("agnear"); b.style.removeProperty("--n"); } lit = []; };
            box.addEventListener("pointerleave", () => { pt = null; clear(); });
            box.addEventListener("pointermove", (e) => { if (e.pointerType === "touch" || !motion()) return; pt = e; if (!q) q = requestAnimationFrame(() => {
                q = 0; clear(); if (!pt || !box.isConnected) return; const near = [];
                for (const b of box.querySelectorAll(".hb,.sw,.seg button,.rail button,.ln.go")) { const r = b.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue; const d = Math.hypot(Math.max(r.left - pt.clientX, 0, pt.clientX - r.right), Math.max(r.top - pt.clientY, 0, pt.clientY - r.bottom)); if (d < 70) near.push([1 - d / 70, b]); }
                near.sort((a, b) => b[0] - a[0]); for (const [n, b] of near.slice(0, 6)) { b.classList.add("agnear"); b.style.setProperty("--n", n.toFixed(2)); lit.push(b); }
            }); }, { passive: true });
        }
        function hubMove(was, first) {
            const mo = motion(); if (mo) hub.dataset.mo = mo; else return void delete hub.dataset.mo;
            if (first) { hub.style.transformOrigin = "100% 100%"; hub.animate([{ opacity: 0, transform: mo === "full" ? "translateY(10px) scale(.94)" : "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: quick(200), easing: mo === "full" ? "cubic-bezier(.3,1.3,.5,1)" : EASE }); return; }
            const on = hub.querySelector(".seg .on"), body = hub.querySelector(".hbody"); if (was.view === hubView) return;
            const by = on && was.tab ? was.tab.left - on.getBoundingClientRect().left : 0;
            if (by) on.animate([{ transform: "translateX(" + by + "px)", width: was.tab.width + "px" }, { transform: "none", width: on.offsetWidth + "px" }], { duration: quick(260), easing: EASE, pseudoElement: "::before" });
            if (body) body.animate([{ opacity: 0, transform: "translateX(" + (by > 0 || isPage(hubView) && !isPage(was.view) ? -20 : 20) + "px)" }, { opacity: 1, transform: "none" }], { duration: quick(220), easing: EASE });
        }
        function hubClose() { if (hubLeave) { try { hubLeave(); } catch (e) { } hubLeave = null; } if (hub) { hub.remove(); hub = null; } }
        const hiddenTiles = () => String(S.get("hiddenTiles") || "").split(",").filter(Boolean);
        function oneAction(id) {
            const a = window.agActions[id], ab = ABOUT[id];
            if (!ab || ab[1].length !== 1 || (a && a.tab) || (a && Array.isArray(a.commands) && a.commands.length) || (a && Array.isArray(a.items) && a.items.length)) return null;
            const how = ab[1][0][1], p = PLUGINS.find((x) => x[0] === id) || [id, (a && a.name) || id, "", ""];
            return () => { hubClose();
                if (how === "run") run(id, p[1], p[3], null);
                else { try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: how, rawText: how }); } catch (e) { toast("Type " + how.trim() + " in the message box.", true); } } };
        }
        function plugMenu(id, name, e) {
            e.preventDefault(); e.stopPropagation(); closeMenu();
            const m = el("div", "agcb-menu"); menu = m; m.appendChild(el("b", null, name));
            const add = (label, fn) => { const d = el("div", null, label); d.onclick = () => { closeMenu(); fn(); }; m.appendChild(d); };
            if (window.agHasSettings((window.agActions[id] && window.agActions[id].settingsName) || name)) add("⚙ Settings", () => window.agOpenSettings((window.agActions[id] && window.agActions[id].settingsName) || name));
            const pins = String(S.get("pinned") || "").split(",").filter(Boolean), isPin = pins.includes(id);
            add(isPin ? "📌 Unpin from the message bar" : "📌 Pin to the message bar", () => { S.set("pinned", (isPin ? pins.filter((x) => x !== id) : (pins.includes("aG") ? (pins.splice(pins.indexOf("aG"), 0, id), pins) : [...pins, id])).join(",")); draw(); hubDraw(); toast(isPin ? name + " unpinned." : name + " pinned beside the aG icon."); });
            if (isPin) { let o = pins.slice(); if (!o.includes("aG")) o.push("aG"); const i = o.indexOf(id);
                if (i > 0) add("◀ Move left", () => moveIcon(id, i - 1)); if (i < o.length - 1) add("Move right ▶", () => moveIcon(id, i + 1)); }
            add("Hide " + name + " from Home", () => { S.set("hiddenTiles", [...hiddenTiles(), id].join(",")); if (hub && hubView === id) hubOpen("home"); else hubDraw(); });
            document.body.appendChild(m); m.style.left = Math.min(e.clientX, innerWidth - 250) + "px"; m.style.top = Math.min(e.clientY, innerHeight - m.offsetHeight - 8) + "px";
        }
        const snow = () => ((BigInt(Date.now()) - 1420070400000n) << 22n | BigInt(Math.floor(Math.random() * 4096))).toString();
        function localMsg(cid, from, text) {
            if (!text || !cid) return; const f = flux(); if (!f) { toast(String(text).slice(0, 300)); return; }
            const id = snow();
            f.dispatch({ type: "MESSAGE_CREATE", channelId: cid, optimistic: false, isPushNotification: false, message: { id, channel_id: cid, type: 0, content: String(text).slice(0, 4000), embeds: [], attachments: [], mentions: [], mention_roles: [], mention_everyone: false, pinned: false, tts: false, timestamp: new Date().toISOString(), edited_timestamp: null, flags: 64, state: "SENT", author: { id: "1", username: from, global_name: from, discriminator: "0000", avatar: null, bot: true } } });
        }
        function knownUsers() {
            const out = new Map(), U = store("UserStore"), add = (u) => { if (u && u.id && !out.has(u.id)) out.set(u.id, u); };
            add(U?.getCurrentUser?.());
            const cid = store("SelectedChannelStore")?.getChannelId?.();
            try { for (const m of (store("MessageStore")?.getMessages?.(cid)?._array || []).slice(-80).reverse()) add(m.author); } catch (e) { }
            try { const vc = store("SelectedChannelStore")?.getVoiceChannelId?.(); for (const uid of Object.keys(store("VoiceStateStore")?.getVoiceStatesForChannel?.(vc) || {})) add(U?.getUser?.(uid)); } catch (e) { }
            return [...out.values()];
        }
        function userId(txt) {
            const t = String(txt || "").trim().replace(/^<@!?(\d+)>$/, "$1").replace(/^@/, ""); if (!t) return "";
            if (/^\d{15,22}$/.test(t)) return t;
            const low = t.toLowerCase(), hit = knownUsers().find((u) => [u.username, u.globalName, u.global_name].some((n) => n && n.toLowerCase() === low));
            return hit ? hit.id : null;
        }
        function commandForms(body, a, pname) {
            const cmds = a.commands; let cur = 0;
            const tabs = el("div", "qk"), box = el("div", "cf"); if (cmds.length > 1) body.appendChild(tabs); body.appendChild(box);
            const show = () => {
                tabs.textContent = ""; cmds.forEach((c, i) => { const b = el("button", "hb" + (i === cur ? " on" : ""), "/" + c.name); b.onclick = () => { cur = i; show(); }; tabs.appendChild(b); });
                box.textContent = ""; const c = cmds[cur], vals = {};
                box.appendChild(el("div", "about", c.description || ""));
                const dl = el("datalist"); dl.id = "agcb-users"; for (const u of knownUsers()) { const o = el("option"); o.value = u.globalName || u.global_name || u.username; o.label = "@" + u.username; dl.appendChild(o); } box.appendChild(dl);
                for (const o of c.options || []) {
                    const l = el("label"), n = el("span"); n.appendChild(el("span", null, o.name)); if (o.required) n.appendChild(el("b", "req", " *")); l.appendChild(n);
                    let inp;
                    if (o.type === "boolean") { inp = el("button", "hb", "Off"); inp.type = "button"; vals[o.name] = () => inp.classList.contains("on") || undefined; inp.onclick = () => { inp.classList.toggle("on"); inp.textContent = inp.classList.contains("on") ? "On" : "Off"; }; inp.style.justifySelf = "start"; }
                    else if (o.type === "attachment") { inp = el("input"); inp.type = "file"; inp.accept = "image/*"; vals[o.name] = () => (inp.files && inp.files[0]) || undefined; }
                    else { inp = el("input"); inp.type = o.type === "integer" || o.type === "number" ? "number" : "text"; inp.placeholder = o.type === "user" ? "a name, @name or ID (yourself, people in this chat or in your voice channel)" : o.required ? "needed" : "optional";
                        if (o.type === "user") { inp.setAttribute("list", "agcb-users"); vals[o.name] = () => { const v = inp.value.trim(); if (!v) return undefined; const id = userId(v); if (id === null) throw new Error("Couldn't find " + v + ": try their @name or paste their ID."); return id; }; }
                        else vals[o.name] = () => { const v = inp.value.trim(); if (!v) return undefined; return inp.type === "number" ? Number(v) : v; };
                        inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go.click(); } }; }
                    l.appendChild(inp); if (o.description) l.appendChild(el("small", null, o.description));
                    box.appendChild(l);
                }
                const row = el("div", "qk"), go = el("button", "hb on", "Run"), typ = el("button", "hb", "Type it in the message box instead");
                go.onclick = async () => {
                    const args = {}; try { for (const [k, f] of Object.entries(vals)) { const v = f(); if (v !== undefined) args[k] = v; } } catch (e) { toast(e.message, true); return; }
                    const miss = (c.options || []).find((o) => o.required && args[o.name] === undefined); if (miss) { toast(miss.name + " is needed.", true); return; }
                    const cid = store("SelectedChannelStore")?.getChannelId?.(), channel = cid && store("ChannelStore")?.getChannel?.(cid); if (!channel) { toast("Open a channel first.", true); return; }
                    const guild = channel.guild_id ? store("GuildStore")?.getGuild?.(channel.guild_id) : null;
                    hubClose();
                    try { const r = await c.execute(args, { channel, guild, reply: (t) => localMsg(cid, pname, typeof t === "string" ? t : t && (t.content || t.ephemeral)) });
                        if (r && (r.ephemeral || r.content)) localMsg(cid, pname, r.ephemeral || r.content); }
                    catch (e) { localMsg(cid, pname, "⚠️ " + (e.message || e)); }
                };
                typ.onclick = () => { hubClose(); try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: "/" + c.name + " ", rawText: "/" + c.name + " " }); } catch (e) { } };
                row.append(go);  box.appendChild(row);
                setTimeout(() => box.querySelector("input")?.focus(), 30);
            };
            show();
        }
        function hubOpen(view) { applyLook();
            const one = view && view !== "home" && oneAction(view); if (one) return one();
            const first = !hub, tab = hub && hub.querySelector(".seg .on"), was = { view: hubView, tab: tab ? tab.getBoundingClientRect() : null };
            if (!hub) { hub = el("div"); hub.id = "aghub"; document.body.appendChild(hub); hubNear(hub); }
            if (hubLeave) { try { hubLeave(); } catch (e) { } hubLeave = null; }
            let v = view || "home"; if (v === "set:chat-bar") v = "settings"; if (String(v).startsWith("grp:")) { plugGrp = v.slice(4); v = "plugins"; }
            if (isPage(hubView)) hubParent = hubView; hubView = v; hubPlace(); hubDraw(); try { if (hub) hubMove(was, first); } catch (e) { }
        }
        let hubParent = "home", homeQ = "", plugGrp = "", plugSel = "", quickEdit = false;
        const PAGES = () => [["home", "Home"], ["plugins", "Plugins"], ...(window.agPages || []).map((p) => [p.id, p.name]), ["settings", "Settings"]];
        const isPage = (v) => PAGES().some((p) => p[0] === v), pageName = (v) => (PAGES().find((p) => p[0] === v) || ["", "Home"])[1];
        window.agHub = { open: (id) => hubOpen(id || "home"), close: hubClose };
        function hubHead(title, icon, back, settingsName) {
            const h = el("div", "hh");
            if (back) { const b = el("button", "hb", "← " + pageName(hubParent)); b.onclick = () => hubOpen(isPage(hubParent) ? hubParent : "home"); h.appendChild(b); }
            if (icon) { const i = el("span"); i.innerHTML = icon; i.style.color = "#e3b341"; h.appendChild(i); }
            h.appendChild(el("b", null, title));
            if (window.agHasSettings(settingsName || title)) { const g = el("button", "hb", "⚙ Settings"); g.title = "Open " + title + "'s settings"; g.onclick = () => window.agOpenSettings(settingsName || title); h.appendChild(g); }
            const x = el("button", "hb x", "✕"); x.title = "Close (Esc)"; x.onclick = hubClose; h.appendChild(x);
            return h;
        }
        let prefsQuery = "";
        function prefsView(id) {
            const pr = window.agPrefs[id]; if (!pr) { hubView = "home"; return hubDraw(); }
            const p = PLUGINS.find((x) => x[0] === id) || [id, pr.name || id, (window.agActions[id] && window.agActions[id].icon) || P('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>')];
            const backTo = oneAction(id) || !window.agActions[id] ? hubParent : id;
            const h = el("div", "hh"); const bk = el("button", "hb", backTo === hubParent ? "← " + pageName(hubParent) : "← Back"); bk.onclick = () => hubOpen(backTo); h.appendChild(bk);
            const ic = el("span"); ic.innerHTML = p[2] || ""; ic.style.color = "#e3b341"; h.appendChild(ic); h.appendChild(el("b", null, (pr.name || p[1]) + " · Settings"));
              
            const x = el("button", "hb x", "✕"); x.title = "Close (Esc)"; x.onclick = hubClose; h.appendChild(x); hub.appendChild(h);
            const body = el("div", "hbody"); hub.appendChild(body);
            const q = el("input"); q.type = "search"; q.placeholder = "Search these settings (matches in your other plugins show below)"; q.className = "agcb-q"; body.appendChild(q);
            const list = el("div", "cf"); body.appendChild(list);
            const val = (k, d) => { try { const v = pr.get(k); return v === undefined ? d.default : v; } catch (e) { return d.default; } };
            const put = (k, v) => { try { pr.set(k, v); } catch (e) { toast(String(e.message || e), true); } };
            const rows = [];
            for (const [k, d] of Object.entries(pr.schema || {})) {
                if (!d || typeof d !== "object" || d.hidden || d.type === "keybind" || d.type === "custom" || d.type === "component") continue;
                const label = d.label || k, desc = d.description || "", l = el(/key|token|pass/i.test(k + " " + label) && !["boolean", "select", "number", "slider"].includes(d.type) ? "div" : "label", "fr"); l.appendChild(el("span", null, label)); let inp;
                if (d.type === "boolean") { inp = el("button", "hb" + (val(k, d) ? " on" : ""), val(k, d) ? "On" : "Off"); inp.type = "button"; inp.style.justifySelf = "start"; inp.onclick = (e) => { e.preventDefault(); const v = !inp.classList.contains("on"); put(k, v); inp.classList.toggle("on", v); inp.textContent = v ? "On" : "Off"; }; }
                else if (d.type === "select") { inp = el("select", "agcb-sel"); for (const o of d.options || []) { const op = el("option", null, o.label || String(o.value)); op.value = String(o.value); inp.appendChild(op); } inp.value = String(val(k, d)); inp.onchange = () => { const o = (d.options || []).find((o) => String(o.value) === inp.value); put(k, o ? o.value : inp.value); }; }
                else if (d.type === "number" || d.type === "slider") { inp = el("input"); inp.type = "number"; if (d.min != null) inp.min = d.min; if (d.max != null) inp.max = d.max; if (d.step != null) inp.step = d.step; inp.value = String(val(k, d)); inp.onchange = () => { let v = Number(inp.value); if (!isFinite(v)) return; if (d.min != null) v = Math.max(d.min, v); if (d.max != null) v = Math.min(d.max, v); inp.value = String(v); put(k, v); }; }
                else { inp = el("input"); const secret = /key|token|pass/i.test(k + " " + label); inp.type = secret ? "password" : "text"; inp.value = String(val(k, d) ?? ""); inp.placeholder = d.placeholder || ""; inp.spellcheck = false; { const f0 = inp; f0.onchange = () => put(k, f0.value.trim()); }
                    if (secret) { const wrap = el("span"); wrap.style.cssText = "display:flex;gap:6px;min-width:0"; inp.style.flex = "1"; const eye = el("button", "hb", "Show"); eye.type = "button"; let shown = false, cur = inp; const flip = (e) => { e.preventDefault(); e.stopPropagation(); shown = !shown;
                        const n = el("input"); n.type = shown ? "text" : "password"; n.value = cur.value; n.placeholder = cur.placeholder; n.spellcheck = false; n.autocomplete = "off"; n.style.cssText = cur.style.cssText; n.className = cur.className; n.onchange = () => put(k, n.value.trim());
                        n.style.setProperty("-webkit-text-security", shown ? "none" : "disc", "important"); cur.replaceWith(n); cur = n; eye.textContent = shown ? "Hide" : "Show"; };
                        eye.addEventListener("pointerdown", flip, true); eye.onclick = (e) => { e.preventDefault(); e.stopPropagation(); }; wrap.append(inp, eye); l.appendChild(wrap); inp = null; } }
                if (inp) l.appendChild(inp); if (desc) l.appendChild(el("small", null, desc)); list.appendChild(l); rows.push([l, (label + " " + desc).toLowerCase()]);
            }
            if (!rows.length) list.appendChild(el("div", "note", "This plugin has no settings."));
            const more = el("div", "cf"); body.appendChild(more);
            q.oninput = () => {
                const t = q.value.trim().toLowerCase(); let mine = 0; for (const [l, txt] of rows) { const on = !t || txt.includes(t); l.style.display = on ? "" : "none"; if (on) mine++; }
                more.textContent = ""; if (!t) return;
                const hits = [];
                for (const [oid, op] of Object.entries(window.agPrefs || {})) { if (oid === id || !op || !op.schema) continue; for (const [k, d] of Object.entries(op.schema)) { if (!d || typeof d !== "object" || d.hidden) continue; if (((d.label || k) + " " + (d.description || "")).toLowerCase().includes(t)) hits.push([oid, op.name || oid, d.label || k]); } }
                if (!mine) more.appendChild(el("div", "note", hits.length ? "Nothing in " + (pr.name || p[1]) + "'s settings. In your other plugins:" : "No setting matches in any of your plugins."));
                else if (hits.length) more.appendChild(el("div", "note", "Also in your other plugins:"));
                for (const [oid, oname, label] of hits.slice(0, 14)) { const b = el("button", "hb", oname + " → " + label); b.type = "button"; b.style.cssText = "justify-self:start;text-align:left;white-space:normal"; b.onclick = () => { prefsQuery = q.value; hubOpen("set:" + oid); }; more.appendChild(b); }
                if (hits.length > 14) more.appendChild(el("div", "note", (hits.length - 14) + " more: type a longer word."));
            };
            if (prefsQuery) { q.value = prefsQuery; prefsQuery = ""; q.oninput(); }
        }
        const AGF = window.__agFluxer, wide = (n) => (hub ? hub.clientWidth : 0) >= n, short = (n) => String(n).replace(/^aGolden /, "");
        const PLUG = P('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6M12 9v6"/>');
        function allTiles() { return PLUGINS.concat(Object.keys(window.agActions).filter((k) => !PLUGINS.some((p) => p[0] === k)).map((k) => [k, window.agActions[k].name || k, window.agActions[k].icon || PLUG, ""])); }
        const here = (id) => id !== "agolden-fluxer" && (pluginOn(id) || !!(AGF.added && AGF.defs.has(id) && AGF.added(id)));
        const nameOf = (id) => (allTiles().find((t) => t[0] === id) || [id, id])[1];
        const groupOf = (id) => (GROUPS.find((g) => g[3].includes(id)) || GROUPS[GROUPS.length - 1])[0];
        const sumOf = (id) => { const a = window.agActions[id]; let t = ""; if (pluginOn(id)) try { t = a && typeof a.summary === "function" ? a.summary() : ""; } catch (e) { } return t || (ABOUT[id] ? ABOUT[id][0].split(/[.:]/)[0] : ""); };
        function hubTop(on) {
            const h = el("div", "hh pg"), lg = el("span", "lg", "aGolden"); lg.appendChild(el("i", null, " for Fluxer")); h.append(lg, el("small", "ver", AGF.version)); h.appendChild(el("span", "sp"));
            const seg = el("span", "seg"); seg.setAttribute("role", "tablist");
            for (const [id, n] of PAGES()) { const b = el("button", id === on ? "on" : "", n); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(id === on)); b.onclick = () => { homeQ = ""; quickEdit = false; if (id === "plugins") plugGrp = plugSel = ""; hubOpen(id); }; seg.appendChild(b); }
            const x = el("button", "hb x", "✕"); x.title = "Close (Esc)"; x.onclick = hubClose; h.append(seg, x); return h;
        }
        const head6 = (t, btn, fn) => { const h = el("h6", null, t); if (btn) { h.appendChild(el("span", "sp")); const b = el("button", "hb", btn); b.type = "button"; b.onclick = fn; h.appendChild(b); } return h; };
        function sw(label, on, fn) { const b = el("button", "sw" + (on ? " on" : "")); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!on)); b.setAttribute("aria-label", label); b.appendChild(el("i"));
            b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); fn(b.getAttribute("aria-checked") !== "true"); }; return b; }
        function line(label, desc, right, open) { const d = el("div", "ln" + (open ? " go" : "")), t = el("div", "lt"); t.appendChild(el("span", null, label)); if (desc) t.appendChild(el("small", null, desc)); d.appendChild(t); if (right) d.appendChild(right); if (open) { d.appendChild(el("span", "ar", "›")); d.tabIndex = 0; d.setAttribute("role", "button"); d.onclick = open; d.onkeydown = (e) => { if (e.key === "Enter" && e.target === d) open(); }; } return d; }
        function prefLine(id, k, d, plain) {
            const pr = window.agPrefs[id], label = d.label || k, desc = plain ? "" : d.description || "", val = () => { try { const v = pr.get(k); return v === undefined ? d.default : v; } catch (e) { return d.default; } }, put = (v) => { try { pr.set(k, v); } catch (e) { toast(String(e.message || e), true); } };
            if (d.type === "boolean") return line(label, desc, sw(label, val(), (v) => { put(v); hubDraw(); }));
            if (d.type === "select") { const i = el("select", "agcb-sel"); i.setAttribute("aria-label", label); for (const o of d.options || []) { const op = el("option", null, o.label || String(o.value)); op.value = String(o.value); i.appendChild(op); } i.value = String(val()); i.onchange = () => { const o = (d.options || []).find((x) => String(x.value) === i.value); put(o ? o.value : i.value); }; return line(label, desc, i); }
            if (d.type === "number") { const i = el("input", "agcb-sel num"); i.type = "number"; i.setAttribute("aria-label", label); for (const a of ["min", "max", "step"]) if (d[a] != null) i[a] = d[a]; i.value = String(val()); i.onchange = () => { let v = Number(i.value); if (!isFinite(v)) return; if (d.min != null) v = Math.max(d.min, v); if (d.max != null) v = Math.min(d.max, v); i.value = String(v); put(v); hubPlace(); }; return line(label, desc, i); }
            return line(label, desc, null, () => { prefsQuery = label; hubOpen("set:" + id); });
        }
        const ownOn = (id) => { const pr = pluginOn(id) && (window.agPrefs || {})[id]; return pr && pr.schema && pr.schema.on && pr.schema.on.type === "boolean" ? pr : null; };
        const plugIsOn = (id) => { const pr = ownOn(id); return pluginOn(id) && (!pr || pr.get("on") === true); };
        const canSwitch = (id) => id !== "chat-bar" && (!!ownOn(id) || !!(AGF && AGF.setEnabled && AGF.defs.has(id) && id !== "agolden-fluxer"));
        const plugSwitch = (id) => sw(nameOf(id), plugIsOn(id), (v) => { const pr = ownOn(id); if (pr) pr.set("on", v); else AGF.setEnabled(id, v); setTimeout(() => { hubDraw(); window.dispatchEvent(new Event("agactions")); }, 60); });
        const pinsNow = () => String(S.get("pinned") || "").split(",").filter((x) => x && x !== "aG");
        function openPlug(id) { if (pluginOn(id)) hubOpen(id); else { plugGrp = groupOf(id); plugSel = id; hubOpen("plugins"); } }
        function plugLine(id, icon, onPick) {
            const d = el("div", "ln go pl" + (plugSel === id ? " cur" : "")), ti = el("span", "ti"), t = el("div", "lt"); ti.innerHTML = icon; t.append(el("b", null, short(nameOf(id))), el("small", null, sumOf(id))); d.append(ti, t); d.dataset.plug = id;
            if (canSwitch(id)) d.appendChild(plugSwitch(id)); else d.appendChild(el("span", "ar", "›"));
            d.tabIndex = 0; d.setAttribute("role", "button"); d.onclick = () => onPick(id); d.onkeydown = (e) => { if (e.key === "Enter" && e.target === d) onPick(id); }; d.oncontextmenu = (e) => plugMenu(id, nameOf(id), e); return d;
        }
        function findBox(body, place) {
            const q = el("input", "agq"); q.type = "search"; q.placeholder = place; q.value = homeQ;
            q.oninput = () => { homeQ = q.value; hubDraw(); const n = hub && hub.querySelector(".agq"); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }; body.appendChild(q);
        }
        function results(body, only) {
            const t = homeQ.trim().toLowerCase(); let n = 0;
            if (!only) { const l = allTiles().filter((x) => here(x[0]) && x[0] !== "chat-bar" && (x[1] + " " + (ABOUT[x[0]] ? ABOUT[x[0]][0] : "") + " " + sumOf(x[0])).toLowerCase().includes(t)); if (l.length) { body.appendChild(head6("Plugins")); for (const x of l) { body.appendChild(plugLine(x[0], x[2], openPlug)); n++; } } }
            const sets = []; for (const [id, pr] of Object.entries(window.agPrefs || {})) if (pr && pr.schema) for (const [k, d] of Object.entries(pr.schema)) if (d && typeof d === "object" && !d.hidden && !/^leave:/.test(k) && ((d.label || k) + " " + (d.description || "") + " " + (pr.name || "")).toLowerCase().includes(t)) sets.push([id, k, d]);
            if (sets.length) { body.appendChild(head6("Settings")); for (const [id, k, d] of sets.slice(0, 30)) { const l = prefLine(id, k, d); l.querySelector(".lt").prepend(el("small", "of", short(window.agPrefs[id].name || id))); body.appendChild(l); n++; } if (sets.length > 30) body.appendChild(el("div", "note", (sets.length - 30) + " more: type a longer word.")); }
            if (only) for (const r of (window.agSettings || []).filter((r) => (r.label + " " + (r.desc || "")).toLowerCase().includes(t))) { body.appendChild(rowOf(r)); n++; }
            if (!only) { const f = (window.agFeed || []).filter((x) => String(x.text || "").toLowerCase().includes(t)).slice(0, 8); if (f.length) { body.appendChild(head6("What they did")); body.appendChild(feedList(f)); n++; } }
            if (!n) body.appendChild(el("div", "note", "Nothing matches."));
        }
        const feedAt = (f) => f.at || f.t || 0;
        function feedList(list) {
            const fd = el("div", "feed");
            for (const f of list) { const from = f.from || f.id, d = el("div"); d.append(el("span", null, feedAt(f) ? new Date(feedAt(f)).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : ""), el("span", null, f.icon || "•"), el("b", null, f.text)); d.lastChild.style.fontWeight = "500"; if (f.go) d.title = "Go to the message";
                d.onclick = () => { if (f.go) { try { f.go(); hubClose(); return; } catch (e) { } } if (from) hubOpen(from); }; fd.appendChild(d); }
            return fd;
        }
        function nowCards() {
            const out = [];
            for (const [id, a] of Object.entries(window.agActions)) if (typeof a.now === "function" && pluginOn(id) && !hiddenTiles().includes(id)) try { const n = a.now(); if (n) out.push(Object.assign({ id }, n)); } catch (e) { }
            if (pluginOn("chat-summary") && !hiddenTiles().includes("chat-summary")) try { const cid = store("SelectedChannelStore")?.getChannelId?.(), n = cid ? store("ReadStateStore")?.getUnreadCount?.(cid) || 0 : 0; if (n >= 25) out.push({ id: "chat-summary", title: n + " unread messages", sub: "in " + ((store("ChannelStore")?.getChannel?.(cid) || {}).name || "this chat"), buttons: [["Sum it up", () => hubOpen("chat-summary")]] }); } catch (e) { }
            return out.slice(0, 3);
        }
        function homeView(body) {
            if (AGF.running.size < 3) { const c = el("div", "card"), r = el("div", "qk"), b = el("button", "hb on", "Open the plugin store"); b.type = "button"; b.onclick = () => hubOpen("store"); r.appendChild(b); c.append(el("b", null, "No plugins yet"), el("div", "note", "Add the ones you want: each starts with its options switched off."), r); body.appendChild(c); return; }
            const now = nowCards();
            if (now.length) { body.appendChild(head6("Right now")); const g = el("div", "now"); body.appendChild(g);
                for (const n of now) { const c = el("div", "card"), t = el("div", "ct"), ti = el("span", "ti"); ti.innerHTML = (allTiles().find((x) => x[0] === n.id) || [0, 0, PLUG])[2]; t.append(ti, el("b", null, n.title)); c.appendChild(t); if (n.sub) c.appendChild(el("small", null, n.sub));
                    if (n.buttons && n.buttons.length) { const r = el("div", "qk"); for (const [l, f] of n.buttons) { const b = el("button", "hb", l); b.type = "button"; b.onclick = () => { try { f(); } catch (e) { toast(String(e.message || e), true); } setTimeout(hubDraw, 200); }; r.appendChild(b); } c.appendChild(r); } g.appendChild(c); } }
            const two = el("div", wide(640) ? "two" : ""), left = el("div"), right = el("div"); two.append(left, right); body.appendChild(two);
            const off = new Set(String(S.get("quickHidden") || "").split("|").filter(Boolean)), all = [];
            for (const [id] of allTiles()) { const a = window.agActions[id]; if (a && pluginOn(id) && !hiddenTiles().includes(id) && Array.isArray(a.quick)) for (const q of a.quick) all.push([id + ":" + q.label, q, a.name || id, String(q.label).replace(/^[^\p{L}\p{N}]+/u, "") || q.label]); }
            left.appendChild(head6("Quick switches", all.length ? (quickEdit ? "Done" : "Change") : "", () => { quickEdit = !quickEdit; hubDraw(); }));
            for (const [key, q, from, name] of all) { const shown = !off.has(key); if (!quickEdit && !shown) continue; let on = false; try { on = !!q.on(); } catch (e) { }
                if (quickEdit) { const b = el("button", "hb" + (shown ? " on" : ""), shown ? "Shown" : "Left out"); b.type = "button"; b.onclick = () => { if (shown) off.add(key); else off.delete(key); S.set("quickHidden", [...off].join("|")); hubDraw(); }; left.appendChild(line(name, from, b)); }
                else { const l = line(name, "", sw(name, on, () => { try { q.toggle(); } catch (e) { } setTimeout(hubDraw, 150); })); l.title = from; left.appendChild(l); } }
            if (!all.length) left.appendChild(el("div", "note", "Your plugins have no quick switches yet.")); else if (!quickEdit && all.every(([k]) => off.has(k))) left.appendChild(el("div", "note", "All left out: press Change."));
            const feed = [...(window.agFeed || [])].sort((a, b) => feedAt(b) - feedAt(a)).slice(0, 8);
            right.appendChild(head6("What they did", feed.length ? "Clear" : "", () => { window.agFeed = []; hubDraw(); }));
            right.appendChild(feed.length ? feedList(feed) : el("div", "note", "Nothing yet. Things like a voice move or an update show here."));
            const pins = pinsNow().filter(pluginOn); body.appendChild(head6("Pinned", "All plugins", () => hubOpen("plugins")));
            if (pins.length) { const r = el("div", "qk"); for (const id of pins) { const p = allTiles().find((x) => x[0] === id); if (!p) continue; const b = el("button", "hb pin"); b.type = "button"; const i = el("span", "ti"); i.innerHTML = p[2]; b.append(i, short(p[1])); b.onclick = () => hubOpen(id); b.oncontextmenu = (e) => plugMenu(id, p[1], e); r.appendChild(b); } body.appendChild(r); }
            else body.appendChild(el("div", "note", "Right-click a plugin on the Plugins page and choose Pin: it sits here and in the message bar."));
            const hid = hiddenTiles(); if (hid.length) { const h = el("div", "note"); h.textContent = "Left out of Home: " + hid.map((id) => short(nameOf(id))).join(", ") + " · "; const sh = el("button", "hb", "Show them again"); sh.onclick = () => { S.set("hiddenTiles", ""); hubDraw(); }; h.appendChild(sh); body.appendChild(h); }
        }
        function plugsView(body) {
            const list = allTiles().filter((t) => here(t[0]) && t[0] !== "chat-bar"), fun = list.filter((t) => FUN.includes(t[0])), inGrp = (g) => list.filter((t) => groupOf(t[0]) === g), big = wide(740);
            const box = el("div", "plugs" + (big ? " big" : wide(560) ? " mid" : "")), rail = el("div", "rail"), mid = el("div", "mid"); box.appendChild(rail); box.appendChild(mid); body.appendChild(box);
            for (const [k, n, c] of [["", "All", list.length || " "], ...GROUPS.map((g) => [g[0], g[1], inGrp(g[0]).length])]) { if (!c) continue; const b = el("button", k === (plugGrp === "fun" ? "pics" : plugGrp) ? "on" : ""); b.type = "button"; b.append(el("span", null, n), el("small", null, String(c))); b.onclick = () => { plugGrp = k; plugSel = ""; hubDraw(); }; rail.appendChild(b); }
            const shown = plugGrp === "fun" ? fun : (plugGrp ? inGrp(plugGrp) : list).filter((t) => fun.length < 2 || !FUN.includes(t[0]));
            if (plugGrp === "fun") mid.appendChild(head6("Fun GIFs", "← Pictures and GIFs", () => { plugGrp = "pics"; plugSel = ""; hubDraw(); }));
            if (big && !shown.some((t) => t[0] === plugSel)) plugSel = shown.length ? shown[0][0] : "";
            const pick = (id) => { if (wide(740) && plugSel !== id) { plugSel = id; hubDraw(); } else if (wide(740) || pluginOn(id)) openPlugScreen(id); };
            for (const t of shown) mid.appendChild(plugLine(t[0], t[2], pick));
            if (plugGrp !== "fun" && fun.length > 1 && (!plugGrp || plugGrp === "pics")) { const d = el("div", "ln go pl"), ti = el("span", "ti"), tx = el("div", "lt"); ti.innerHTML = GROUPS[0][2]; tx.append(el("b", null, "Fun GIFs"), el("small", null, fun.map((t) => short(t[1])).join(", "))); d.append(ti, tx, el("span", "ar", fun.length + " ›")); d.tabIndex = 0; d.setAttribute("role", "button"); d.onclick = () => { plugGrp = "fun"; plugSel = ""; hubDraw(); }; d.onkeydown = (e) => { if (e.key === "Enter") d.onclick(); }; mid.appendChild(d); }
            if (big && plugSel) box.appendChild(plugDetails(plugSel));
            if (!list.length) { const r = el("div", "qk"), b = el("button", "hb on", "Open the plugin store"); b.type = "button"; b.onclick = () => hubOpen("store"); r.appendChild(b); mid.append(el("div", "note", "Nothing added yet."), r); }
        }
        const openPlugScreen = (id) => { if (pluginOn(id)) hubOpen(id); };
        function plugDetails(id) {
            const d = el("div", "det"), t = allTiles().find((x) => x[0] === id) || [id, id, PLUG], h = el("div", "ct"), ti = el("span", "ti"), a = window.agActions[id], pr = pluginOn(id) && (window.agPrefs || {})[id]; ti.innerHTML = t[2]; h.append(ti, el("b", null, short(t[1]))); if (canSwitch(id)) h.appendChild(plugSwitch(id)); d.appendChild(h);
            d.appendChild(el("div", "about", (ABOUT[id] && ABOUT[id][0]) || (AGF && AGF.status && AGF.status[id] && AGF.status[id].how) || "This plugin works by itself."));
            const on = pr ? Object.entries(pr.schema || {}).filter(([k, x]) => x && x.type === "boolean" && !x.hidden && k !== "on") : []; for (const [k, x] of on.slice(0, 6)) { const l = prefLine(id, k, x, true); if (x.description) l.title = x.description; d.appendChild(l); }
            const r = el("div", "qk"), add = (n, f, g) => { const b = el("button", "hb" + (g ? " on" : ""), n); b.type = "button"; b.onclick = f; r.appendChild(b); };
            if (pluginOn(id) && (a || ABOUT[id])) add("Open", () => hubOpen(id), true); if (pr && Object.keys(pr.schema || {}).length) add(on.length > 6 ? "All " + Object.keys(pr.schema).length + " settings" : "Its settings", () => hubOpen("set:" + id));
            if (pluginOn(id)) { const p = pinsNow().includes(id); add(p ? "Unpin" : "Pin", () => { const l = String(S.get("pinned") || "").split(",").filter(Boolean); S.set("pinned", (p ? l.filter((x) => x !== id) : l.includes("aG") ? (l.splice(l.indexOf("aG"), 0, id), l) : [...l, id]).join(",")); draw(); hubDraw(); }); }
            d.appendChild(r); return d;
        }
        const rowOf = (r) => typeof r.open === "function" ? line(r.label, typeof r.desc === "function" ? r.desc() : r.desc, null, r.open) : line(r.label, typeof r.desc === "function" ? r.desc() : r.desc, sw(r.label, r.get(), (v) => { r.set(v); hubDraw(); }));
        function setsView(body) {
            const own = (k) => prefLine("chat-bar", k, settings[k]), ai = Object.entries(window.agPrefs || {}).filter(([, p]) => p && p.schema && p.schema.model).map(([id, p]) => line(short(p.name || id), "Its Claude model", null, () => hubOpen("set:" + id)));
            const G = [["AI and internet", ai], ["Where it works", []], ["Looks", ["ownIcons", "look", "motion", "gold", "hubWidth"].filter((k) => settings[k]).map(own)], ["Buttons in the message bar", Object.keys(settings).filter((k) => /^hide[A-Z]/.test(k) || (S.get("ownIcons") === true && /^leave:/.test(k) && pluginOn(k.slice(6)))).map(own)], ["Copies and updates", []], ["How they do", []], ["Danger zone", []]];
            for (const r of window.agSettings || []) { let g = G.find((x) => x[0] === r.group); if (!g) G.push(g = [r.group, []]); if (r.first) g[1].unshift(rowOf(r)); else g[1].push(rowOf(r)); }
            const cols = [el("div")]; if (wide(640)) cols.push(el("div")); const box = el("div", cols.length > 1 ? "two" : ""); box.append(...cols); body.appendChild(box);
            for (const [t, rows] of G) { if (!rows.length) continue; const s = el("div", "sec"); s.append(head6(t), ...rows); cols.reduce((a, b) => (b.offsetHeight < a.offsetHeight ? b : a)).appendChild(s); }
        }
        function hubDraw() {
            if (!hub) return; const keep = hub.querySelector(".hbody")?.scrollTop || 0; hub.textContent = "";
            if (String(hubView).startsWith("set:")) { prefsView(hubView.slice(4)); return; }
            if (isPage(hubView)) {
                hub.appendChild(hubTop(hubView)); const body = el("div", "hbody"), pg = (window.agPages || []).find((p) => p.id === hubView); hub.appendChild(body);
                if (pg) { try { pg.render(body); } catch (e) { body.textContent = pg.name + ": " + (e.message || e); } body.scrollTop = keep; return; }
                findBox(body, hubView === "settings" ? "Search the settings of the menu and of every plugin" : wide(640) ? "Search your plugins, their settings and what they did" : "Search");
                if (homeQ.trim()) results(body, hubView === "settings"); else if (hubView === "home") homeView(body); else if (hubView === "plugins") plugsView(body); else setsView(body);
                body.scrollTop = keep; return;
            }
            {
                const p = PLUGINS.find((x) => x[0] === hubView) || [hubView, (window.agActions[hubView] && window.agActions[hubView].name) || hubView, (window.agActions[hubView] && window.agActions[hubView].icon) || "", ""];
                const a = window.agActions[hubView];
                const hd = hubHead(p[1], p[2], true, (window.agActions[hubView] && window.agActions[hubView].settingsName) || p[1]); hd.oncontextmenu = (e) => plugMenu(p[0], p[1], e); hub.appendChild(hd);
                const body = el("div", "hbody"); hub.appendChild(body);
                if (a && a.tab && typeof a.tab.render === "function") { const box = el("div"); box.style.cssText = "display:flex;flex-direction:column;gap:10px;min-height:0"; body.appendChild(box); hubLeave = a.tab.leave || null; try { a.tab.render(box); } catch (e) { box.textContent = p[1] + ": " + (e.message || e); } return; }
                if (a && Array.isArray(a.commands) && a.commands.length) { commandForms(body, a, p[1]); return; }
                const ab = ABOUT[hubView] || ["", []];
                body.appendChild(el("div", "about", ab[0] || "This plugin works by itself."));
                const row = el("div", "qk");
                for (const [label, how] of ab[1]) { const b = el("button", "hb on", label); b.onclick = () => { if (how === "run") { const act = window.agActions[p[0]]; if (act && typeof act.run === "function") hubClose(); run(p[0], p[1], p[3], b); } else { hubClose(); try { dispatcher().dispatchToLastSubscribed("INSERT_TEXT", { plainText: how, rawText: how }); } catch (e) { toast("Type " + how.trim() + " in the message box.", true); } } }; row.appendChild(b); }
                if (row.children.length) body.appendChild(row);
                if (a && Array.isArray(a.items)) { body.appendChild(el("h6", null, "More")); const r2 = el("div", "qk"); for (const it of a.items) { const b = el("button", "hb", it.label); b.onclick = () => { try { it.run(); } catch (e) { toast(String(e.message || e), true); } }; r2.appendChild(b); } body.appendChild(r2); }
                body.appendChild(el("div", "note", ab[1].some((x) => x[1] !== "run") ? "Its own screen comes in a later update; for now the button types its command in the message box (press Enter or fill in its options)." : ""));
                return;
            }
        }
        const hubFeed = () => { if (hub && hubView === "home") hubDraw(); }; window.addEventListener("agfeed", hubFeed);
        const hubTimer = setInterval(() => { if (hub) { hubPlace(); if (hubView === "home" && !hubLeave && !(document.activeElement && document.activeElement.classList.contains("agq"))) hubDraw(); } }, 15000);
        const hubOutside = (e) => { if (hub && !hub.contains(e.target) && !(menu && menu.contains(e.target)) && !(e.target.closest && e.target.closest('.agcb, [class*="contextMenu"], [role="menu"], .agv-menu, .agcb-menu, .gp-menu'))) hubClose(); };
        const hubEsc = (e) => { if (e.key === "Escape" && hub && !menu) { e.stopPropagation(); hubClose(); } };
        document.addEventListener("mousedown", hubOutside, true); document.addEventListener("keydown", hubEsc, true);
        const hubResize = () => hubPlace(); window.addEventListener("resize", hubResize);

        const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { draw(); hideRules(); }); };
        obs = new MutationObserver(tick); obs.observe(document.body, { childList: true, subtree: true });
        const outside = (e) => { if (menu && !menu.contains(e.target)) closeMenu(); };
        const esc = (e) => { if (e.key === "Escape" && menu) { e.stopPropagation(); closeMenu(); } };
        document.addEventListener("mousedown", outside, true); document.addEventListener("keydown", esc, true);
        window.addEventListener("agactions", tick);
        tick();
        ctx.onDispose(() => { document.documentElement.removeAttribute("data-ag-theme"); delete window.agOpenSettings; delete window.agOpenHub; if (window.agPrefs) delete window.agPrefs["chat-bar"]; hubClose(); clearInterval(hubTimer); window.removeEventListener("agfeed", hubFeed); window.removeEventListener("resize", hubResize); document.removeEventListener("mousedown", hubOutside, true); document.removeEventListener("keydown", hubEsc, true); if (window.agHub && window.agHub.close === hubClose) delete window.agHub; obs && obs.disconnect(); closeMenu(); style.remove(); document.querySelectorAll(".agcb").forEach((x) => x.remove()); document.querySelectorAll("[data-agcb-hide]").forEach((x) => x.removeAttribute("data-agcb-hide")); document.removeEventListener("mousedown", outside, true); document.removeEventListener("keydown", esc, true); window.removeEventListener("agactions", tick); });
    },
    stop() { },
});

});
