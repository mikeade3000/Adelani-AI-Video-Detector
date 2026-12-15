/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * "Handwriting boost" image preprocessing (manuscript §3.2):
 * greyscale → median filter → contrast stretch → sharpen →
 * optional binarisation (Otsu or adaptive) → optional morphological closing.
 *
 * Functions work on a single-channel Uint8ClampedArray `g` of size w × h, so
 * they can be unit-tested without a canvas.
 */
(function (root) {
  'use strict';

  var DEFAULTS = {
    enabled: true,
    median: 1,        // filter radius: 0 (off), 1 (3×3), 2 (5×5)
    contrast: 0.8,    // 0..1 strength of percentile contrast stretch
    sharpen: 0.6,     // 0..2 unsharp-mask amount
    inkOnly: true,    // brightest RGB channel: fades coloured ruled lines/margins, keeps dark ink
    removeLines: true, // erase long horizontal rules (after binarisation)
    binarize: 'off',  // 'off' | 'otsu' | 'adaptive'
    adaptiveK: 0.12,  // adaptive threshold offset (fraction of local mean)
    closing: 1,       // closing iterations (only after binarisation)
    maxSide: 2600,    // downscale very large pages
    minWidth: 1400,   // upscale small images (helps Tesseract on phone shots)
    eraseRules: true, // remove ruled lines, margins and page edges (greyscale)
    flatten: true,    // even out shadows and uneven lighting before the contrast stretch
    autoRotate: true, // turn sideways pages upright and straighten tilted ones
    targetPitch: 100  // resize so handwritten lines are about this many pixels apart (0 = off)
  };

  function toGray(rgba, w, h) {
    var g = new Uint8ClampedArray(w * h);
    for (var i = 0, p = 0; i < g.length; i++, p += 4) {
      g[i] = (rgba[p] * 299 + rgba[p + 1] * 587 + rgba[p + 2] * 114) / 1000;
    }
    return g;
  }

  // Brightest channel per pixel. Pale blue/red printed rules become near-white,
  // while blue or black pen ink (dark in every channel) stays dark.
  function inkGray(rgba, w, h) {
    var g = new Uint8ClampedArray(w * h);
    for (var i = 0, p = 0; i < g.length; i++, p += 4) {
      var r = rgba[p], gg = rgba[p + 1], b = rgba[p + 2];
      g[i] = r > gg ? (r > b ? r : b) : (gg > b ? gg : b);
    }
    return g;
  }

  /** Erase horizontal ink runs much longer than any letter (ruled lines, underlines). */
  function removeHorizontalLines(g, w, h, minLen) {
    var out = new Uint8ClampedArray(g);
    minLen = minLen || Math.max(40, Math.round(w / 8));
    for (var y = 0; y < h; y++) {
      var x = 0;
      while (x < w) {
        if (g[y * w + x] !== 0) { x++; continue; }
        var s = x;
        while (x < w && g[y * w + x] === 0) x++;
        if (x - s >= minLen) {
          for (var k = s; k < x; k++) {
            // keep pixels where a stroke crosses the line vertically
            var up = y > 1 ? g[(y - 2) * w + k] : 255, dn = y < h - 2 ? g[(y + 2) * w + k] : 255;
            if (up !== 0 || dn !== 0) out[y * w + k] = 255;
          }
        }
      }
    }
    return out;
  }

  function median(g, w, h, r) {
    if (!r) return g;
    var out = new Uint8ClampedArray(g.length);
    var hist = new Int32Array(256);
    var area = (2 * r + 1) * (2 * r + 1), half = (area + 1) >> 1;
    for (var y = 0; y < h; y++) {
      hist.fill(0);
      var x, dy, dx, yy, xx;
      // initialise histogram for x = 0 (clamp at borders)
      for (dy = -r; dy <= r; dy++) {
        yy = Math.min(h - 1, Math.max(0, y + dy));
        for (dx = -r; dx <= r; dx++) {
          xx = Math.min(w - 1, Math.max(0, dx));
          hist[g[yy * w + xx]]++;
        }
      }
      for (x = 0; x < w; x++) {
        var c = 0, v = 0;
        while (v < 256) { c += hist[v]; if (c >= half) break; v++; }
        out[y * w + x] = v;
        if (x + 1 < w) {
          var xo = Math.max(0, x - r), xn = Math.min(w - 1, x + r + 1);
          for (dy = -r; dy <= r; dy++) {
            yy = Math.min(h - 1, Math.max(0, y + dy));
            hist[g[yy * w + xo]]--;
            hist[g[yy * w + xn]]++;
          }
        }
      }
    }
    return out;
  }

  function contrastStretch(g, strength) {
    if (!strength) return g;
    var hist = new Int32Array(256), i;
    for (i = 0; i < g.length; i++) hist[g[i]]++;
    var lo = 0, hi = 255, acc = 0, n = g.length;
    for (i = 0; i < 256; i++) { acc += hist[i]; if (acc >= n * 0.01) { lo = i; break; } }
    acc = 0;
    for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= n * 0.01) { hi = i; break; } }
    if (hi - lo < 10) return g;
    var out = new Uint8ClampedArray(g.length), scale = 255 / (hi - lo);
    for (i = 0; i < g.length; i++) {
      var s = (g[i] - lo) * scale;
      out[i] = g[i] + (s - g[i]) * strength;
    }
    return out;
  }

  function boxBlur(g, w, h) {
    var out = new Uint8ClampedArray(g.length);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var s = 0;
        for (var dy = -1; dy <= 1; dy++) {
          var yy = Math.min(h - 1, Math.max(0, y + dy));
          for (var dx = -1; dx <= 1; dx++) s += g[yy * w + Math.min(w - 1, Math.max(0, x + dx))];
        }
        out[y * w + x] = s / 9;
      }
    }
    return out;
  }

  function sharpen(g, w, h, amount) {
    if (!amount) return g;
    var b = boxBlur(g, w, h), out = new Uint8ClampedArray(g.length);
    for (var i = 0; i < g.length; i++) out[i] = g[i] + amount * (g[i] - b[i]);
    return out;
  }

  function otsuThreshold(g) {
    var hist = new Float64Array(256), i;
    for (i = 0; i < g.length; i++) hist[g[i]]++;
    var total = g.length, sumAll = 0;
    for (i = 0; i < 256; i++) sumAll += i * hist[i];
    var sumB = 0, wB = 0, best = 0, thr = 127;
    for (i = 0; i < 256; i++) {
      wB += hist[i];
      if (!wB) continue;
      var wF = total - wB;
      if (!wF) break;
      sumB += i * hist[i];
      var mB = sumB / wB, mF = (sumAll - sumB) / wF;
      var between = wB * wF * (mB - mF) * (mB - mF);
      if (between > best) { best = between; thr = i; }
    }
    return thr;
  }

  function binarizeOtsu(g) {
    var t = otsuThreshold(g), out = new Uint8ClampedArray(g.length);
    for (var i = 0; i < g.length; i++) out[i] = g[i] > t ? 255 : 0;
    return out;
  }

  // Local-mean threshold using an integral image; copes with uneven lighting.
  function binarizeAdaptive(g, w, h, k) {
    var W = w + 1, integ = new Float64Array(W * (h + 1)), x, y;
    for (y = 1; y <= h; y++) {
      var row = 0;
      for (x = 1; x <= w; x++) {
        row += g[(y - 1) * w + (x - 1)];
        integ[y * W + x] = integ[(y - 1) * W + x] + row;
      }
    }
    var r = Math.max(7, Math.round(Math.min(w, h) / 40));
    var out = new Uint8ClampedArray(g.length);
    for (y = 0; y < h; y++) {
      var y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (x = 0; x < w; x++) {
        var x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
        var s = integ[y1 * W + x1] - integ[y0 * W + x1] - integ[y1 * W + x0] + integ[y0 * W + x0];
        var m = s / ((y1 - y0) * (x1 - x0));
        out[y * w + x] = g[y * w + x] < m * (1 - k) ? 0 : 255;
      }
    }
    return out;
  }

  // Ink is black (0). Dilating ink = min filter; eroding ink = max filter.
  function minMax(g, w, h, useMin) {
    var out = new Uint8ClampedArray(g.length);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var v = useMin ? 255 : 0;
        for (var dy = -1; dy <= 1; dy++) {
          var yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (var dx = -1; dx <= 1; dx++) {
            var xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            var p = g[yy * w + xx];
            if (useMin ? p < v : p > v) v = p;
          }
        }
        out[y * w + x] = v;
      }
    }
    return out;
  }

  function closeInk(g, w, h, iterations) {
    for (var i = 0; i < iterations; i++) g = minMax(g, w, h, true);
    for (i = 0; i < iterations; i++) g = minMax(g, w, h, false);
    return g;
  }

  // ------------------------------------------------ lighting and page layout

  /** Divide by a smooth estimate of the paper brightness: removes shadows and uneven light. */
  function flattenBackground(g, w, h) {
    var B = Math.max(8, Math.round(Math.max(w, h) / 60)); // block size ≈ a few letters
    var bw = Math.ceil(w / B), bh = Math.ceil(h / B), bg = new Float32Array(bw * bh), x, y, i;
    // Paper is the bright part of each block: take a high percentile (robust max).
    var hist = new Int32Array(256);
    for (var by = 0; by < bh; by++) {
      for (var bx = 0; bx < bw; bx++) {
        hist.fill(0);
        var n = 0, y0 = by * B, x0 = bx * B, y1 = Math.min(h, y0 + B), x1 = Math.min(w, x0 + B);
        for (y = y0; y < y1; y += 2) for (x = x0; x < x1; x += 2) { hist[g[y * w + x]]++; n++; }
        var want = n * 0.1, acc = 0, v = 255;
        for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= want) { v = i; break; } }
        bg[by * bw + bx] = v;
      }
    }
    // Smooth the block grid (handles blocks that are mostly ink).
    for (var pass = 0; pass < 3; pass++) {
      var sm = new Float32Array(bg.length);
      for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
        var s = 0, c = 0, m = 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var yy = y + dy, xx = x + dx;
          if (yy < 0 || yy >= bh || xx < 0 || xx >= bw) continue;
          var val = bg[yy * bw + xx]; s += val; c++; if (val > m) m = val;
        }
        sm[y * bw + x] = Math.max(s / c, m * 0.92);
      }
      bg = sm;
    }
    var out = new Uint8ClampedArray(g.length);
    for (y = 0; y < h; y++) {
      var fy = Math.min(bh - 1.001, Math.max(0, (y + 0.5) / B - 0.5)), iy = Math.floor(fy), ty = fy - iy;
      for (x = 0; x < w; x++) {
        var fx = Math.min(bw - 1.001, Math.max(0, (x + 0.5) / B - 0.5)), ix = Math.floor(fx), tx = fx - ix;
        var i0 = iy * bw + ix, i1 = Math.min(bh - 1, iy + 1) * bw + ix;
        var ix1 = Math.min(bw - 1, ix + 1) - ix;
        var b = (bg[i0] * (1 - tx) + bg[i0 + ix1] * tx) * (1 - ty) + (bg[i1] * (1 - tx) + bg[i1 + ix1] * tx) * ty;
        out[y * w + x] = b > 8 ? g[y * w + x] * 255 / b : 255;
      }
    }
    return out;
  }

  /** Area-average downscale so the longest side is at most maxSide. */
  function shrinkGray(g, w, h, maxSide) {
    var f = Math.max(1, Math.ceil(Math.max(w, h) / maxSide));
    var W = Math.floor(w / f), H = Math.floor(h / f), out = new Uint8ClampedArray(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var s = 0;
      for (var dy = 0; dy < f; dy++) for (var dx = 0; dx < f; dx++) s += g[(y * f + dy) * w + x * f + dx];
      out[y * W + x] = s / (f * f);
    }
    return { g: out, w: W, h: H, f: f };
  }

  // Sharpness of the ink profile across lines at this angle (higher = lines line up).
  function profileScore(px, py, n, angle, len) {
    var a = angle * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a);
    var off = len, bins = new Float64Array(len * 2 + 2);
    for (var i = 0; i < n; i++) {
      var k = Math.round(-px[i] * sn + py[i] * cs) + off;
      if (k >= 0 && k < bins.length) bins[k]++;
    }
    var sc = 0;
    for (var j = 1; j < bins.length; j++) { var d = bins[j] - bins[j - 1]; sc += d * d; }
    return { score: sc, bins: bins };
  }

  /**
   * Find which way the writing runs and how far it is tilted, and how far apart
   * the lines are. g: ink-grey page (ink dark). Returns {rotate, skew, pitch}:
   * rotate the page by `rotate` degrees (clockwise) to make lines horizontal;
   * pitch is the line spacing in g's pixels (0 if unknown). The page may still
   * be upside down: that needs the reader to decide.
   */
  function analyseLayout(g, w, h) {
    var sm = shrinkGray(g, w, h, 900), G = sm.g, W = sm.w, H = sm.h;
    var flat = flattenBackground(G, W, H);
    var t = Math.min(otsuThreshold(flat), 200);
    var px = [], py = [], ink = 0, total = W * H, y, x;
    var mx = Math.round(W * 0.02), my = Math.round(H * 0.02); // ignore scanner edges
    for (y = my; y < H - my; y++) for (x = mx; x < W - mx; x++) if (flat[y * W + x] <= t) ink++;
    var step = Math.max(1, Math.round(ink / 60000));
    var c = 0;
    for (y = my; y < H - my; y++) for (x = mx; x < W - mx; x++) {
      if (flat[y * W + x] <= t && (c++ % step) === 0) { px.push(x - W / 2); py.push(y - H / 2); }
    }
    var n = px.length;
    if (n < 200 || ink > total * 0.35) return { rotate: 0, skew: 0, pitch: 0, confident: false };
    var len = Math.ceil(Math.sqrt(W * W + H * H) / 2) + 2;
    function search(center) {
      var best = { angle: center, score: -1 }, a, r;
      for (a = center - 12; a <= center + 12; a += 1) { r = profileScore(px, py, n, a, len); if (r.score > best.score) best = { angle: a, score: r.score }; }
      for (a = best.angle - 0.9; a <= best.angle + 0.9; a += 0.15) { r = profileScore(px, py, n, a, len); if (r.score > best.score) best = { angle: a, score: r.score }; }
      return best;
    }
    var hz = search(0), vt = search(90);
    var vertical = vt.score > hz.score * 1.2;
    var best = vertical ? vt : hz;
    var skew = Math.round((best.angle - (vertical ? 90 : 0)) * 100) / 100;
    // Line pitch: strongest repeat of the profile (autocorrelation).
    var bins = profileScore(px, py, n, best.angle, len).bins, L = bins.length, mean = 0, i;
    for (i = 0; i < L; i++) mean += bins[i];
    mean /= L;
    var bestLag = 0, bestAc = 0, maxLag = Math.min(Math.round(L / 6), 200);
    var ac0 = 0;
    for (i = 0; i < L; i++) ac0 += (bins[i] - mean) * (bins[i] - mean);
    var acs = [];
    for (var lag = 4; lag <= maxLag; lag++) {
      var acc = 0;
      for (i = 0; i + lag < L; i++) acc += (bins[i] - mean) * (bins[i + lag] - mean);
      acs[lag] = acc;
    }
    for (lag = 5; lag < maxLag; lag++) {
      if (acs[lag] > acs[lag - 1] && acs[lag] >= acs[lag + 1] && acs[lag] > bestAc) { bestAc = acs[lag]; bestLag = lag; break; }
    }
    // First clear peak, but accept a later one if it is much stronger (skips letter-level ripples).
    for (lag = bestLag + 1; lag < maxLag && bestLag; lag++) {
      if (acs[lag] > acs[lag - 1] && acs[lag] >= acs[lag + 1] && acs[lag] > bestAc * 1.5) { bestAc = acs[lag]; bestLag = lag; }
    }
    var pitch = bestLag && ac0 > 0 && bestAc / ac0 > 0.15 ? bestLag * sm.f : 0;
    return { rotate: -(vertical ? 90 : 0) - skew, skew: skew, vertical: vertical, pitch: pitch, confident: true };
  }

  /**
   * Erase ruled lines, margins and page edges from a grey page (paper ≈ 255):
   * straight horizontal or vertical marks much longer than any letter. Where a
   * pen stroke crosses a rule, the crossing is kept.
   */
  function eraseRules(g, w, h, opts) {
    var o = opts || {};
    var mark = o.mark || 232, GAP = 3, BAND = 2, CROSS = 5;
    var minH = o.minH || Math.max(60, Math.round(w / 5)), minV = o.minV || Math.max(60, Math.round(h / 5));
    var dark = function (x, y) { return g[y * w + x] < mark; };
    var hl = new Uint8Array(g.length), vl = new Uint8Array(g.length), x, y, s, k, last;
    // Horizontal: a row counts as marked where any of the 3 rows around it is dark (lines drift by a pixel).
    for (y = 0; y < h; y++) {
      x = 0;
      var y0 = Math.max(0, y - 1), y2 = Math.min(h - 1, y + 1);
      while (x < w) {
        if (!(dark(x, y) || dark(x, y0) || dark(x, y2))) { x++; continue; }
        s = x; last = x;
        while (x < w && x - last <= GAP) { if (dark(x, y) || dark(x, y0) || dark(x, y2)) last = x; x++; }
        if (last - s + 1 >= minH) for (k = s; k <= last; k++) hl[y * w + k] = 1;
        x = last + 1;
      }
    }
    for (x = 0; x < w; x++) {
      y = 0;
      var x0 = Math.max(0, x - 1), x2 = Math.min(w - 1, x + 1);
      while (y < h) {
        if (!(dark(x, y) || dark(x0, y) || dark(x2, y))) { y++; continue; }
        s = y; last = y;
        while (y < h && y - last <= GAP) { if (dark(x, y) || dark(x0, y) || dark(x2, y)) last = y; y++; }
        if (last - s + 1 >= minV) for (k = s; k <= last; k++) vl[k * w + x] = 1;
        y = last + 1;
      }
    }
    var out = new Uint8ClampedArray(g);
    var inkAt = function (xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && g[yy * w + xx] < mark - 40; };
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var i = y * w + x, d;
      if (hl[i] && !(inkAt(x, y - BAND - CROSS) && inkAt(x, y + BAND + CROSS))) {
        for (d = -BAND; d <= BAND; d++) if (y + d >= 0 && y + d < h) out[(y + d) * w + x] = 255;
      }
      if (vl[i] && !(inkAt(x - BAND - CROSS, y) && inkAt(x + BAND + CROSS, y))) {
        for (d = -BAND; d <= BAND; d++) if (x + d >= 0 && x + d < w) out[y * w + x + d] = 255;
      }
    }
    return out;
  }

  function processGray(g, w, h, opts) {
    var o = Object.assign({}, DEFAULTS, opts || {});
    if (o.flatten) g = flattenBackground(g, w, h);
    if (o.eraseRules) g = eraseRules(g, w, h);
    g = median(g, w, h, o.median | 0);
    g = contrastStretch(g, +o.contrast);
    g = sharpen(g, w, h, +o.sharpen);
    if (o.binarize === 'otsu') g = binarizeOtsu(g);
    else if (o.binarize === 'adaptive') g = binarizeAdaptive(g, w, h, +o.adaptiveK);
    if (o.binarize !== 'off' && o.removeLines) g = removeHorizontalLines(g, w, h);
    if (o.binarize !== 'off' && o.closing > 0) g = closeInk(g, w, h, o.closing | 0);
    return g;
  }

  /**
   * Browser helper: source canvas → new preprocessed canvas. With autoRotate,
   * sideways pages are turned and tilted ones straightened; the canvas gets a
   * `layout` property ({rotate, skew, pitch, scale}) describing what was done.
   */
  function processCanvas(src, opts) {
    var o = Object.assign({}, DEFAULTS, opts || {});
    var w = src.width, h = src.height;
    var scale = 1;
    if (Math.max(w, h) > o.maxSide) scale = o.maxSide / Math.max(w, h);
    else if (w < o.minWidth) scale = Math.min(2, o.minWidth / w);
    var layout = { rotate: 0, skew: 0, pitch: 0, scale: scale };
    if (o.enabled && (o.autoRotate || o.targetPitch)) {
      // Look at the page once at working size to decide on rotation and size.
      var aw = Math.round(w * scale), ah = Math.round(h * scale);
      var a = document.createElement('canvas'); a.width = aw; a.height = ah;
      var actx = a.getContext('2d', { willReadFrequently: true });
      actx.fillStyle = '#fff'; actx.fillRect(0, 0, aw, ah);
      actx.drawImage(src, 0, 0, aw, ah);
      var ad = actx.getImageData(0, 0, aw, ah).data;
      var L = analyseLayout(o.inkOnly ? inkGray(ad, aw, ah) : toGray(ad, aw, ah), aw, ah);
      if (o.autoRotate && L.confident) { layout.rotate = L.rotate; layout.skew = L.skew; }
      if (o.targetPitch && L.pitch) {
        var k = Math.min(2.5, Math.max(0.6, o.targetPitch / L.pitch));
        if (Math.abs(k - 1) > 0.12) scale = Math.min(scale * k, o.maxSide * 1.3 / Math.max(w, h));
        layout.pitch = Math.round(L.pitch / layout.scale * scale);
        layout.scale = scale;
      }
    }
    var rad = layout.rotate * Math.PI / 180, cs = Math.abs(Math.cos(rad)), sn = Math.abs(Math.sin(rad));
    var W = Math.round((w * cs + h * sn) * scale), H = Math.round((w * sn + h * cs) * scale);
    var c = document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(W / 2, H / 2);
    ctx.rotate(rad);
    ctx.drawImage(src, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    c.layout = layout;
    if (!o.enabled) return c;
    var img = ctx.getImageData(0, 0, W, H);
    var g = processGray(o.inkOnly ? inkGray(img.data, W, H) : toGray(img.data, W, H), W, H, o);
    for (var i = 0, p = 0; i < g.length; i++, p += 4) {
      img.data[p] = img.data[p + 1] = img.data[p + 2] = g[i];
      img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  var api = {
    DEFAULTS: DEFAULTS, toGray: toGray, inkGray: inkGray, removeHorizontalLines: removeHorizontalLines, median: median, contrastStretch: contrastStretch,
    sharpen: sharpen, otsuThreshold: otsuThreshold, binarizeOtsu: binarizeOtsu,
    binarizeAdaptive: binarizeAdaptive, closeInk: closeInk, processGray: processGray,
    flattenBackground: flattenBackground, eraseRules: eraseRules, shrinkGray: shrinkGray, analyseLayout: analyseLayout,
    processCanvas: processCanvas
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GraderPreprocess = api;
})(typeof self !== 'undefined' ? self : this);
