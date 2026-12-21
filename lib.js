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


// JP38 gomi-calendar v1.1.0: wall collection calendar. Garbage bags with
// tied knots hang in the calendar columns, the chosen bag swells and
// glows, the tying string is the check progress, the check page stamps
// sorting seals on the open bag, and the record page lines up bags put
// out at the curb. Mechanism, content, key, codes unchanged.
var SHORT = ['燃える', '燃えない', 'プラ', 'ペット', '缶', 'びん', '紙・段', '粗大'];
var DAYS = ['月・木', '第2土', '火', '水', '第1土', '第3土', '金', '第4土'];
var CHECKS = ['分別済み', '袋を縛った', '場所を確認', '朝に出す', '申込済み'];
function bag(ctx, x, y, s, c, bulge, hot) {
  // tied knot ears, pinched neck, swelling body with wrinkle lines
  var bw = s * (0.62 + bulge * 0.3), bh = s * 1.15;
  poly(ctx, [[x - s * 0.12, y - bh * 0.62], [x - s * 0.52, y - bh * 0.98], [x - s * 0.3, y - bh * 0.52]], 2, c, true);
  poly(ctx, [[x + s * 0.12, y - bh * 0.62], [x + s * 0.52, y - bh * 0.98], [x + s * 0.3, y - bh * 0.52]], 2, c, true);
  if (hot) { ctx.beginPath(); ctx.ellipse(x, y, bw * 1.18, bh * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(64,255,94,0.14)'; ctx.fill(); }
  ctx.beginPath();
  ctx.moveTo(x - s * 0.18, y - bh * 0.55);
  ctx.bezierCurveTo(x - bw, y - bh * 0.3, x - bw, y + bh * 0.35, x - bw * 0.55, y + bh * 0.52);
  ctx.quadraticCurveTo(x, y + bh * 0.66, x + bw * 0.55, y + bh * 0.52);
  ctx.bezierCurveTo(x + bw, y + bh * 0.35, x + bw, y - bh * 0.3, x + s * 0.18, y - bh * 0.55);
  ctx.closePath();
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
  // tying string around the neck, ends dangling
  arc(ctx, x, y - bh * 0.52, s * 0.24, 0, Math.PI, 2.4, hot ? C_HI : c);
  line(ctx, x + s * 0.2, y - bh * 0.5, x + s * 0.42, y - bh * 0.18, 1.8, c);
  line(ctx, x - s * 0.2, y - bh * 0.5, x - s * 0.38, y - bh * 0.24, 1.8, c);
  // wrinkles running down the plastic
  var i;
  for (i = -1; i <= 1; i++) {
    ctx.strokeStyle = 'rgba(125,255,158,0.4)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x + i * bw * 0.45, y - bh * 0.42);
    ctx.quadraticCurveTo(x + i * bw * 0.62, y, x + i * bw * 0.4, y + bh * 0.45); ctx.stroke();
  }
}
function calendarSheet(ctx) {
  rr(ctx, 18, 16, 416, 202, 8); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  var i;
  for (i = 0; i < 7; i++) { // binding rings along the top
    var x = 52 + i * 58;
    ring(ctx, x, 16, 7, 2, C_MD);
    disc(ctx, x, 16, 2, C_HI);
  }
  line(ctx, 18, 40, 434, 40, 1.6, 'rgba(64,255,94,0.4)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {}, doneN = 0;
  for (i = 0; i < 5; i++) if (checks[String(i)]) doneN++;
  if (kind === 'index') {
    var idx = page._idx || 0;
    calendarSheet(ctx);
    textC(ctx, '出す前 ' + doneN + '/5', 226, 32, '13px sans-serif', C_MD);
    // eight bags in two calendar rows; chosen bag swells and glows
    for (i = 0; i < 8; i++) {
      var cx = 72 + (i % 4) * 103, cy = 94 + Math.floor(i / 4) * 88, hot = i === idx;
      line(ctx, cx - 46, cy - 44, cx + 46, cy - 44, 1, 'rgba(64,255,94,0.25)');
      textC(ctx, DAYS[i], cx, cy - 52, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      bag(ctx, cx, cy + 4, hot ? 40 : 33, hot ? C_HI : C_DIM, hot ? 1 : 0.35, hot);
      textC(ctx, SHORT[i], cx, cy + 40, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    // tying string along the bottom edge fills with check progress
    line(ctx, 30, 226, 422, 226, 2, 'rgba(64,255,94,0.25)');
    if (doneN > 0) line(ctx, 30, 226, 30 + 392 * doneN / 5, 226, 3.4, C_HI);
    for (i = 0; i < 5; i++) disc(ctx, 30 + 392 * (i + 1) / 5, 226, 3, i < doneN ? C_HI : C_DIM);
  } else if (kind === 'check') {
    var marks = page._marks || [], done = 0;
    for (i = 0; i < 5; i++) if (marks[i]) done++;
    var sel = page._sel || 0;
    textC(ctx, SHORT[sel] + 'ごみ ・ ' + DAYS[sel] + ' ・ ' + done + '/5', 226, 24, 'bold 15px sans-serif', C_HI);
    // big open bag in the middle; mouth string tightens as checks land
    bag(ctx, 226, 132, 74, C_MD, 0.4 + done * 0.12, done === 5);
    var mouth = 46 - done * 6;
    arc(ctx, 226, 74, mouth, Math.PI * 1.05, Math.PI * 1.95, 2.6, C_HI);
    line(ctx, 226 - mouth, 74, 226 - mouth - 16, 96, 2, C_MD);
    line(ctx, 226 + mouth, 74, 226 + mouth + 16, 96, 2, C_MD);
    // contents peeking out: bottle, can, paper corner
    poly(ctx, [[196, 78], [200, 52], [208, 44], [216, 52], [218, 78]], 1.8, 'rgba(125,255,158,0.7)');
    rr(ctx, 232, 50, 20, 28, 3); ctx.strokeStyle = 'rgba(125,255,158,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, 232, 58, 252, 58, 1.2, 'rgba(125,255,158,0.5)');
    poly(ctx, [[258, 80], [276, 56], [288, 80]], 1.8, 'rgba(125,255,158,0.7)');
    // five sorting seals around the bag; done seals are stamped solid
    var pos = [[62, 66], [62, 140], [390, 66], [390, 140], [200, 202]];
    for (i = 0; i < 5; i++) {
      var px = pos[i][0], py = pos[i][1], cur = i === (page._idx || 0), got = !!marks[i];
      if (got) disc(ctx, px, py, 21, 'rgba(64,255,94,0.3)');
      ring(ctx, px, py, 21, cur ? 3 : 2, cur ? C_HI : (got ? C_MD : C_DIM));
      ring(ctx, px, py, 16, 1.2, cur ? C_HI : C_DIM);
      textC(ctx, got ? '済' : String(i + 1), px, py + 6, 'bold 16px sans-serif', cur ? C_HI : (got ? C_MD : C_DIM));
      if (i === 4) text(ctx, CHECKS[i], px + 27, py + 5, (cur ? 'bold 12px' : '11px') + ' sans-serif', cur ? C_HI : C_MD);
      else textC(ctx, CHECKS[i], px, py + 36, (cur ? 'bold 12px' : '11px') + ' sans-serif', cur ? C_HI : C_MD);
      if (cur) beam(ctx, px, py, 226, 120);
    }
  } else {
    var recs = (st && st.records) || [];
    calendarSheet(ctx);
    textC(ctx, '出した記録 ' + recs.length + ' 件', 226, 34, 'bold 15px sans-serif', C_HI);
    // bags put out along the curb line, newest first
    var last = recs.slice(-6).reverse();
    line(ctx, 26, 188, 426, 188, 2.6, 'rgba(64,255,94,0.5)');
    for (i = 0; i < 10; i++) line(ctx, 36 + i * 42, 188, 24 + i * 42, 202, 1.4, 'rgba(64,255,94,0.3)');
    for (i = 0; i < 6; i++) {
      var bx = 62 + i * 66, has = i < last.length;
      bag(ctx, bx, 140, has ? 38 : 32, has ? C_MD : 'rgba(64,255,94,0.3)', has ? 0.85 : 0.2, false);
      if (has) {
        var name = String(last[i].item || '').split(' ・')[0];
        textC(ctx, name.length > 5 ? name.slice(0, 5) : name, bx, 212, '10px sans-serif', C_HI);
      } else {
        textC(ctx, '空き', bx, 212, '10px sans-serif', C_DIM);
      }
    }
    if (!recs.length) textC(ctx, '記録はまだありません ・ 5つそろうと袋が並びます', 226, 66, '13px sans-serif', C_DIM);
    // progress string under the sheet header
    line(ctx, 30, 226, 422, 226, 2, 'rgba(64,255,94,0.25)');
    if (doneN > 0) line(ctx, 30, 226, 30 + 392 * doneN / 5, 226, 3.4, C_HI);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
