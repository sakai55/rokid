import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup (Simulator swipe sends keyup only) executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: ignored, never booked
  var k = key;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[k];
    _keyDownAt[k] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[k]) { delete _keyDownAt[k]; return false; }
  return true;
}
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function poly(ctx, pts, w, color, close) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}
export function fillPoly(ctx, pts, color) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
export function text(ctx, s, x, y, font, color) { ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y); }
export function textW(s, size) {
  s = String(s); var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  return w;
}
export function textC(ctx, s, cx, y, font, color) {
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  text(ctx, s, cx - textW(s, size) / 2, y, font, color);
}
export function disc(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
export function ring(ctx, x, y, r, w, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
export function arc(ctx, x, y, r, a0, a1, w, color) { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
export function wave(ctx, y, x0, x1, color, w, amp) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); var x = x0, up = true; ctx.moveTo(x, y);
  while (x < x1) { var nx = Math.min(x + 30, x1); ctx.quadraticCurveTo(x + 15, y + (up ? -amp : amp), nx, y); x = nx; up = !up; }
  ctx.stroke();
}
export function steam(ctx, x, y, h, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 7, y - h * 0.33, x + 7, y - h * 0.66, x, y - h);
  ctx.stroke();
}
export function beam(ctx, x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / len * 9, ny = dx / len * 9;
  fillPoly(ctx, [[x1 + nx, y1 + ny], [x2, y2], [x1 - nx, y1 - ny]], 'rgba(125,255,158,0.13)');
  line(ctx, x1, y1, x2, y2, 2, 'rgba(125,255,158,0.7)');
}
export function person(ctx, x, y, s, color) {
  ring(ctx, x, y - s * 1.55, s * 0.34, 2.4, color);
  line(ctx, x, y - s * 1.2, x, y - s * 0.45, 2.6, color);
  line(ctx, x, y - s * 0.45, x - s * 0.45, y, 2.4, color);
  line(ctx, x, y - s * 0.45, x + s * 0.45, y, 2.4, color);
  line(ctx, x - s * 0.6, y - s * 0.85, x + s * 0.6, y - s * 0.85, 2.2, color);
}
export function labels(ctx, page, list) {
  line(ctx, 0, 228, 452, 228, 1.2, C_FAINT);
  var n = list.length, w = 452 / n;
  for (var i = 0; i < n; i++) {
    var hot = (page._focus || 0) === i, cx = w * i + w / 2;
    if (hot) { rr(ctx, w * i + 4, 232, w - 8, 18, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6; ctx.stroke(); }
    var size = textW(list[i], 12) > w - 14 ? 10 : 12;
    textC(ctx, list[i], cx, 245, (hot ? 'bold ' : '') + size + 'px sans-serif', hot ? C_HI : C_DIM);
  }
}
export function errStamp(ctx, page) {
  var evt = (page.data && page.data.evt) || '';
  var m = String(evt).match(/^E\d{4}/);
  if (!m) return;
  text(ctx, m[0], 452 - textW(m[0], 15) - 8, 22, 'bold 15px monospace', C_HI);
  line(ctx, 452 - textW(m[0], 15) - 10, 27, 444, 27, 1.6, C_MD);
}
export function recordsOf(page) {
  try { var st = page._load(); return (st && st.records) || []; } catch (e) { return []; }
}

// Oven in cross-section (v1.1.0): three racks inside the oven box, the
// six roast dishes are trays on the racks, each drawn as its own food.
// The watch page enlarges the chosen tray; a temperature arc and juice
// drops show the time left. Mechanism, content, storage key and error
// codes unchanged.
var NAMES = ['Roast Beef', 'Roast Chicken', 'Roast Potatoes', 'Yorkshire Pudding', 'Carrots', 'Cauliflower Cheese'];
var SECS = [3600, 4800, 2700, 1200, 1500, 1800];
function oven(ctx) {
  rr(ctx, 26, 18, 400, 196, 14); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.65)'; ctx.lineWidth = 2.6; ctx.stroke();
  rr(ctx, 40, 32, 372, 168, 10); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.8; ctx.stroke();
  // control knobs along the top
  for (var i = 0; i < 4; i++) {
    ring(ctx, 92 + i * 88, 10, 7, 2.2, C_DIM);
    line(ctx, 92 + i * 88, 10, 92 + i * 88 + (i % 2 ? 5 : -4), 4, 2.2, C_MD);
  }
  // heating element glow line at the back
  wave(ctx, 44, 56, 396, 'rgba(125,255,158,0.35)', 2, 4);
}
function rack(ctx, y) {
  line(ctx, 48, y, 404, y, 2.6, 'rgba(64,255,94,0.55)');
  for (var x = 62; x < 404; x += 26) line(ctx, x, y - 4, x, y + 4, 1.4, C_FAINT);
}
function tray(ctx, cx, cy, w) {
  poly(ctx, [[cx - w / 2, cy], [cx + w / 2, cy], [cx + w / 2 - 10, cy + 13], [cx - w / 2 + 10, cy + 13]], 2.2, C_MD, true);
  line(ctx, cx - w / 2 - 8, cy + 2, cx - w / 2, cy + 2, 2.6, C_DIM);
  line(ctx, cx + w / 2, cy + 2, cx + w / 2 + 8, cy + 2, 2.6, C_DIM);
}
function dish(ctx, i, cx, cy, s, hot) {
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM, k;
  if (i === 0) { // beef joint with bone and fat stripes
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.32, s * 0.78, s * 0.5, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    for (k = -1; k <= 1; k++) arc(ctx, cx + k * s * 0.4, cy - s * 0.32, s * 0.3, Math.PI * 1.15, Math.PI * 1.85, 2, dim);
    line(ctx, cx + s * 0.72, cy - s * 0.55, cx + s * 1.0, cy - s * 0.85, 3.4, c);
    disc(ctx, cx + s * 1.03, cy - s * 0.88, s * 0.13, c); disc(ctx, cx + s * 0.94, cy - s * 0.98, s * 0.11, c);
  } else if (i === 1) { // whole chicken, drumsticks up
    ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.3, s * 0.72, s * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    arc(ctx, cx, cy - s * 0.35, s * 0.42, Math.PI * 0.1, Math.PI * 0.9, 2, dim); // breast line
    line(ctx, cx - s * 0.35, cy - s * 0.72, cx - s * 0.55, cy - s * 1.05, 3.2, c);
    line(ctx, cx + s * 0.35, cy - s * 0.72, cx + s * 0.55, cy - s * 1.05, 3.2, c);
    disc(ctx, cx - s * 0.58, cy - s * 1.1, s * 0.13, c); disc(ctx, cx + s * 0.58, cy - s * 1.1, s * 0.13, c);
    for (k = 0; k < 5; k++) disc(ctx, cx - s * 0.4 + k * s * 0.2, cy - s * (0.18 + (k % 2) * 0.22), 2.2, dim);
  } else if (i === 2) { // roast potatoes, faceted chunks
    var pts = [[-0.55, -0.25], [-0.1, -0.55], [0.42, -0.3], [-0.3, 0.02], [0.25, 0.05]];
    for (k = 0; k < pts.length; k++) {
      var px = cx + pts[k][0] * s, py = cy + pts[k][1] * s;
      poly(ctx, [[px - s * 0.24, py + s * 0.16], [px - s * 0.1, py - s * 0.2], [px + s * 0.22, py - s * 0.14], [px + s * 0.26, py + s * 0.18]], 2.2, k === 1 ? c : dim, true);
      line(ctx, px - s * 0.1, py - s * 0.2, px + s * 0.05, py + s * 0.16, 1.6, dim);
    }
  } else if (i === 3) { // yorkshire puddings: risen cups with hollow centres
    for (k = -1; k <= 1; k++) {
      var ux = cx + k * s * 0.58;
      poly(ctx, [[ux - s * 0.26, cy], [ux - s * 0.32, cy - s * 0.62], [ux - s * 0.12, cy - s * 0.48], [ux + s * 0.12, cy - s * 0.48], [ux + s * 0.32, cy - s * 0.62], [ux + s * 0.26, cy]], 2.4, k === 0 ? c : dim, true);
      ctx.beginPath(); ctx.ellipse(ux, cy - s * 0.5, s * 0.13, s * 0.07, 0, 0, Math.PI * 2);
      ctx.strokeStyle = dim; ctx.lineWidth = 1.8; ctx.stroke();
    }
  } else if (i === 4) { // carrots with tops
    for (k = -1; k <= 1; k++) {
      var gx = cx + k * s * 0.5;
      poly(ctx, [[gx - s * 0.17, cy - s * 0.55], [gx + s * 0.17, cy - s * 0.55], [gx, cy + s * 0.1]], 2.4, k === 0 ? c : dim, true);
      line(ctx, gx - s * 0.1, cy - s * 0.32, gx + s * 0.08, cy - s * 0.32, 1.8, dim);
      line(ctx, gx - s * 0.06, cy - s * 0.12, gx + s * 0.05, cy - s * 0.12, 1.8, dim);
      line(ctx, gx, cy - s * 0.55, gx - s * 0.2, cy - s * 0.92, 2, dim);
      line(ctx, gx, cy - s * 0.55, gx, cy - s * 0.98, 2, c);
      line(ctx, gx, cy - s * 0.55, gx + s * 0.2, cy - s * 0.92, 2, dim);
    }
  } else { // cauliflower cheese: florets under a bubbling top
    var fl = [[-0.5, -0.2, 0.3], [-0.15, -0.48, 0.36], [0.28, -0.42, 0.33], [0.58, -0.14, 0.27], [0.05, -0.12, 0.34]];
    for (k = 0; k < fl.length; k++) {
      ring(ctx, cx + fl[k][0] * s, cy + fl[k][1] * s, fl[k][2] * s, 2.2, k === 1 ? c : dim);
      disc(ctx, cx + fl[k][0] * s, cy + fl[k][1] * s, 2.4, dim);
    }
    wave(ctx, cy - s * 0.72, cx - s * 0.75, cx + s * 0.75, c, 2.4, 5); // cheese surface
    for (k = 0; k < 4; k++) disc(ctx, cx - s * 0.5 + k * s * 0.34, cy - s * 0.85, 3, dim); // bubbles
  }
}
function fmtSecs(sec) { var m = Math.round(sec / 60); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + (m % 60) + 'm' : '') : m + ' min'; }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var timers = (st && st.timers) || {}, recs = (st && st.records) || [];
  if (kind === 'index') {
    oven(ctx);
    var idx = page._idx || 0, rows = [96, 150, 204];
    for (var r = 0; r < 3; r++) rack(ctx, rows[r]);
    for (var i = 0; i < 6; i++) {
      var cx = i % 2 ? 322 : 132, cy = rows[Math.floor(i / 2)] - 14, hot = i === idx;
      if (hot) { rr(ctx, cx - 84, cy - 52, 168, 66, 10); ctx.fillStyle = 'rgba(64,255,94,0.10)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke(); }
      dish(ctx, i, cx, cy, 34, hot);
      tray(ctx, cx, cy, 132);
      if (timers[String(i)]) disc(ctx, cx + 72, cy - 44, 5, C_HI); // timer running dot
    }
    textC(ctx, NAMES[idx] + ' - ' + fmtSecs(SECS[idx]), 226, 226, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'watch') {
    oven(ctx);
    var idx2 = page._idx || 0;
    rack(ctx, 178);
    // the other trays wait small on the side racks
    for (var j = 0; j < 6; j++) {
      if (j === idx2) continue;
      dish(ctx, j, j < 3 ? 70 : 382, 66 + (j % 3) * 46, 15, false);
    }
    dish(ctx, idx2, 226, 164, 74, true);
    tray(ctx, 226, 164, 240);
    steam(ctx, 196, 84, 34, 'rgba(125,255,158,0.6)', 2.4);
    steam(ctx, 226, 80, 40, 'rgba(125,255,158,0.75)', 2.6);
    steam(ctx, 256, 84, 34, 'rgba(125,255,158,0.6)', 2.4);
    var t = timers[String(idx2)], frac = 0, state = 'Not started';
    if (t) {
      var el = (Date.now() - t.startAt) / 1000;
      frac = Math.min(el / t.secs, 1);
      state = el >= t.secs ? 'Ready to check' : 'Left ' + fmtSecs(t.secs - el);
    }
    // temperature arc over the dish = fraction of the time gone
    arc(ctx, 226, 150, 118, Math.PI * 1.08, Math.PI * 1.08 + frac * Math.PI * 0.84, 5, C_HI);
    arc(ctx, 226, 150, 118, Math.PI * 1.08 + frac * Math.PI * 0.84, Math.PI * 1.92, 2, C_FAINT);
    for (var tick = 0; tick <= 4; tick++) {
      var a = Math.PI * 1.08 + tick / 4 * Math.PI * 0.84;
      line(ctx, 226 + Math.cos(a) * 110, 150 + Math.sin(a) * 110, 226 + Math.cos(a) * 124, 150 + Math.sin(a) * 124, 2, C_DIM);
    }
    // juice drops under the tray thin out as time runs down
    var drops = t ? Math.max(0, Math.round((1 - frac) * 6)) : 6;
    for (var dr = 0; dr < drops; dr++) {
      var dx = 176 + dr * 20;
      poly(ctx, [[dx, 192], [dx - 4, 202], [dx + 4, 202]], 1.8, C_MD, true);
      disc(ctx, dx, 203, 3.4, 'rgba(125,255,158,0.7)');
    }
    textC(ctx, NAMES[idx2], 226, 40, 'bold 19px sans-serif', C_HI);
    textC(ctx, state, 226, 222, 'bold 15px sans-serif', C_MD);
  } else { // record: plates out of the oven
    oven(ctx);
    rack(ctx, 120); rack(ctx, 186);
    textC(ctx, 'Out of the oven: ' + recs.length, 226, 44, 'bold 17px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No dish recorded yet', 226, 140, '14px sans-serif', C_DIM);
    var recent = recs.slice(-6);
    for (var p = 0; p < recent.length; p++) {
      var px = 92 + (p % 3) * 134, py = p < 3 ? 108 : 174;
      ctx.beginPath(); ctx.ellipse(px, py, 56, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(px, py, 38, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
      var di = NAMES.indexOf(recent[p].item);
      if (di >= 0) dish(ctx, di, px, py - 6, 26, false);
      textC(ctx, String(recent[p].item || ''), px, py + 34, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
