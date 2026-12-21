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


// WA14 china-noodle-watch v1.1.0: hand-pulled noodle waterfall. Two hands
// stretch the dough arc overhead, strands fall like a waterfall into the
// big soup pot, the six noodles are six small stove pots whose steam
// height is the time left, and the record page lines up served bowls.
// Mechanism, content, key, codes unchanged.
var NAMES = ['刀削面', '拉面', '担担面', '阳春面', '炸酱面', '牛肉面'];
var SECS = [180, 150, 120, 90, 210, 240];
function hand(ctx, x, y, dir, c) {
  // palm wedge plus four finger arcs gripping the dough
  poly(ctx, [[x, y - 16], [x + dir * 30, y - 8], [x + dir * 34, y + 8], [x + dir * 8, y + 18], [x - dir * 6, y + 6]], 2.2, c, true);
  var i;
  for (i = 0; i < 4; i++) {
    arc(ctx, x + dir * (30 + i * 2), y - 6 + i * 6, 7 - i * 0.6, dir > 0 ? -1.4 : Math.PI - 1.7, dir > 0 ? 1.7 : Math.PI + 1.4, 2, c);
  }
  line(ctx, x - dir * 4, y + 4, x - dir * 34, y + 20, 3, c); // forearm
  line(ctx, x - dir * 2, y - 14, x - dir * 32, y - 4, 3, c);
}
function strands(ctx, x0, x1, yTop, yBot, n, c, w) {
  var i;
  for (i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1), x = x0 + (x1 - x0) * t;
    var sway = Math.sin(t * Math.PI) * 10;
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, yTop - Math.sin(t * Math.PI) * 16);
    ctx.bezierCurveTo(x + sway, yTop + (yBot - yTop) * 0.35, x - sway, yTop + (yBot - yTop) * 0.7, x + (t - 0.5) * 26, yBot);
    ctx.stroke();
  }
}
function pot(ctx, x, y, r, c, steamH, hot) {
  // stove ring, pot body in section, soup surface with bubbles
  arc(ctx, x, y + r * 0.62, r * 0.72, 0.1 * Math.PI, 0.9 * Math.PI, 2.4, 'rgba(64,255,94,0.6)');
  var i;
  for (i = -1; i <= 1; i++) poly(ctx, [[x + i * r * 0.45 - 5, y + r * 0.95], [x + i * r * 0.45, y + r * 0.72], [x + i * r * 0.45 + 5, y + r * 0.95]], 1.8, hot ? C_MD : C_DIM);
  poly(ctx, [[x - r, y - r * 0.32], [x + r, y - r * 0.32], [x + r * 0.82, y + r * 0.55], [x - r * 0.82, y + r * 0.55]], hot ? 3 : 2.2, c, true);
  line(ctx, x - r - 7, y - r * 0.18, x - r, y - r * 0.18, 3, c);
  line(ctx, x + r, y - r * 0.18, x + r + 7, y - r * 0.18, 3, c);
  ctx.beginPath(); ctx.ellipse(x, y - r * 0.32, r, r * 0.2, 0, 0, Math.PI * 2);
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
  wave(ctx, y - r * 0.3, x - r * 0.8, x + r * 0.8, 'rgba(125,255,158,0.55)', 1.4, 2.4);
  for (i = 0; i < 4; i++) ring(ctx, x - r * 0.55 + i * r * 0.36, y - r * 0.34 + (i % 2) * 3, 2.6 + (i % 3), 1.2, 'rgba(125,255,158,0.65)');
  if (steamH > 4) {
    steam(ctx, x - r * 0.42, y - r * 0.5, steamH, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.5)', hot ? 2.6 : 1.8);
    steam(ctx, x, y - r * 0.55, steamH * 1.25, hot ? C_HI : 'rgba(64,255,94,0.6)', hot ? 3 : 2);
    steam(ctx, x + r * 0.42, y - r * 0.5, steamH * 0.85, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.5)', hot ? 2.6 : 1.8);
  }
}
function timerOf(page, i) {
  try {
    var st = page._load(), t = (st.timers || {})[String(i)];
    if (!t) return null;
    var left = t.secs - Math.floor((Date.now() - t.startAt) / 1000);
    return { left: left, frac: Math.max(0, Math.min(1, left / t.secs)), done: left <= 0 };
  } catch (e) { return null; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, idx = page._idx || 0;
  if (kind === 'index') {
    // hands stretch the dough overhead, strands waterfall into the big pot
    hand(ctx, 58, 44, 1, C_MD);
    hand(ctx, 394, 44, -1, C_MD);
    arc(ctx, 226, 96, 168, Math.PI * 1.12, Math.PI * 1.88, 3, C_HI);
    arc(ctx, 226, 100, 156, Math.PI * 1.14, Math.PI * 1.86, 1.8, 'rgba(125,255,158,0.6)');
    strands(ctx, 150, 302, 66, 128, 11, 'rgba(125,255,158,0.75)', 1.7);
    pot(ctx, 226, 140, 62, C_MD, 16, false);
    textC(ctx, NAMES[idx] + ' · ' + SECS[idx] + ' 秒', 226, 24, 'bold 16px sans-serif', C_HI);
    // six small stove pots along the counter; selected steams highest
    line(ctx, 8, 216, 444, 216, 2, 'rgba(64,255,94,0.4)');
    for (i = 0; i < 6; i++) {
      var px = 44 + i * 73, hot = i === idx, tm = timerOf(page, i);
      pot(ctx, px, 196, 26, hot ? C_HI : C_DIM, hot ? 30 : (tm ? 8 + tm.frac * 16 : 6), hot);
      textC(ctx, NAMES[i], px, 186 - (hot ? 34 : 0) - 22, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (tm) disc(ctx, px + 24, 176, 3.4, tm.done ? C_HI : C_MD);
    }
  } else if (kind === 'watch') {
    var tm2 = timerOf(page, idx);
    hand(ctx, 40, 36, 1, 'rgba(64,255,94,0.65)');
    hand(ctx, 412, 36, -1, 'rgba(64,255,94,0.65)');
    strands(ctx, 140, 312, 52, 104, 13, 'rgba(125,255,158,0.8)', 1.8);
    var steamH = tm2 ? (tm2.done ? 52 : 12 + tm2.frac * 40) : 14;
    pot(ctx, 226, 132, 84, C_HI, steamH, true);
    // boiling bubbles grow as the timer runs down
    var boil = tm2 ? 1 - tm2.frac : 0.25;
    for (i = 0; i < 9; i++) {
      var bx = 166 + (i % 5) * 30 + (i > 4 ? 14 : 0), by = 104 + Math.floor(i / 5) * 12;
      ring(ctx, bx, by, 3 + boil * 5 + (i % 3), 1.4, 'rgba(125,255,158,0.75)');
    }
    var big = !tm2 ? NAMES[idx] + ' · 未登记' : (tm2.done ? NAMES[idx] + ' · 到时了' : NAMES[idx] + ' · 还剩 ' + tm2.left + ' 秒');
    textC(ctx, big, 226, 26, 'bold 17px sans-serif', C_HI);
    // the other five pots wait on the counter, steam = time left
    line(ctx, 8, 218, 444, 218, 2, 'rgba(64,255,94,0.4)');
    for (i = 0; i < 6; i++) {
      var qx = 44 + i * 73, t3 = timerOf(page, i);
      pot(ctx, qx, 200, 24, i === idx ? C_HI : C_DIM, t3 ? (t3.done ? 26 : 6 + t3.frac * 18) : 4, i === idx);
      textC(ctx, NAMES[i], qx, 226 - 40, '10px sans-serif', i === idx ? C_HI : C_DIM);
    }
  } else {
    var recs = recordsOf(page);
    textC(ctx, '出锅记录 ' + recs.length + ' 碗', 226, 32, 'bold 16px sans-serif', C_HI);
    // served bowls in a row, noodle swirl and chopsticks lifting strands
    var last = recs.slice(-6).reverse();
    line(ctx, 14, 176, 438, 176, 2.4, 'rgba(64,255,94,0.45)');
    for (i = 0; i < 6; i++) {
      var cx = 48 + i * 72, has = i < last.length, c = has ? C_MD : 'rgba(64,255,94,0.3)';
      arc(ctx, cx, 138, 30, 0.05 * Math.PI, 0.95 * Math.PI, has ? 2.8 : 1.8, c);
      line(ctx, cx - 30, 138, cx + 30, 138, has ? 2.8 : 1.8, c);
      line(ctx, cx - 12, 168, cx + 12, 168, 2.4, c);
      if (has) {
        arc(ctx, cx, 138, 20, Math.PI * 1.05, Math.PI * 1.95, 1.8, 'rgba(125,255,158,0.7)');
        arc(ctx, cx, 140, 12, Math.PI * 1.1, Math.PI * 1.9, 1.6, 'rgba(125,255,158,0.55)');
        line(ctx, cx + 6, 132, cx + 34, 88, 2.6, C_HI);
        line(ctx, cx + 13, 134, cx + 42, 94, 2.6, C_HI);
        strands(ctx, cx + 8, cx + 16, 96, 136, 3, 'rgba(125,255,158,0.8)', 1.5);
        steam(ctx, cx - 14, 126, 22, 'rgba(64,255,94,0.55)', 1.8);
        textC(ctx, String(last[i].item || ''), cx, 196, '12px sans-serif', C_HI);
      } else {
        textC(ctx, '空碗', cx, 196, '11px sans-serif', C_DIM);
      }
    }
    if (!recs.length) textC(ctx, '还没有出锅记录 · 到时确认才记一碗', 226, 70, '13px sans-serif', C_DIM);
    // dough arc resting above the counter
    arc(ctx, 226, 118, 190, Math.PI * 1.18, Math.PI * 1.82, 2, 'rgba(64,255,94,0.35)');
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
