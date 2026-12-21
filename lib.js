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

// JP23: a standing pharmacy bag with blister sheets. Each medicine is a
// blister strip; a dose taken today is a punched empty pocket, the pills
// still sealed in the sheet are the remaining stock. Mechanism, content,
// storage key unchanged from v1.0.0 (this agent wires no error codes).
var MEDS = [
  { name: '朝の血圧薬', time: '7:00', use: '朝食前', stock: 28, shape: 0 },
  { name: '昼の胃薬', time: '12:30', use: '昼食後', stock: 28, shape: 1 },
  { name: '夜の睡眠薬', time: '21:30', use: '就寝前', stock: 28, shape: 0 },
  { name: '食後のビタミン', time: '8:30', use: '朝食後', stock: 30, shape: 2 },
  { name: '週1回の骨薬', time: '日曜 9:00', use: '週1回', stock: 4, shape: 1 },
  { name: '頓服の痛み止め', time: '必要時', use: '痛いとき', stock: 10, shape: 2 }
];
function stateOf(page) {
  var st = null; try { st = page._load(); } catch (e) {}
  if (!st) st = {};
  var today = new Date().toISOString().slice(0, 10);
  var checks = (st.date === today && st.checks) ? st.checks : [false, false, false, false, false, false];
  var stock = st.stock || MEDS.map(function (m) { return m.stock; });
  return { checks: checks, stock: stock, visit: st.visit || '' };
}
function nextVisit(visit) {
  if (!visit) return '未記録';
  try {
    var d = new Date(visit); d.setDate(d.getDate() + 30);
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  } catch (e) { return '未記録'; }
}
// one sealed pill pocket: dome highlight; punched = empty torn hole
function pocket(ctx, x, y, r, shape, sealed, hot) {
  var c = hot ? C_HI : C_MD;
  ring(ctx, x, y, r, hot ? 1.9 : 1.3, sealed ? c : 'rgba(64,255,94,0.4)');
  if (!sealed) {
    // torn foil flaps around the empty hole
    poly(ctx, [[x - r, y - 2], [x - r * 0.3, y - r * 0.7], [x + r * 0.2, y - 1]], 1.1, 'rgba(64,255,94,0.55)');
    poly(ctx, [[x + r, y + 2], [x + r * 0.3, y + r * 0.7], [x - r * 0.2, y + 1]], 1.1, 'rgba(64,255,94,0.55)');
    return;
  }
  if (shape === 0) { disc(ctx, x, y, r * 0.62, hot ? C_HI : 'rgba(64,255,94,0.75)'); line(ctx, x - r * 0.62, y, x + r * 0.62, y, 1.2, C_FILL); }
  else if (shape === 1) { // oval tablet
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r * 0.5, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = hot ? C_HI : 'rgba(64,255,94,0.75)'; ctx.fill();
  } else { // capsule, two halves
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.85, r * 0.45, -0.5, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    line(ctx, x - r * 0.3, y - r * 0.42, x + r * 0.3, y + r * 0.42, 1.4, c);
    disc(ctx, x - r * 0.38, y + r * 0.2, r * 0.26, hot ? C_HI : 'rgba(64,255,94,0.8)');
  }
  arc(ctx, x, y, r * 0.86, Math.PI * 1.05, Math.PI * 1.55, 1.4, 'rgba(125,255,158,0.8)'); // foil sheen
}
// a blister sheet: foil plate, perforation dots, pockets in a row
function sheet(ctx, x, y, w, h, med, sealedCount, total, hot, punchedFirst) {
  rr(ctx, x, y, w, h, 7);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : 'rgba(64,255,94,0.55)'; ctx.lineWidth = hot ? 2.2 : 1.4; ctx.stroke();
  var i, n = total, step = (w - 16) / n, r = Math.min(step * 0.36, h * 0.3);
  for (i = 0; i < n; i++) {
    var px = x + 8 + step * i + step / 2, py = y + h / 2;
    var sealed = punchedFirst ? (i > 0 && i <= sealedCount) : (i < sealedCount);
    if (punchedFirst && i === 0) sealed = false;
    pocket(ctx, px, py, r, med.shape, sealed, hot);
    if (i < n - 1) disc(ctx, x + 8 + step * (i + 1), y + 4, 1.1, C_FAINT);
  }
}
// the pharmacy bag standing at left: folded cuff, cross emblem, label lines
function bag(ctx, x, y, w, h, glow) {
  var c = glow ? C_HI : C_MD;
  fillPoly(ctx, [[x + 8, y + 26], [x + w - 8, y + 26], [x + w, y + h], [x, y + h]], C_FILL);
  poly(ctx, [[x + 8, y + 26], [x + w - 8, y + 26], [x + w, y + h], [x, y + h]], glow ? 2.4 : 1.8, c, true);
  // folded cuff with crease lines
  poly(ctx, [[x + 4, y + 8], [x + w - 4, y + 8], [x + w - 8, y + 28], [x + 8, y + 28]], 1.8, c, true);
  line(ctx, x + 10, y + 18, x + w - 10, y + 18, 1.2, 'rgba(64,255,94,0.5)');
  // side gusset folds
  poly(ctx, [[x + 14, y + 30], [x + 20, y + h - 6]], 1.2, C_FAINT);
  poly(ctx, [[x + w - 14, y + 30], [x + w - 20, y + h - 6]], 1.2, C_FAINT);
  // cross emblem in a ring
  var cx = x + w / 2, cy = y + 62;
  ring(ctx, cx, cy, 19, 2, c);
  line(ctx, cx, cy - 12, cx, cy + 12, 5, c);
  line(ctx, cx - 12, cy, cx + 12, cy, 5, c);
  // printed label lines under the emblem
  var i;
  for (i = 0; i < 3; i++) line(ctx, x + 18, y + 96 + i * 11, x + w - 18 - (i === 2 ? 22 : 0), y + 96 + i * 11, 2, 'rgba(64,255,94,0.5)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = stateOf(page), i;
  var done = st.checks.filter(Boolean).length;
  if (kind === 'index') {
    var focus = page._focus || 0;
    bag(ctx, 26, 34, 104, 176, focus === 0);
    textC(ctx, 'お薬袋', 78, 24, 'bold 13px sans-serif', C_MD);
    if (focus === 2) { // voice guide: sound arcs from the bag
      for (i = 0; i < 3; i++) arc(ctx, 78, 96, 30 + i * 13, -0.7, 0.7, 2.2, 'rgba(125,255,158,' + (0.85 - i * 0.25) + ')');
    }
    text(ctx, '今日 ' + done + ' / 6 済み', 156, 26, 'bold 16px sans-serif', C_HI);
    // six sheets leaning out of the bag side: taken = punched first pocket,
    // sealed pockets shrink with remaining stock
    for (i = 0; i < 6; i++) {
      var col = i % 2, row = Math.floor(i / 2);
      var sx = 156 + col * 150, sy = 40 + row * 52;
      var sealed = Math.max(0, Math.min(6, Math.round(st.stock[i] / MEDS[i].stock * 6)));
      sheet(ctx, sx, sy, 138, 34, MEDS[i], st.checks[i] ? Math.min(sealed, 5) : sealed, 6, false, st.checks[i]);
      text(ctx, MEDS[i].name, sx + 2, sy + 48, '11px sans-serif', st.checks[i] ? C_DIM : C_MD);
      if (st.checks[i]) text(ctx, '済', sx + 118, sy + 48, 'bold 11px sans-serif', C_HI);
      else if (st.stock[i] <= 7) text(ctx, '残り' + st.stock[i], sx + 96, sy + 48, 'bold 11px sans-serif', C_HI);
    }
    // next-visit stamp at the bag's foot
    var hotVisit = focus === 1;
    rr(ctx, 150, 198, 292, 24, 6);
    ctx.strokeStyle = hotVisit ? C_HI : 'rgba(64,255,94,0.45)'; ctx.lineWidth = hotVisit ? 2 : 1.2; ctx.stroke();
    textC(ctx, '次回受診 ' + nextVisit(st.visit) + (st.visit ? '（前回 ' + st.visit + '）' : ''), 296, 214, '12px sans-serif', hotVisit ? C_HI : C_MD);
  } else if (kind === 'medicine') {
    text(ctx, '今日のシート ' + done + ' / 6', 10, 22, 'bold 15px sans-serif', C_HI);
    text(ctx, '飲んだ分は空き穴', 330, 22, '11px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var hot = i === (page._idx || 0);
      var y = 34 + i * 32;
      text(ctx, MEDS[i].time, 8, y + 20, (hot ? 'bold ' : '') + '11px sans-serif', hot ? C_HI : C_DIM);
      var sealed2 = Math.max(0, Math.min(7, Math.round(st.stock[i] / MEDS[i].stock * 7)));
      sheet(ctx, 76, y, 236, 26, MEDS[i], st.checks[i] ? Math.min(sealed2, 6) : sealed2, 7, hot, st.checks[i]);
      text(ctx, MEDS[i].name, 322, y + 13, (hot ? 'bold ' : '') + '12px sans-serif', hot ? C_HI : C_MD);
      text(ctx, MEDS[i].use + '・1錠', 322, y + 26, '10px sans-serif', C_DIM);
      if (st.checks[i]) { // checked stamp over the punched pocket
        ring(ctx, 76 + 8 + (236 - 16) / 14, y + 13, 10, 1.8, C_HI);
        textC(ctx, '済', 76 + 8 + (236 - 16) / 14, y + 17, 'bold 11px sans-serif', C_HI);
      }
      if (hot) poly(ctx, [[66, y + 6], [72, y + 13], [66, y + 20]], 2.2, C_HI);
    }
    if (done >= 6) textC(ctx, '今日のお薬は全部終わりました', 226, 222, 'bold 13px sans-serif', C_HI);
  } else {
    // record: refill sheets, sealed pockets = remaining tablets; visit stamp
    text(ctx, '補充シート', 10, 22, 'bold 15px sans-serif', C_HI);
    text(ctx, '残り7以下は注意', 336, 22, '11px sans-serif', C_DIM);
    for (i = 0; i < 6; i++) {
      var hot2 = i === (page._idx || 0);
      var col2 = i % 2, row2 = Math.floor(i / 2);
      var x2 = 12 + col2 * 224, y2 = 34 + row2 * 50;
      var sealed3 = Math.max(0, Math.min(8, Math.round(st.stock[i] / MEDS[i].stock * 8)));
      sheet(ctx, x2, y2, 150, 30, MEDS[i], sealed3, 8, hot2, false);
      text(ctx, MEDS[i].name, x2 + 2, y2 + 44, (hot2 ? 'bold ' : '') + '11px sans-serif', hot2 ? C_HI : C_MD);
      text(ctx, '残り ' + st.stock[i], x2 + 158, y2 + 20, 'bold 14px sans-serif', st.stock[i] <= 7 ? C_HI : C_MD);
      if (st.stock[i] <= 7) { // warning triangle
        poly(ctx, [[x2 + 196, y2 + 4], [x2 + 206, y2 + 20], [x2 + 186, y2 + 20]], 1.8, C_HI, true);
        textC(ctx, '!', x2 + 196, y2 + 18, 'bold 11px sans-serif', C_HI);
      }
    }
    // visit stamp: calendar page with a round 受診 seal
    rr(ctx, 12, 190, 428, 32, 6);
    ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.3; ctx.stroke();
    line(ctx, 12, 200, 440, 200, 1, C_FAINT);
    for (i = 0; i < 5; i++) ring(ctx, 40 + i * 92, 190, 4, 1.4, C_DIM);
    text(ctx, '前回受診 ' + (st.visit || '未記録') + '　次回予定 ' + nextVisit(st.visit), 24, 215, '13px sans-serif', C_MD);
    ring(ctx, 408, 206, 14, 2, C_HI);
    textC(ctx, '受診', 408, 210, 'bold 11px sans-serif', C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
