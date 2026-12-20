import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored outright; auto-repeat keydown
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


// Post-office counter drawn front-on: a cylindrical post box stands at the
// left, six procedure objects sit on the counter under the window, and the
// chosen one is pushed forward under the window light. Check page stamps
// five postmarks onto the form one by one; record page is the postmark row
// on a big envelope (v1.1.0). Mechanism, content, storage key and error
// codes unchanged from v1.0.0.
var SHORT = ['書留', 'ゆうパック', '内容証明', '振込', '切手', '転送届'];
var CHECK_SHORT = ['本人確認', 'あて名', '料金', '控え', 'メモ'];
function rect(ctx, x, y, w, h, lw, color, fill) {
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h);
}
function postBox(ctx, x, y, s, color) {
  // cylindrical post box: domed top, posting slot, band, plinth, mark
  var w = 62 * s, h = 128 * s;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 26 * s);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 26 * s);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.stroke();
  arc(ctx, x + w / 2, y + 26 * s, w / 2, 0.15, Math.PI - 0.15, 1.4, 'rgba(64,255,94,0.45)');
  rect(ctx, x + 9 * s, y + 40 * s, w - 18 * s, 9 * s, 1.8, color, '#021207');
  line(ctx, x, y + 66 * s, x + w, y + 66 * s, 2, 'rgba(64,255,94,0.55)');
  textC(ctx, '〒', x + w / 2, y + 96 * s, 'bold ' + Math.round(30 * s) + 'px sans-serif', color);
  rect(ctx, x - 5 * s, y + h, w + 10 * s, 9 * s, 1.8, color, C_FILL2);
}
function envelope(ctx, cx, cy, s, color) {
  var w = 64 * s, h = 42 * s;
  rect(ctx, cx - w / 2, cy - h / 2, w, h, 2.2, color, C_FILL);
  poly(ctx, [[cx - w / 2, cy - h / 2], [cx, cy + 4 * s], [cx + w / 2, cy - h / 2]], 1.8, color);
  // registered-mail seal
  ring(ctx, cx + w / 2 - 13 * s, cy + h / 2 - 12 * s, 8 * s, 1.8, color);
  textC(ctx, '書', cx + w / 2 - 13 * s, cy + h / 2 - 8 * s, 'bold ' + Math.round(10 * s) + 'px sans-serif', color);
  line(ctx, cx - w / 2 + 8 * s, cy + 8 * s, cx - 6 * s, cy + 8 * s, 1.6, 'rgba(64,255,94,0.55)');
  line(ctx, cx - w / 2 + 8 * s, cy + 15 * s, cx + 2 * s, cy + 15 * s, 1.6, 'rgba(64,255,94,0.55)');
}
function parcel(ctx, cx, cy, s, color) {
  var w = 56 * s, h = 46 * s, d = 12 * s;
  // box with top face, tape cross and address label
  fillPoly(ctx, [[cx - w / 2, cy - h / 2], [cx - w / 2 + d, cy - h / 2 - d], [cx + w / 2 + d, cy - h / 2 - d], [cx + w / 2, cy - h / 2]], C_FILL2);
  poly(ctx, [[cx - w / 2, cy - h / 2], [cx - w / 2 + d, cy - h / 2 - d], [cx + w / 2 + d, cy - h / 2 - d], [cx + w / 2, cy - h / 2]], 2, color, true);
  rect(ctx, cx - w / 2, cy - h / 2, w, h, 2.2, color, C_FILL);
  line(ctx, cx, cy - h / 2, cx, cy + h / 2, 3, 'rgba(125,255,158,0.6)');
  line(ctx, cx - w / 2, cy - 4 * s, cx + w / 2, cy - 4 * s, 2, 'rgba(125,255,158,0.45)');
  rect(ctx, cx - 20 * s, cy + 4 * s, 26 * s, 15 * s, 1.4, color, C_FILL2);
  line(ctx, cx - 16 * s, cy + 9 * s, cx + 2 * s, cy + 9 * s, 1.4, color);
  line(ctx, cx - 16 * s, cy + 14 * s, cx - 4 * s, cy + 14 * s, 1.4, 'rgba(64,255,94,0.55)');
}
function documentStack(ctx, cx, cy, s, color) {
  var w = 48 * s, h = 62 * s, i;
  for (i = 2; i >= 0; i--) {
    rect(ctx, cx - w / 2 + i * 5 * s, cy - h / 2 - i * 4 * s, w, h, 2, i ? 'rgba(64,255,94,0.5)' : color, i ? null : C_FILL);
  }
  for (i = 0; i < 5; i++) line(ctx, cx - w / 2 + 8 * s, cy - h / 2 + (14 + i * 8) * s, cx + w / 2 - 8 * s, cy - h / 2 + (14 + i * 8) * s, 1.5, 'rgba(64,255,94,0.6)');
  ring(ctx, cx + w / 2 - 13 * s, cy + h / 2 - 14 * s, 9 * s, 2, color);
  textC(ctx, '証', cx + w / 2 - 13 * s, cy + h / 2 - 10 * s, 'bold ' + Math.round(10 * s) + 'px sans-serif', color);
}
function passbook(ctx, cx, cy, s, color) {
  var w = 52 * s, h = 58 * s;
  rect(ctx, cx - w / 2, cy - h / 2, w, h, 2.2, color, C_FILL);
  line(ctx, cx - w / 2 + 9 * s, cy - h / 2, cx - w / 2 + 9 * s, cy + h / 2, 2.4, color);
  rect(ctx, cx - w / 2 + 16 * s, cy - h / 2 + 10 * s, w - 24 * s, 16 * s, 1.4, color, C_FILL2);
  line(ctx, cx - w / 2 + 16 * s, cy + 8 * s, cx + w / 2 - 8 * s, cy + 8 * s, 1.5, 'rgba(64,255,94,0.6)');
  line(ctx, cx - w / 2 + 16 * s, cy + 16 * s, cx + w / 2 - 14 * s, cy + 16 * s, 1.5, 'rgba(64,255,94,0.6)');
  // coin beside the book
  ring(ctx, cx + w / 2 + 4 * s, cy + h / 2 - 8 * s, 10 * s, 2, color);
  textC(ctx, '円', cx + w / 2 + 4 * s, cy + h / 2 - 4 * s, 'bold ' + Math.round(10 * s) + 'px sans-serif', color);
}
function stampSheet(ctx, cx, cy, s, color) {
  var w = 58 * s, h = 50 * s, i, j;
  rect(ctx, cx - w / 2, cy - h / 2, w, h, 2, color, C_FILL);
  // perforations: dotted inner grid of six stamps
  for (i = 1; i < 3; i++) {
    var x = cx - w / 2 + i * w / 3;
    for (j = 0; j < 7; j++) disc(ctx, x, cy - h / 2 + 5 * s + j * 7 * s, 1.3, 'rgba(64,255,94,0.65)');
  }
  for (j = 0; j < 9; j++) disc(ctx, cx - w / 2 + 5 * s + j * 6.4 * s, cy, 1.3, 'rgba(64,255,94,0.65)');
  for (i = 0; i < 3; i++) for (j = 0; j < 2; j++) {
    var sx = cx - w / 2 + w / 6 + i * w / 3, sy = cy - h / 4 + j * h / 2;
    arc(ctx, sx, sy + 4 * s, 6 * s, Math.PI, Math.PI * 2, 1.6, color);
    line(ctx, sx - 6 * s, sy + 4 * s, sx + 6 * s, sy + 4 * s, 1.4, color);
  }
}
function forwardingForm(ctx, cx, cy, s, color) {
  var w = 50 * s, h = 60 * s;
  rect(ctx, cx - w / 2, cy - h / 2, w, h, 2.2, color, C_FILL);
  // two houses with a forwarding arrow between them
  poly(ctx, [[cx - 18 * s, cy - 8 * s], [cx - 10 * s, cy - 17 * s], [cx - 2 * s, cy - 8 * s]], 1.8, color);
  rect(ctx, cx - 16 * s, cy - 8 * s, 12 * s, 11 * s, 1.6, color, null);
  poly(ctx, [[cx + 4 * s, cy - 8 * s], [cx + 12 * s, cy - 17 * s], [cx + 20 * s, cy - 8 * s]], 1.8, color);
  rect(ctx, cx + 6 * s, cy - 8 * s, 12 * s, 11 * s, 1.6, color, null);
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(cx - 12 * s, cy - 22 * s);
  ctx.quadraticCurveTo(cx, cy - 30 * s, cx + 12 * s, cy - 22 * s); ctx.stroke();
  poly(ctx, [[cx + 7 * s, cy - 25 * s], [cx + 13 * s, cy - 21 * s], [cx + 6 * s, cy - 19 * s]], 1.8, color);
  line(ctx, cx - w / 2 + 8 * s, cy + 10 * s, cx + w / 2 - 8 * s, cy + 10 * s, 1.5, 'rgba(64,255,94,0.6)');
  line(ctx, cx - w / 2 + 8 * s, cy + 18 * s, cx + w / 2 - 14 * s, cy + 18 * s, 1.5, 'rgba(64,255,94,0.6)');
}
var OBJECTS = [envelope, parcel, documentStack, passbook, stampSheet, forwardingForm];
function counter(ctx) {
  // window frame with mullions and glass shine, counter slab and front
  rect(ctx, 108, 18, 330, 104, 2.4, 'rgba(64,255,94,0.7)', null);
  line(ctx, 218, 18, 218, 122, 1.6, 'rgba(64,255,94,0.45)');
  line(ctx, 328, 18, 328, 122, 1.6, 'rgba(64,255,94,0.45)');
  line(ctx, 130, 112, 196, 28, 3, 'rgba(125,255,158,0.16)');
  line(ctx, 352, 112, 418, 28, 3, 'rgba(125,255,158,0.16)');
  textC(ctx, '郵便局', 273, 44, 'bold 17px sans-serif', 'rgba(125,255,158,0.75)');
  // counter top slab and panelled front
  fillPoly(ctx, [[96, 168], [444, 168], [436, 182], [104, 182]], C_FILL2);
  poly(ctx, [[96, 168], [444, 168], [436, 182], [104, 182]], 2.2, 'rgba(64,255,94,0.75)', true);
  rect(ctx, 104, 182, 332, 38, 2, 'rgba(64,255,94,0.6)', C_FILL);
  for (var i = 0; i < 5; i++) line(ctx, 160 + i * 56, 186, 160 + i * 56, 216, 1.2, C_FAINT);
}
function postmark(ctx, cx, cy, r, done, hot, label) {
  var color = hot ? C_HI : (done ? C_MD : C_DIM);
  if (done) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(64,255,94,0.16)'; ctx.fill(); }
  ring(ctx, cx, cy, r, hot ? 2.8 : 2, color);
  ring(ctx, cx, cy, r * 0.78, 1.3, color);
  // wavy cancellation lines through the mark
  wave(ctx, cy - r * 0.34, cx - r * 0.62, cx + r * 0.62, 'rgba(64,255,94,0.55)', 1.5, 2.6);
  wave(ctx, cy + r * 0.42, cx - r * 0.62, cx + r * 0.62, 'rgba(64,255,94,0.55)', 1.5, 2.6);
  if (done) poly(ctx, [[cx - r * 0.34, cy + 1], [cx - r * 0.1, cy + r * 0.3], [cx + r * 0.4, cy - r * 0.3]], 3, C_HI);
  else textC(ctx, '〒', cx, cy + r * 0.22, 'bold ' + Math.round(r * 0.62) + 'px sans-serif', color);
  if (label) textC(ctx, label, cx, cy + r + 17, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var idx = page._idx || 0;
    postBox(ctx, 16, 62, 1, C_MD);
    counter(ctx);
    // six objects on the counter; the chosen one pushed forward and lit
    for (i = 0; i < 6; i++) {
      if (i === idx) continue;
      var ox = 132 + i * 56;
      OBJECTS[i](ctx, ox, 140, 0.66, C_DIM);
      textC(ctx, SHORT[i], ox, 196, '11px sans-serif', C_DIM);
    }
    var hx = 132 + idx * 56;
    fillPoly(ctx, [[hx - 26, 52], [hx + 26, 52], [hx + 40, 150], [hx - 40, 150]], 'rgba(125,255,158,0.08)');
    disc(ctx, hx, 140, 38, 'rgba(125,255,158,0.1)');
    OBJECTS[idx](ctx, hx, 136, 0.95, C_HI);
    textC(ctx, SHORT[idx], hx, 196, 'bold 13px sans-serif', C_HI);
    var recs0 = recordsOf(page);
    text(ctx, '記録 ' + recs0.length + ' 件', 16, 24, '12px sans-serif', C_DIM);
  } else if (kind === 'check') {
    var sel = (typeof page._sel === 'number') ? page._sel : 0;
    var marks = page._marks || [];
    var cur = page._idx || 0;
    // form sheet across the counter with the chosen object at its head
    rect(ctx, 24, 22, 404, 196, 2.2, 'rgba(64,255,94,0.65)', C_FILL);
    line(ctx, 24, 74, 428, 74, 1.6, 'rgba(64,255,94,0.45)');
    OBJECTS[sel](ctx, 74, 48, 0.78, C_HI);
    text(ctx, SHORT[sel] + 'の確認', 122, 44, 'bold 17px sans-serif', C_HI);
    var doneN = 0;
    for (i = 0; i < marks.length; i++) if (marks[i]) doneN++;
    text(ctx, doneN + ' / 5 そろった', 122, 64, '13px sans-serif', C_MD);
    // stamp press hovering over the current postmark
    var cx = 70 + cur * 78;
    disc(ctx, cx, 86, 7, C_HI);
    line(ctx, cx, 92, cx, 104, 5, C_HI);
    rect(ctx, cx - 17, 104, 34, 9, 2, C_HI, C_FILL2);
    for (i = 0; i < 5; i++) {
      postmark(ctx, 70 + i * 78, 146, i === cur ? 32 : 27, !!marks[i], i === cur, CHECK_SHORT[i]);
    }
    if (doneN >= 5) textC(ctx, '5つそろった・完了の記録ずみ', 226, 210, 'bold 13px sans-serif', C_HI);
  } else {
    // record: postmarks struck across one big envelope
    var recs = recordsOf(page);
    var last = recs.slice(-6).reverse();
    rect(ctx, 36, 26, 380, 192, 2.6, 'rgba(64,255,94,0.75)', C_FILL);
    poly(ctx, [[36, 26], [226, 96], [416, 26]], 1.8, 'rgba(64,255,94,0.5)');
    // stamp in the corner with perforation dots
    rect(ctx, 356, 40, 44, 52, 1.8, C_MD, C_FILL2);
    for (i = 0; i < 6; i++) { disc(ctx, 356 + i * 8.8, 40, 1.4, C_DIM); disc(ctx, 356 + i * 8.8, 92, 1.4, C_DIM); }
    arc(ctx, 378, 72, 13, Math.PI, Math.PI * 2, 2, C_MD);
    line(ctx, 362, 72, 394, 72, 1.8, C_MD);
    textC(ctx, '記録 合計 ' + recs.length + ' 件', 170, 56, 'bold 16px sans-serif', C_HI);
    if (!last.length) textC(ctx, '記録はまだありません', 226, 140, '14px sans-serif', C_DIM);
    for (i = 0; i < last.length; i++) {
      var mx = 96 + (i % 3) * 118, my = 112 + Math.floor(i / 3) * 64;
      // cancellation waves trailing right from each mark
      wave(ctx, my - 8, mx + 26, mx + 62, 'rgba(64,255,94,0.5)', 1.6, 3);
      wave(ctx, my + 2, mx + 26, mx + 62, 'rgba(64,255,94,0.5)', 1.6, 3);
      postmark(ctx, mx, my, 25, true, i === 0, null);
      var item = String(last[i].item || '');
      for (var k = 0; k < SHORT.length; k++) if (item.indexOf(SHORT[k]) === 0) item = SHORT[k];
      textC(ctx, item, mx + 8, my + 40, '11px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
