import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records and executes, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix before every action: ignore, never book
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


// Braai grill seen from above (v1.1.0): a round grate over glowing coals,
// the six items are the cuts on the grate - boerewors coil, sosatie skewer,
// lamb chops, chicken pieces, mielies, snoek - the chosen cut sizzles.
// Watch page: coal glow and smoke stand for the time left on each timer.
// Record page: a served platter. Mechanism, content, storage key and error
// codes unchanged from v1.0.0.
var ITEMS = [['Boerewors', 900], ['Sosaties', 720], ['Lamb Chops', 600], ['Chicken Pieces', 1500], ['Mielies', 900], ['Snoek', 600]];
var SHORT = ['Boerewors', 'Sosaties', 'Chops', 'Chicken', 'Mielies', 'Snoek'];
var POS = [[-52, -46], [4, -58], [56, -40], [-58, 26], [2, 8], [56, 34]];
function ellipse(ctx, x, y, rx, ry, w, color, fill) {
  ctx.beginPath();
  for (var i = 0; i <= 28; i++) {
    var a = i / 28 * Math.PI * 2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}
function cut(ctx, idx, x, y, s, c, hot) {
  var i, w = hot ? 2.8 : 2;
  if (idx === 0) { // boerewors coil
    ring(ctx, x, y, s, w, c); ring(ctx, x, y, s * 0.66, w, c); ring(ctx, x, y, s * 0.34, w, c);
    poly(ctx, [[x + s * 0.9, y - s * 0.4], [x + s * 1.45, y - s * 0.75]], w, c);
    for (i = 0; i < 5; i++) disc(ctx, x + Math.cos(i * 1.3) * s * 0.82, y + Math.sin(i * 1.3) * s * 0.82, 1.8, c);
  } else if (idx === 1) { // sosatie skewer
    line(ctx, x - s * 1.35, y + s * 0.95, x + s * 1.35, y - s * 0.95, 2, c);
    for (i = 0; i < 3; i++) {
      var cx = x - s * 0.62 + i * s * 0.62, cy = y + s * 0.44 - i * s * 0.44;
      rr(ctx, cx - s * 0.34, cy - s * 0.34, s * 0.68, s * 0.68, 3);
      ctx.fillStyle = i % 2 ? C_FILL : C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    }
    disc(ctx, x + s * 1.05, y - s * 0.74, s * 0.2, c);
  } else if (idx === 2) { // lamb chop with bone
    ellipse(ctx, x - s * 0.25, y, s * 0.85, s * 0.68, w, c, C_FILL2);
    ellipse(ctx, x - s * 0.25, y, s * 0.45, s * 0.34, 1.5, 'rgba(64,255,94,0.55)');
    line(ctx, x + s * 0.5, y + s * 0.2, x + s * 1.25, y + s * 0.65, w + 1, c);
    ring(ctx, x + s * 1.32, y + s * 0.55, s * 0.2, w, c);
    ring(ctx, x + s * 1.22, y + s * 0.82, s * 0.2, w, c);
  } else if (idx === 3) { // chicken drumstick
    ellipse(ctx, x - s * 0.3, y - s * 0.25, s * 0.78, s * 0.95, w, c, C_FILL2);
    arc(ctx, x - s * 0.3, y - s * 0.25, s * 0.5, 0.4, 2.4, 1.5, 'rgba(64,255,94,0.55)');
    line(ctx, x + s * 0.15, y + s * 0.55, x + s * 0.75, y + s * 1.15, w + 1, c);
    ring(ctx, x + s * 0.85, y + s * 1.05, s * 0.22, w, c);
    ring(ctx, x + s * 0.68, y + s * 1.3, s * 0.22, w, c);
  } else if (idx === 4) { // mielie cob in husk
    rr(ctx, x - s * 0.42, y - s * 1.05, s * 0.84, s * 1.9, s * 0.4);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    for (i = 0; i < 4; i++) for (var k = 0; k < 3; k++) disc(ctx, x - s * 0.22 + k * s * 0.22, y - s * 0.78 + i * s * 0.42, 1.9, c);
    poly(ctx, [[x - s * 0.42, y + s * 0.85], [x - s * 1.05, y + s * 1.35], [x - s * 0.1, y + s * 1.05]], 1.8, c);
    poly(ctx, [[x + s * 0.42, y + s * 0.85], [x + s * 1.05, y + s * 1.35], [x + s * 0.1, y + s * 1.05]], 1.8, c);
  } else { // snoek fish
    fillPoly(ctx, [[x - s * 1.25, y], [x - s * 0.3, y - s * 0.55], [x + s * 0.75, y - s * 0.3], [x + s * 1.3, y - s * 0.8], [x + s * 1.15, y], [x + s * 1.3, y + s * 0.8], [x + s * 0.75, y + s * 0.3], [x - s * 0.3, y + s * 0.55]], C_FILL2);
    poly(ctx, [[x - s * 1.25, y], [x - s * 0.3, y - s * 0.55], [x + s * 0.75, y - s * 0.3], [x + s * 1.3, y - s * 0.8], [x + s * 1.15, y], [x + s * 1.3, y + s * 0.8], [x + s * 0.75, y + s * 0.3], [x - s * 0.3, y + s * 0.55]], w, c, true);
    disc(ctx, x - s * 0.92, y - s * 0.14, 2.4, c);
    arc(ctx, x - s * 0.55, y, s * 0.42, -1.1, 1.1, 1.6, 'rgba(64,255,94,0.55)');
    line(ctx, x - s * 0.1, y - s * 0.42, x + s * 0.5, y + s * 0.3, 1.4, 'rgba(64,255,94,0.45)');
  }
  if (hot) {
    steam(ctx, x - s * 0.5, y - s * 1.15, 26, 'rgba(125,255,158,0.8)', 2.2);
    steam(ctx, x + s * 0.45, y - s * 1.25, 32, 'rgba(125,255,158,0.65)', 2);
    for (i = 0; i < 4; i++) disc(ctx, x - s + i * s * 0.66, y + s * 1.3, 2, C_HI);
  }
}
function grill(ctx, cx, cy, r, glow) {
  var i;
  disc(ctx, cx, cy, r, C_FILL);
  // coals: deterministic scatter, brightness follows glow 0..1
  for (i = 0; i < 46; i++) {
    var a = i * 2.39996, rad = r * 0.92 * Math.sqrt((i + 0.5) / 46);
    var x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    var on = (i % 10) / 10 < glow;
    disc(ctx, x, y, 3.6, on ? 'rgba(125,255,158,0.75)' : 'rgba(64,255,94,0.16)');
    if (on) ring(ctx, x, y, 6, 1, 'rgba(64,255,94,0.3)');
  }
  // grate bars across the chords
  for (i = -4; i <= 4; i++) {
    var dy = i * r / 4.6, half = Math.sqrt(Math.max(r * r - dy * dy, 0)) - 4;
    line(ctx, cx - half, cy + dy, cx + half, cy + dy, 2.4, 'rgba(64,255,94,0.5)');
  }
  ring(ctx, cx, cy, r, 3.4, C_MD);
  ring(ctx, cx, cy, r - 7, 1.4, 'rgba(64,255,94,0.45)');
  // legs and handles
  line(ctx, cx - r * 0.7, cy + r * 0.72, cx - r * 0.85, cy + r * 1.08, 3.4, C_DIM);
  line(ctx, cx + r * 0.7, cy + r * 0.72, cx + r * 0.85, cy + r * 1.08, 3.4, C_DIM);
  arc(ctx, cx - r - 2, cy, 12, Math.PI * 0.55, Math.PI * 1.45, 3, C_DIM);
  arc(ctx, cx + r + 2, cy, 12, -Math.PI * 0.45, Math.PI * 0.45, 3, C_DIM);
}
function timerOf(st, i) {
  var t = st && st.timers && st.timers[String(i)];
  if (!t) return null;
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  return { left: Math.max(t.secs - el, 0), frac: Math.max(0, Math.min(1, (t.secs - el) / t.secs)), ready: el >= t.secs };
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var recs = recordsOf(page);
  var i;
  if (kind === 'index') {
    grill(ctx, 226, 122, 94, 0.75);
    var sel = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var x = 226 + POS[i][0], y = 122 + POS[i][1], hot = i === sel;
      cut(ctx, i, x, y, hot ? 21 : 16, hot ? C_HI : C_DIM, hot);
      if (hot) textC(ctx, SHORT[i], x, y + 42, 'bold 13px sans-serif', C_HI);
    }
    textC(ctx, ITEMS[sel][0] + ' · ' + ITEMS[sel][1] + ' sec', 226, 22, 'bold 17px sans-serif', C_HI);
  } else if (kind === 'watch') {
    var selW = page._idx || 0;
    var cur = timerOf(st, selW);
    grill(ctx, 158, 122, 92, cur ? 0.25 + cur.frac * 0.75 : 0.55);
    for (i = 0; i < 6; i++) {
      var wx2 = 158 + POS[i][0], wy = 122 + POS[i][1], hotW = i === selW;
      var ti = timerOf(st, i);
      cut(ctx, i, wx2, wy, hotW ? 20 : 15, hotW ? C_HI : (ti ? C_MD : C_DIM), hotW);
      if (ti) arc(ctx, wx2, wy, hotW ? 30 : 24, -Math.PI / 2, -Math.PI / 2 + (1 - ti.frac) * Math.PI * 2, 3, ti.ready ? C_HI : C_MD);
      if (ti && ti.ready) textC(ctx, 'READY', wx2, wy - 34, 'bold 11px sans-serif', C_HI);
    }
    // smoke column over the grill, taller while time remains
    var smokeH = cur ? 18 + cur.frac * 26 : 24;
    steam(ctx, 138, 50, smokeH, 'rgba(125,255,158,0.55)', 2.6);
    steam(ctx, 168, 48, smokeH * 0.8, 'rgba(125,255,158,0.4)', 2.2);
    textC(ctx, ITEMS[selW][0], 356, 52, 'bold 19px sans-serif', C_HI);
    if (!cur) {
      textC(ctx, 'Not started', 356, 96, '16px sans-serif', C_MD);
      textC(ctx, ITEMS[selW][1] + ' sec suggested', 356, 122, '13px sans-serif', C_DIM);
      textC(ctx, 'Nod to start', 356, 152, 'bold 15px sans-serif', C_HI);
    } else if (cur.ready) {
      ring(ctx, 356, 118, 40, 3.4, C_HI);
      textC(ctx, 'READY', 356, 126, 'bold 22px sans-serif', C_HI);
      textC(ctx, 'Nod: off the braai', 356, 186, '14px sans-serif', C_MD);
    } else {
      arc(ctx, 356, 118, 42, -Math.PI / 2, -Math.PI / 2 + (1 - cur.frac) * Math.PI * 2, 6, C_MD);
      ring(ctx, 356, 118, 42, 1.4, C_FAINT);
      textC(ctx, cur.left + 's', 356, 128, 'bold 28px sans-serif', C_HI);
      textC(ctx, 'left on the coals', 356, 186, '13px sans-serif', C_DIM);
    }
    var running = 0;
    for (i = 0; i < 6; i++) if (timerOf(st, i)) running++;
    textC(ctx, running + ' timer(s) running', 356, 214, '12px sans-serif', C_DIM);
  } else {
    // served platter
    ellipse(ctx, 226, 128, 168, 82, 3, C_MD, C_FILL);
    ellipse(ctx, 226, 128, 140, 62, 1.4, 'rgba(64,255,94,0.45)');
    textC(ctx, 'Off the braai: ' + recs.length, 226, 34, 'bold 18px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'Nothing served yet', 226, 132, '14px sans-serif', C_DIM);
    var last = recs.slice(-6);
    for (i = 0; i < last.length; i++) {
      var idx = 0;
      for (var k = 0; k < 6; k++) if (ITEMS[k][0] === last[i].item) idx = k;
      var px = 106 + (i % 3) * 120, py = 96 + Math.floor(i / 3) * 66;
      cut(ctx, idx, px, py, 19, C_MD, false);
      textC(ctx, SHORT[idx], px, py + 38, '11px sans-serif', C_DIM);
    }
    steam(ctx, 196, 58, 30, 'rgba(125,255,158,0.5)', 2.4);
    steam(ctx, 248, 54, 36, 'rgba(125,255,158,0.4)', 2.2);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
