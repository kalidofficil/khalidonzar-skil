/*
 * charts.js — small SVG charts: donut, progress ring, bars, area line.
 * Colours are SVG attributes (allowed by the page's strict security policy).
 * Every chart has a text label for screen readers.
 */
(function (root) {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /** parts: [{ value, color, label }] */
  function donut(parts, center, sub, label) {
    var total = parts.reduce(function (s, p) { return s + Math.max(0, p.value); }, 0);
    var r = 54, c = 2 * Math.PI * r, off = 0;
    var arcs = '';
    if (total > 0) {
      parts.forEach(function (p) {
        var len = Math.max(0, p.value) / total * c;
        if (len <= 0) return;
        var gap = parts.length > 1 ? Math.min(2, len / 3) : 0;
        arcs += '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="18" ' +
          'stroke-dasharray="' + Math.max(0, len - gap).toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
        off += len;
      });
    } else {
      arcs = '<circle cx="70" cy="70" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="18"/>';
    }
    return '<svg class="donut" viewBox="0 0 140 140" role="img" aria-label="' + esc(label || '') + '">' + arcs +
      '<text x="70" y="70" text-anchor="middle" font-size="' + (String(center).length > 8 ? 15 : 18) + '">' + esc(center) + '</text>' +
      '<text class="sub" x="70" y="88" text-anchor="middle">' + esc(sub || '') + '</text></svg>';
  }

  function ring(fraction, color, center, label) {
    var f = Math.max(0, Math.min(1, fraction || 0));
    var r = 32, c = 2 * Math.PI * r;
    return '<svg class="ring" viewBox="0 0 80 80" role="img" aria-label="' + esc(label || '') + '">' +
      '<circle cx="40" cy="40" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="8"/>' +
      '<circle cx="40" cy="40" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round" ' +
      'stroke-dasharray="' + (f * c).toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 40 40)"/>' +
      '<text x="40" y="45" text-anchor="middle">' + esc(center) + '</text></svg>';
  }

  /** groups: [{ label, a, b }] two bars per group (a = income, b = spent). */
  function bars(groups, colorA, colorB, label, fmtShort) {
    var W = 560, H = 220, pad = 30, top = 14, bottom = 26;
    var max = Math.max(1, Math.max.apply(null, groups.map(function (g) { return Math.max(g.a, g.b); })));
    var step = (W - pad * 2) / groups.length, bw = Math.min(22, step / 3.2);
    var y = function (v) { return top + (H - top - bottom) * (1 - v / max); };
    var out = '';
    [0, .5, 1].forEach(function (t) {
      var yy = y(max * t);
      out += '<line class="grid-line" x1="' + pad + '" x2="' + (W - 6) + '" y1="' + yy + '" y2="' + yy + '"/>' +
        '<text class="axis" x="' + (pad - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(fmtShort(max * t)) + '</text>';
    });
    groups.forEach(function (g, i) {
      var cx = pad + step * i + step / 2;
      out += '<rect x="' + (cx - bw - 2) + '" y="' + y(g.a) + '" width="' + bw + '" height="' + Math.max(0, H - bottom - y(g.a)) + '" rx="5" fill="' + colorA + '"/>' +
        '<rect x="' + (cx + 2) + '" y="' + y(g.b) + '" width="' + bw + '" height="' + Math.max(0, H - bottom - y(g.b)) + '" rx="5" fill="' + colorB + '"/>' +
        '<text class="axis" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(g.label) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out + '</svg>';
  }

  /** values: numbers over time; draws a soft area line. */
  function area(values, color, label, fmtShort, xLabels) {
    var W = 560, H = 200, pad = 40, top = 12, bottom = 26;
    if (!values.length) values = [0];
    var max = Math.max(1, Math.max.apply(null, values));
    var n = values.length;
    var x = function (i) { return pad + (W - pad - 10) * (n === 1 ? 0 : i / (n - 1)); };
    var y = function (v) { return top + (H - top - bottom) * (1 - v / max); };
    var line = values.map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
    var fill = line + ' L' + x(n - 1).toFixed(1) + ' ' + (H - bottom) + ' L' + x(0).toFixed(1) + ' ' + (H - bottom) + ' Z';
    var out = '';
    [0, .5, 1].forEach(function (t) {
      var yy = y(max * t);
      out += '<line class="grid-line" x1="' + pad + '" x2="' + (W - 10) + '" y1="' + yy + '" y2="' + yy + '"/>' +
        '<text class="axis" x="' + (pad - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + esc(fmtShort(max * t)) + '</text>';
    });
    (xLabels || []).forEach(function (l) {
      out += '<text class="axis" x="' + x(l.i) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(l.text) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + out +
      '<path d="' + fill + '" fill="' + color + '" fill-opacity=".16"/>' +
      '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  /** rows: [{ label, plan, real, color }] — a planned bar and a spent bar for each envelope. */
  root.Charts = { donut: donut, ring: ring, bars: bars, area: area };
})(typeof self !== 'undefined' ? self : this);
