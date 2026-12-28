window.__agFluxer && window.__agFluxer.define("agolden-privacy", {"id":"agolden-privacy","name":"Privacy","version":"1.0.0","description":"Silent typing, clean links, clean pictures."}, function (require, module, exports, indexedDB) {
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
const { definePlugin, getStore, find, filters } = require("@agolden/api");

const settings = {
    silentTyping: { type: "boolean", label: "Silent typing", description: "Others don't see \"is typing…\" while you type", default: false },
    cleanLinks: { type: "boolean", label: "Clean links", description: "Tracking bits (utm_…, si, fbclid, gclid…) are taken out of links in messages you send or edit (not inside `code`)", default: false },
    extraParams: { type: "string", label: "Clean links: more to remove", description: "Comma-separated, on top of the built-in list", default: "", placeholder: "ref, source" },
    stripImages: { type: "boolean", label: "Clean pictures", description: "Camera, GPS location, dates, editing software and comments are removed from JPEG, PNG, WebP and GIF pictures before they upload; the picture itself isn't re-encoded and keeps its rotation", default: false },
    randomNames: { type: "boolean", label: "Random file names", description: "Files you upload get a random name (IMG_20261205_… can tell when and with what it was taken); the extension stays", default: false },
    unsupported: { type: "select", label: "Pictures it can't clean (HEIC, AVIF, TIFF, RAW…)", default: "ask", options: [
        { value: "ask", label: "Ask me each time" }, { value: "send", label: "Send them as they are" }, { value: "block", label: "Don't send them" }] },
};

const COUNT = { links: 0, pictures: 0, bytes: 0, names: 0 };
let CTX = null;
const feed = (text) => { try { window.agFeed = window.agFeed || []; window.agFeed.unshift({ at: Date.now(), from: "agolden-privacy", icon: "🛡", text }); window.agFeed.length = Math.min(window.agFeed.length, 60); window.dispatchEvent(new Event("agfeed")); } catch (e) { } };

const TRACKERS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "utm_name", "fbclid", "gclid", "dclid", "gbraid", "wbraid", "msclkid", "igshid", "igsh", "mc_eid", "mc_cid", "si", "ref_src", "ref_url", "_hsenc", "_hsmi", "yclid", "twclid", "ttclid", "spm", "s_cid", "mkt_tok", "oly_anon_id", "oly_enc_id", "vero_id", "wickedid", "rb_clickid", "_openstat", "trk", "trkCampaign"];
function cleanLink(link, drop) {
    let u; try { u = new URL(link); } catch (e) { return link; }
    const q = link.indexOf("?"); if (q < 0) return link;
    const h = link.indexOf("#", q), base = link.slice(0, q), query = link.slice(q + 1, h < 0 ? undefined : h), hash = h < 0 ? "" : link.slice(h);
    const parts = query.split("&"), keep = parts.filter((p) => { let k = p.split("=")[0]; try { k = decodeURIComponent(k.replace(/\+/g, " ")); } catch (e) { } return !drop.has(k); });
    if (keep.length === parts.length) return link;
    const rest = keep.filter(Boolean).join("&");
    return base + (rest ? "?" + rest : "") + hash;
}
function cleanMessage(text, drop) {
    if (typeof text !== "string" || !text.includes("http")) return { text, n: 0 };
    let n = 0, out = "", last = 0;
    const doText = (t) => t.replace(/https?:\/\/[^\s<>"'`|*\]]+/g, (raw) => {
        let end = raw.length; const cnt = (s, c) => s.split(c).length - 1;
        while (end > 0) { const c = raw[end - 1], l = raw.slice(0, end); if (".,!?:;~".includes(c) || (c === ")" && cnt(l, ")") > cnt(l, "("))) end--; else break; }
        const link = raw.slice(0, end), clean = cleanLink(link, drop); if (clean !== link) n++;
        return clean + raw.slice(end);
    });
    for (const m of text.matchAll(/```[\s\S]*?```|`[^`\n]*`/g)) { out += doText(text.slice(last, m.index)) + m[0]; last = m.index + m[0].length; }
    out += doText(text.slice(last));
    return { text: out, n };
}

const OTHER_IMG = /\.(hei[cf]s?|avifs?|tiff?|jxl|dng|cr2|nef|arw)$/i, OTHER_TYPE = /^image\/(hei[cf]|avif|tiff|jxl|x-adobe-dng)/i;
function kindOf(b) {
    if (b[0] === 0xFF && b[1] === 0xD8) return "jpeg";
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return "png";
    if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "webp";
    if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "gif";
    return "";
}
const ascii = (b, at, n) => String.fromCharCode(...b.subarray(at, at + n));
function jpegOrientation(seg) {
    if (ascii(seg, 0, 6) !== "Exif\0\0") return 0;
    const t = seg.subarray(6), le = t[0] === 0x49; const u16 = (o) => le ? t[o] | t[o + 1] << 8 : t[o] << 8 | t[o + 1]; const u32 = (o) => le ? (t[o] | t[o + 1] << 8 | t[o + 2] << 16 | t[o + 3] << 24) >>> 0 : (t[o] << 24 | t[o + 1] << 16 | t[o + 2] << 8 | t[o + 3]) >>> 0;
    try { const ifd = u32(4), n = u16(ifd); for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === 0x0112) { const v = u16(e + 8); return v >= 1 && v <= 8 ? v : 0; } } } catch (e) { }
    return 0;
}
function tinyExif(o) {
    return new Uint8Array([0xFF, 0xE1, 0x00, 0x22, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4D, 0x4D, 0x00, 0x2A, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
}
function stripJpeg(b, found) {
    const out = [b.subarray(0, 2)]; let i = 2, orient = 0;
    while (i + 4 <= b.length) {
        if (b[i] !== 0xFF) return null;
        const m = b[i + 1];
        if (m === 0xFF) { i++; continue; }
        if (m === 0xDA || m === 0xD9) { out.push(b.subarray(i)); break; }
        if (m >= 0xD0 && m <= 0xD7 || m === 0x01) { out.push(b.subarray(i, i + 2)); i += 2; continue; }
        const len = b[i + 2] << 8 | b[i + 3], seg = b.subarray(i + 4, i + 2 + len);
        let keep = true;
        if (m === 0xE1) { keep = false; const o = jpegOrientation(seg); if (o > 1) orient = o; found.push(ascii(seg, 0, 4) === "Exif" ? "EXIF (camera, dates" + (seg.indexOf(0x88) >= 0 && hasGps(seg) ? ", GPS location" : "") + ")" : "XMP"); }
        else if (m === 0xE2) { keep = ascii(seg, 0, 11) === "ICC_PROFILE"; if (!keep) found.push("APP2 data"); }
        else if (m >= 0xE3 && m <= 0xEF && m !== 0xEE) { keep = false; found.push(m === 0xED ? "Photoshop/IPTC" : "APP" + (m - 0xE0) + " data"); }
        else if (m === 0xFE) { keep = false; found.push("comment"); }
        if (keep) out.push(b.subarray(i, i + 2 + len));
        i += 2 + len;
    }
    if (orient > 1) out.splice(1, 0, tinyExif(orient));
    return out;
}
function hasGps(seg) { const t = seg.subarray(6), le = t[0] === 0x49; for (let i = 8; i + 1 < Math.min(t.length, 4096); i += 2) { if (le ? t[i] === 0x25 && t[i + 1] === 0x88 : t[i] === 0x88 && t[i + 1] === 0x25) return true; } return false; }
function stripPng(b, found) {
    const out = [b.subarray(0, 8)]; let i = 8; const drop = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);
    while (i + 12 <= b.length) {
        const len = (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0, type = ascii(b, i + 4, 4), end = i + 12 + len;
        if (end > b.length) return null;
        if (drop.has(type)) found.push(type === "eXIf" ? "EXIF" : type === "tIME" ? "date" : "text (" + type + ")"); else out.push(b.subarray(i, end));
        i = end; if (type === "IEND") break;
    }
    return out;
}
function stripWebp(b, found) {
    const out = []; let i = 12, vp8x = -1;
    while (i + 8 <= b.length) {
        const type = ascii(b, i, 4), len = (b[i + 4] | b[i + 5] << 8 | b[i + 6] << 16 | b[i + 7] << 24) >>> 0, end = i + 8 + len + (len & 1);
        if (type === "EXIF" || type === "XMP ") found.push(type.trim()); else { if (type === "VP8X") vp8x = out.length; out.push(b.slice(i, Math.min(end, b.length))); }
        i = end;
    }
    if (vp8x >= 0) out[vp8x][8] &= ~(0x08 | 0x04);
    const size = out.reduce((n, c) => n + c.length, 4), head = b.slice(0, 12); head[4] = size & 255; head[5] = size >> 8 & 255; head[6] = size >> 16 & 255; head[7] = size >>> 24 & 255;
    return [head, ...out];
}
function stripGif(b, found) {
    const out = []; let i = 13; const flags = b[10]; if (flags & 0x80) i += 3 * (1 << ((flags & 7) + 1));
    out.push(b.subarray(0, i));
    const blocks = (j) => { while (j < b.length && b[j] !== 0) j += b[j] + 1; return j + 1; };
    while (i < b.length) {
        const c = b[i];
        if (c === 0x3B) { out.push(b.subarray(i, i + 1)); break; }
        if (c === 0x21) {
            const label = b[i + 1]; let end;
            if (label === 0xFF) { const name = ascii(b, i + 3, 11); end = blocks(i + 2); if (name === "NETSCAPE2.0" || name === "ANIMEXTS1.0") out.push(b.subarray(i, end)); else found.push(name.startsWith("XMP") ? "XMP" : "app data"); }
            else if (label === 0xFE) { end = blocks(i + 2); found.push("comment"); }
            else { end = blocks(i + 2); out.push(b.subarray(i, end)); }
            i = end; continue;
        }
        if (c === 0x2C) { let j = i + 10; const f = b[i + 9]; if (f & 0x80) j += 3 * (1 << ((f & 7) + 1)); j = blocks(j + 1); out.push(b.subarray(i, j)); i = j; continue; }
        return null;
    }
    return out;
}
const rnd = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, "0")).join("");
async function cleanFile(file) {
    const S = CTX && CTX.settings; if (!S) return { file };
    const strip = S.get("stripImages") === true, rename = S.get("randomNames") === true;
    let parts = [file], name = file.name, found = [], other = false;
    if (strip && file.size < 150 * 1048576) {
        const head = new Uint8Array(await file.slice(0, 16).arrayBuffer()), kind = kindOf(head);
        if (kind) {
            const b = new Uint8Array(await file.arrayBuffer());
            const res = (kind === "jpeg" ? stripJpeg : kind === "png" ? stripPng : kind === "webp" ? stripWebp : stripGif)(b, found);
            if (res && found.length) { parts = res; COUNT.pictures++; COUNT.bytes += file.size - res.reduce((n, p) => n + p.length, 0); }
            else if (!res) other = true;
        } else if (OTHER_IMG.test(file.name) || OTHER_TYPE.test(file.type)) other = true;
    }
    if (rename) { const dot = name.lastIndexOf("."); name = rnd() + (dot > 0 ? name.slice(dot).toLowerCase() : ""); COUNT.names++; }
    if (other) {
        const how = S.get("unsupported") || "ask";
        if (how === "block") return { file, drop: true, why: file.name };
        if (how === "ask" && !(await ask(file.name))) return { file, drop: true, why: file.name };
    }
    if (parts.length === 1 && parts[0] === file && name === file.name) return { file, found };
    const f = new File(parts, name, { type: file.type, lastModified: Date.now() });
    return { file: f, found };
}
function ask(name) {
    return new Promise((res) => {
        const o = document.createElement("div"); o.className = "agpr-ask";
        o.innerHTML = '<div><b>🛡 aGolden Privacy</b><p></p><div class="r"><button class="n">Don\'t send it</button><button class="y">Send it as it is</button></div></div>';
        o.querySelector("p").textContent = "“" + name + "” is a kind of picture it can't clean (HEIC, AVIF, TIFF, RAW…), so it may still hold where and when it was taken. Send it anyway?";
        const done = (v) => { o.remove(); document.removeEventListener("keydown", k, true); res(v); };
        const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); done(false); } };
        o.querySelector(".n").onclick = () => done(false); o.querySelector(".y").onclick = () => done(true);
        document.addEventListener("keydown", k, true); document.body.appendChild(o); o.querySelector(".n").focus();
    });
}
const seen = new WeakSet();
async function cleanAll(files) {
    const out = new Map(); let n = 0, what = new Set(), dropped = [];
    for (const f of files) {
        if (seen.has(f)) { out.set(f, f); continue; }
        try { const r = await cleanFile(f); if (r.drop) { out.set(f, null); dropped.push(r.why); continue; } seen.add(r.file); out.set(f, r.file); if (r.found && r.found.length) { n++; r.found.forEach((x) => what.add(x)); } }
        catch (e) { CTX && CTX.logger && CTX.logger.error("aGolden Privacy: couldn't clean " + f.name, e); out.set(f, f); }
    }
    if (n) feed("Cleaned " + n + " picture" + (n > 1 ? "s" : "") + ": " + [...what].join(", ").slice(0, 120));
    if (dropped.length && CTX) CTX.toast("Not sent: " + dropped.join(", ").slice(0, 150), { type: "failure" });
    return out;
}

async function inspect(file) {
    const b = new Uint8Array(await file.arrayBuffer()), kind = kindOf(b), found = [];
    if (!kind) return OTHER_IMG.test(file.name) || OTHER_TYPE.test(file.type) ? ["a kind of picture it can't clean (HEIC, AVIF, TIFF, RAW…)"] : ["not a picture it knows (JPEG, PNG, WebP, GIF)"];
    const res = (kind === "jpeg" ? stripJpeg : kind === "png" ? stripPng : kind === "webp" ? stripWebp : stripGif)(b, found);
    if (!res) return ["couldn't read this " + kind.toUpperCase()];
    return found.length ? found : ["nothing hidden: it's already clean"];
}

const CSS = `
.agpr-ask{position:fixed;inset:0;z-index:1005;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center}
.agpr-ask>div{background:#000;border:1px solid #262626;border-radius:8px;padding:16px 18px;max-width:440px;color:#ececee;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.6)}
.agpr-ask b{color:#e3b341}.agpr-ask p{margin:8px 0 14px;line-height:1.45}.agpr-ask .r{display:flex;gap:8px;justify-content:flex-end}
.agpr-ask button{border:1px solid #262626;background:#141414;color:#ececee;border-radius:4px;padding:6px 12px;font-weight:600;cursor:pointer}.agpr-ask button.n{background:#e3b341;color:#111;border-color:#e3b341}
`;

module.exports = definePlugin({
    settings,
    css: CSS,
    start(ctx) { return agWait("agolden-privacy", ctx, () => this.__agStart(ctx)); },
    __agStart(ctx) {
        CTX = ctx; const S = ctx.settings;
        window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-privacy"] = { name: "aGolden Privacy", schema: settings, get: (k) => S.get(k), set: (k, v) => S.set(k, v) };
        ctx.onDispose(() => { CTX = null; if (window.agPrefs) delete window.agPrefs["agolden-privacy"]; });

        ctx.onDispose(window.__agFluxer.onBlock((method, url) => method === "POST" && /\/channels\/\d+\/typing(?:\?|$)/.test(url) && S.get("silentTyping") === true));

        const drop = () => new Set(TRACKERS.concat(String(S.get("extraParams") || "").split(",").map((x) => x.trim()).filter(Boolean)));
        const fix = (m) => { if (S.get("cleanLinks") !== true || !m || typeof m.content !== "string") return; const r = cleanMessage(m.content, drop()); if (r.n) { m.content = r.text; COUNT.links += r.n; feed("Cleaned " + r.n + " link" + (r.n > 1 ? "s" : "")); } };
        ctx.onDispose(window.__agFluxer.onSend((channelId, m) => fix(m)));
        ctx.onDispose(window.__agFluxer.onEdit((channelId, m) => fix(m)));

        const on = () => S.get("stripImages") === true || S.get("randomNames") === true;
        const U = window.__agFluxer.fl("Uploads");
        if (U) for (const m of ["addFiles", "createAndStartUploads"]) ctx.hook.instead(U, m, (call) => {
            const [cid, files, ...rest] = call.args, list = Array.isArray(files) ? files : [];
            const voice = m === "createAndStartUploads" && list.length === 1 && /^audio\//.test(list[0] && list[0].type || "");
            if (!on() || voice || !list.some((f) => f instanceof File && !seen.has(f))) return call.callOriginal(...call.args);
            return cleanAll(list.filter((f) => f instanceof File)).then((map) => {
                const kept = list.flatMap((f) => f instanceof File ? (map.get(f) ? [map.get(f)] : []) : [f]);
                if (!kept.length) { if (m === "addFiles") return []; throw new Error("aGolden Privacy: not sent"); }
                return call.callOriginal(cid, kept, ...rest);
            });
        });
        else ctx.logger && ctx.logger.warn("aGolden Privacy: Fluxer's uploads weren't found; pictures can't be cleaned");

        const P = (d) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
        window.agActions = window.agActions || {};
        window.agActions["agolden-privacy"] = { name: "aGolden Privacy", icon: P('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'),
            summary: () => [S.get("silentTyping") === true && "silent typing", S.get("cleanLinks") === true && "links", S.get("stripImages") === true && "pictures"].filter(Boolean).join(" · ") || "All off",
            quick: [
                { label: "🤫 Silent typing", on: () => S.get("silentTyping") === true, toggle: () => { S.set("silentTyping", S.get("silentTyping") !== true); if (S.get("silentTyping") === true) stopNow(); } },
                { label: "🔗 Clean links", on: () => S.get("cleanLinks") === true, toggle: () => S.set("cleanLinks", S.get("cleanLinks") !== true) },
                { label: "🧹 Clean pictures", on: () => S.get("stripImages") === true, toggle: () => S.set("stripImages", S.get("stripImages") !== true) },
            ],
            tab: { render(box) {
                const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
                const card = (title, key, text, extra) => {
                    const c = el("div"); c.style.cssText = "display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid rgba(227,179,65,.25);border-radius:6px";
                    const top = el("div"); top.style.cssText = "display:flex;align-items:center;gap:8px"; top.appendChild(el("b", null, title)); const sp = el("span"); sp.style.flex = "1"; top.appendChild(sp);
                    const b = el("button", "hb"); const show = () => { const v = S.get(key) === true; b.classList.toggle("on", v); b.textContent = v ? "On" : "Off"; };
                    b.onclick = () => { S.set(key, S.get(key) !== true); if (key === "silentTyping" && S.get(key) === true) stopNow(); show(); paintCount(); }; show(); top.appendChild(b);
                    c.append(top, el("div", "note", text)); if (extra) c.appendChild(extra); box.appendChild(c);
                };
                const count = el("div", "note"); const paintCount = () => { count.textContent = "Since Fluxer started: " + COUNT.links + " link" + (COUNT.links === 1 ? "" : "s") + " cleaned · " + COUNT.pictures + " picture" + (COUNT.pictures === 1 ? "" : "s") + " cleaned (" + Math.max(0, Math.round(COUNT.bytes / 1024)) + " KB of hidden info) · " + COUNT.names + " file name" + (COUNT.names === 1 ? "" : "s") + " changed. Everything happens on this computer."; };
                box.appendChild(count); paintCount();
                card("🤫 Silent typing", "silentTyping", "Others don't see \"is typing…\" while you type.");
                const ex = el("div", "qk"), inp = el("input", "agcb-q"); inp.placeholder = "More to remove, e.g. ref, source"; inp.value = S.get("extraParams") || ""; inp.style.flex = "1"; inp.onchange = () => S.set("extraParams", inp.value.trim());
                const test = el("input", "agcb-q"); test.placeholder = "Paste a link to see it cleaned"; test.style.flex = "1"; const res = el("div", "note"); test.oninput = () => { const r = cleanMessage(test.value, drop()); res.textContent = test.value ? (r.n ? "→ " + r.text : "Nothing to clean in it.") : ""; };
                ex.append(inp); const ex2 = el("div"); ex2.style.cssText = "display:flex;flex-direction:column;gap:6px"; const r2 = el("div", "qk"); r2.appendChild(test); ex2.append(ex, r2, res);
                card("🔗 Clean links", "cleanLinks", "Tracking bits (utm_…, si, fbclid, gclid and " + (TRACKERS.length - 4) + " more) come out of links you send or edit. Links inside `code` are left alone.", ex2);
                const pic = el("div"); pic.style.cssText = "display:flex;flex-direction:column;gap:6px";
                const rn = el("div", "qk"); const nb = el("button", "hb"); const showN = () => { const v = S.get("randomNames") === true; nb.classList.toggle("on", v); nb.textContent = "Random file names: " + (v ? "on" : "off"); }; nb.onclick = () => { S.set("randomNames", S.get("randomNames") !== true); showN(); }; showN();
                const un = el("select", "agcb-sel"); for (const o of settings.unsupported.options) { const op = el("option", null, "HEIC, AVIF, RAW…: " + o.label.toLowerCase()); op.value = o.value; un.appendChild(op); } un.value = S.get("unsupported") || "ask"; un.onchange = () => S.set("unsupported", un.value);
                rn.append(nb, un);
                const chk = el("div", "qk"), fi = el("input"); fi.type = "file"; fi.accept = "image/*,.heic,.avif,.tif,.tiff"; const lab = el("span", "note", "Check a picture (nothing is changed or sent): "); const what = el("div", "about");
                fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; what.textContent = "Reading…"; try { const list = await inspect(f); what.textContent = f.name + ": " + list.join(" · "); } catch (e) { what.textContent = String(e.message || e); } };
                chk.append(lab, fi); pic.append(rn, chk, what);
                card("🧹 Clean pictures", "stripImages", "Camera, GPS location, dates, editing software and comments come out of JPEG, PNG, WebP and GIF pictures before they upload. The picture isn't re-encoded (same quality) and keeps its rotation and colours.", pic);
            } } };
        window.dispatchEvent(new Event("agactions"));
        ctx.onDispose(() => { if (window.agActions) delete window.agActions["agolden-privacy"]; window.dispatchEvent(new Event("agactions")); });

        ctx.command({ name: "silenttyping", description: "Turn silent typing on or off (aGolden Privacy)", options: [], execute() { S.set("silentTyping", S.get("silentTyping") !== true); if (S.get("silentTyping") === true) stopNow(); return { ephemeral: S.get("silentTyping") === true ? "🤫 Silent typing on: others won't see you typing." : "Silent typing off." }; } });
    },
    stop() { },
});

try { module.exports._test = { cleanMessage, stripJpeg, stripPng, stripWebp, stripGif, kindOf, TRACKERS }; } catch (e) { }

});
