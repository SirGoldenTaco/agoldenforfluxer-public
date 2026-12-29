window.__agFluxer && window.__agFluxer.define("agolden-slap", {"id":"agolden-slap","name":"Slap","version":"1.0.0","description":"A giant backhand slap for someone's avatar or a picture."}, function (require, module, exports, indexedDB) {
function agWait(id, ctx, go) {
    const W = window, ok = () => { try { return !!require("@agolden/api").getWreq(); } catch (e) { return true; } };
    const good = () => { (W.agAlive = W.agAlive || {})[id] = Date.now(); try { ctx.onDispose && ctx.onDispose(() => { if (W.agAlive) delete W.agAlive[id]; }); } catch (e) { } };
    const bad = (e) => { const m = String((e && e.stack) || e).slice(0, 1500); (W.agBootErrs = W.agBootErrs || []).push([id, m, Date.now()]);  };
    const run = () => { let r; try { r = go(); } catch (e) { bad(e); throw e; } if (r && typeof r.then === "function") return r.then((v) => { good(); return v; }, (e) => { bad(e); throw e; }); good(); return r; };
    if (ok()) return run();
    let dead = false; try { ctx.onDispose && ctx.onDispose(() => { dead = true; }); } catch (e) { }
    return new Promise((res, rej) => { const t0 = Date.now(), tick = () => { if (dead) return res(); if (ok()) { try { res(run()); } catch (e) { rej(e); } return; } if (Date.now() - t0 > 60000) { const e = new Error("Fluxer's code wasn't ready after 60 s"); bad(e); return rej(e); } setTimeout(tick, 50); }; tick(); });
}
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

var require_gifenc = __commonJS({
  "node_modules/gifenc/dist/gifenc.js"(exports) {
    var __defProp2 = Object.defineProperty;
    var __markAsModule = (target) => __defProp2(target, "__esModule", { value: true });
    var __export2 = (target, all) => {
      for (var name in all)
        __defProp2(target, name, { get: all[name], enumerable: true });
    };
    __markAsModule(exports);
    __export2(exports, {
      GIFEncoder: () => GIFEncoder2,
      applyPalette: () => applyPalette2,
      default: () => src_default,
      nearestColor: () => nearestColor,
      nearestColorIndex: () => nearestColorIndex,
      nearestColorIndexWithDistance: () => nearestColorIndexWithDistance,
      prequantize: () => prequantize,
      quantize: () => quantize2,
      snapColorsToPalette: () => snapColorsToPalette
    });
    var constants_default = {
      signature: "GIF",
      version: "89a",
      trailer: 59,
      extensionIntroducer: 33,
      applicationExtensionLabel: 255,
      graphicControlExtensionLabel: 249,
      imageSeparator: 44,
      signatureSize: 3,
      versionSize: 3,
      globalColorTableFlagMask: 128,
      colorResolutionMask: 112,
      sortFlagMask: 8,
      globalColorTableSizeMask: 7,
      applicationIdentifierSize: 8,
      applicationAuthCodeSize: 3,
      disposalMethodMask: 28,
      userInputFlagMask: 2,
      transparentColorFlagMask: 1,
      localColorTableFlagMask: 128,
      interlaceFlagMask: 64,
      idSortFlagMask: 32,
      localColorTableSizeMask: 7
    };
    function createStream(initialCapacity = 256) {
      let cursor = 0;
      let contents = new Uint8Array(initialCapacity);
      return {
        get buffer() {
          return contents.buffer;
        },
        reset() {
          cursor = 0;
        },
        bytesView() {
          return contents.subarray(0, cursor);
        },
        bytes() {
          return contents.slice(0, cursor);
        },
        writeByte(byte) {
          expand(cursor + 1);
          contents[cursor] = byte;
          cursor++;
        },
        writeBytes(data, offset = 0, byteLength = data.length) {
          expand(cursor + byteLength);
          for (let i = 0; i < byteLength; i++) {
            contents[cursor++] = data[i + offset];
          }
        },
        writeBytesView(data, offset = 0, byteLength = data.byteLength) {
          expand(cursor + byteLength);
          contents.set(data.subarray(offset, offset + byteLength), cursor);
          cursor += byteLength;
        }
      };
      function expand(newCapacity) {
        var prevCapacity = contents.length;
        if (prevCapacity >= newCapacity)
          return;
        var CAPACITY_DOUBLING_MAX = 1024 * 1024;
        newCapacity = Math.max(newCapacity, prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125) >>> 0);
        if (prevCapacity != 0)
          newCapacity = Math.max(newCapacity, 256);
        const oldContents = contents;
        contents = new Uint8Array(newCapacity);
        if (cursor > 0)
          contents.set(oldContents.subarray(0, cursor), 0);
      }
    }
    var BITS = 12;
    var DEFAULT_HSIZE = 5003;
    var MASKS = [
      0,
      1,
      3,
      7,
      15,
      31,
      63,
      127,
      255,
      511,
      1023,
      2047,
      4095,
      8191,
      16383,
      32767,
      65535
    ];
    function lzwEncode(width, height, pixels, colorDepth, outStream = createStream(512), accum = new Uint8Array(256), htab = new Int32Array(DEFAULT_HSIZE), codetab = new Int32Array(DEFAULT_HSIZE)) {
      const hsize = htab.length;
      const initCodeSize = Math.max(2, colorDepth);
      accum.fill(0);
      codetab.fill(0);
      htab.fill(-1);
      let cur_accum = 0;
      let cur_bits = 0;
      const init_bits = initCodeSize + 1;
      const g_init_bits = init_bits;
      let clear_flg = false;
      let n_bits = g_init_bits;
      let maxcode = (1 << n_bits) - 1;
      const ClearCode = 1 << init_bits - 1;
      const EOFCode = ClearCode + 1;
      let free_ent = ClearCode + 2;
      let a_count = 0;
      let ent = pixels[0];
      let hshift = 0;
      for (let fcode = hsize; fcode < 65536; fcode *= 2) {
        ++hshift;
      }
      hshift = 8 - hshift;
      outStream.writeByte(initCodeSize);
      output(ClearCode);
      const length = pixels.length;
      for (let idx = 1; idx < length; idx++) {
        next_block: {
          const c = pixels[idx];
          const fcode = (c << BITS) + ent;
          let i = c << hshift ^ ent;
          if (htab[i] === fcode) {
            ent = codetab[i];
            break next_block;
          }
          const disp = i === 0 ? 1 : hsize - i;
          while (htab[i] >= 0) {
            i -= disp;
            if (i < 0)
              i += hsize;
            if (htab[i] === fcode) {
              ent = codetab[i];
              break next_block;
            }
          }
          output(ent);
          ent = c;
          if (free_ent < 1 << BITS) {
            codetab[i] = free_ent++;
            htab[i] = fcode;
          } else {
            htab.fill(-1);
            free_ent = ClearCode + 2;
            clear_flg = true;
            output(ClearCode);
          }
        }
      }
      output(ent);
      output(EOFCode);
      outStream.writeByte(0);
      return outStream.bytesView();
      function output(code) {
        cur_accum &= MASKS[cur_bits];
        if (cur_bits > 0)
          cur_accum |= code << cur_bits;
        else
          cur_accum = code;
        cur_bits += n_bits;
        while (cur_bits >= 8) {
          accum[a_count++] = cur_accum & 255;
          if (a_count >= 254) {
            outStream.writeByte(a_count);
            outStream.writeBytesView(accum, 0, a_count);
            a_count = 0;
          }
          cur_accum >>= 8;
          cur_bits -= 8;
        }
        if (free_ent > maxcode || clear_flg) {
          if (clear_flg) {
            n_bits = g_init_bits;
            maxcode = (1 << n_bits) - 1;
            clear_flg = false;
          } else {
            ++n_bits;
            maxcode = n_bits === BITS ? 1 << n_bits : (1 << n_bits) - 1;
          }
        }
        if (code == EOFCode) {
          while (cur_bits > 0) {
            accum[a_count++] = cur_accum & 255;
            if (a_count >= 254) {
              outStream.writeByte(a_count);
              outStream.writeBytesView(accum, 0, a_count);
              a_count = 0;
            }
            cur_accum >>= 8;
            cur_bits -= 8;
          }
          if (a_count > 0) {
            outStream.writeByte(a_count);
            outStream.writeBytesView(accum, 0, a_count);
            a_count = 0;
          }
        }
      }
    }
    var lzwEncode_default = lzwEncode;
    function rgb888_to_rgb565(r, g, b) {
      return r << 8 & 63488 | g << 2 & 992 | b >> 3;
    }
    function rgba8888_to_rgba4444(r, g, b, a) {
      return r >> 4 | g & 240 | (b & 240) << 4 | (a & 240) << 8;
    }
    function rgb888_to_rgb444(r, g, b) {
      return r >> 4 << 8 | g & 240 | b >> 4;
    }
    function clamp2(value, min, max) {
      return value < min ? min : value > max ? max : value;
    }
    function sqr(value) {
      return value * value;
    }
    function find_nn(bins, idx, hasAlpha) {
      var nn = 0;
      var err = 1e100;
      const bin1 = bins[idx];
      const n1 = bin1.cnt;
      const wa = bin1.ac;
      const wr = bin1.rc;
      const wg = bin1.gc;
      const wb = bin1.bc;
      for (var i = bin1.fw; i != 0; i = bins[i].fw) {
        const bin = bins[i];
        const n2 = bin.cnt;
        const nerr2 = n1 * n2 / (n1 + n2);
        if (nerr2 >= err)
          continue;
        var nerr = 0;
        if (hasAlpha) {
          nerr += nerr2 * sqr(bin.ac - wa);
          if (nerr >= err)
            continue;
        }
        nerr += nerr2 * sqr(bin.rc - wr);
        if (nerr >= err)
          continue;
        nerr += nerr2 * sqr(bin.gc - wg);
        if (nerr >= err)
          continue;
        nerr += nerr2 * sqr(bin.bc - wb);
        if (nerr >= err)
          continue;
        err = nerr;
        nn = i;
      }
      bin1.err = err;
      bin1.nn = nn;
    }
    function create_bin() {
      return {
        ac: 0,
        rc: 0,
        gc: 0,
        bc: 0,
        cnt: 0,
        nn: 0,
        fw: 0,
        bk: 0,
        tm: 0,
        mtm: 0,
        err: 0
      };
    }
    function create_bin_list(data, format) {
      const bincount = format === "rgb444" ? 4096 : 65536;
      const bins = new Array(bincount);
      const size = data.length;
      if (format === "rgba4444") {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const a = color >> 24 & 255;
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgba8888_to_rgba4444(r, g, b, a);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.ac += a;
          bin.cnt++;
        }
      } else if (format === "rgb444") {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgb888_to_rgb444(r, g, b);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.cnt++;
        }
      } else {
        for (let i = 0; i < size; ++i) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const index = rgb888_to_rgb565(r, g, b);
          let bin = index in bins ? bins[index] : bins[index] = create_bin();
          bin.rc += r;
          bin.gc += g;
          bin.bc += b;
          bin.cnt++;
        }
      }
      return bins;
    }
    function quantize2(rgba, maxColors, opts = {}) {
      const {
        format = "rgb565",
        clearAlpha = true,
        clearAlphaColor = 0,
        clearAlphaThreshold = 0,
        oneBitAlpha = false
      } = opts;
      if (!rgba || !rgba.buffer) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      const data = new Uint32Array(rgba.buffer);
      let useSqrt = opts.useSqrt !== false;
      const hasAlpha = format === "rgba4444";
      const bins = create_bin_list(data, format);
      const bincount = bins.length;
      const bincountMinusOne = bincount - 1;
      const heap = new Uint32Array(bincount + 1);
      var maxbins = 0;
      for (var i = 0; i < bincount; ++i) {
        const bin = bins[i];
        if (bin != null) {
          var d = 1 / bin.cnt;
          if (hasAlpha)
            bin.ac *= d;
          bin.rc *= d;
          bin.gc *= d;
          bin.bc *= d;
          bins[maxbins++] = bin;
        }
      }
      if (sqr(maxColors) / maxbins < 0.022) {
        useSqrt = false;
      }
      var i = 0;
      for (; i < maxbins - 1; ++i) {
        bins[i].fw = i + 1;
        bins[i + 1].bk = i;
        if (useSqrt)
          bins[i].cnt = Math.sqrt(bins[i].cnt);
      }
      if (useSqrt)
        bins[i].cnt = Math.sqrt(bins[i].cnt);
      var h, l, l2;
      for (i = 0; i < maxbins; ++i) {
        find_nn(bins, i, false);
        var err = bins[i].err;
        for (l = ++heap[0]; l > 1; l = l2) {
          l2 = l >> 1;
          if (bins[h = heap[l2]].err <= err)
            break;
          heap[l] = h;
        }
        heap[l] = i;
      }
      var extbins = maxbins - maxColors;
      for (i = 0; i < extbins; ) {
        var tb;
        for (; ; ) {
          var b1 = heap[1];
          tb = bins[b1];
          if (tb.tm >= tb.mtm && bins[tb.nn].mtm <= tb.tm)
            break;
          if (tb.mtm == bincountMinusOne)
            b1 = heap[1] = heap[heap[0]--];
          else {
            find_nn(bins, b1, false);
            tb.tm = i;
          }
          var err = bins[b1].err;
          for (l = 1; (l2 = l + l) <= heap[0]; l = l2) {
            if (l2 < heap[0] && bins[heap[l2]].err > bins[heap[l2 + 1]].err)
              l2++;
            if (err <= bins[h = heap[l2]].err)
              break;
            heap[l] = h;
          }
          heap[l] = b1;
        }
        var nb = bins[tb.nn];
        var n1 = tb.cnt;
        var n2 = nb.cnt;
        var d = 1 / (n1 + n2);
        if (hasAlpha)
          tb.ac = d * (n1 * tb.ac + n2 * nb.ac);
        tb.rc = d * (n1 * tb.rc + n2 * nb.rc);
        tb.gc = d * (n1 * tb.gc + n2 * nb.gc);
        tb.bc = d * (n1 * tb.bc + n2 * nb.bc);
        tb.cnt += nb.cnt;
        tb.mtm = ++i;
        bins[nb.bk].fw = nb.fw;
        bins[nb.fw].bk = nb.bk;
        nb.mtm = bincountMinusOne;
      }
      let palette = [];
      var k = 0;
      for (i = 0; ; ++k) {
        let r = clamp2(Math.round(bins[i].rc), 0, 255);
        let g = clamp2(Math.round(bins[i].gc), 0, 255);
        let b = clamp2(Math.round(bins[i].bc), 0, 255);
        let a = 255;
        if (hasAlpha) {
          a = clamp2(Math.round(bins[i].ac), 0, 255);
          if (oneBitAlpha) {
            const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
            a = a <= threshold ? 0 : 255;
          }
          if (clearAlpha && a <= clearAlphaThreshold) {
            r = g = b = clearAlphaColor;
            a = 0;
          }
        }
        const color = hasAlpha ? [r, g, b, a] : [r, g, b];
        const exists = existsInPalette(palette, color);
        if (!exists)
          palette.push(color);
        if ((i = bins[i].fw) == 0)
          break;
      }
      return palette;
    }
    function existsInPalette(palette, color) {
      for (let i = 0; i < palette.length; i++) {
        const p = palette[i];
        let matchesRGB = p[0] === color[0] && p[1] === color[1] && p[2] === color[2];
        let matchesAlpha = p.length >= 4 && color.length >= 4 ? p[3] === color[3] : true;
        if (matchesRGB && matchesAlpha)
          return true;
      }
      return false;
    }
    function euclideanDistanceSquared(a, b) {
      var sum = 0;
      var n;
      for (n = 0; n < a.length; n++) {
        const dx = a[n] - b[n];
        sum += dx * dx;
      }
      return sum;
    }
    function roundStep(byte, step) {
      return step > 1 ? Math.round(byte / step) * step : byte;
    }
    function prequantize(rgba, { roundRGB = 5, roundAlpha = 10, oneBitAlpha = null } = {}) {
      const data = new Uint32Array(rgba.buffer);
      for (let i = 0; i < data.length; i++) {
        const color = data[i];
        let a = color >> 24 & 255;
        let b = color >> 16 & 255;
        let g = color >> 8 & 255;
        let r = color & 255;
        a = roundStep(a, roundAlpha);
        if (oneBitAlpha) {
          const threshold = typeof oneBitAlpha === "number" ? oneBitAlpha : 127;
          a = a <= threshold ? 0 : 255;
        }
        r = roundStep(r, roundRGB);
        g = roundStep(g, roundRGB);
        b = roundStep(b, roundRGB);
        data[i] = a << 24 | b << 16 | g << 8 | r << 0;
      }
    }
    function applyPalette2(rgba, palette, format = "rgb565") {
      if (!rgba || !rgba.buffer) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (!(rgba instanceof Uint8Array) && !(rgba instanceof Uint8ClampedArray)) {
        throw new Error("quantize() expected RGBA Uint8Array data");
      }
      if (palette.length > 256) {
        throw new Error("applyPalette() only works with 256 colors or less");
      }
      const data = new Uint32Array(rgba.buffer);
      const length = data.length;
      const bincount = format === "rgb444" ? 4096 : 65536;
      const index = new Uint8Array(length);
      const cache = new Array(bincount);
      const hasAlpha = format === "rgba4444";
      if (format === "rgba4444") {
        for (let i = 0; i < length; i++) {
          const color = data[i];
          const a = color >> 24 & 255;
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const key = rgba8888_to_rgba4444(r, g, b, a);
          const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGBA(r, g, b, a, palette);
          index[i] = idx;
        }
      } else {
        const rgb888_to_key = format === "rgb444" ? rgb888_to_rgb444 : rgb888_to_rgb565;
        for (let i = 0; i < length; i++) {
          const color = data[i];
          const b = color >> 16 & 255;
          const g = color >> 8 & 255;
          const r = color & 255;
          const key = rgb888_to_key(r, g, b);
          const idx = key in cache ? cache[key] : cache[key] = nearestColorIndexRGB(r, g, b, palette);
          index[i] = idx;
        }
      }
      return index;
    }
    function nearestColorIndexRGBA(r, g, b, a, palette) {
      let k = 0;
      let mindist = 1e100;
      for (let i = 0; i < palette.length; i++) {
        const px2 = palette[i];
        const a2 = px2[3];
        let curdist = sqr2(a2 - a);
        if (curdist > mindist)
          continue;
        const r2 = px2[0];
        curdist += sqr2(r2 - r);
        if (curdist > mindist)
          continue;
        const g2 = px2[1];
        curdist += sqr2(g2 - g);
        if (curdist > mindist)
          continue;
        const b2 = px2[2];
        curdist += sqr2(b2 - b);
        if (curdist > mindist)
          continue;
        mindist = curdist;
        k = i;
      }
      return k;
    }
    function nearestColorIndexRGB(r, g, b, palette) {
      let k = 0;
      let mindist = 1e100;
      for (let i = 0; i < palette.length; i++) {
        const px2 = palette[i];
        const r2 = px2[0];
        let curdist = sqr2(r2 - r);
        if (curdist > mindist)
          continue;
        const g2 = px2[1];
        curdist += sqr2(g2 - g);
        if (curdist > mindist)
          continue;
        const b2 = px2[2];
        curdist += sqr2(b2 - b);
        if (curdist > mindist)
          continue;
        mindist = curdist;
        k = i;
      }
      return k;
    }
    function snapColorsToPalette(palette, knownColors, threshold = 5) {
      if (!palette.length || !knownColors.length)
        return;
      const paletteRGB = palette.map((p) => p.slice(0, 3));
      const thresholdSq = threshold * threshold;
      const dim = palette[0].length;
      for (let i = 0; i < knownColors.length; i++) {
        let color = knownColors[i];
        if (color.length < dim) {
          color = [color[0], color[1], color[2], 255];
        } else if (color.length > dim) {
          color = color.slice(0, 3);
        } else {
          color = color.slice();
        }
        const r = nearestColorIndexWithDistance(paletteRGB, color.slice(0, 3), euclideanDistanceSquared);
        const idx = r[0];
        const distanceSq = r[1];
        if (distanceSq > 0 && distanceSq <= thresholdSq) {
          palette[idx] = color;
        }
      }
    }
    function sqr2(a) {
      return a * a;
    }
    function nearestColorIndex(colors, pixel, distanceFn = euclideanDistanceSquared) {
      let minDist = Infinity;
      let minDistIndex = -1;
      for (let j = 0; j < colors.length; j++) {
        const paletteColor = colors[j];
        const dist = distanceFn(pixel, paletteColor);
        if (dist < minDist) {
          minDist = dist;
          minDistIndex = j;
        }
      }
      return minDistIndex;
    }
    function nearestColorIndexWithDistance(colors, pixel, distanceFn = euclideanDistanceSquared) {
      let minDist = Infinity;
      let minDistIndex = -1;
      for (let j = 0; j < colors.length; j++) {
        const paletteColor = colors[j];
        const dist = distanceFn(pixel, paletteColor);
        if (dist < minDist) {
          minDist = dist;
          minDistIndex = j;
        }
      }
      return [minDistIndex, minDist];
    }
    function nearestColor(colors, pixel, distanceFn = euclideanDistanceSquared) {
      return colors[nearestColorIndex(colors, pixel, distanceFn)];
    }
    function GIFEncoder2(opt = {}) {
      const { initialCapacity = 4096, auto = true } = opt;
      const stream = createStream(initialCapacity);
      const HSIZE = 5003;
      const accum = new Uint8Array(256);
      const htab = new Int32Array(HSIZE);
      const codetab = new Int32Array(HSIZE);
      let hasInit = false;
      return {
        reset() {
          stream.reset();
          hasInit = false;
        },
        finish() {
          stream.writeByte(constants_default.trailer);
        },
        bytes() {
          return stream.bytes();
        },
        bytesView() {
          return stream.bytesView();
        },
        get buffer() {
          return stream.buffer;
        },
        get stream() {
          return stream;
        },
        writeHeader,
        writeFrame(index, width, height, opts = {}) {
          const {
            transparent = false,
            transparentIndex = 0,
            delay = 0,
            palette = null,
            repeat = 0,
            colorDepth = 8,
            dispose = -1
          } = opts;
          let first = false;
          if (auto) {
            if (!hasInit) {
              first = true;
              writeHeader();
              hasInit = true;
            }
          } else {
            first = Boolean(opts.first);
          }
          width = Math.max(0, Math.floor(width));
          height = Math.max(0, Math.floor(height));
          if (first) {
            if (!palette) {
              throw new Error("First frame must include a { palette } option");
            }
            encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth);
            encodeColorTable(stream, palette);
            if (repeat >= 0) {
              encodeNetscapeExt(stream, repeat);
            }
          }
          const delayTime = Math.round(delay / 10);
          encodeGraphicControlExt(stream, dispose, delayTime, transparent, transparentIndex);
          const useLocalColorTable = Boolean(palette) && !first;
          encodeImageDescriptor(stream, width, height, useLocalColorTable ? palette : null);
          if (useLocalColorTable)
            encodeColorTable(stream, palette);
          encodePixels(stream, index, width, height, colorDepth, accum, htab, codetab);
        }
      };
      function writeHeader() {
        writeUTFBytes(stream, "GIF89a");
      }
    }
    function encodeGraphicControlExt(stream, dispose, delay, transparent, transparentIndex) {
      stream.writeByte(33);
      stream.writeByte(249);
      stream.writeByte(4);
      if (transparentIndex < 0) {
        transparentIndex = 0;
        transparent = false;
      }
      var transp, disp;
      if (!transparent) {
        transp = 0;
        disp = 0;
      } else {
        transp = 1;
        disp = 2;
      }
      if (dispose >= 0) {
        disp = dispose & 7;
      }
      disp <<= 2;
      const userInput = 0;
      stream.writeByte(0 | disp | userInput | transp);
      writeUInt16(stream, delay);
      stream.writeByte(transparentIndex || 0);
      stream.writeByte(0);
    }
    function encodeLogicalScreenDescriptor(stream, width, height, palette, colorDepth = 8) {
      const globalColorTableFlag = 1;
      const sortFlag = 0;
      const globalColorTableSize = colorTableSize(palette.length) - 1;
      const fields = globalColorTableFlag << 7 | colorDepth - 1 << 4 | sortFlag << 3 | globalColorTableSize;
      const backgroundColorIndex = 0;
      const pixelAspectRatio = 0;
      writeUInt16(stream, width);
      writeUInt16(stream, height);
      stream.writeBytes([fields, backgroundColorIndex, pixelAspectRatio]);
    }
    function encodeNetscapeExt(stream, repeat) {
      stream.writeByte(33);
      stream.writeByte(255);
      stream.writeByte(11);
      writeUTFBytes(stream, "NETSCAPE2.0");
      stream.writeByte(3);
      stream.writeByte(1);
      writeUInt16(stream, repeat);
      stream.writeByte(0);
    }
    function encodeColorTable(stream, palette) {
      const colorTableLength = 1 << colorTableSize(palette.length);
      for (let i = 0; i < colorTableLength; i++) {
        let color = [0, 0, 0];
        if (i < palette.length) {
          color = palette[i];
        }
        stream.writeByte(color[0]);
        stream.writeByte(color[1]);
        stream.writeByte(color[2]);
      }
    }
    function encodeImageDescriptor(stream, width, height, localPalette) {
      stream.writeByte(44);
      writeUInt16(stream, 0);
      writeUInt16(stream, 0);
      writeUInt16(stream, width);
      writeUInt16(stream, height);
      if (localPalette) {
        const interlace = 0;
        const sorted = 0;
        const palSize = colorTableSize(localPalette.length) - 1;
        stream.writeByte(128 | interlace | sorted | 0 | palSize);
      } else {
        stream.writeByte(0);
      }
    }
    function encodePixels(stream, index, width, height, colorDepth = 8, accum, htab, codetab) {
      lzwEncode_default(width, height, index, colorDepth, stream, accum, htab, codetab);
    }
    function writeUInt16(stream, short) {
      stream.writeByte(short & 255);
      stream.writeByte(short >> 8 & 255);
    }
    function writeUTFBytes(stream, text) {
      for (var i = 0; i < text.length; i++) {
        stream.writeByte(text.charCodeAt(i));
      }
    }
    function colorTableSize(length) {
      return Math.max(Math.ceil(Math.log2(length)), 1);
    }
    var src_default = GIFEncoder2;
  }
});

var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);
var import_api = require("@agolden/api");

var import_gifenc = __toESM(require_gifenc());

var clamp = (value, min, max, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

function squareOf(picture) {
  const pw = picture.naturalWidth || picture.width, ph = picture.naturalHeight || picture.height, c = Math.min(pw, ph);
  return { sx: (pw - c) / 2, sy: (ph - c) / 2, c };
}
function addFrame(gif, ctx, w, h, delay) {
  const { data } = ctx.getImageData(0, 0, w, h);
  for (let p = 3; p < data.length; p += 4) data[p] = data[p] < 128 ? 0 : 255;
  const palette = (0, import_gifenc.quantize)(data, 255, { format: "rgba4444", oneBitAlpha: true, clearAlpha: true });
  let transparentIndex = palette.findIndex((c) => c[3] === 0);
  if (transparentIndex < 0) { transparentIndex = palette.length; palette.push([0, 0, 0, 0]); }
  const index = (0, import_gifenc.applyPalette)(data, palette, "rgba4444");
  gif.writeFrame(index, w, h, { palette, delay, transparent: true, transparentIndex, dispose: 2, repeat: 0 });
}
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function star(ctx, x, y, r, rot) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = rot + k * Math.PI / 5 - Math.PI / 2, d = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  ctx.closePath();
}

var slapMix = (a, b, k) => a + (b - a) * k;
function slapHand(ctx, u, line) {
  const skin = ctx.createLinearGradient(0, -u * 0.4, 0, u * 0.4); skin.addColorStop(0, "#f3b48c"); skin.addColorStop(0.55, "#d98d63"); skin.addColorStop(1, "#a85f3c");
  ctx.fillStyle = skin; ctx.strokeStyle = "#3a1d10"; ctx.lineWidth = line; ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.save(); ctx.translate(u * 0.24, -u * 0.2); ctx.rotate(-0.95); rrect(ctx, -u * 0.08, -u * 0.1, u * 0.46, u * 0.2, u * 0.1); ctx.fill(); ctx.stroke(); ctx.restore();
  [[-0.225, 0.4, -0.1], [-0.08, 0.47, -0.03], [0.07, 0.44, 0.04], [0.205, 0.34, 0.12]].forEach(([y, len, a]) => {
    ctx.save(); ctx.translate(u * 0.5, u * y); ctx.rotate(a); rrect(ctx, -u * 0.12, -u * 0.077, u * (len + 0.12), u * 0.154, u * 0.077); ctx.fill(); ctx.stroke(); ctx.restore();
  });
  ctx.beginPath(); ctx.moveTo(-u * 0.05, -u * 0.17); ctx.bezierCurveTo(u * 0.15, -u * 0.36, u * 0.42, -u * 0.36, u * 0.55, -u * 0.29);
  ctx.bezierCurveTo(u * 0.62, -u * 0.1, u * 0.62, u * 0.12, u * 0.53, u * 0.28); ctx.bezierCurveTo(u * 0.35, u * 0.36, u * 0.12, u * 0.32, -u * 0.05, u * 0.17); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.lineWidth = line * 0.8; ctx.strokeStyle = "rgba(90,40,20,.75)";
  [-0.215, -0.075, 0.07, 0.195].forEach((y) => { ctx.beginPath(); ctx.arc(u * 0.47, u * y, u * 0.05, -1.1, 1.1); ctx.stroke(); });
}
function slapMan(ctx, S, lean, line) {
  ctx.save(); ctx.translate(S * 0.36, S); ctx.rotate(lean); ctx.translate(-S * 0.36, -S);
  ctx.lineWidth = line; ctx.strokeStyle = "#101820"; ctx.lineJoin = "round";
  ctx.fillStyle = "#d98d63"; ctx.beginPath(); ctx.ellipse(S * 0.36, S * 0.225, S * 0.088, S * 0.115, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2a1c16"; ctx.beginPath(); ctx.moveTo(S * 0.267, S * 0.235); ctx.bezierCurveTo(S * 0.25, S * 0.07, S * 0.47, S * 0.07, S * 0.453, S * 0.235); ctx.bezierCurveTo(S * 0.42, S * 0.15, S * 0.31, S * 0.15, S * 0.267, S * 0.235); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; [0.328, 0.392].forEach((x) => { ctx.beginPath(); ctx.ellipse(S * x, S * 0.222, S * 0.02, S * 0.015, 0, 0, 7); ctx.fill(); });
  ctx.fillStyle = "#111"; [0.334, 0.398].forEach((x) => { ctx.beginPath(); ctx.arc(S * x, S * 0.224, S * 0.009, 0, 7); ctx.fill(); });
  ctx.lineWidth = line * 1.7; ctx.beginPath(); ctx.moveTo(S * 0.3, S * 0.188); ctx.lineTo(S * 0.349, S * 0.207); ctx.moveTo(S * 0.42, S * 0.188); ctx.lineTo(S * 0.371, S * 0.207); ctx.stroke();
  ctx.lineWidth = line; ctx.fillStyle = "#c67950"; ctx.beginPath(); ctx.ellipse(S * 0.362, S * 0.256, S * 0.02, S * 0.027, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(S * 0.334, S * 0.304); ctx.quadraticCurveTo(S * 0.362, S * 0.291, S * 0.39, S * 0.304); ctx.stroke();
  const g = ctx.createLinearGradient(0, S * 0.3, 0, S); g.addColorStop(0, "#2f6d94"); g.addColorStop(1, "#143a54");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(S * 0.02, S * 1.05); ctx.bezierCurveTo(S * 0.02, S * 0.5, S * 0.08, S * 0.37, S * 0.27, S * 0.325); ctx.lineTo(S * 0.45, S * 0.325);
  ctx.bezierCurveTo(S * 0.64, S * 0.37, S * 0.7, S * 0.5, S * 0.7, S * 1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#b9835a"; ctx.beginPath(); ctx.moveTo(S * 0.27, S * 0.325); ctx.lineTo(S * 0.36, S * 0.43); ctx.lineTo(S * 0.45, S * 0.325); ctx.lineTo(S * 0.4, S * 0.31); ctx.lineTo(S * 0.36, S * 0.36); ctx.lineTo(S * 0.32, S * 0.31); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function slapArm(ctx, S, p, line) {
  const sx = S * 0.57, sy = S * 0.45, w = S * 0.2;
  const path = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(p.ex * S, p.ey * S, p.wx * S, p.wy * S); };
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  path(); ctx.lineWidth = w * p.thick + line * 2; ctx.strokeStyle = "#101820"; ctx.stroke();
  path(); ctx.lineWidth = w * p.thick; ctx.strokeStyle = "#255c80"; ctx.stroke();
  ctx.save(); ctx.translate(-S * 0.012, -S * 0.03); path(); ctx.lineWidth = w * p.thick * 0.38; ctx.strokeStyle = "#3f83ac"; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(p.wx * S, p.wy * S); ctx.rotate(p.a); ctx.scale(1, p.flip || 1);
  slapHand(ctx, p.u * S, line);
  ctx.fillStyle = "#b9835a"; ctx.strokeStyle = "#101820"; ctx.lineWidth = line; const cu = p.u * S; rrect(ctx, -cu * 0.17, -cu * 0.27, cu * 0.2, cu * 0.54, cu * 0.06); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function renderGif(picture, { resolution, delay, makeCanvas }) {
  const S = resolution, canvas = makeCanvas(S, S), ctx = canvas.getContext("2d", { willReadFrequently: true });
  const gif = (0, import_gifenc.GIFEncoder)(), { sx, sy, c } = squareOf(picture), line = Math.max(1, S * 0.011), size = S * 0.47;
  const at = (v) => ({ ex: v[0], ey: v[1], wx: v[2], wy: v[3], a: v[4], u: v[5], thick: v[6] });
  const WIND = [0.44, 0.68, 0.21, 0.5, -2.05, 0.31, 1], BACK = [0.4, 0.7, 0.13, 0.48, -2.25, 0.34, 1.05];
  const SWING = [[0.42, 0.72, 0.18, 0.52, -1.6, 0.42, 1.1], [0.44, 0.62, 0.26, 0.6, -0.55, 0.62, 1.3], [0.55, 0.6, 0.42, 0.62, -0.08, 0.86, 1.5], [0.72, 0.56, 0.78, 0.55, 0.06, 0.7, 1.4], [0.8, 0.5, 1.02, 0.45, 0.02, 0.52, 1.2]];
  const plan = [];
  for (let k = 0; k < 4; k++) plan.push({ arm: at(WIND.map((v, i) => slapMix(v, BACK[i], k / 3))), lean: -0.03 * k / 3, pic: 0, shake: 0 });
  plan.push({ arm: at(BACK), lean: -0.045, pic: 0 }, { arm: at(BACK), lean: -0.045, pic: 0 });
  plan.push({ arm: at(SWING[0]), lean: 0, pic: 0 }, { arm: at(SWING[1]), lean: 0.03, pic: 0, ghost: SWING[0] });
  plan.push({ arm: at(SWING[2]), lean: 0.06, pic: 1, ghost: SWING[1], hit: 0 }, { arm: at(SWING[3]), lean: 0.08, pic: 2, ghost: SWING[2], hit: 1 }, { arm: at(SWING[4]), lean: 0.08, pic: 3, hit: 2 });
  plan.push({ arm: at(SWING[4]), lean: 0.07, pic: 4, hit: 3 }, { arm: at(SWING[4]), lean: 0.07, pic: 5, hit: 4 }, { arm: at(SWING[4]), lean: 0.06, pic: 5, hit: 5 });
  for (let k = 1; k <= 5; k++) plan.push({ arm: at(SWING[4].map((v, i) => slapMix(v, i === 4 ? WIND[4] : WIND[i], k / 5))), lean: 0.06 * (1 - k / 5), pic: 5, slide: k / 5, stars: true, mark: true });
  for (let k = 0; k < 4; k++) plan.push({ arm: at(WIND), lean: 0, pic: 0, stars: true, mark: true });
  const FLY = [[0, 0, 0, 1, 1], [0.05, 0, 0.12, 0.72, 1.1], [0.17, -0.1, 0.55, 0.9, 1], [0.34, -0.22, 1.25, 1, 1], [0.55, -0.32, 2.1, 1, 1], [0.9, -0.4, 3, 1, 1]];
  plan.forEach((p, f) => {
    ctx.clearRect(0, 0, S, S);
    ctx.save(); if (p.hit !== undefined && p.hit < 2) ctx.translate(S * (p.hit ? -0.012 : 0.02), S * (p.hit ? 0.012 : -0.01));
    slapMan(ctx, S, p.lean, line);
    let [fx, fy, fa, kx, ky] = FLY[p.pic];
    if (p.slide !== undefined) { fx = 0.62 * (1 - p.slide); fy = 0; fa = 0.35 * (1 - p.slide); kx = ky = 1; }
    const drawPic = () => {
      const bx = S * (0.75 + fx), by = S * (0.75 + fy);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(fa + (p.stars && p.slide === undefined ? Math.sin(f * 1.6) * 0.05 : 0)); ctx.scale(kx, ky);
      ctx.drawImage(picture, sx, sy, c, c, -size / 2, -size / 2, size, size); ctx.lineWidth = line; ctx.strokeStyle = "#101820"; ctx.strokeRect(-size / 2, -size / 2, size, size);
      if (p.mark || p.pic > 1) {
        ctx.globalAlpha = 0.5; ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#e01818"; ctx.translate(-size * 0.2, size * 0.1); ctx.rotate(-0.25); const m = size * 0.34;
        rrect(ctx, -m * 0.35, -m * 0.32, m * 0.6, m * 0.64, m * 0.2); ctx.fill(); [-0.24, -0.08, 0.08, 0.23].forEach((y, i) => { rrect(ctx, m * 0.2, m * y - m * 0.06, m * [0.42, 0.52, 0.48, 0.36][i], m * 0.13, m * 0.065); ctx.fill(); });
      }
      ctx.restore();
      if (p.stars) for (let k = 0; k < 3; k++) {
        const a = f * 0.7 + k * Math.PI * 2 / 3; ctx.fillStyle = "#ffd84a"; ctx.strokeStyle = "#5a3d00"; ctx.lineWidth = Math.max(1, S * 0.008);
        star(ctx, bx + Math.cos(a) * S * 0.21, by - size * 0.54 + Math.sin(a) * S * 0.045, S * 0.036, a); ctx.fill(); ctx.stroke();
      }
    };
    drawPic();
    if (p.hit === 0 || p.hit === 1) {
      ctx.save(); ctx.translate(S * 0.6, S * 0.7); ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = S * 0.016; ctx.lineCap = "round";
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + 0.2, r0 = S * (0.27 + p.hit * 0.05), r1 = r0 + S * (k % 2 ? 0.07 : 0.12); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
      ctx.restore();
    }
    if (p.ghost) { ctx.globalAlpha = 0.55; const gh = at(p.ghost.map((v, i) => slapMix(v, [p.arm.ex, p.arm.ey, p.arm.wx, p.arm.wy, p.arm.a, p.arm.u, p.arm.thick][i], 0.55))); slapArm(ctx, S, gh, line); ctx.globalAlpha = 1; }
    slapArm(ctx, S, p.arm, line);
    ctx.restore();
    if (p.hit !== undefined && p.hit < 5) {
      const z = [0.8, 1.2, 1.1, 1.04, 1][p.hit];
      ctx.save(); ctx.translate(S * 0.725, S * 0.17); ctx.rotate(-0.09); ctx.scale(z, z);
      ctx.font = "900 " + Math.round(S * 0.165) + "px Impact, 'Arial Black', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, S * 0.035); ctx.strokeStyle = "#111"; ctx.strokeText("SLAP!", 0, 0);
      ctx.fillStyle = "#ffd84a"; ctx.fillText("SLAP!", 0, 0);
      ctx.restore();
    }
    addFrame(gif, ctx, S, S, p.hit === 0 ? delay + 40 : f === plan.length - 1 ? Math.max(delay, 250) : delay);
  });
  gif.finish();
  return gif.bytes();
}

var DRAFT_MESSAGE = 0;
var DRAFT_SLASH_COMMAND = 5;
var WEB = 1;
var ID = "agolden-slap", NAME = "aGolden Slap";
var settings = {
  "delay": {
    "type": "number",
    "label": "Speed (delay between frames, in ms)",
    "description": "Lower is faster. Used when /slap isn't given a delay.",
    "default": 60,
    "min": 20,
    "max": 200,
    "step": 10
  },
  "resolution": {
    "type": "number",
    "label": "Size (pixels)",
    "description": "Width and height of the GIF. Used when /slap isn't given a resolution.",
    "default": 240,
    "min": 64,
    "max": 512,
    "step": 16
  },
  "userMenu": {
    "type": "boolean",
    "label": "Slap in the user right-click menu",
    "description": "Right-click someone to use their avatar.",
    "default": false
  },
  "messageMenu": {
    "type": "boolean",
    "label": "Slap this picture in the message right-click menu",
    "description": "Right-click a message with a picture to use that picture.",
    "default": false
  }
};
var uploadEntry = import_api.filters.byCode("INSTANT_UPLOAD", "requireConfirm");
var uploadActions = import_api.filters.byProps("addFiles", "clearAll");
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't load that picture."));
    img.src = window.__agNet.pic(src);
  });
}
async function loadFile(file) {
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function avatarUrl(userId, guildId) {
  let user = (0, import_api.getStore)("UserStore")?.getUser?.(userId);
  if (!user) user = await (0, import_api.find)(import_api.filters.byProps("getUser", "fetchCurrentUser"))?.getUser?.(userId)?.catch?.(() => void 0);
  const url = user?.getAvatarURL?.(guildId || void 0, 512);
  if (!url) throw new Error("Couldn't find that user.");
  return String(url).replace(/\.(gif|webp)(?=\?|$)/, ".png").replace(/([?&])animated=true&?/, "$1");
}
function messagePicture(m) {
  const isPic = (a) => a && (/^image\//.test(a.content_type || "") || /\.(png|jpe?g|webp|gif)(\?|$)/i.test(a.filename || a.url || ""));
  const att = (m?.attachments || []).find(isPic);
  let url = att && (att.proxy_url || att.url);
  if (!url) for (const e of m?.embeds || []) { const i = e.image || e.thumbnail; url = i && (i.proxyURL || i.proxy_url || i.url); if (url) break; }
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !window.__agFluxer.okMediaHost(u.hostname)) return null;
    if (/\.(gif|webp)$/i.test(u.pathname) || u.searchParams.has("format")) u.searchParams.set("format", "png");
    return u.href;
  } catch {
    return null;
  }
}
function optionUpload(channelId, name) {
  const store = (0, import_api.getStore)("UploadAttachmentStore");
  return store?.getUpload?.(channelId, name, DRAFT_SLASH_COMMAND);
}
function clearOptionUploads(channelId) {
  try {
    (0, import_api.find)(uploadActions)?.clearAll?.(channelId, DRAFT_SLASH_COMMAND);
  } catch {
  }
}
function attach(file, channel) {
  const entry = (0, import_api.find)(uploadEntry);
  if (typeof entry === "function") return void entry([file], channel, DRAFT_MESSAGE);
  const actions = (0, import_api.find)(uploadActions);
  if (!actions?.addFiles) throw new Error("Couldn't add the GIF to the chat box. Fluxer may have changed.");
  actions.addFiles({ files: [{ file, platform: WEB }], channelId: channel.id, draftType: DRAFT_MESSAGE, showLargeMessageDialog: false });
}
function currentChannel() {
  const channelId = (0, import_api.getStore)("SelectedChannelStore")?.getChannelId?.();
  return (0, import_api.getStore)("ChannelStore")?.getChannel?.(channelId);
}
function agFunPush(children, item) {
  const R = import_api.React, i = children.findIndex((c) => c && c.props && c.props.id === "agolden-fun");
  if (i < 0) { children.push(R.createElement(import_api.Menu.Item, { id: "agolden-fun", key: "agolden-fun", label: "Fun" }, item)); return; }
  children[i] = R.cloneElement(children[i], {}, ...[].concat(children[i].props.children || []), item);
}
async function makeIt(ctx, channel, source, o = {}) {
  if (!channel?.id) throw new Error("Open a channel first.");
  const picture = source.file ? await loadFile(source.file) : await loadImage(source.url);

  const bytes = renderGif(picture, {
    resolution: clamp(o.resolution ?? ctx.settings.get("resolution"), 64, 512, 240),
    delay: clamp(o.delay ?? ctx.settings.get("delay"), 20, 1e3, 60),
    makeCanvas(w, h) {
      const canvas = document.createElement("canvas");
      canvas.width = w; canvas.height = h;
      return canvas;
    }
  });
  const file = new File([bytes], "slap.gif", { type: "image/gif" });
  ctx.setTimeout(() => {
    try {
      attach(file, channel);
    } catch (err) {
      ctx.logger.error(err);
      ctx.toast(err?.message ?? String(err), { type: "failure" });
    }
  }, 50);
}
var index_default = (0, import_api.definePlugin)({
  settings,
  start(ctx) { return agWait(ID, ctx, () => this.__agStart(ctx)); },
  __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs[ID] = { name: NAME, schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs[ID]; });
    const agCommand = (spec) => { ctx.command(spec); try { window.agActions = window.agActions || {}; const a = window.agActions[ID] = window.agActions[ID] || { name: NAME }; a.name = a.name || NAME; a.commands = (a.commands || []).filter((c) => c.name !== spec.name).concat([spec]); window.dispatchEvent(new Event("agactions")); } catch (e) { } };
    ctx.onDispose(() => { try { if (window.agActions && window.agActions[ID]) { delete window.agActions[ID].commands; if (Object.keys(window.agActions[ID]).length <= 1) delete window.agActions[ID]; window.dispatchEvent(new Event("agactions")); } } catch (e) { } });
    const fail = (err) => { ctx.logger.error(err); ctx.toast(err?.message ?? String(err), { type: "failure" }); };
    agCommand({
      name: "slap",
      description: "Give someone's avatar or a picture a giant backhand slap. The GIF lands in your chat box, ready to send.",
      options: [
        { name: "user", description: "Whose avatar to use", type: "user" },
        { name: "image", description: "A picture to use instead", type: "attachment" },
        { name: "url", description: "An image link (on this Fluxer server) to use instead", type: "string" },

        { name: "delay", description: "Delay between frames in ms, lower is faster (default 60)", type: "integer" },
        { name: "resolution", description: "Size of the GIF in pixels (default 240)", type: "integer" },
        { name: "no-server-pfp", description: "Use the user's main avatar, not their server one", type: "boolean" }
      ],
      async execute(args, { channel, guild }) {
        const upload = optionUpload(channel?.id, "image");
        const uploaded = (typeof Blob !== "undefined" && args.image instanceof Blob) ? args.image : upload?.item?.file;
        clearOptionUploads(channel?.id);
        let source;
        if (uploaded) {
          if (upload && upload.isImage === false && uploaded === upload?.item?.file) return { ephemeral: "That file isn't a picture." };
          source = { file: uploaded };
        } else if (typeof args.url === "string" && args.url.trim()) {
          let url;
          try {
            url = new URL(args.url.trim());
          } catch {
            return { ephemeral: "That isn't a link." };
          }
          if (url.protocol !== "https:") return { ephemeral: "The link has to start with https://" };
          source = { url: url.href };
        } else if (args.user) {
          try {
            source = { url: await avatarUrl(String(args.user), args["no-server-pfp"] ? void 0 : guild?.id ?? channel?.guild_id) };
          } catch (err) {
            return { ephemeral: err?.message ?? String(err) };
          }
        } else {
          return { ephemeral: "Pick a user, attach an image or give a link: /slap user:@someone" };
        }
        try {
          await makeIt(ctx, channel, source, args);
        } catch (err) {
          const hint = source.url && !args.user ? " Only links to pictures on this Fluxer server work; for anything else, save it and use the image option." : "";
          return { ephemeral: `${err?.message ?? err}${hint}` };
        }
      }
    });
    ctx.contextMenu("user-context", (children, props) => {
      const userId = props?.user?.id;
      if (!userId || !ctx.settings.get("userMenu")) return;
      agFunPush(children, import_api.React.createElement(import_api.Menu.Item, {
        id: ID + "-user", key: ID + "-user", label: "Slap",
        action: async () => {
          try {
            const channel = currentChannel();
            await makeIt(ctx, channel, { url: await avatarUrl(userId, props.guildId ?? channel?.guild_id) });
          } catch (err) { fail(err); }
        }
      }));
    });
    ctx.contextMenu("message", (children, props) => {
      if (!ctx.settings.get("messageMenu")) return;
      const url = messagePicture(props?.message);
      if (!url) return;
      agFunPush(children, import_api.React.createElement(import_api.Menu.Item, {
        id: ID + "-message", key: ID + "-message", label: "Slap this picture",
        action: async () => { try { await makeIt(ctx, currentChannel(), { url }); } catch (err) { fail(err); } }
      }));
    });
  }
});

});
