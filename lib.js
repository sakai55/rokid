import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook (host prefix before every action key) is ignored
// and never recorded; keydown records, paired keyup always swallowed however
// long held, orphan keyup executes; auto-repeat keydown does not re-execute;
// ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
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


// Curry karahi from above: a wide two-handled pan of bubbling sauce fills
// the frame, the six curries are spice bowls around the rim and the chosen
// bowl tips its spice into the pan. Watch page: simmer bubbles, steam and
// the rim arc show the remaining time. Record page: served bowls on a
// thali tray (v1.1.0). Mechanism, content, storage key, error codes
// unchanged from v1.0.0.
var NAMES = ['Butter Chicken', 'Palak Paneer', 'Chana Masala', 'Rogan Josh', 'Dal Tadka', 'Biryani'];
var SHORT = ['Butter', 'Palak', 'Chana', 'Rogan', 'Dal', 'Biryani'];
var SECS = [1500, 1200, 1800, 2100, 900, 2400];
// spice bowls around the rim, angles starting at upper left
var BOWL = [[64, 54], [146, 34], [306, 34], [388, 54], [64, 168], [388, 168]];
function ell(ctx, cx, cy, rx, ry, w, color, fill) {
  ctx.beginPath();
  for (var i = 0; i <= 28; i++) {
    var a = i / 28 * Math.PI * 2;
    var x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (w) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
}
function karahi(ctx, cx, cy, r, bubbleN, swirl) {
  var i;
  // loop handles either side
  arc(ctx, cx - r - 12, cy, 16, Math.PI * 0.55, Math.PI * 1.45, 3.4, C_MD);
  arc(ctx, cx + r + 12, cy, 16, -Math.PI * 0.45, Math.PI * 0.45, 3.4, C_MD);
  // pan body and rim
  disc(ctx, cx, cy, r, C_FILL);
  ring(ctx, cx, cy, r, 3.4, C_MD);
  ring(ctx, cx, cy, r - 10, 1.8, 'rgba(64,255,94,0.5)');
  ring(ctx, cx, cy, r - 22, 1.2, C_FAINT);
  // sauce swirls: broken arcs at three radii, phase shifts with swirl
  for (i = 0; i < 3; i++) {
    var rr2 = r * (0.34 + i * 0.2), a0 = swirl + i * 1.15;
    arc(ctx, cx, cy, rr2, a0, a0 + 3.6, 2.2, i % 2 ? 'rgba(64,255,94,0.55)' : 'rgba(125,255,158,0.5)');
    arc(ctx, cx, cy, rr2, a0 + 4.2, a0 + 5.6, 1.6, 'rgba(64,255,94,0.35)');
  }
  // whole spices floating: chilli arcs, cardamom pods, a cinnamon stick
  arc(ctx, cx - r * 0.42, cy - r * 0.3, 13, 0.4, 2.4, 3, 'rgba(125,255,158,0.75)');
  arc(ctx, cx + r * 0.38, cy + r * 0.42, 11, 3.4, 5.4, 3, 'rgba(125,255,158,0.65)');
  ell(ctx, cx + r * 0.48, cy - r * 0.36, 9, 4.5, 1.8, C_MD, null);
  ell(ctx, cx - r * 0.2, cy + r * 0.52, 9, 4.5, 1.8, C_MD, null);
  line(ctx, cx - 8, cy + 6, cx + 22, cy - 14, 5, 'rgba(64,255,94,0.55)');
  line(ctx, cx - 8, cy + 6, cx + 22, cy - 14, 1.6, C_HI);
  // simmer bubbles, deterministic scatter, count carries the state
  for (i = 0; i < bubbleN; i++) {
    var ba = i * 2.399, br = r * 0.78 * Math.sqrt((i + 1) / 26);
    var bx = cx + Math.cos(ba) * br, by = cy + Math.sin(ba) * br;
    ring(ctx, bx, by, 3 + (i % 4) * 1.7, 1.6, i % 3 ? 'rgba(125,255,158,0.65)' : C_HI);
    if (i % 4 === 0) disc(ctx, bx - 2, by - 2, 1.4, C_HI);
  }
}
function spiceBowl(ctx, x, y, idx, hot, state) {
  // state: 0 idle, 1 timer running, 2 ready
  var c = hot ? C_HI : C_DIM;
  var tilt = hot ? -7 : 0;
  ell(ctx, x, y + 8, 27, 8, 0, null, 'rgba(64,255,94,0.1)');
  // bowl body: half-disc under a rim ellipse; hot bowl tips toward the pan
  ctx.beginPath(); ctx.arc(x, y + tilt, 25, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.8 : 2.2; ctx.stroke();
  ell(ctx, x, y + tilt, 25, 8.5, hot ? 2.8 : 2.2, c, hot ? 'rgba(125,255,158,0.22)' : C_FILL2);
  // spice heap mounded in the bowl
  ctx.beginPath(); ctx.moveTo(x - 15, y + tilt);
  ctx.quadraticCurveTo(x, y + tilt - 15, x + 15, y + tilt);
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke();
  disc(ctx, x - 5, y + tilt - 5, 1.8, c); disc(ctx, x + 4, y + tilt - 8, 1.8, c); disc(ctx, x + 9, y + tilt - 3, 1.6, c);
  if (state === 1) ring(ctx, x + 24, y - 16, 7, 2, C_MD);
  if (state === 2) { disc(ctx, x + 24, y - 16, 7, C_HI); }
  textC(ctx, SHORT[idx], x, y + 40, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
function timerInfo(page, i) {
  var st = null;
  try { st = page._load(); } catch (e) {}
  var t = st && st.timers ? st.timers[String(i)] : null;
  if (!t) return { state: 0, left: SECS[i], frac: 0 };
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  if (el >= t.secs) return { state: 2, left: 0, frac: 1 };
  return { state: 1, left: t.secs - el, frac: el / t.secs };
}
function mmss(s) {
  var m = Math.floor(s / 60), r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    karahi(ctx, 226, 122, 70, 9, idx * 0.7);
    for (i = 0; i < 6; i++) spiceBowl(ctx, BOWL[i][0], BOWL[i][1], i, i === idx, timerInfo(page, i).state);
    // chosen bowl tips a stream of spice into the pan
    var bx = BOWL[idx][0], by = BOWL[idx][1] - 7;
    for (i = 1; i <= 6; i++) {
      var t = i / 7;
      disc(ctx, bx + (226 - bx) * t, by + (104 - by) * t + Math.sin(t * Math.PI) * -14, 3.6 - t * 1.8, C_HI);
    }
    steam(ctx, 200, 50, 30, 'rgba(125,255,158,0.5)', 2.2);
    steam(ctx, 252, 50, 36, 'rgba(125,255,158,0.4)', 2.2);
    textC(ctx, NAMES[idx] + '  ' + mmss(SECS[idx]), 226, 220, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'watch') {
    var widx = page._idx || 0;
    var info = timerInfo(page, widx);
    // bubbles and steam grow as the remaining time runs down
    var bubbles = info.state === 0 ? 6 : (info.state === 2 ? 24 : 8 + Math.round(info.frac * 14));
    karahi(ctx, 176, 120, 82, bubbles, widx * 0.7 + info.frac * 2.4);
    // elapsed arc around the rim
    if (info.state > 0) {
      arc(ctx, 176, 120, 92, -Math.PI / 2, -Math.PI / 2 + info.frac * Math.PI * 2, 4, C_HI);
    }
    ring(ctx, 176, 120, 92, 1.2, C_FAINT);
    var steamH = info.state === 0 ? 16 : 18 + info.frac * 14;
    steam(ctx, 146, 38, steamH, 'rgba(125,255,158,0.55)', 2.4);
    steam(ctx, 180, 36, steamH + 4, 'rgba(125,255,158,0.45)', 2.4);
    steam(ctx, 212, 38, steamH, 'rgba(125,255,158,0.35)', 2.4);
    // the other pots as small bowls down the right side
    for (i = 0; i < 6; i++) {
      var sy = 30 + i * 34, st2 = timerInfo(page, i).state, hotS = i === widx;
      ell(ctx, 356, sy, 21, 7, hotS ? 2.6 : 1.8, hotS ? C_HI : C_DIM, hotS ? 'rgba(125,255,158,0.2)' : C_FILL2);
      ctx.beginPath(); ctx.arc(356, sy, 21, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.strokeStyle = hotS ? C_HI : C_DIM; ctx.lineWidth = hotS ? 2.6 : 1.8; ctx.stroke();
      if (st2 === 1) ring(ctx, 388, sy - 4, 6, 2, C_MD);
      if (st2 === 2) disc(ctx, 388, sy - 4, 6, C_HI);
      text(ctx, SHORT[i], 404, sy + 4, (hotS ? 'bold 12px' : '11px') + ' sans-serif', hotS ? C_HI : C_DIM);
    }
    textC(ctx, NAMES[widx], 176, 222, 'bold 15px sans-serif', C_HI);
    var stateText = info.state === 0 ? 'Not started'
      : (info.state === 2 ? 'Ready - nod to log' : 'Left ' + mmss(info.left));
    textC(ctx, stateText, 356, 222, 'bold 13px sans-serif', info.state === 2 ? C_HI : C_MD);
  } else {
    // record: served bowls in a row on a thali tray
    var recs = recordsOf(page);
    ell(ctx, 226, 160, 206, 50, 2.6, C_MD, C_FILL);
    ell(ctx, 226, 160, 188, 41, 1.4, 'rgba(64,255,94,0.4)', null);
    // banana-leaf lines across the tray
    for (i = -3; i <= 3; i++) {
      ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(226 + i * 52, 122);
      ctx.quadraticCurveTo(226 + i * 58, 160, 226 + i * 52, 198); ctx.stroke();
    }
    textC(ctx, 'Off the fire: ' + recs.length, 226, 40, 'bold 17px sans-serif', C_HI);
    if (!recs.length) {
      textC(ctx, 'No curry logged yet', 226, 70, '13px sans-serif', C_DIM);
      karahi(ctx, 226, 128, 34, 5, 0.6);
    }
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var sx2 = 62 + i * 66;
      steam(ctx, sx2, 104, 26, 'rgba(125,255,158,0.45)', 2);
      ell(ctx, sx2, 136, 28, 9.5, 2.4, C_MD, 'rgba(125,255,158,0.16)');
      ctx.beginPath(); ctx.arc(sx2, 136, 28, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
      arc(ctx, sx2, 136, 17, 0.3, 2.8, 2, 'rgba(125,255,158,0.6)');
      disc(ctx, sx2 - 6, 132, 2, C_HI); disc(ctx, sx2 + 7, 139, 2, C_HI);
      var nm = String(recs[recs.length - 1 - i].item || '');
      textC(ctx, nm.split(' ')[0], sx2, 188, '11px sans-serif', C_MD);
    }
    if (recs.length > 6) textC(ctx, 'latest 6 of ' + recs.length + ' shown', 226, 220, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
