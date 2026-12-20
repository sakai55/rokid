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
// GlobalHook is the host prefix sent before every action key: explicitly
// ignored and never booked, so a swipe can never execute the main action.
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

// 銀行ATM案内 v1.1.0：ATM機の正面そのものが画面。六つの手続きは機体の
// 六つの口（お札の出口・封筒の投入口・キーパッド・画面・通帳口・カード口）
// で、選んだ口が光る。確かめの画面では明細紙が一枚ずつ吐き出され、
// 記録の画面では明細紙が積み上がる。仕組み・内容・保存キー・エラー
// コードは v1.0.0 のまま。
var PROCS = ['引き出し', '預け入れ', '振り込み', '残高照会', '通帳記帳', '暗証番号変更'];
var CONFIRMS = ['案内を読んだ', '金額を確かめた', '暗証番号を入れた', '明細を受け取った'];
function slotGlow(ctx, x, y, w, h, hot, done) {
  if (hot) {
    rr(ctx, x - 5, y - 5, w + 10, h + 10, 8);
    ctx.fillStyle = 'rgba(125,255,158,0.16)'; ctx.fill();
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
  }
  if (done) {
    ring(ctx, x + w - 3, y + 3, 9, 2, C_HI);
    poly(ctx, [[x + w - 8, y + 3], [x + w - 4, y + 8], [x + w + 2, y - 2]], 2.2, C_HI);
  }
}
function note(ctx, cx, cy, w, color) {
  // a banknote with its circle seal
  rr(ctx, cx - w / 2, cy - w * 0.28, w, w * 0.56, 3);
  ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
  ring(ctx, cx, cy, w * 0.17, 1.8, color);
  disc(ctx, cx - w * 0.36, cy, 2.4, color); disc(ctx, cx + w * 0.36, cy, 2.4, color);
}
function keypad(ctx, x, y, hot) {
  for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
    rr(ctx, x + c * 17, y + r * 14, 13, 10, 2.5);
    ctx.fillStyle = (hot && r === 1 && c === 1) ? 'rgba(125,255,158,0.55)' : 'rgba(64,255,94,0.14)';
    ctx.fill();
    ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 1.3; ctx.stroke();
  }
}
// The machine front. hot = procedure index lit, checks = per-procedure
// 0..4 progress, screenText = what the screen shows.
function atmBody(ctx, hot, checks, screenText, screenSub) {
  var i;
  // body shell with side shading and a top sign band
  rr(ctx, 118, 14, 216, 208, 14);
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke();
  rr(ctx, 118, 14, 216, 30, 14);
  ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
  textC(ctx, 'ATM', 226, 36, 'bold 17px sans-serif', C_HI);
  disc(ctx, 140, 29, 4, C_MD); disc(ctx, 312, 29, 4, C_MD);
  line(ctx, 132, 52, 132, 210, 1.4, C_FAINT);
  line(ctx, 320, 52, 320, 210, 1.4, C_FAINT);
  // screen (残高照会 = 3)
  slotGlow(ctx, 140, 56, 118, 62, hot === 3, checks && checks['3'] === 4);
  rr(ctx, 140, 56, 118, 62, 6);
  ctx.fillStyle = hot === 3 ? 'rgba(125,255,158,0.20)' : 'rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle = hot === 3 ? C_HI : C_MD; ctx.lineWidth = 2.2; ctx.stroke();
  textC(ctx, screenText, 199, 84, 'bold ' + (screenText.length > 6 ? 13 : 16) + 'px sans-serif', C_HI);
  if (screenSub) textC(ctx, screenSub, 199, 104, '11px sans-serif', C_MD);
  // card slot (暗証番号変更 = 5): vertical slit, card half in, key mark
  slotGlow(ctx, 272, 56, 48, 62, hot === 5, checks && checks['5'] === 4);
  rr(ctx, 284, 62, 24, 40, 3);
  ctx.fillStyle = 'rgba(64,255,94,0.16)'; ctx.fill();
  ctx.strokeStyle = hot === 5 ? C_HI : C_MD; ctx.lineWidth = 2; ctx.stroke();
  line(ctx, 284, 74, 308, 74, 3, hot === 5 ? C_HI : C_DIM);
  ring(ctx, 296, 90, 5, 2, hot === 5 ? C_HI : C_MD);
  line(ctx, 300, 94, 306, 100, 2, hot === 5 ? C_HI : C_MD);
  line(ctx, 303, 97, 307, 94, 2, hot === 5 ? C_HI : C_MD);
  // passbook slot (通帳記帳 = 4): wide slit, passbook peeking out
  slotGlow(ctx, 140, 130, 118, 30, hot === 4, checks && checks['4'] === 4);
  rr(ctx, 150, 138, 98, 9, 4);
  ctx.fillStyle = '#000000'; ctx.fill();
  ctx.strokeStyle = hot === 4 ? C_HI : C_MD; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, 176, 124, 52, 16, 2);
  ctx.fillStyle = 'rgba(64,255,94,0.22)'; ctx.fill();
  ctx.strokeStyle = hot === 4 ? C_HI : C_MD; ctx.lineWidth = 1.8; ctx.stroke();
  line(ctx, 202, 124, 202, 140, 1.6, C_DIM);
  // keypad (振り込み = 2)
  slotGlow(ctx, 272, 130, 48, 58, hot === 2, checks && checks['2'] === 4);
  keypad(ctx, 274, 132, hot === 2);
  // envelope slot (預け入れ = 1): envelope going in
  slotGlow(ctx, 140, 170, 52, 40, hot === 1, checks && checks['1'] === 4);
  rr(ctx, 146, 182, 40, 24, 2);
  ctx.fillStyle = 'rgba(64,255,94,0.16)'; ctx.fill();
  ctx.strokeStyle = hot === 1 ? C_HI : C_MD; ctx.lineWidth = 2; ctx.stroke();
  poly(ctx, [[146, 182], [166, 196], [186, 182]], 1.8, hot === 1 ? C_HI : C_DIM);
  line(ctx, 146, 176, 186, 176, 3, hot === 1 ? C_HI : C_DIM);
  // cash slot (引き出し = 0): notes coming out
  slotGlow(ctx, 202, 170, 66, 40, hot === 0, checks && checks['0'] === 4);
  rr(ctx, 208, 176, 54, 10, 4);
  ctx.fillStyle = '#000000'; ctx.fill();
  ctx.strokeStyle = hot === 0 ? C_HI : C_MD; ctx.lineWidth = 2; ctx.stroke();
  note(ctx, 228, 196, 48, C_DIM);
  note(ctx, 242, 204, 48, hot === 0 ? C_HI : C_MD);
  // side annotations with leader lines, one per procedure
  var ann = [
    [0, 392, 196, 268], [1, 60, 196, 140], [2, 392, 150, 320],
    [3, 60, 80, 140], [4, 60, 140, 140], [5, 392, 80, 320]
  ];
  for (i = 0; i < 6; i++) {
    var a = ann[i], isHot = hot === a[0];
    var done = checks && checks[String(a[0])] === 4;
    var prog = checks ? (checks[String(a[0])] || 0) : 0;
    line(ctx, a[3], a[2] - 4, a[1] + (a[1] < 226 ? 44 : -44), a[2] - 4, 1.2,
      isHot ? 'rgba(125,255,158,0.8)' : C_FAINT);
    textC(ctx, PROCS[a[0]], a[1], a[2], (isHot ? 'bold 14px' : '12px') + ' sans-serif',
      isHot ? C_HI : C_MD);
    for (var p = 0; p < 4; p++)
      disc(ctx, a[1] - 18 + p * 12, a[2] + 12, 3, p < prog ? C_HI : 'rgba(64,255,94,0.25)');
  }
}
function drawIndex(ctx, page) {
  var idx = page._idx || 0, st = null;
  try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {};
  atmBody(ctx, idx, checks, PROCS[idx], (checks[String(idx)] || 0) + ' / 4 確かめた');
  if (!page._sensorOk) textC(ctx, 'センサーなし', 60, 34, '11px sans-serif', C_DIM);
  else textC(ctx, '頭を向けて選ぶ', 60, 34, '11px sans-serif', C_DIM);
}
function receipt(ctx, x, y, w, h, title, lines, n) {
  // a statement slip: torn top edge, printed lines, stamps for done checks
  var pts = [[x, y + h]], i;
  for (i = 0; i <= 6; i++) pts.push([x + w * i / 6, y + (i % 2 ? 3 : 0)]);
  pts.push([x + w, y + h]);
  fillPoly(ctx, pts, '#051a0b');
  poly(ctx, pts, 2, C_MD, true);
  textC(ctx, title, x + w / 2, y + 24, 'bold 14px sans-serif', C_HI);
  line(ctx, x + 12, y + 34, x + w - 12, y + 34, 1.4, C_DIM);
  for (i = 0; i < lines.length; i++) {
    var ly = y + 58 + i * 34, done = i < n, cur = i === n;
    if (cur) { rr(ctx, x + 8, ly - 16, w - 16, 26, 6); ctx.fillStyle = 'rgba(125,255,158,0.14)'; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6; ctx.stroke(); }
    text(ctx, lines[i], x + 16, ly, (cur ? 'bold ' : '') + '12px sans-serif',
      done ? C_MD : (cur ? C_HI : C_DIM));
    if (done) {
      ring(ctx, x + w - 26, ly - 4, 11, 2.2, C_HI);
      textC(ctx, '済', x + w - 26, ly + 1, 'bold 11px sans-serif', C_HI);
    } else if (cur) {
      poly(ctx, [[x + w - 34, ly - 10], [x + w - 22, ly - 4], [x + w - 34, ly + 2]], 2.2, C_HI, true);
    }
  }
}
function drawGuide(ctx, page) {
  var st = null; try { st = page._load(); } catch (e) {}
  var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
  var n = page._n || 0;
  // machine edge on the left, the slip feeding out of its slot
  rr(ctx, 18, 30, 104, 178, 12);
  ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke();
  textC(ctx, 'ATM', 70, 58, 'bold 15px sans-serif', C_HI);
  rr(ctx, 34, 70, 72, 44, 5);
  ctx.fillStyle = 'rgba(64,255,94,0.10)'; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  textC(ctx, PROCS[sel], 70, 90, 'bold 12px sans-serif', C_HI);
  textC(ctx, n + ' / 4', 70, 106, '11px sans-serif', C_MD);
  keypad(ctx, 46, 128, false);
  // slot the slip comes from; slip length grows with each confirmation
  rr(ctx, 112, 44, 14, 150, 5);
  ctx.fillStyle = '#000000'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
  var slipX = 126, slipW = 300;
  receipt(ctx, slipX, 30, slipW, 178, PROCS[sel] + 'の明細', CONFIRMS, n);
  // feed rollers gripping the slip edge
  ring(ctx, 119, 70, 7, 2, C_MD); ring(ctx, 119, 168, 7, 2, C_MD);
  textC(ctx, n >= 4 ? '4つとも確かめました' : 'うなずいて次を確かめる', 276, 222,
    'bold 12px sans-serif', C_HI);
}
function drawRecord(ctx, page) {
  var st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [], last = recs.slice(-6).reverse(), i;
  // slot at the top spitting the newest slip onto the stack
  rr(ctx, 126, 16, 200, 34, 8);
  ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
  textC(ctx, 'ATM', 226, 39, 'bold 15px sans-serif', C_HI);
  rr(ctx, 156, 44, 140, 9, 4);
  ctx.fillStyle = '#000000'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
  if (!last.length) {
    receipt(ctx, 146, 62, 160, 140, '明細', ['まだ記録がありません'], 0);
    textC(ctx, '確かめを終えると明細が残ります', 226, 222, '12px sans-serif', C_DIM);
    return;
  }
  // fanned stack of statement slips, newest on top
  for (i = last.length - 1; i >= 0; i--) {
    var x = 86 + i * 20, y = 58 + i * 18;
    var pts = [[x, y + 60]], k;
    for (k = 0; k <= 6; k++) pts.push([x + 190 * k / 6, y + (k % 2 ? 3 : 0)]);
    pts.push([x + 190, y + 60]);
    fillPoly(ctx, pts, i === 0 ? '#07240f' : '#04140a');
    poly(ctx, pts, i === 0 ? 2.4 : 1.6, i === 0 ? C_HI : C_DIM, true);
    if (i === 0) {
      textC(ctx, 'ATM案内の記録', x + 95, y + 22, 'bold 14px sans-serif', C_HI);
      line(ctx, x + 16, y + 30, x + 174, y + 30, 1.4, C_DIM);
    }
    text(ctx, String(last[i].item || ''), x + 18, y + (i === 0 ? 48 : 54),
      (i === 0 ? 'bold ' : '') + '13px sans-serif', i === 0 ? C_HI : C_MD);
    ring(ctx, x + 162, y + (i === 0 ? 42 : 48), 10, 2, i === 0 ? C_HI : C_DIM);
    textC(ctx, '済', x + 162, y + (i === 0 ? 47 : 53), 'bold 11px sans-serif', i === 0 ? C_HI : C_DIM);
  }
  textC(ctx, '記録 ' + recs.length + ' 件（直近' + last.length + '件）', 226, 222,
    'bold 13px sans-serif', C_HI);
}
export function draw(page, kind, list) {
  if (page._drawing) return;
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  page._drawing = true;
  try {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
    if (kind === 'guide') drawGuide(ctx, page);
    else if (kind === 'record') drawRecord(ctx, page);
    else drawIndex(ctx, page);
    errStamp(ctx, page);
    labels(ctx, page, list);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
  page._drawing = false;
}
