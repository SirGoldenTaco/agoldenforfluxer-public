window.__agFluxer && (window.__agFluxer.gifFavs = (function () {
    "use strict";
    const AG = window.__agFluxer;

    const GENERIC = /^(image|images|img|tenor|giphy|gif|gifs|video|download|unknown|untitled|file|media|clip|animation|output|screenshot|attachment|discord)[-_ ]?\d*$/i;
    function favKeys(e) {
        const keys = new Set(), urls = [e && e.url, ...Object.values((e && e.media) || {}).map((m) => m && m.src)].filter((u) => typeof u === "string");
        for (const raw of urls) {
            let u; try { u = new URL(raw); } catch (x) { continue; }
            const h = u.hostname.toLowerCase(), segs = u.pathname.split("/").filter(Boolean), ai = segs.indexOf("attachments");
            const att = ai >= 0 && /^\d{5,20}$/.test(segs[ai + 2] || "");
            keys.add("u:" + h + u.pathname + (att ? "" : u.search));
            if (att) {
                keys.add("a:" + segs[ai + 2]);
                const stem = decodeURIComponent(segs[segs.length - 1] || "").toLowerCase().replace(/\.[a-z0-9]{2,5}$/, "");
                if (stem.length >= 4 && !GENERIC.test(stem) && e.width > 0 && e.height > 0) keys.add("n:" + stem + ":" + e.width + "x" + e.height);
            }
            if (/(^|\.)tenor\.com$/.test(h)) {
                if (h !== "tenor.com" && h !== "www.tenor.com" && /^[A-Za-z0-9_-]{14,}$/.test(segs[0] || "")) keys.add("t:" + segs[0].slice(0, -4));
                const v = /^view$/.test(segs[0] || "") && /-(\d{6,})$/.exec(segs[1] || ""); if (v) keys.add("tv:" + v[1]);
            }
            if (/(^|\.)giphy\.com$/.test(h)) {
                const mi = segs.indexOf("media"); let id = mi >= 0 ? segs[mi + 1] : "";
                if (id && /^v\d/.test(id)) id = segs[mi + 2] || "";
                if (!id && h === "i.giphy.com") id = (segs[0] || "").replace(/\.[a-z0-9]+$/i, "");
                if (!id && segs[0] === "gifs") id = (segs[1] || "").split("-").pop();
                if (/^[A-Za-z0-9]{6,40}$/.test(id || "")) keys.add("g:" + id);
            }
        }
        return [...keys];
    }

    const srcOf = (it) => (it.source && it.source.url) || it.url;
    function itemKeys(it) {
        const ks = new Set([...favKeys({ url: srcOf(it), media: it.media, width: it.width, height: it.height }), ...(it.url !== srcOf(it) ? favKeys({ url: it.url, width: it.width, height: it.height }) : [])]);
        if (it.content_hash) ks.add("h:" + it.content_hash);
        return [...ks];
    }
    async function serverList() {
        const list = []; let cursor = null;
        for (let n = 0; n < 100; n++) {
            const r = await AG.rest("GET", "/v1/users/@me/favorites?limit=500" + (cursor ? "&cursor=" + encodeURIComponent(cursor) : ""));
            for (const it of (r && r.items) || []) list.push(it);
            cursor = r && r.next_cursor; if (!cursor) break;
        }
        return list;
    }
    const serverState = () => AG.rest("GET", "/v1/users/@me/favorites/state").catch(() => null);
    AG.favServer = { list: serverList, state: serverState, keys: itemKeys, favKeys, srcOf };

    return null;
})());
