window.__agFluxer && window.__agFluxer.define("image-finder", {"id":"image-finder","name":"Image Finder","version":"1.0.0","description":"Describe a picture and Claude finds it in the channel."}, function (require, module, exports, indexedDB) {
function agWait(id, ctx, go) {
    const W = window, ok = () => { try { return !!require("@agolden/api").getWreq(); } catch (e) { return true; } };
    const good = () => { (W.agAlive = W.agAlive || {})[id] = Date.now(); try { ctx.onDispose && ctx.onDispose(() => { if (W.agAlive) delete W.agAlive[id]; }); } catch (e) { } };
    const bad = (e) => { const m = String((e && e.stack) || e).slice(0, 1500); (W.agBootErrs = W.agBootErrs || []).push([id, m, Date.now()]);  };
    const run = () => { let r; try { r = go(); } catch (e) { bad(e); throw e; } if (r && typeof r.then === "function") return r.then((v) => { good(); return v; }, (e) => { bad(e); throw e; }); good(); return r; };
    if (ok()) return run();
    let dead = false; try { ctx.onDispose && ctx.onDispose(() => { dead = true; }); } catch (e) { }
    return new Promise((res, rej) => { const t0 = Date.now(), tick = () => { if (dead) return res(); if (ok()) { try { res(run()); } catch (e) { rej(e); } return; } if (Date.now() - t0 > 60000) { const e = new Error("Fluxer's code wasn't ready after 60 s"); bad(e); return rej(e); } setTimeout(tick, 50); }; tick(); });
}
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
function __accessProp(key) {
  return this[key];
}
var __toCommonJS = (from) => {
  var entry = (__moduleCache ??= new WeakMap).get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function") {
    for (var key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(entry, key))
        __defProp(entry, key, {
          get: __accessProp.bind(from, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
        });
  }
  __moduleCache.set(from, entry);
  return entry;
};
var __moduleCache;
var __returnValue = (v) => v;
function __exportSetter(name, newValue) {
  this[name] = __returnValue.bind(null, newValue);
}
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: __exportSetter.bind(all, name)
    });
};

var exports_image_finder = {};
__export(exports_image_finder, {
  default: () => image_finder_default
});
module.exports = __toCommonJS(exports_image_finder);
var import_api = require("@agolden/api");

var IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|bmp)$/i;
function thumbUrl(proxyUrl, width, height, size) {
  let u;
  try {
    u = new URL(proxyUrl);
  } catch {
    return proxyUrl;
  }
  if (u.origin !== new URL(window.__agFluxer.media()).origin)
    return proxyUrl;
  const w = width || size, h = height || size;
  const scale = Math.min(1, size / Math.max(w, h));
  u.searchParams.set("width", String(Math.max(1, Math.round(w * scale))));
  u.searchParams.set("height", String(Math.max(1, Math.round(h * scale))));
  u.searchParams.set("format", "webp");
  return u.toString();
}
var nameOf = (m) => m.member?.nick || m.author.global_name || m.author.username;
function imagesOf(messages, size, seen = new Set) {
  const out = [];
  for (const m of messages) {
    const base = { messageId: m.id, authorId: m.author.id, author: nameOf(m), timestamp: m.timestamp };
    for (const a of m.attachments ?? []) {
      const isImage = a.content_type ? a.content_type.startsWith("image/") : IMAGE_EXT.test(a.filename);
      if (!isImage || !a.proxy_url || seen.has(a.id))
        continue;
      seen.add(a.id);
      out.push({ ...base, thumb: thumbUrl(a.proxy_url, a.width, a.height, size), url: a.url, name: a.filename });
    }
    for (const e of m.embeds ?? []) {
      const pic = e.image?.proxy_url ? e.image : e.thumbnail?.proxy_url && (e.type === "image" || e.type === "gifv" || e.type === "article" || e.type === "rich") ? e.thumbnail : undefined;
      if (!pic?.proxy_url)
        continue;
      const key = m.id + "|" + pic.proxy_url.split("?")[0];
      if (seen.has(key))
        continue;
      seen.add(key);
      out.push({ ...base, thumb: thumbUrl(pic.proxy_url, pic.width, pic.height, size), url: pic.url || e.url || pic.proxy_url, name: "picture from a link" });
    }
  }
  return out;
}
function parseMatches(text, max) {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start)
    return [];
  let data;
  try {
    data = JSON.parse(text.slice(start, end + 1));
  } catch {
    return [];
  }
  const list = Array.isArray(data?.matches) ? data.matches : [];
  const out = [];
  for (const m of list) {
    const n = Number(m?.n), score = Number(m?.score);
    if (!Number.isInteger(n) || n < 1 || n > max || !Number.isFinite(score))
      continue;
    out.push({ n, score: Math.max(0, Math.min(100, Math.round(score))), why: String(m?.why ?? "").replace(/\s+/g, " ").trim().slice(0, 140) });
  }
  return out;
}
function chunk(items, size) {
  const out = [];
  for (let i = 0;i < items.length; i += size)
    out.push(items.slice(i, i + size));
  return out;
}
function shortDate(iso, now = new Date) {
  const d = new Date(iso);
  if (isNaN(d.getTime()))
    return "";
  return d.toLocaleDateString("en-US", d.getFullYear() === now.getFullYear() ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" });
}
var SYSTEM = [
  "You help someone find a picture they remember in a Fluxer channel.",
  "You get numbered pictures and a description of the one they're looking for.",
  "Judge each picture on what is actually visible: subjects, text written in the image, colours, setting, art style, memes and characters.",
  'Answer with JSON only, no other text: {"matches":[{"n":<picture number>,"score":<0-100>,"why":"<what in it matches, under 12 words>"}]}.',
  'List only pictures that plausibly fit (score 40 or more), best first. 90+ means it clearly is the described picture. If none fit, answer {"matches":[]}.'
].join(" ");

var settings = {
  model: {
    type: "select",
    label: "Model",
    description: "Which AI looks at the pictures",
    default: "claude-haiku-5-5",
    options: [
      { label: "Claude Haiku 5.5 (fastest, cheapest)", value: "claude-haiku-5-5" }, 
      { label: "Claude Sonnet 5.5 (better at details and small text)", value: "claude-sonnet-5-5" },
      { label: "Claude Opus 5.5 (best, most expensive)", value: "claude-opus-5-5" }
    ]
  },
  maxImages: { type: "number", label: "Pictures to look through", description: "How many of the channel's most recent pictures a search checks when you don't say (more = slower and costs more)", default: 100, min: 20, max: 600, step: 20 },
  results: { type: "number", label: "Results to show", description: "The best matches listed in the answer", default: 5, min: 1, max: 10, step: 1 },
  detail: {
    type: "select",
    label: "Picture detail",
    description: "Size of the copies Claude looks at. Larger reads small text better but costs more.",
    default: "384",
    options: [{ label: "Small (cheapest)", value: "256" }, { label: "Medium", value: "384" }, { label: "Large (best for text in images)", value: "640" }]
  }
};
var http = () => import_api.find((v) => typeof v?.get === "function" && typeof v?.del === "function" && typeof v?.patch === "function" && !("getXHR" in v) && !("Request" in v));
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var PIC_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
async function pics(batch) {
  const out = new Array(batch.length); let next = 0;
  const one = async (b) => { try { const r = await window.__agNet.fetch(b.thumb); if (!r.ok) return { n: b.n }; const type = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(); if (!PIC_TYPES.has(type)) return { n: b.n }; const buf = new Uint8Array(await r.arrayBuffer()); if (!buf.length || buf.length > 3500000) return { n: b.n }; let s = ""; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return { n: b.n, type, data: btoa(s) }; } catch (e) { return { n: b.n }; } };
  await Promise.all(Array.from({ length: Math.min(6, batch.length) }, async () => { while (next < batch.length) { const i = next++; out[i] = await one(batch[i]); } }));
  return out;
}
async function searchPage(client, guildId, channelId, offset, authorId) {
  return { messages: [], total: 0 };
  const query = { has: "image", offset, include_nsfw: true };
  if (guildId)
    query.channel_id = channelId;
  if (authorId)
    query.author_id = authorId;
  const url = guildId ? `/guilds/${guildId}/messages/search` : `/channels/${channelId}/messages/search`;
  for (let attempt = 0;attempt < 4; attempt++) {
    const res = await client.get({ url, query, oldFormErrors: true });
    if (res?.status === 202 || res?.body?.code === 110000) {
      await sleep(Math.min(5000, (res.body?.retry_after ?? 2) * 1000));
      continue;
    }
    const groups = res?.body?.messages ?? [];
    return { messages: groups.map((g) => g.find((m) => m.hit) ?? g[0]).filter(Boolean), total: Number(res?.body?.total_results ?? 0) };
  }
  return { messages: [], total: 0 };
}
async function collect(ctx, guildId, channelId, want, size, authorId) {
  const client = http();
  if (!client)
    throw new Error("Fluxer's API wasn't found");
  const seen = new Set;
  const out = [];
  try {
    for (let offset = 0;out.length < want && offset < 5000; offset += 25) {
      const page = await searchPage(client, guildId, channelId, offset, authorId);
      if (!page.messages.length)
        break;
      out.push(...imagesOf(page.messages, size, seen));
      if (offset + 25 >= page.total)
        break;
      await sleep(350);
    }
    if (out.length)
      return out.slice(0, want);
  } catch (e) {
    ctx.logger.warn("Search wasn't available, reading the channel's messages instead", e);
  }
  let before;
  for (let pages = 0;out.length < want && pages < 30; pages++) {
    const query = { limit: 100 };
    if (before)
      query.before = before;
    const res = await client.get({ url: `/channels/${channelId}/messages`, query, oldFormErrors: true });
    const page = res?.body ?? [];
    if (!page.length)
      break;
    out.push(...imagesOf(authorId ? page.filter((m) => m.author.id === authorId) : page, size, seen));
    if (page.length < 100)
      break;
    before = page[page.length - 1].id;
  }
  return out.slice(0, want);
}
async function findImage(ctx, args, channel, guild, reply) {
  const ownKey = String("").trim(), hasShared = await ctx.native.call("hasSharedKey");
  let apiKey = ownKey || (hasShared ? "@shared" : "");
  if (!apiKey)
    return window.__agFluxer.noKey("image-finder");
  const description = String(args.description ?? "").trim();
  if (description.length < 3)
    return "⚠️ Describe the picture, e.g. `/findimage description: orange cat wearing sunglasses`.";
  const want = Math.max(10, Math.min(Number(args.images) || ctx.settings.get("maxImages") || 100, 600));
  const size = Number(ctx.settings.get("detail")) || 384;
  const authorId = args.from ? String(args.from) : undefined;
  let found;
  try {
    found = await collect(ctx, guild?.id, channel.id, want, size, authorId);
  } catch (e) {
    ctx.logger.error("Reading the pictures failed", e);
    return `⚠️ Couldn't read this channel's pictures: ${String(e?.body?.message ?? e)}`;
  }
  if (!found.length)
    return authorId ? "No pictures from that person in this channel." : "No pictures found in this channel.";
  const images = found.map((f, i) => ({ ...f, n: i + 1 }));
  reply(`\uD83D\uDD0E Looking through ${images.length} picture${images.length === 1 ? "" : "s"} for “${description.slice(0, 80)}”…`);
  const matches = [];
  let skipped = 0, failed = "", ownRefused = false;
  const batches = chunk(images, 20);
  const model = ctx.settings.get("model");
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(2, batches.length) }, async () => {
    while (next < batches.length && !failed) {
      const batch = batches[next++];
      let r = await ctx.native.call("look", apiKey, model, SYSTEM, description, await pics(batch));
      if (r.status === 401 && apiKey !== "@shared" && hasShared) {
        apiKey = "@shared"; ownRefused = true;
        r = await ctx.native.call("look", apiKey, model, SYSTEM, description, await pics(batch));
      }
      skipped += r.skipped?.length ?? 0;
      if (r.status !== 200) {
        let msg = r.data;
        try {
          msg = JSON.parse(r.data).error?.message ?? r.data;
        } catch {}
        failed = `${r.status === -1 ? "network error" : `error ${r.status}`}: ${String(msg).slice(0, 300)}${r.status === 401 ? `
${apiKey === "@shared" ? (ownRefused ? "Both keys were refused (this plugin's own and the shared one)." : "The shared Claude key was refused.") + " Put a working key in the aG menu → Settings → One Claude key for all plugins." : "The key in this plugin's own settings was refused. Empty that box to use the shared key, or paste a working one."}` : ""}`;
        return;
      }
      let text = "";
      try {
        text = JSON.parse(r.data).content?.filter((b) => b.type === "text").map((b) => b.text).join(`
`) ?? "";
      } catch {}
      matches.push(...parseMatches(text, images.length).filter((m) => batch.some((b) => b.n === m.n)));
    }
  }));
  if (failed && !matches.length)
    return `⚠️ aGolden Image Finder failed (${failed})`;
  const top = matches.sort((a, b) => b.score - a.score).slice(0, Math.max(1, Math.min(ctx.settings.get("results") || 5, 10)));
  const scope = `${images.length} most recent picture${images.length === 1 ? "" : "s"}${authorId ? " from that person" : ""}`;
  const notes = [ownRefused && !failed ? "the key in this plugin's settings was refused, so the shared key was used (empty that box to stop this note)" : "", skipped ? `${skipped} couldn't be loaded` : "", failed ? `part of the search failed (${failed.split(`
`)[0]})` : ""].filter(Boolean).join(" · ");
  if (!top.length) {
    return `**No match for “${description.slice(0, 100)}”** in the ${scope}.${notes ? `
-# ${notes}` : ""}
-# Try other words, or look further back with \`images: 300\`.`;
  }
  const lines = top.map((m, i) => {
    const img = images[m.n - 1];
    const jump = `${location.origin}/channels/${guild?.id ?? "@me"}/${channel.id}/${img.messageId}`;
    return `**${i + 1}.** ${m.score}% · ${img.author} · ${shortDate(img.timestamp)}${m.why ? ` · ${m.why}` : ""}
[Jump to the message](${jump}) · [Open the picture](<${img.url}>)`;
  });
  return `**Pictures matching “${description.slice(0, 100)}”** (${scope})

${lines.join(`
`)}${notes ? `
-# ${notes}` : ""}`.slice(0, 1950);
}
var image_finder_default = import_api.definePlugin({
  settings,
  start(ctx) { return agWait("image-finder", ctx, () => this.__agStart(ctx)); },
  __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["image-finder"] = { name: "aGolden Image Finder", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["image-finder"]; });
    const agCommand = (spec) => { ctx.command(spec); try { window.agActions = window.agActions || {}; const a = window.agActions["image-finder"] = window.agActions["image-finder"] || { name: "aGolden Image Finder" }; a.name = a.name || "aGolden Image Finder"; a.commands = (a.commands || []).filter((c) => c.name !== spec.name).concat([spec]); window.dispatchEvent(new Event("agactions")); } catch (e) { } };
    ctx.onDispose(() => { try { if (window.agActions && window.agActions["image-finder"]) { delete window.agActions["image-finder"].commands; if (Object.keys(window.agActions["image-finder"]).length <= 1) delete window.agActions["image-finder"]; window.dispatchEvent(new Event("agactions")); } } catch (e) { } });
    agCommand({
      name: "findimage",
      description: "Find a picture in this channel from a description (only you see it)",
      options: [
        { name: "description", description: 'What the picture shows, e.g. "orange cat wearing sunglasses"', type: "string", required: true },
        { name: "images", description: "How many recent pictures to look through (default from the settings, up to 600)", type: "integer" },
        { name: "from", description: "Only pictures posted by this person", type: "user" }
      ],
      async execute(args, { channel, guild, reply }) {
        return { ephemeral: await findImage(ctx, args, channel, guild, reply) };
      }
    });
  }
});

});
