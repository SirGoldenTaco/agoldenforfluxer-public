window.__agFluxer && window.__agFluxer.define("agolden-reverse", {"id":"agolden-reverse","name":"Reverse","version":"1.0.0","description":"A GIF played backwards, or forwards then back."}, function (require, module, exports, indexedDB) {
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
var DRAFT_MESSAGE = 0;
var DRAFT_SLASH_COMMAND = 5;
var WEB = 1;
var clamp = (v, min, max, fb) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fb; };
var settings = {
  boomerang: { type: "boolean", label: "Boomerang by default", description: "Forwards, then backwards, in one loop. Off: just backwards. /reversegif can choose each time.", default: false },
  speed: { type: "number", label: "Speed (%)", description: "100 keeps the GIF's own speed. Used when /reversegif isn't given a speed.", default: 100, min: 25, max: 400, step: 25 },
  maxSize: { type: "number", label: "Largest side (pixels)", description: "Bigger GIFs are made smaller to keep the file light.", default: 480, min: 120, max: 1024, step: 40 },
  fps: { type: "number", label: "Frames per second for video GIFs", description: "GIFs from Fluxer's GIF picker are videos: this many frames a second are taken from them.", default: 20, min: 5, max: 30, step: 5 },
  maxSeconds: { type: "number", label: "Longest video GIF (seconds)", description: "Only this much of a long video is used.", default: 10, min: 2, max: 30, step: 1 },
  messageMenu: { type: "boolean", label: "Reverse in the message right-click menu", description: "Right-click a message with a GIF → Reverse this GIF / Boomerang.", default: false }
};
var uploadEntry = import_api.filters.byCode("INSTANT_UPLOAD", "requireConfirm");
var uploadActions = import_api.filters.byProps("addFiles", "clearAll");
var okHost = (u) => { try { const x = new URL(u); return x.protocol === "https:" && window.__agFluxer.okMediaHost(x.hostname); } catch { return false; } };
function messageGif(m) {
  for (const a of m?.attachments || []) {
    const n = (a.filename || a.url || "").toLowerCase(), t = a.content_type || "", url = a.url || a.proxy_url;
    if (/image\/(gif|webp|apng)/.test(t) || /\.(gif|webp|apng)(\?|$)/.test(n)) return { url, kind: "image" };
    if (/^video\//.test(t) || /\.(mp4|webm|mov)(\?|$)/.test(n)) return { url: a.proxy_url || url, kind: "video" };
  }
  for (const e of m?.embeds || []) {
    const v = e.video, i = e.image || e.thumbnail;
    if (v && (v.proxyURL || v.proxy_url) && (e.type === "gifv" || !/youtube|twitch|vimeo|spotify|soundcloud|streamable/i.test((e.provider && e.provider.name) || ""))) return { url: v.proxyURL || v.proxy_url, kind: "video" };
    const iu = i && (i.proxyURL || i.proxy_url || i.url); if (iu && /\.gif(\?|$)/i.test(iu)) return { url: iu, kind: "image" };
  }
  return null;
}
function fitSize(w, h, max) { const k = Math.min(1, max / Math.max(w, h)); return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))]; }
async function framesFromImage(bytes, type, max) {
  if (typeof ImageDecoder === "undefined") throw new Error("This Fluxer is too old to read GIF frames.");
  const dec = new ImageDecoder({ data: bytes, type: type || "image/gif" });
  await dec.tracks.ready; await dec.completed.catch(() => {});
  const n = dec.tracks.selectedTrack ? dec.tracks.selectedTrack.frameCount : 1;
  if (n < 2) { dec.close(); throw new Error("That picture isn't animated."); }
  const out = []; let cv, cx, W, H;
  for (let i = 0; i < Math.min(n, 1500); i++) {
    const { image } = await dec.decode({ frameIndex: i });
    if (!cv) { [W, H] = fitSize(image.displayWidth, image.displayHeight, max); cv = document.createElement("canvas"); cv.width = W; cv.height = H; cx = cv.getContext("2d", { willReadFrequently: true }); }
    cx.clearRect(0, 0, W, H); cx.drawImage(image, 0, 0, W, H);
    out.push({ data: cx.getImageData(0, 0, W, H).data, delay: Math.max(20, Math.round((image.duration || 100000) / 1000)) });
    image.close();
  }
  dec.close(); return { frames: out, w: W, h: H };
}
var NATIVE = null;
async function download(url, what) {
  if (NATIVE) {
    try { const r = await NATIVE.call("get", url); const bin = atob(r.data), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return { bytes: b, type: r.type || "" }; }
    catch (e) { throw new Error("Couldn't download that " + what + ": " + (e?.message || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, "")); }
  }
  let r; try { r = await window.__agNet.fetch(url); } catch { throw new Error("Couldn't download that " + what + ": Fluxer's media server didn't let the page fetch it."); }
  if (!r.ok) throw new Error("Couldn't download that " + what + " (" + r.status + ").");
  return { bytes: new Uint8Array(await r.arrayBuffer()), type: (r.headers.get("content-type") || "").split(";")[0] };
}
async function framesFromVideo(url, max, fps, maxSec) {
  let local = url, made = false;
  if (!/^blob:/.test(url)) { const d = await download(url, "video GIF"); local = URL.createObjectURL(new Blob([d.bytes], { type: d.type || "video/mp4" })); made = true; }
  try { return await videoFrames(local, max, fps, maxSec); } finally { if (made) URL.revokeObjectURL(local); }
}
function videoFrames(url, max, fps, maxSec) {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.playsInline = true; v.src = window.__agNet.pic(url);
    const fail = (why) => reject(new Error("Couldn't read that video GIF" + (why ? " (" + why + ")" : "") + "."));
    v.onerror = () => fail(v.error && v.error.message);
    v.onloadeddata = async () => {
      try {
        let full = v.duration;
        if (!Number.isFinite(full)) { await new Promise((ok) => { v.onseeked = ok; v.currentTime = 1e6; }); full = v.currentTime || v.duration; }
        const dur = Math.min(full || 0, maxSec); if (!(dur > 0)) return fail("no length");
        const [W, H] = fitSize(v.videoWidth, v.videoHeight, max), cv = document.createElement("canvas"); cv.width = W; cv.height = H;
        const cx = cv.getContext("2d", { willReadFrequently: true }), step = 1 / fps, out = [];
        for (let t = 0; t < dur - 0.001; t += step) {
          await new Promise((ok) => { v.onseeked = ok; v.currentTime = Math.min(t, dur - 0.01); });
          cx.drawImage(v, 0, 0, W, H); out.push({ data: cx.getImageData(0, 0, W, H).data, delay: Math.round(1000 / fps) });
        }
        v.removeAttribute("src"); v.load(); resolve({ frames: out, w: W, h: H });
      } catch (e) { reject(e); }
    };
  });
}
function encode(frames, w, h, speed) {
  const gif = (0, import_gifenc.GIFEncoder)();
  frames.forEach((f, i) => {
    const data = f.data; let alpha = false;
    for (let p = 3; p < data.length; p += 4) { if (data[p] < 128) { data[p] = 0; alpha = true; } else data[p] = 255; }
    const palette = (0, import_gifenc.quantize)(data, alpha ? 255 : 256, alpha ? { format: "rgba4444", oneBitAlpha: true, clearAlpha: true } : {});
    let ti = -1; if (alpha) { ti = palette.findIndex((c) => c[3] === 0); if (ti < 0) { ti = palette.length; palette.push([0, 0, 0, 0]); } }
    const index = (0, import_gifenc.applyPalette)(data, palette, alpha ? "rgba4444" : "rgb565");
    const delay = Math.max(20, Math.round(f.delay * 100 / speed / 10) * 10);
    gif.writeFrame(index, w, h, alpha ? { palette, delay, transparent: true, transparentIndex: ti, dispose: 2, repeat: 0 } : { palette, delay, repeat: 0 });
  });
  gif.finish(); return gif.bytes();
}
function attach(file, channel) {
  const entry = (0, import_api.find)(uploadEntry);
  if (typeof entry === "function") return void entry([file], channel, DRAFT_MESSAGE);
  const actions = (0, import_api.find)(uploadActions);
  if (!actions?.addFiles) throw new Error("Couldn't add the GIF to the message box. Fluxer may have changed.");
  actions.addFiles({ files: [{ file, platform: WEB }], channelId: channel.id, draftType: DRAFT_MESSAGE, showLargeMessageDialog: false });
}
function currentChannel() {
  const id = (0, import_api.getStore)("SelectedChannelStore")?.getChannelId?.();
  return (0, import_api.getStore)("ChannelStore")?.getChannel?.(id);
}
var busy = false;
async function reverse(ctx, channel, src, o = {}) {
  if (!channel?.id) throw new Error("Open a channel first.");
  if (busy) throw new Error("Still making the last one…");
  busy = true;
  try {
    const max = clamp(o.size ?? ctx.settings.get("maxSize"), 120, 1024, 480), speed = clamp(o.speed ?? ctx.settings.get("speed"), 25, 400, 100);
    const boom = o.boomerang ?? ctx.settings.get("boomerang");
    ctx.toast(boom ? "Making the boomerang…" : "Reversing the GIF…", { type: "info" });
    let got;
    if (src.file) {
      const t = src.file.type || "";
      if (/^video\//.test(t)) { const u = URL.createObjectURL(src.file); try { got = await framesFromVideo(u, max, clamp(ctx.settings.get("fps"), 5, 30, 20), clamp(ctx.settings.get("maxSeconds"), 2, 30, 10)); } finally { URL.revokeObjectURL(u); } }
      else got = await framesFromImage(await src.file.arrayBuffer(), t || "image/gif", max);
    } else {
      if (!okHost(src.url)) throw new Error("Only GIFs on this Fluxer server work. For anything else, save it and use the image option.");
      if (src.kind === "video") got = await framesFromVideo(src.url, max, clamp(ctx.settings.get("fps"), 5, 30, 20), clamp(ctx.settings.get("maxSeconds"), 2, 30, 10));
      else { const d = await download(src.url, "GIF"), ty = d.type; got = await framesFromImage(d.bytes.buffer, /image\//.test(ty) ? ty : "image/gif", max); }
    }
    const back = got.frames.slice().reverse();
    const list = boom ? got.frames.concat(back.slice(1, -1)) : back;
    const bytes = encode(list, got.w, got.h, speed);
    const file = new File([bytes], boom ? "boomerang.gif" : "reversed.gif", { type: "image/gif" });
    if (bytes.length > 10 * 1024 * 1024) ctx.toast("It's " + (bytes.length / 1048576).toFixed(1) + " MB: lower Largest side in its settings if Fluxer says it's too big.", { type: "info" });
    ctx.setTimeout(() => { try { attach(file, channel); } catch (err) { ctx.logger.error(err); ctx.toast(err?.message ?? String(err), { type: "failure" }); } }, 50);
  } finally { busy = false; }
}
function agFunPush(children, item) {
  const R = import_api.React, i = children.findIndex((c) => c && c.props && c.props.id === "agolden-fun");
  if (i < 0) { children.push(R.createElement(import_api.Menu.Item, { id: "agolden-fun", key: "agolden-fun", label: "Fun" }, item)); return; }
  children[i] = R.cloneElement(children[i], {}, ...[].concat(children[i].props.children || []), item);
}
var index_default = (0, import_api.definePlugin)({
  settings,
  start(ctx) { NATIVE = null; return agWait("agolden-reverse", ctx, () => this.__agStart(ctx)); },
  __agStart(ctx) {
    window.agPrefs = window.agPrefs || {}; window.agPrefs["agolden-reverse"] = { name: "aGolden Reverse", schema: settings, get: (k) => ctx.settings.get(k), set: (k, v) => ctx.settings.set(k, v) };
    ctx.onDispose?.(() => { if (window.agPrefs) delete window.agPrefs["agolden-reverse"]; });
    const agCommand = (spec) => { ctx.command(spec); try { window.agActions = window.agActions || {}; const a = window.agActions["agolden-reverse"] = window.agActions["agolden-reverse"] || { name: "aGolden Reverse" }; a.name = a.name || "aGolden Reverse"; a.commands = (a.commands || []).filter((c) => c.name !== spec.name).concat([spec]); window.dispatchEvent(new Event("agactions")); } catch (e) { } };
    ctx.onDispose(() => { try { if (window.agActions && window.agActions["agolden-reverse"]) { delete window.agActions["agolden-reverse"].commands; if (Object.keys(window.agActions["agolden-reverse"]).length <= 1) delete window.agActions["agolden-reverse"]; window.dispatchEvent(new Event("agactions")); } } catch (e) { } });
    agCommand({
      name: "reversegif",
      description: "Play a GIF backwards (or forwards then back). It lands in your chat box, ready to send.",
      options: [
        { name: "image", description: "A GIF, animated WebP or short video from your PC", type: "attachment" },
        { name: "url", description: "A link to a GIF on this Fluxer server", type: "string" },
        { name: "boomerang", description: "Forwards then backwards in one loop", type: "boolean" },
        { name: "speed", description: "Speed in %, 25 to 400 (default 100)", type: "integer" },
        { name: "size", description: "Largest side in pixels (default 480)", type: "integer" }
      ],
      async execute(args, { channel }) {
        const store = (0, import_api.getStore)("UploadAttachmentStore"), up = store?.getUpload?.(channel?.id, "image", DRAFT_SLASH_COMMAND);
        const file = (typeof Blob !== "undefined" && args.image instanceof Blob) ? args.image : up?.item?.file;
        try { (0, import_api.find)(uploadActions)?.clearAll?.(channel?.id, DRAFT_SLASH_COMMAND); } catch { }
        let src;
        if (file) src = { file };
        else if (typeof args.url === "string" && args.url.trim()) { const u = args.url.trim(); src = { url: u, kind: /\.(mp4|webm|mov)(\?|$)/i.test(u) ? "video" : "image" }; }
        else return { ephemeral: "Attach a GIF or give a link to one on this Fluxer server. Faster: right-click a message with a GIF → Reverse this GIF." };
        try { await reverse(ctx, channel, src, { boomerang: args.boomerang, speed: args.speed, size: args.size }); }
        catch (err) { return { ephemeral: err?.message ?? String(err) }; }
      }
    });
    ctx.contextMenu("message", (children, props) => {
      if (!ctx.settings.get("messageMenu")) return;
      const g = messageGif(props?.message); if (!g) return;
      const run = (boomerang) => async () => { try { await reverse(ctx, currentChannel(), g, { boomerang }); } catch (err) { ctx.logger.error(err); ctx.toast(err?.message ?? String(err), { type: "failure" }); } };
      agFunPush(children, import_api.React.createElement(import_api.Menu.Item, { id: "agolden-reverse", key: "agolden-reverse", label: "Reverse this GIF", action: run(false) }));
      agFunPush(children, import_api.React.createElement(import_api.Menu.Item, { id: "agolden-boomerang", key: "agolden-boomerang", label: "Boomerang this GIF", action: run(true) }));
    });
  }
});

});
