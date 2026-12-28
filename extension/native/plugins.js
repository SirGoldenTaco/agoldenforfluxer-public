"use strict";
(() => {
    const A = self.AGFX;
    const DB_NAME = /^[a-z0-9-]{1,40}$/;
    A.native["agfx-db"] = {
        async read(name) {
            if (!DB_NAME.test(String(name))) throw new Error("Bad name");
            const k = "db:" + name, kept = async () => (await chrome.storage.local.get(k))[k] || null;
            return kept();
        },
        async write(name, text) {
            if (!DB_NAME.test(String(name)) || typeof text !== "string" || text.length > 64e6) throw new Error("Bad data");
            
            await chrome.storage.local.set({ ["db:" + name]: text }); return true;
        },
        async list() {
            const n = new Set();
            for (const k of Object.keys(await chrome.storage.local.get(null))) if (k.startsWith("db:") && DB_NAME.test(k.slice(3))) n.add(k.slice(3));
            return [...n];
        },
    };
    const SECRET = /key|token|pass(word)?|secret|client.?id/i, BACKUP = "aGolden for Fluxer backup";
    const noSecrets = (o) => { const c = {}; for (const [k, v] of Object.entries(o || {})) if (!SECRET.test(k)) c[k] = v; return c; };
    const secretsOf = (o) => { const c = {}; for (const [k, v] of Object.entries(o || {})) if (SECRET.test(k)) c[k] = v; return c; };
    A.native["agfx-backup"] = {
        async make(version) {
            const all = await chrome.storage.local.get(null), storage = {}, data = {};
            for (const [k, v] of Object.entries(all)) {
                if (k === "sharedKey" || k === "store" || k.startsWith("db:")) continue;
                storage[k] = k.startsWith("s:") && v && typeof v === "object" ? noSecrets(v) : v;
            }
            for (const name of await A.native["agfx-db"].list()) { const t = await A.native["agfx-db"].read(name); if (t) data[name] = t; }
            const d = new Date(), p = (n) => String(n).padStart(2, "0");
            const file = "aGolden-Fluxer-backup-" + d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + ".json";
            const text = JSON.stringify({ kind: BACKUP, v: 1, version: String(version || "").slice(0, 40), made: d.toISOString(), storage, data });
            const info = { file, size: text.length, settings: Object.keys(storage).length, data: Object.keys(data) };
            
            return Object.assign(info, { text });
        },
        async peek(text) { const b = parse(text); return { made: b.made, version: b.version, settings: Object.keys(b.storage).length, data: Object.keys(b.data) }; },
        async restore(text) {
            const b = parse(text), cur = await chrome.storage.local.get(null), set = {};
            for (const [k, v] of Object.entries(b.storage)) {
                if (k === "sharedKey" || k === "store" || k.startsWith("db:") || !/^[\w:.@-]{1,200}$/.test(k)) continue;
                set[k] = k.startsWith("s:") && v && typeof v === "object" ? Object.assign(noSecrets(v), secretsOf(cur[k])) : v;
            }
            await chrome.storage.local.set(set);
            let n = 0;
            for (const [name, t] of Object.entries(b.data)) if (DB_NAME.test(name) && typeof t === "string") { await A.native["agfx-db"].write(name, t); n++; }
            return { settings: Object.keys(set).length, data: n };
        },
    };
    function parse(text) {
        let b = null; try { b = JSON.parse(String(text || "")); } catch (e) { }
        if (!b || b.kind !== BACKUP || b.v !== 1 || !b.storage || typeof b.storage !== "object" || !b.data || typeof b.data !== "object") throw new Error("That isn't an aGolden for Fluxer backup.");
        for (const t of Object.values(b.data)) { try { JSON.parse(t); } catch (e) { throw new Error("That backup is damaged."); } }
        return b;
    }
    const hasSharedKey = async () => !!(await A.sharedKey());
    A.native["chat-summary"] = {
        hasSharedKey,
        async ask(apiKey, model, system, prompt) {
            if (typeof system !== "string" || typeof prompt !== "string" || prompt.length > 2000000) throw new Error("Bad prompt");
            return A.claude(apiKey, "summary", { model, max_tokens: 4096, system: A.wellFormed(system), messages: [{ role: "user", content: A.wellFormed(prompt) }] }, { think: false });
        },
    };
    const PIC_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
    A.native["image-finder"] = {
        hasSharedKey,
        async look(apiKey, model, system, description, items) {
            if (typeof model !== "string" || !A.MODELS.has(model)) throw new Error("Unknown model");
            if (typeof system !== "string" || system.length > 4000) throw new Error("Bad instructions");
            if (typeof description !== "string" || !description.trim() || description.length > 1000) throw new Error("Bad description");
            if (!Array.isArray(items) || !items.length || items.length > 40) throw new Error("Bad picture list");
            const content = [], skipped = [];
            for (const it of items) {
                if (!it || !Number.isInteger(it.n)) throw new Error("Bad picture");
                if (!PIC_TYPES.has(it.type) || typeof it.data !== "string" || !it.data || it.data.length > 4800000 || !/^[A-Za-z0-9+/=]+$/.test(it.data)) { skipped.push(it.n); continue; }
                content.push({ type: "text", text: "Picture " + it.n + ":" }, { type: "image", source: { type: "base64", media_type: it.type, data: it.data } });
            }
            if (!content.length) return { status: 200, data: JSON.stringify({ content: [{ type: "text", text: '{"matches":[]}' }] }), skipped };
            content.push({ type: "text", text: "Description of the picture to find: " + A.wellFormed(description.trim()) });
            const r = await A.claude(apiKey, "imagefinder", { model, max_tokens: 1500, system: A.wellFormed(system), messages: [{ role: "user", content }] });
            return Object.assign({}, r, { skipped });
        },
    };
    A.native["media-viewer"] = A.native["image-finder"];
    const LANG = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;
    A.native["auto-translate"] = {
        async translate(text, target) {
            text = String(text || "").slice(0, 4000);
            if (!text.trim()) return { text: "", from: "" };
            const off = await A.need("translate"); if (off) return { error: off };
            if (!LANG.test(String(target))) target = "en";
            const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t&tl=" + encodeURIComponent(target) + "&q=" + encodeURIComponent(text);
            try {
                const res = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: "omit" });
                if (res.status === 429) return { error: "Google Translate asks to slow down; trying again in a bit." };
                if (!res.ok) return { error: "Google Translate answered " + res.status + "." };
                const j = await res.json();
                const out = (Array.isArray(j && j[0]) ? j[0] : []).map((p) => (p && p[0]) || "").join("");
                return { text: out, from: String((j && j[2]) || "") };
            } catch (e) { return { error: "Couldn't reach Google Translate." }; }
        },
    };
    A.native["agolden-emoji"] = {
        async load() { return (await chrome.storage.local.get("emoji:data"))["emoji:data"] || null; },
        async save(d) { if (!d || typeof d !== "object" || JSON.stringify(d).length > 20 * 1048576) return false; await chrome.storage.local.set({ "emoji:data": d }); return true; },
    };
    A.native["agolden-stickers"] = {
        async load() { return (await chrome.storage.local.get("stickers:data"))["stickers:data"] || null; },
        async save(d) { if (!d || typeof d !== "object" || JSON.stringify(d).length > 20 * 1048576) return false; await chrome.storage.local.set({ "stickers:data": d }); return true; },
    };
    const GP_T = 15000, GP_RATINGS = { g: "g", pg: "pg", "pg-13": "pg-13", r: "r" };
    const pick = (...v) => v.find((x) => typeof x === "string" && /^https:\/\//.test(x)) || "";
    async function getJson(url, headers) {
        const off = await A.need("gifs"); if (off) throw new Error(off);
        const r = await fetch(url, { headers: Object.assign({ Accept: "application/json" }, headers || {}), signal: AbortSignal.timeout(GP_T), credentials: "omit" });
        const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch (e) { }
        if (!r.ok) { const e = new Error((j && (j.message || (j.meta && j.meta.msg) || (j.data && j.data.error) || j.error)) || ("answered " + r.status)); e.status = r.status; throw e; }
        return j || {};
    }
    function klipyMedia(it) {
      const f = it.file || it.files || {}, sizes = ["xs", "sm", "md", "hd"], fmt = (s, k) => (f[s] && f[s][k]) || null;
      let small = null, big = null;
      for (const s of sizes) { const x = fmt(s, "gif") || fmt(s, "webp"); if (x && x.url && !small) small = x; }
      for (const s of sizes.slice().reverse()) { const x = fmt(s, "gif"); if (x && x.url && !big) big = x; }
      if (!small && f.gif) small = f.gif; if (!big && f.gif) big = f.gif;
      return { small, big };
    }
    const RATINGS = GP_RATINGS;
    
    const LINK_PROBE = new Map();
    const gifPicker = {
        hasSharedKey,
        async checkLink(url) {
          try {
            const u = new URL(String(url || "")); if (!/^https?:$/.test(u.protocol)) return { ok: false, why: "not a web link" }; if (!await A.okGif(u.href)) return { ok: null, why: "that site isn't switched on" };
            const ask = async (x) => { const r = await fetch(x, { method: "HEAD", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(6000) }); return { s: r.status, t: (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(), n: r.headers.get("content-length") || "" }; };
            const a = await ask(u.href);
            if (a.s === 404 || a.s === 410) return { ok: false, why: "it answered " + a.s };
            if (a.s !== 200) return { ok: null, why: "it answered " + a.s };
            if (a.t && !/^(image|video)\//.test(a.t)) return { ok: false, why: "it isn't a picture (" + a.t + ")" };
            const ext = (u.pathname.match(/\.\w+$/) || [""])[0].toLowerCase(), k = u.host + ext;
            let p = LINK_PROBE.get(k);
            const rnd = () => "agfx" + Math.random().toString(36).slice(2, 10), segs = u.pathname.split("/").filter(Boolean);
            const fake = "/" + segs.map((x, n) => (n === 0 && segs.length >= 3 ? x : n === segs.length - 1 ? rnd() + ext : rnd())).join("/");
            if (!p) { p = await ask(u.origin + fake).catch(() => null); if (p) LINK_PROBE.set(k, p); }
            if (p && p.s === 200 && a.n && a.n === p.n && a.t === p.t) return { ok: false, why: "the site's stand-in picture for a missing file" };
            return { ok: true };
          } catch (e) { return { ok: null, why: String((e && e.message) || e).slice(0, 80) }; }
        },
        async search(source, q, opts) {
          opts = Object.assign({}, opts);
           q = String(q || "").slice(0, 120); const page = Math.max(0, opts.page | 0), per = 30, rating = RATINGS[opts.rating] || "pg-13", sort = opts.sort || "relevant";
          try {
            if (source === "giphy") {
              const key = String(opts.key || "").trim(); if (!key) return { ok: false, needKey: true };
              const u = q ? "https://api.giphy.com/v1/gifs/search?q=" + encodeURIComponent(q) : "https://api.giphy.com/v1/gifs/trending?";
              const j = await getJson(u + "&api_key=" + encodeURIComponent(key) + "&limit=" + per + "&offset=" + page * per + "&rating=" + rating + "&bundle=messaging_non_clips");
              const items = (j.data || []).map((g) => { const im = g.images || {}, sm = im.fixed_width_small || im.fixed_width || im.preview_gif || {}, og = im.original || {};
                return { id: "gi" + g.id, title: g.title || "", url: pick(og.url, g.url), preview: pick(sm.url, sm.webp, og.url), w: +sm.width || 0, h: +sm.height || 0, source: "GIPHY" }; }).filter((x) => x.url && x.preview);
              const p = j.pagination || {}; return { ok: true, items, more: (p.offset || 0) + (p.count || 0) < (p.total_count || 0) };
            }
            if (source === "klipy") {
              const key = String(opts.key || "").trim(); if (!key) return { ok: false, needKey: true };
              const base = "https://api.klipy.com/api/v1/" + encodeURIComponent(key) + "/gifs/";
              const j = await getJson(base + (q ? "search?q=" + encodeURIComponent(q) + "&" : "trending?") + "per_page=" + per + "&page=" + (page + 1) + "&rating=" + rating + "&customer_id=gif-picker");
              const d = (j.data && j.data.data) || j.data || [];
              const items = (Array.isArray(d) ? d : []).filter((it) => !it.type || it.type === "gif").map((it) => { const m = klipyMedia(it);
                return { id: "kl" + (it.id || it.slug), title: it.title || "", url: m.big ? m.big.url : "", preview: m.small ? m.small.url : "", w: m.small ? +m.small.width || 0 : 0, h: m.small ? +m.small.height || 0 : 0, source: "Klipy" }; }).filter((x) => x.url && x.preview);
              return { ok: true, items, more: !!(j.data && j.data.has_next) };
            }
            if (source === "imgur") {
              const id = String(opts.key || "").trim(); if (!id) return { ok: false, needKey: true };
              const s = sort === "popular" ? "top" : sort === "newest" ? "time" : "viral";
              const j = await getJson("https://api.imgur.com/3/gallery/search/" + s + "/" + (s === "top" ? "all/" : "") + page + "?q_type=anigif&q=" + encodeURIComponent(q || "reaction"), { Authorization: "Client-ID " + id });
              const items = [];
              for (const g of j.data || []) {
                if (g.nsfw && rating !== "r") continue;
                const im = g.is_album ? (g.images || []).find((x) => x.animated) : g.animated ? g : null; if (!im) continue;
                const gif = /\.gif$/i.test(im.link || "") ? im.link : im.gifv ? im.gifv.replace(/\.gifv$/, ".gif") : im.link;
                items.push({ id: "im" + im.id, title: g.title || "", url: gif, preview: "https://i.imgur.com/" + im.id + "m.jpg", w: 0, h: 0, source: "Imgur", still: true });
              }
              return { ok: true, items, more: items.length > 0 };
            }
            if (source === "reddit") {
              const subs = String(opts.key || "reactiongifs+gifs+HighQualityGifs").replace(/[^\w+]/g, "") || "reactiongifs";
              const s = sort === "popular" ? "top" : sort === "newest" ? "new" : q ? "relevance" : "hot";
              const after = opts.after ? "&after=" + encodeURIComponent(opts.after) : "";
              const u = q ? "https://www.reddit.com/r/" + subs + "/search.json?restrict_sr=1&q=" + encodeURIComponent(q) + "&sort=" + s + "&t=all&limit=50" + after
                : "https://www.reddit.com/r/" + subs + "/" + (s === "relevance" ? "hot" : s) + ".json?t=year&limit=50" + after;
              const j = await getJson(u);
              const items = [];
              for (const c of (j.data && j.data.children) || []) {
                const p = c.data || {}; if (p.over_18 && rating !== "r") continue;
                const img = p.preview && p.preview.images && p.preview.images[0], v = img && img.variants && img.variants.gif;
                const url = /\.gif$/i.test(p.url || "") ? p.url : /imgur\.com\/\w+\.gifv$/i.test(p.url || "") ? p.url.replace(/\.gifv$/, ".gif") : v && v.source ? v.source.url.replace(/&amp;/g, "&") : /giphy\.com|tenor\.com|klipy\.com/.test(p.url || "") ? p.url : "";
                const small = v && v.resolutions && (v.resolutions.find((r) => r.width >= 200) || v.resolutions[v.resolutions.length - 1]);
                const prev = small ? small.url.replace(/&amp;/g, "&") : img && img.source ? img.source.url.replace(/&amp;/g, "&") : "";
                if (url && prev) items.push({ id: "rd" + p.id, title: p.title || "", url, preview: prev, w: small ? small.width : 0, h: small ? small.height : 0, source: "Reddit", score: p.score || 0 });
              }
              return { ok: true, items, more: !!(j.data && j.data.after), after: j.data && j.data.after };
            }
            return { ok: false, error: "unknown source" };
          } catch (e) {
            const st = e.status;
            return { ok: false, error: st === 401 || st === 403 ? (source === "reddit" ? "Reddit refused (it limits apps that aren't signed in). Try again later." : "That key isn't accepted. Check it in the plugin's settings.") : st === 429 ? "Too many searches for now. Try again in a minute." : String(e.message || e).slice(0, 200) };
          }
        },
        async media(url) {
            try {
                if (!await A.okGif(url)) return "";
                const r = await fetch(url, { signal: AbortSignal.timeout(GP_T), credentials: "omit", redirect: "error" }); if (!r.ok || Number(r.headers.get("content-length") || 0) > 16 * 1048576) return "";
                const type = (r.headers.get("content-type") || "").split(";")[0]; if (!/^(image|video)\/[\w.+-]+$/.test(type)) return "";
                const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 16 * 1048576) return "";
                let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
                return "data:" + type + ";base64," + btoa(s);
            } catch (e) { return ""; }
        },
        async thumb(url) {
            try {
                if (!await A.okGif(url)) return "";
                const r = await fetch(url, { signal: AbortSignal.timeout(GP_T), credentials: "omit", redirect: "error" }); if (!r.ok) return "";
                const type = (r.headers.get("content-type") || "image/gif").split(";")[0]; if (!/^image\//.test(type)) return "";
                const buf = new Uint8Array(await r.arrayBuffer()); if (buf.length > 3 * 1048576) return "";
                let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
                return "data:" + type + ";base64," + btoa(s);
            } catch (e) { return ""; }
        },
        async ask(apiKey, model, description) {
            if (!apiKey) apiKey = "@shared";
          const prompt = "Someone wants a reaction GIF and describes it like this: \"" + String(description).slice(0, 400).replace(/"/g, "'") + "\". Write the 3 search phrases (2 to 4 words each, in English, the words GIF sites tag their GIFs with; a famous scene's or show's name when the description clearly means one) most likely to find it on GIPHY or Reddit. Reply with only a JSON array of 3 strings.";
          try {
            const request = { model: model || "claude-haiku-5-5", max_tokens: 600, messages: [{ role: "user", content: prompt }] };
            const g = await A.claude(apiKey, "gifpicker", request);
            if (g.status === -1) return { ok: false, error: g.data };
            const r = { ok: g.status >= 200 && g.status < 300, status: g.status, json: async () => JSON.parse(g.data) };
            const j = await r.json().catch(() => ({}));
            if (!r.ok) return { ok: false, error: r.status === 401 ? "That Claude key isn't accepted." : (j.error && j.error.message) || "Claude answered " + r.status + "." };
            const t = typeof j === "string" ? j : (j.content || []).filter((c) => c && c.type === "text").map((c) => c.text || "").join("\n") || String(j.completion || j.text || "");
            let list = [];
            for (const m of t.match(/\[[^\[\]]*\]/g) || []) { try { const a = JSON.parse(m); if (Array.isArray(a) && a.some((x) => typeof x === "string")) { list = a; break; } } catch {} }
            if (!list.length) list = (t.match(/"([^"\n]{2,60})"/g) || []).map((x) => x.slice(1, -1));
            if (!list.length) list = t.split(/\n|;/).map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").replace(/^["'`]|["'`.,]$/g, "").trim()).filter((x) => x && x.split(/\s+/).length <= 6 && !/:$/.test(x));
            list = [...new Set(list.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim().slice(0, 60)))].slice(0, 3);
            if (list.length) return { ok: true, phrases: list };
            const STOP = new Set("a an the and or of to in on at with is are was be it its this that his her their next by for from as gif reaction someone something like".split(" "));
            const words = String(description).toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).slice(0, 4);
            return words.length ? { ok: true, phrases: [words.join(" ")], note: "Claude's answer had no search words; searched with your own words instead." } : { ok: false, error: "Claude didn't send search words. Try describing it differently." };
          } catch (e) { return { ok: false, error: "Couldn't reach Claude: " + String(e.message || e) }; }
        },
        load() { return chrome.storage.local.get("gifpicker:data").then((o) => o["gifpicker:data"] || null).catch(() => null); },
        async save(data) {
            try { if (!data || typeof data !== "object" || JSON.stringify(data).length > 8 * 1048576) return false; await chrome.storage.local.set({ "gifpicker:data": data }); return true; } catch (e) { return false; }
        },
    };
    A.native["gif-picker"] = gifPicker;
})();
