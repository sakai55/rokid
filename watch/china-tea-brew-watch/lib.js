import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix, explicitly ignored and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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

// WA12: a gongfu tea tray from above - gaiwan, clay teapot, fairness cup
// and tasting cups on slatted wood, six tea canisters around the tray; the
// chosen canister tips its leaves into the gaiwan, and on the watch page
// steam and the deepening liquor colour are the remaining time. Mechanism,
// content, storage key and error codes unchanged from v1.0.0.
var ITEMS = [['铁观音', 60], ['普洱', 90], ['龙井', 45], ['大红袍', 75], ['菊花茶', 120], ['白茶', 180]];
var CAN = [[52, 52], [128, 38], [204, 34], [280, 34], [356, 38], [414, 58]];
function tray(ctx) {
  rr(ctx, 18, 84, 416, 138, 14);
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.65)'; ctx.lineWidth = 2.2; ctx.stroke();
  var i;
  for (i = 0; i < 9; i++) line(ctx, 34, 100 + i * 14, 418, 100 + i * 14, 1.3, 'rgba(64,255,94,0.22)'); // slats
  for (i = 0; i < 6; i++) disc(ctx, 60 + i * 66, 208, 2.2, 'rgba(64,255,94,0.4)'); // drain holes
  // water sheen pooled on the tray
  wave(ctx, 196, 40, 300, 'rgba(64,255,94,0.3)', 1.6, 3);
}
function gaiwan(ctx, x, y, r, hot, liquor) {
  var c = hot ? C_HI : C_MD;
  ring(ctx, x, y, r * 1.22, 1.8, 'rgba(64,255,94,0.55)'); // saucer
  ring(ctx, x, y, r, hot ? 2.6 : 2, c); // bowl rim
  if (liquor > 0) { // liquor surface deepens as the steep runs
    disc(ctx, x, y, r * 0.88, 'rgba(64,255,94,' + (0.1 + liquor * 0.5).toFixed(2) + ')');
    arc(ctx, x, y, r * 0.62, Math.PI * 0.15, Math.PI * 0.85, 2, 'rgba(125,255,158,0.75)');
  }
  // lid leaning ajar: offset ring and knob
  ring(ctx, x + r * 0.34, y - r * 0.3, r * 0.52, 1.9, c);
  disc(ctx, x + r * 0.34, y - r * 0.3, r * 0.14, c);
  // tea leaves floating
  var i;
  for (i = 0; i < 5; i++) {
    var a = i * 1.35 + 0.4, lx = x + Math.cos(a) * r * 0.45, ly = y + Math.sin(a) * r * 0.45;
    poly(ctx, [[lx - 5, ly], [lx, ly - 3.4], [lx + 5, ly], [lx, ly + 3.4]], 1.3, 'rgba(125,255,158,0.8)', true);
  }
}
function teapot(ctx, x, y, r, hot) {
  var c = hot ? C_HI : C_MD;
  disc(ctx, x, y, r, C_FILL2);
  ring(ctx, x, y, r, hot ? 2.6 : 2, c);
  ring(ctx, x, y, r * 0.55, 1.7, c); // lid
  disc(ctx, x, y, r * 0.16, c); // knob
  poly(ctx, [[x - r * 0.8, y - r * 0.35], [x - r * 1.55, y - r * 0.75], [x - r * 1.45, y - r * 0.35], [x - r * 0.85, y + r * 0.05]], 2, c, true); // spout
  arc(ctx, x + r * 1.05, y, r * 0.52, -Math.PI * 0.45, Math.PI * 0.45, 2.6, c); // handle
  arc(ctx, x, y, r * 0.8, Math.PI * 1.1, Math.PI * 1.6, 1.5, 'rgba(125,255,158,0.6)');
}
function cup(ctx, x, y, r, fill, hot) {
  var c = hot ? C_HI : C_MD;
  ring(ctx, x, y, r, hot ? 2.4 : 1.8, c);
  if (fill > 0) disc(ctx, x, y, r * 0.78, 'rgba(64,255,94,' + (0.15 + fill * 0.55).toFixed(2) + ')');
  arc(ctx, x, y, r * 0.55, Math.PI * 0.2, Math.PI * 0.8, 1.6, 'rgba(125,255,158,0.7)');
}
function canister(ctx, x, y, name, secs, hot, state) {
  var c = hot ? C_HI : C_MD;
  // cylindrical tin seen from above-front: body, lid rim, label band
  rr(ctx, x - 24, y - 16, 48, 38, 6);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 16, 24, 7, 0, 0, Math.PI * 2);
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.2 : 1.5; ctx.stroke();
  disc(ctx, x, y - 16, 3.4, c); // lid knob
  line(ctx, x - 24, y + 2, x + 24, y + 2, 1.2, 'rgba(64,255,94,0.45)');
  // leaf glyph on the label
  poly(ctx, [[x - 7, y + 12], [x, y + 5], [x + 7, y + 12], [x, y + 17]], 1.4, 'rgba(125,255,158,0.85)', true);
  line(ctx, x, y + 6, x, y + 16, 1.1, 'rgba(125,255,158,0.7)');
  textC(ctx, secs ? name + ' ' + secs + '秒' : name, x, y + 36, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
  if (state === 1) { ring(ctx, x + 20, y - 20, 5, 1.8, C_HI); } // steeping
  if (state === 2) { disc(ctx, x + 20, y - 20, 5, C_HI); } // ready
  if (hot) ring(ctx, x, y + 2, 34, 1.4, 'rgba(125,255,158,0.5)');
}
function timerOf(st, i) {
  var t = (st.timers || {})[String(i)];
  if (!t) return null;
  var el = Math.floor((Date.now() - t.startAt) / 1000);
  return { left: Math.max(0, t.secs - el), frac: Math.min(1, el / t.secs), done: el >= t.secs };
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  if (!st) st = {};
  var i, idx = page._idx || 0;
  if (kind === 'index') {
    for (i = 0; i < 6; i++) {
      var tm = timerOf(st, i);
      canister(ctx, CAN[i][0], CAN[i][1], ITEMS[i][0], ITEMS[i][1], i === idx, tm ? (tm.done ? 2 : 1) : 0);
    }
    tray(ctx);
    // chosen canister tips leaves down into the gaiwan
    var cx = CAN[idx][0];
    for (i = 0; i < 6; i++) {
      var t = i / 5, lx = cx + (150 - cx) * t + Math.sin(t * 5) * 7, ly = 66 + (140 - 66) * t;
      poly(ctx, [[lx - 4.4, ly], [lx, ly - 3], [lx + 4.4, ly], [lx, ly + 3]], 1.3, 'rgba(125,255,158,0.9)', true);
    }
    gaiwan(ctx, 150, 152, 40, true, 0);
    teapot(ctx, 268, 150, 30, false);
    cup(ctx, 352, 128, 19, 0.4, false); // fairness cup
    cup(ctx, 338, 182, 14, 0.7, false);
    cup(ctx, 382, 182, 14, 0.7, false);
    cup(ctx, 404, 140, 14, 0, false);
    textC(ctx, ITEMS[idx][0] + ' · ' + ITEMS[idx][1] + '秒', 226, 224, 'bold 14px sans-serif', C_HI);
  } else if (kind === 'watch') {
    var cur = timerOf(st, idx);
    tray(ctx);
    // remaining-time ring around the gaiwan, liquor deepens with the steep
    var frac = cur ? cur.frac : 0;
    arc(ctx, 168, 152, 66, -Math.PI / 2, -Math.PI / 2 + (cur ? (1 - frac) : 1) * Math.PI * 2, 4, cur && cur.done ? C_HI : 'rgba(64,255,94,0.75)');
    ring(ctx, 168, 152, 66, 1.2, C_FAINT);
    gaiwan(ctx, 168, 152, 46, true, cur ? 0.25 + frac * 0.75 : 0);
    // steam: taller and denser while time remains, gone when ready to pour
    if (cur && !cur.done) {
      var h = 34 + (1 - frac) * 40;
      steam(ctx, 150, 104, h, 'rgba(125,255,158,0.85)', 2.4);
      steam(ctx, 168, 100, h * 1.15, 'rgba(125,255,158,0.65)', 2.2);
      steam(ctx, 186, 104, h * 0.9, 'rgba(125,255,158,0.5)', 2);
    }
    teapot(ctx, 300, 120, 26, false);
    cup(ctx, 368, 116, 17, cur ? frac : 0, false);
    cup(ctx, 336, 176, 14, cur && cur.done ? 1 : 0, !!(cur && cur.done));
    cup(ctx, 380, 176, 14, cur && cur.done ? 1 : 0, !!(cur && cur.done));
    // the other teas wait as small canisters along the top
    for (i = 0; i < 6; i++) {
      var tm2 = timerOf(st, i);
      canister(ctx, 46 + i * 72, 40, ITEMS[i][0], 0, i === idx, tm2 ? (tm2.done ? 2 : 1) : 0);
    }
    var label = !cur ? '未登记 · 点头登记计时' : (cur.done ? '到时了 · 可以出汤' : '还剩 ' + cur.left + ' 秒');
    textC(ctx, ITEMS[idx][0] + ' — ' + label, 168, 224, 'bold 15px sans-serif', C_HI);
  } else {
    // record: poured tasting cups in a row on the tray, one per serving
    tray(ctx);
    teapot(ctx, 74, 140, 34, true);
    // pouring stream from the spout toward the first cup
    ctx.strokeStyle = 'rgba(125,255,158,0.8)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(24, 116); ctx.quadraticCurveTo(96, 96, 150, 138); ctx.stroke();
    var recs = st.records || [];
    textC(ctx, '出汤记录 ' + recs.length, 290, 40, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有出汤记录', 290, 64, '12px sans-serif', C_DIM);
    var last = recs.slice(-6);
    for (i = 0; i < 6; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var x = 180 + col * 92, y = 116 + row * 56;
      var filled = i < last.length;
      cup(ctx, x, y, 26, filled ? 1 : 0, filled);
      ring(ctx, x, y, 33, 1.2, filled ? 'rgba(64,255,94,0.5)' : C_FAINT); // saucer
      textC(ctx, filled ? String(last[i].item || '') : '待出汤', x, y + 46, '11px sans-serif', filled ? C_MD : C_FAINT);
    }
    steam(ctx, 64, 100, 30, 'rgba(125,255,158,0.6)', 2);
    steam(ctx, 84, 98, 36, 'rgba(125,255,158,0.45)', 2);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
