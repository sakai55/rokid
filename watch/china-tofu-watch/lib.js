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

// Tofu workshop: a stone mill grinds at the left, soy milk streams into a
// brine vat, and on the watch page the curd surface itself is the clock --
// coagulation cracks spread across the vat as the remaining time runs out
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var NAMES = ['麻婆豆腐', '小葱拌豆腐', '鱼香豆腐', '豆腐脑', '家常豆腐', '豆腐丸子'];
var SECS = [600, 180, 900, 480, 720, 1200];
function mill(ctx, x, y, s) {
  // stone mill: two grooved discs, handle, bean hopper
  ring(ctx, x, y, s, 3, C_MD);
  ring(ctx, x, y, s * 0.72, 2, 'rgba(64,255,94,0.55)');
  ring(ctx, x, y, s * 0.42, 2, 'rgba(64,255,94,0.55)');
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4;
    line(ctx, x + Math.cos(a) * s * 0.45, y + Math.sin(a) * s * 0.45, x + Math.cos(a + 0.5) * s * 0.95, y + Math.sin(a + 0.5) * s * 0.95, 1.6, 'rgba(64,255,94,0.5)');
  }
  disc(ctx, x, y, 5, C_HI);
  line(ctx, x, y, x + s * 1.25, y - s * 0.55, 3.4, C_MD); // handle
  disc(ctx, x + s * 1.25, y - s * 0.55, 5, C_HI);
  poly(ctx, [[x - 16, y - s - 22], [x + 16, y - s - 22], [x + 7, y - s - 2], [x - 7, y - s - 2]], 2, C_DIM, true); // hopper
  // soy stream dripping from the mill lip
  for (var k = 0; k < 3; k++) disc(ctx, x + s * 0.82, y + s * 0.55 + k * 13, 2.6 - k * 0.5, 'rgba(125,255,158,0.8)');
}
function vat(ctx, cx, cy, rx, ry, frac) {
  // brine vat in section: walls, surface ellipse, curd cracks by fraction
  poly(ctx, [[cx - rx, cy], [cx - rx * 0.82, cy + ry * 2.6], [cx + rx * 0.82, cy + ry * 2.6], [cx + rx, cy]], 2.6, C_MD);
  line(ctx, cx - rx * 0.9, cy + ry * 1.3, cx + rx * 0.9, cy + ry * 1.3, 1.6, 'rgba(64,255,94,0.45)');
  line(ctx, cx - rx * 0.86, cy + ry * 2.0, cx + rx * 0.86, cy + ry * 2.0, 1.6, 'rgba(64,255,94,0.35)');
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(64,255,94,0.10)'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
  // coagulation crack network: deterministic spokes + rings, count by frac
  var spokes = Math.round(frac * 14), i;
  for (i = 0; i < spokes; i++) {
    var a = i * 2.39996; // golden angle spread
    var r1 = 0.18 + (i % 5) * 0.16;
    var x1 = cx + Math.cos(a) * rx * r1, y1 = cy + Math.sin(a) * ry * r1;
    var x2 = cx + Math.cos(a + 0.7) * rx * Math.min(0.95, r1 + 0.34), y2 = cy + Math.sin(a + 0.7) * ry * Math.min(0.95, r1 + 0.34);
    poly(ctx, [[x1, y1], [(x1 + x2) / 2 + 6, (y1 + y2) / 2 - 3], [x2, y2]], 1.7, 'rgba(125,255,158,0.85)');
  }
  var rings = Math.round(frac * 3);
  for (i = 1; i <= rings; i++) {
    ctx.beginPath(); ctx.ellipse(cx, cy, rx * i / 3.4, ry * i / 3.4, 0, 0.4, Math.PI * 1.7);
    ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (frac >= 1) { ring(ctx, cx, cy - ry - 16, 10, 2.2, C_HI); disc(ctx, cx, cy - ry - 16, 4, C_HI); }
}
function block(ctx, x, y, w, h, hot, dim) {
  var c = hot ? C_HI : (dim ? C_DIM : C_MD);
  var lift = hot ? 8 : 0;
  // tofu block: top face + front face, cut lines
  fillPoly(ctx, [[x - w / 2, y - lift], [x - w / 2 + 8, y - 9 - lift], [x + w / 2 + 8, y - 9 - lift], [x + w / 2, y - lift]], hot ? 'rgba(125,255,158,0.28)' : 'rgba(64,255,94,0.12)');
  poly(ctx, [[x - w / 2, y - lift], [x - w / 2 + 8, y - 9 - lift], [x + w / 2 + 8, y - 9 - lift], [x + w / 2, y - lift]], hot ? 2.4 : 1.7, c, true);
  poly(ctx, [[x - w / 2, y - lift], [x + w / 2, y - lift], [x + w / 2, y + h - lift], [x - w / 2, y + h - lift]], hot ? 2.4 : 1.7, c, true);
  line(ctx, x, y - lift, x, y + h - lift, 1.2, 'rgba(64,255,94,0.4)');
  if (hot) { steam(ctx, x - 8, y - 14 - lift, 26, 'rgba(125,255,158,0.8)', 2); steam(ctx, x + 10, y - 14 - lift, 32, 'rgba(125,255,158,0.6)', 2); }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    mill(ctx, 74, 108, 46);
    textC(ctx, '石磨', 74, 178, '12px sans-serif', C_DIM);
    // wooden board with six tofu blocks, two rows of three
    line(ctx, 150, 196, 446, 196, 3, 'rgba(64,255,94,0.6)');
    line(ctx, 150, 204, 446, 204, 2, 'rgba(64,255,94,0.4)');
    for (i = 0; i < 6; i++) {
      var bx = 196 + (i % 3) * 96, by = i < 3 ? 66 : 142, hot = i === (page._idx || 0);
      block(ctx, bx, by, 62, 34, hot, !hot);
      textC(ctx, NAMES[i], bx + 4, by + 52, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (hot) textC(ctx, SECS[i] + ' 秒', bx + 4, by - 22, 'bold 13px sans-serif', C_HI);
    }
    text(ctx, '卤水缸在守候页', 8, 26, '12px sans-serif', C_DIM);
  } else if (kind === 'watch') {
    mill(ctx, 58, 92, 34);
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    var t = st && st.timers ? st.timers[String(idx)] : null;
    var frac = 0, state = '未登记';
    if (t) {
      var el = (Date.now() - t.startAt) / 1000;
      frac = Math.max(0, Math.min(1, el / t.secs));
      state = el >= t.secs ? '可以出锅' : '还剩 ' + Math.ceil(t.secs - el) + ' 秒';
    }
    vat(ctx, 286, 104, 128, 32, frac);
    textC(ctx, NAMES[idx], 286, 34, 'bold 18px sans-serif', C_HI);
    textC(ctx, state, 286, 218, 'bold 16px sans-serif', frac >= 1 ? C_HI : C_MD);
    textC(ctx, '凝固纹路蔓延即剩余时间', 286, 58, '11px sans-serif', C_DIM);
    // six small blocks along the bottom edge mark the other pots
    for (i = 0; i < 6; i++) {
      var sx = 36 + i * 22;
      disc(ctx, sx, 216, i === idx ? 6 : 3.5, i === idx ? C_HI : C_DIM);
    }
  } else {
    // record: pressed cloth layers stacked, one per finished pot
    var recs = recordsOf(page);
    mill(ctx, 66, 100, 38);
    textC(ctx, '出锅 ' + recs.length + ' 次', 280, 36, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有出锅记录', 280, 66, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 7); i++) {
      var ly = 196 - i * 20;
      block(ctx, 280, ly - 14, 150, 16, i === 0, false);
      textC(ctx, String(recs[i].item || ''), 280, ly + 2, '11px sans-serif', C_DIM);
    }
    line(ctx, 180, 204, 380, 204, 3, 'rgba(64,255,94,0.6)');
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
