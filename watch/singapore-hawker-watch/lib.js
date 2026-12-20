import wx from 'wx';
// A row of hawker stalls under striped awnings; steam height from each wok is the time left (v1.1.0). Mechanism, content, storage key, error codes unchanged from v1.0.0.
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
  var k = (key === 'GlobalHook') ? 'Enter' : key;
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

// A row of hawker stalls under striped awnings; the steam curling from each
// wok is as tall as the time left on that dish. No steam, no timer.
var NAMES = ['Roti Prata', 'Oyster Omelette', 'Hokkien Mee', 'Bak Chor Mee', 'Carrot Cake', 'Nasi Lemak'];
var SHORT = ['Prata', 'Oyster', 'Hokkien', 'Bak Chor', 'Carrot', 'Nasi'];
var SECS = [240, 300, 420, 360, 300, 900];
function timersOf(page) { try { var st = page._load(); return st.timers || {}; } catch (e) { return {}; } }
function fracLeft(page, i) {
  var t = timersOf(page)[String(i)];
  if (!t) return -1;
  var left = t.secs - (Date.now() - t.startAt) / 1000;
  return Math.max(0, Math.min(1, left / t.secs));
}
function stall(ctx, x, baseY, w, hot, steamH, glyph) {
  var top = baseY - 92;
  // striped awning
  var i;
  for (i = 0; i < 5; i++) {
    var ax = x - w / 2 + i * (w / 5);
    fillPoly(ctx, [[ax, top], [ax + w / 5, top], [ax + w / 5 + 4, top + 16], [ax - 4, top + 16]], i % 2 ? C_FILL : C_FILL2);
  }
  poly(ctx, [[x - w / 2 - 4, top + 16], [x - w / 2, top], [x + w / 2, top], [x + w / 2 + 4, top + 16]], 2, hot ? C_HI : C_DIM);
  for (i = 0; i < 5; i++) arc(ctx, x - w / 2 + (i + 0.5) * (w / 5), top + 16, w / 10, 0, Math.PI, 1.6, hot ? C_HI : C_DIM);
  // posts + counter
  line(ctx, x - w / 2 + 4, top + 16, x - w / 2 + 4, baseY, 2, hot ? C_MD : C_DIM);
  line(ctx, x + w / 2 - 4, top + 16, x + w / 2 - 4, baseY, 2, hot ? C_MD : C_DIM);
  fillPoly(ctx, [[x - w / 2, baseY - 26], [x + w / 2, baseY - 26], [x + w / 2, baseY], [x - w / 2, baseY]], hot ? C_FILL2 : C_FILL);
  line(ctx, x - w / 2, baseY - 26, x + w / 2, baseY - 26, 2.2, hot ? C_HI : C_DIM);
  // hanging sign
  rr(ctx, x - 16, top + 20, 32, 13, 3); ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
  textC(ctx, glyph, x, top + 30, '10px sans-serif', hot ? C_HI : C_DIM);
  // wok on the counter + steam
  arc(ctx, x, baseY - 34, 17, 0.15 * Math.PI, 0.85 * Math.PI, 2.6, hot ? C_HI : C_MD);
  line(ctx, x + 16, baseY - 38, x + 27, baseY - 44, 2.4, hot ? C_HI : C_MD);
  if (steamH > 0) {
    steam(ctx, x - 8, baseY - 42, steamH, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.55)', 2.4);
    steam(ctx, x + 3, baseY - 44, steamH * 1.18, hot ? C_HI : 'rgba(64,255,94,0.7)', 2.8);
    steam(ctx, x + 12, baseY - 42, steamH * 0.8, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.55)', 2.2);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index' || kind === 'watch') {
    // hawker centre roof beams + hanging lamps
    line(ctx, 0, 18, 452, 18, 2, C_FAINT);
    for (i = 0; i < 6; i++) {
      var lx = 42 + i * 74;
      line(ctx, lx, 18, lx, 34, 1.4, C_DIM);
      disc(ctx, lx, 38, i === page._idx ? 5 : 3.4, i === page._idx ? C_HI : 'rgba(64,255,94,0.5)');
      if (i === page._idx) ring(ctx, lx, 38, 10, 1.2, 'rgba(125,255,158,0.5)');
    }
    line(ctx, 0, 206, 452, 206, 2.4, C_MD);
    for (i = 0; i < 6; i++) {
      var x = 42 + i * 74, hot = i === page._idx;
      var f = fracLeft(page, i);
      var sh = f < 0 ? 14 + SECS[i] / 900 * 30 : 8 + f * 52;
      if (kind === 'watch' && hot) sh = f < 0 ? 30 : 10 + f * 74;
      stall(ctx, x, 206, 66, hot, sh, String(i + 1));
      textC(ctx, SHORT[i], x, 220, (hot ? 'bold 12px' : '10px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (f === 0) textC(ctx, 'READY', x, 96, 'bold 11px sans-serif', C_HI);
    }
    if (kind === 'index') textC(ctx, NAMES[page._idx] + ' - ' + Math.round(SECS[page._idx] / 60) + ' min preset', 226, 66, 'bold 15px sans-serif', C_HI);
    else {
      var st2 = page._timerState ? page._timerState(page._idx) : '';
      textC(ctx, NAMES[page._idx] + ' - ' + st2, 226, 66, 'bold 15px sans-serif', C_HI);
      textC(ctx, 'steam height = time left', 226, 82, '11px sans-serif', C_DIM);
    }
  } else {
    // record: a serving tray, one covered dish per dish-out record
    var recs = recordsOf(page);
    textC(ctx, 'Dishes out: ' + recs.length, 226, 40, 'bold 16px sans-serif', C_HI);
    fillPoly(ctx, [[36, 196], [416, 196], [396, 216], [56, 216]], C_FILL2);
    line(ctx, 36, 196, 416, 196, 2.6, C_MD);
    if (!recs.length) {
      arc(ctx, 226, 196, 54, Math.PI, 0, 2.4, C_DIM);
      disc(ctx, 226, 138, 5, C_DIM);
      textC(ctx, 'Nothing served yet - the tray is empty', 226, 110, '13px sans-serif', C_DIM);
    }
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var cx = 76 + i * 62;
      arc(ctx, cx, 196, 27, Math.PI, 0, 2.4, C_HI);
      disc(ctx, cx, 166, 4, C_HI);
      steam(ctx, cx, 160, 26, 'rgba(125,255,158,0.7)', 2.2);
      textC(ctx, String(recs[i].item || '').split(' ')[0], cx, 126, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
