window.__agFluxer && window.__agFluxer.define("agolden-menus", {"id":"agolden-menus","name":"Menus","version":"1.0.0","description":"Hide, fold or rename right-click options."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, React, Menu } = require("@agolden/api");
const h = (...a) => React.createElement(...a);

const settings = {
    enabled: { type: "boolean", label: "Tidy my right-click menus", description: "Off: every menu is as Fluxer has it", default: false },
    learn: { type: "boolean", label: "Remember the options I meet", description: "So they show up on its screen to choose from (just their names, on this computer)", default: false },
    moreLabel: { type: "string", label: "Name of the folded part", description: "", default: "More…" },
};
const MENUS = ["message", "user-context", "channel-context", "guild-context", "gdm-context", "thread-context", "image-context", "textarea-context", "expression-picker", "dev-context", "user-profile-actions", "guild-header-popout"];
const NICE = { "message": "Message", "user-context": "Person", "channel-context": "Channel", "guild-context": "Server", "gdm-context": "Group DM", "thread-context": "Thread", "image-context": "Picture", "textarea-context": "Message box", "expression-picker": "Emoji & stickers", "dev-context": "Developer", "user-profile-actions": "Profile", "guild-header-popout": "Server name" };

let CTX = null;
const rules = () => { try { const r = CTX && CTX.settings.get("rules"); return r && typeof r === "object" ? r : {}; } catch (e) { return {}; } };
const seenAll = () => { try { const r = CTX && CTX.settings.get("seen"); return r && typeof r === "object" ? r : {}; } catch (e) { return {}; } };
let seenBuf = null, seenT = 0;
const norm = (id) => String(id).replace(/\d{15,21}/g, "#");
function tidyKeys(o) { const out = {}; for (const [k, v] of Object.entries(o || {})) { const i = k.indexOf("|"), nk = i < 0 ? k : k.slice(0, i + 1) + norm(k.slice(i + 1)); if (!(nk in out) || nk === k) out[nk] = v; } return out; }
function learn(menu, id, label) {
    if (!CTX || CTX.settings.get("learn") !== true || !id) return;
    const k = menu + "|" + norm(id); seenBuf = seenBuf || Object.assign({}, seenAll());
    if (seenBuf[k] === label) return; seenBuf[k] = label;
    const keys = Object.keys(seenBuf); if (keys.length > 600) for (const x of keys.slice(0, keys.length - 600)) delete seenBuf[x];
    if (!seenT) seenT = setTimeout(() => { seenT = 0; if (CTX && seenBuf) CTX.settings.set("seen", seenBuf); seenBuf = null; }, 1500);
}

let steadyOff = null;
function steady() {
    if (steadyOff) return;
    const OURS = '[role="menu"] [id*="-ag"]', OPEN = '[role="menu"] [id*="-ag"][aria-expanded="true"]';
    let last = null, held = null, timer = 0, on = null;
    const within = (el, x, y) => { const r = el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
    const subOf = (item) => { for (let n = item.parentElement; n && !n.matches('[role="menu"]'); n = n.parentElement) { const m = n.querySelector('[role="menu"]'); if (m) return m; } return null; };
    const cur = () => { const all = [...document.querySelectorAll(OPEN)], item = all[all.length - 1], sub = item && subOf(item); return sub ? { item, sub } : null; };
    const side = (ax, ay, bx, by, px, py) => (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    const heading = (sub, x, y) => {
        if (!last || (last.x === x && last.y === y)) return !!held; const r = sub.getBoundingClientRect(), ex = r.left >= last.x ? r.left : r.right;
        const a = side(last.x, last.y, ex, r.top - 8, x, y), b = side(ex, r.top - 8, ex, r.bottom + 8, x, y), c = side(ex, r.bottom + 8, last.x, last.y, x, y);
        return (a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0);
    };
    const release = () => {
        clearTimeout(timer); timer = 0; const from = held; held = null; if (!from || !from.isConnected || !last) return;
        const to = document.elementFromPoint(last.x, last.y);
        from.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, cancelable: true, view: window, relatedTarget: to, clientX: last.x, clientY: last.y }));
    };
    const over = (e) => {
        if (!e.isTrusted) return;
        const c = cur(), x = e.clientX, y = e.clientY; if (!c || within(c.item, x, y)) return;
        if (within(c.sub, x, y)) { clearTimeout(timer); timer = 0; held = null; return; }
        if (!held && on !== c.item) return;
        if (!heading(c.sub, x, y)) return;
        if (!held) held = e.target;
        e.stopImmediatePropagation();
    };
    const move = (e) => {
        if (!e.isTrusted) return;
        if (!document.querySelector(OURS)) { steadyOff(); return; }
        const x = e.clientX, y = e.clientY;
        if (held) { const c = cur(), go = c && !within(c.item, x, y) && !within(c.sub, x, y) && heading(c.sub, x, y); last = { x, y }; clearTimeout(timer); if (go) timer = setTimeout(release, 350); else release(); return; }
        last = { x, y };
        const c = cur(), other = e.target.closest && e.target.closest('[role^="menuitem"]');
        if (c && within(c.item, x, y)) on = c.item; else if (other || !c) on = null;
    };
    window.addEventListener("mouseout", over, true); window.addEventListener("mouseover", over, true); window.addEventListener("mousemove", move, true);
    steadyOff = () => { clearTimeout(timer); window.removeEventListener("mouseout", over, true); window.removeEventListener("mouseover", over, true); window.removeEventListener("mousemove", move, true); steadyOff = null; };
}
const LABEL = '[class*="itemLabel"], [class*="itemTitle"]';
const itemsOf = (menu) => [...menu.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]')].filter((it) => !it.closest("[data-agmn-own]") && !it.closest('[data-flx*="reactions-header"]'));
const labelOf = (it) => { const l = it.querySelector(LABEL); return String(((l && l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.nodeValue : (l || it).textContent) || "")).trim(); };
const gone = (n) => !!n.closest('[data-agmn="hide"], [data-agmn="hide-group"]');
function tidyMenu(x) {
    if (!CTX) return;
    const menu = x.menu, kind = x.kind, on = CTX.settings.get("enabled") === true;
    let folded = null;
    const pass = () => {
        const R = on ? rules() : {}, more = [];
        const strip = menu.querySelector('[data-flx*="reactions-header"]');
        if (strip) { learn(kind, "Quick reactions", "Quick reactions"); const r = R[kind + "|Quick reactions"]; if (r && r.how !== "show") strip.setAttribute("data-agmn", "hide"); }
        for (const it of itemsOf(menu)) {
            const orig = it.dataset.agmnName || labelOf(it); if (!orig) continue;
            const id = it.dataset.agId || orig; it.dataset.agmnName = orig; learn(kind, id, orig);
            const nid = norm(id), r = R[kind + "|" + nid] || R["*|" + nid] || R[kind + "|" + id];
            const lab = it.querySelector(LABEL), tn = lab && lab.firstChild && lab.firstChild.nodeType === 3 ? lab.firstChild : null;
            if (tn) { const want = (r && r.name) || orig; if (tn.nodeValue !== want) tn.nodeValue = want; }
            const sub = it.getAttribute("aria-haspopup") === "menu" || it.getAttribute("aria-haspopup") === "true";
            if (r && (r.how === "hide" || (r.how === "more" && !sub && x.add))) { it.setAttribute("data-agmn", "hide"); if (r.how === "more") more.push({ it, label: (r && r.name) || orig }); }
            else if (it.getAttribute("data-agmn") === "hide") it.removeAttribute("data-agmn");
        }
        const host = menu.querySelector('[data-flx="ui.action-menu.context-menu.menu-scroller"]') || menu.querySelector('[class*="menuScrollerContent"]') || menu;
        for (const n of host.querySelectorAll('[data-agmn="hide-group"], [data-agmn="sep"]')) n.removeAttribute("data-agmn");
        for (const g of host.children) if (g.getAttribute("role") === "group" && !g.hasAttribute("data-agmn-own")) { const its = g.querySelectorAll('[role^="menuitem"]'); if (its.length && [...its].every(gone)) g.setAttribute("data-agmn", "hide-group"); }
        let prevSep = true, lastSep = null;
        for (const n of host.children) {
            if (n.getAttribute("data-agmn") === "hide-group" || n.getAttribute("data-agmn") === "hide") continue;
            if (n.getAttribute("role") === "separator") { if (prevSep) n.setAttribute("data-agmn", "sep"); else { prevSep = true; lastSep = n; } continue; }
            if (n.getAttribute("data-agmn-own") === "more" && !n.children.length) continue;
            prevSep = false; lastSep = null;
        }
        if (lastSep) lastSep.setAttribute("data-agmn", "sep");
        return more;
    };
    const more = pass();
    if (more.length && x.add) {
        const grp = x.add([h(Menu.Item, { id: "agmn-more", label: String(CTX.settings.get("moreLabel") || "More…") },
            ...more.map((m, i) => h(Menu.Item, { id: "agmn-more-" + i, key: "agmn-more-" + i, label: m.label, agBeforeClose: true, action: () => { m.it.click(); } })))]);
        if (grp) { grp.setAttribute("data-agmn-own", "more"); const s = grp.previousElementSibling; if (s && s.getAttribute("role") === "separator") s.setAttribute("data-agmn-own", "sep"); folded = grp; }
    }
    let t = 0; const mo = new MutationObserver(() => { if (!menu.isConnected) return mo.disconnect(); if (!t) t = setTimeout(() => { t = 0; try { pass(); } catch (e) { } }, 30); });
    mo.observe(menu, { childList: true, subtree: true, characterData: true });
    setTimeout(() => { if (!menu.isConnected) mo.disconnect(); }, 600000);
}

module.exports = definePlugin({
    settings,
    css: '[data-agmn="hide"], [data-agmn="hide-group"], [data-agmn="sep"] { display: none !important; }',
    start(ctx) { return agWait("agolden-menus", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        CTX = ctx; const S = ctx.settings;
        try { for (const key of ["seen", "rules"]) { const o = S.get(key); if (o && typeof o === "object") { const t = tidyKeys(o); if (Object.keys(t).length !== Object.keys(o).length) S.set(key, t); } } } catch (e) {}
        window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-menus"] = { name: "aGolden Menus", schema: settings, get: (k) => S.get(k), set: (k, v) => S.set(k, v) };
        ctx.onDispose(window.__agFluxer.onMenu(tidyMenu));
        try { ctx.contextMenu(MENUS, () => { steady(); }); } catch (e) { }
        window.agSteadyMenus = true; ctx.onDispose(() => { delete window.agSteadyMenus; if (steadyOff) steadyOff(); });
        ctx.onDispose(() => { if (seenT) { clearTimeout(seenT); seenT = 0; if (seenBuf) S.set("seen", seenBuf); } CTX = null; if (window.agPrefs) delete window.agPrefs["agolden-menus"]; });

        let tab = "message";
        window.agActions = window.agActions || {};
        window.agActions["agolden-menus"] = { name: "aGolden Menus",
            icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h4"/><path d="m15 15 4 4"/></svg>',
            summary: () => { const r = Object.values(rules()); const hid = r.filter((x) => x.how === "hide").length, mo = r.filter((x) => x.how === "more").length, rn = r.filter((x) => x.name).length; return S.get("enabled") !== true ? "Off" : (hid || mo || rn) ? hid + " hidden · " + mo + " in More… · " + rn + " renamed" : "Right-click menus as you want them"; },
            quick: [{ label: "🧹 Tidy menus", on: () => S.get("enabled") === true, toggle: () => S.set("enabled", S.get("enabled") !== true) }],
            tab: { render(box) {
                const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
                const seen = seenAll(), menus = [...new Set(["message", "user-context", ...Object.keys(seen).map((k) => k.split("|")[0])])];
                const top = el("div", "qk"); for (const m of menus) { const n = Object.keys(seen).filter((k) => k.startsWith(m + "|")).length; const b = el("button", "hb" + (m === tab ? " on" : ""), (NICE[m] || m) + " (" + n + ")"); b.onclick = () => { tab = m; window.agHub.open("agolden-menus"); }; top.appendChild(b); }
                box.appendChild(top);
                const q = el("input", "agcb-q"); q.type = "search"; q.placeholder = "Search the " + (NICE[tab] || tab).toLowerCase() + " menu's options"; box.appendChild(q);
                const list = el("div"); list.style.cssText = "display:flex;flex-direction:column;gap:4px"; box.appendChild(list);
                const setRule = (k, change) => { const all = Object.assign({}, rules()); const r = Object.assign({ how: "show", name: "" }, all[k], change); if (r.how === "show" && !r.name) delete all[k]; else all[k] = r; S.set("rules", all); };
                const draw = () => {
                    list.textContent = ""; const t = q.value.trim().toLowerCase(), R = rules();
                    const items = Object.entries(seen).filter(([k, l]) => k.startsWith(tab + "|") && (!t || (l + " " + k).toLowerCase().includes(t))).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
                    if (!items.length) list.appendChild(el("div", "note", Object.keys(seen).some((k) => k.startsWith(tab + "|")) ? "Nothing matches." : "Open a " + (NICE[tab] || tab).toLowerCase() + " right-click menu once in Fluxer: its options show up here."));
                    for (const [k, label] of items) {
                        const r = R[k] || { how: "show", name: "" }, row = el("div"); row.style.cssText = "display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,200px) auto auto auto;gap:6px;align-items:center";
                        const nm = el("span", null, label); nm.title = k.split("|")[1]; nm.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13.5px" + (r.how === "hide" ? ";text-decoration:line-through;opacity:.55" : "");
                        const rn = el("input", "agcb-q"); rn.placeholder = "Rename…"; rn.value = r.name || ""; rn.onchange = () => { setRule(k, { name: rn.value.trim().slice(0, 60) }); };
                        row.append(nm, rn);
                        for (const [how, txt] of [["show", "Show"], ["more", "In More…"], ["hide", "Hidden"]]) { const b = el("button", "hb" + (r.how === how ? " on" : ""), txt); b.onclick = () => { setRule(k, { how }); draw(); }; row.appendChild(b); }
                        list.appendChild(row);
                    }
                };
                q.oninput = draw; draw();
                const foot = el("div", "qk"); const all = el("button", "hb", "Show everything again"); let n = 0; all.onclick = () => { if (++n < 2) { all.textContent = "Sure? (" + Object.keys(rules()).length + " choices go)"; return; } S.set("rules", {}); window.agHub.open("agolden-menus"); };
                const forget = el("button", "hb", "Forget the options it met"); forget.onclick = () => { S.set("seen", {}); seenBuf = null; window.agHub.open("agolden-menus"); };
                foot.append(all, forget); box.appendChild(foot);
                box.appendChild(el("div", "note", "Hidden: gone from the menu. In More…: folded into one \"" + (S.get("moreLabel") || "More…") + "\" at the bottom (options that open their own list, like Add reaction, and the server name's menu stay: Hide works on them). A new option from Fluxer or a plugin shows as it is until you choose."));
            } } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { if (window.agActions) delete window.agActions["agolden-menus"]; window.dispatchEvent(new Event("agactions")); });
    },
    stop() { },
});

});
