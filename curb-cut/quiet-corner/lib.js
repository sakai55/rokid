import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: ignored, never ledgered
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

// Quiet corner: one corner of a room in two-wall perspective. The six
// objects in the corner (lamp, cushion, curtain, bookshelf, plant, rug)
// are the quiet points; the one the current direction points to lights
// up softly and everything else stays dim, because this agent's whole
// job is to show less. No error codes exist in this agent (failures are
// silent by original design) and none are added here.
// Mechanism, content, storage key unchanged from v1.0.0.
var DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
var OBJ_NAMES = ['落地灯', '坐垫', '窗帘', '书架', '植物', '地毯'];
function corner(ctx) {
  // two walls meeting at x=292, floor boards converging to the corner
  fillPoly(ctx, [[0, 0], [292, 0], [292, 168], [0, 196]], 'rgba(64,255,94,0.045)');
  fillPoly(ctx, [[292, 0], [452, 0], [452, 188], [292, 168]], 'rgba(64,255,94,0.09)');
  fillPoly(ctx, [[0, 196], [292, 168], [452, 188], [452, 226], [0, 226]], C_FILL);
  line(ctx, 292, 0, 292, 168, 2.2, 'rgba(64,255,94,0.55)');
  line(ctx, 0, 196, 292, 168, 1.8, 'rgba(64,255,94,0.45)');
  line(ctx, 292, 168, 452, 188, 1.8, 'rgba(64,255,94,0.45)');
  var i;
  for (i = 0; i < 5; i++) line(ctx, 292, 168, 30 + i * 100, 226, 1, C_FAINT);
  // skirting shadow where wall meets floor
  line(ctx, 0, 188, 292, 161, 1, C_FAINT);
  line(ctx, 292, 161, 452, 181, 1, C_FAINT);
}
function glow(ctx, x, y, r) {
  disc(ctx, x, y, r, 'rgba(125,255,158,0.10)');
  disc(ctx, x, y, r * 0.62, 'rgba(125,255,158,0.13)');
  ring(ctx, x, y, r, 1.2, 'rgba(125,255,158,0.35)');
}
// draw the six corner objects; hot = index lit, -1 = none
function objects(ctx, hot, spots) {
  var c = function (i) { return i === hot ? C_HI : C_DIM; };
  var wdt = function (i) { return i === hot ? 2.8 : 1.8; };
  var i;
  // 2 curtain on the left wall: window frame, hanging folds, tie-back
  poly(ctx, [[36, 34], [128, 26], [128, 138], [36, 148]], wdt(2), c(2), true);
  for (i = 0; i < 5; i++) {
    var fx = 48 + i * 18;
    ctx.strokeStyle = c(2); ctx.lineWidth = 1.4; ctx.beginPath();
    ctx.moveTo(fx, 32 - i);
    ctx.bezierCurveTo(fx - 5, 70, fx + 5, 104, fx - 2, 142 - i);
    ctx.stroke();
  }
  line(ctx, 30, 30, 134, 22, wdt(2), c(2));
  arc(ctx, 128, 96, 12, -1.2, 1.2, wdt(2), c(2));
  if (hot === 2) glow(ctx, 82, 86, 58);
  // 3 bookshelf on the right wall: three shelves, book spines, saved spots
  poly(ctx, [[356, 30], [434, 40], [434, 168], [356, 160]], wdt(3), c(3), true);
  var shelfY = [72, 112, 150];
  for (i = 0; i < 3; i++) line(ctx, 356, shelfY[i] - 4, 434, shelfY[i] + 4, 1.8, c(3));
  var books = Math.min(4 + (spots || 0), 12);
  for (i = 0; i < books; i++) {
    var sh = Math.floor(i / 4), bx = 364 + (i % 4) * 17, by = shelfY[sh] + (bx - 356) * 0.1;
    var bh = 26 + (i % 3) * 4;
    poly(ctx, [[bx, by], [bx, by - bh], [bx + 11, by - bh + 1], [bx + 11, by + 1]], 1.4, i < 4 ? c(3) : C_MD, true);
  }
  if (hot === 3) glow(ctx, 395, 100, 56);
  // 0 floor lamp near the corner: shade, stem, base, warm pool of light
  poly(ctx, [[238, 58], [274, 58], [284, 92], [228, 92]], wdt(0), c(0), true);
  if (hot === 0) fillPoly(ctx, [[238, 58], [274, 58], [284, 92], [228, 92]], 'rgba(125,255,158,0.35)');
  line(ctx, 256, 92, 256, 178, wdt(0), c(0));
  line(ctx, 236, 182, 276, 182, wdt(0), c(0));
  if (hot === 0) { glow(ctx, 256, 76, 52); beam(ctx, 256, 92, 256, 184); }
  // 4 plant in the corner: pot and arching leaves
  poly(ctx, [[296, 150], [326, 150], [320, 182], [302, 182]], wdt(4), c(4), true);
  var leaf = [[-34, -52], [-16, -66], [2, -70], [20, -60], [34, -42]];
  for (i = 0; i < leaf.length; i++) {
    ctx.strokeStyle = c(4); ctx.lineWidth = wdt(4); ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(311, 150);
    ctx.quadraticCurveTo(311 + leaf[i][0] * 0.4, 150 + leaf[i][1] * 0.8, 311 + leaf[i][0], 150 + leaf[i][1]);
    ctx.stroke();
    disc(ctx, 311 + leaf[i][0], 150 + leaf[i][1], 3, c(4));
  }
  if (hot === 4) glow(ctx, 311, 118, 50);
  // 5 rug on the floor: perspective ellipse rings
  ctx.strokeStyle = c(5); ctx.lineWidth = wdt(5);
  ctx.beginPath(); ctx.ellipse(196, 202, 118, 20, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(196, 202, 86, 13, 0, 0, Math.PI * 2); ctx.stroke();
  if (hot === 5) glow(ctx, 196, 200, 44);
  // 1 cushion on the rug: rounded square in perspective, button centre
  poly(ctx, [[150, 186], [206, 180], [224, 200], [164, 208]], wdt(1), c(1), true);
  if (hot === 1) fillPoly(ctx, [[150, 186], [206, 180], [224, 200], [164, 208]], 'rgba(125,255,158,0.28)');
  poly(ctx, [[162, 188], [202, 184], [214, 198], [172, 203]], 1.3, c(1), true);
  disc(ctx, 188, 194, 3, c(1));
  if (hot === 1) glow(ctx, 188, 192, 42);
  if (hot >= 0) {
    var labelPos = [[256, 44], [188, 168], [82, 18], [395, 20], [311, 66], [110, 222]];
    textC(ctx, OBJ_NAMES[hot], labelPos[hot][0], labelPos[hot][1], 'bold 13px sans-serif', C_HI);
  }
}
function dirRing(ctx, cx, cy, cur, scanning) {
  ring(ctx, cx, cy, 30, 1.6, 'rgba(64,255,94,0.5)');
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 - Math.PI / 2;
    var x = cx + Math.cos(a) * 30, y = cy + Math.sin(a) * 30;
    disc(ctx, x, y, i === cur ? 5 : 2.4, i === cur ? C_HI : C_DIM);
  }
  if (scanning) arc(ctx, cx, cy, 38, -Math.PI / 2, -Math.PI / 2 + (cur + 1) * Math.PI / 4, 2.6, C_HI);
  textC(ctx, DIRS[cur], cx, cy + 6, 'bold 16px sans-serif', C_HI);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var spots = (st && st.spots) ? st.spots.length : 0;
  if (kind === 'index') {
    var q = st && st.quiet;
    var di = q ? DIRS.indexOf(q.dir) : -1;
    corner(ctx);
    objects(ctx, di >= 0 ? di % 6 : -1, spots);
    if (q) {
      dirRing(ctx, 406, 192, di, false);
      text(ctx, '往' + q.dir + '走', 18, 30, 'bold 20px sans-serif', C_HI);
    } else {
      text(ctx, '往哪边走？', 18, 30, 'bold 20px sans-serif', C_HI);
      text(ctx, '还没有标记', 18, 54, '13px sans-serif', C_DIM);
    }
    text(ctx, '已存安静地点 ' + spots + ' 个', 18, 222, '12px sans-serif', C_MD);
  } else if (kind === 'scan') {
    var dir = page._dir || 0;
    corner(ctx);
    // gaze light-spot sweeping the corner toward the current object
    var spotPos = [[256, 76], [188, 192], [82, 86], [395, 100], [311, 118], [196, 200]];
    beam(ctx, 226, 6, spotPos[dir % 6][0], spotPos[dir % 6][1]);
    objects(ctx, dir % 6, spots);
    dirRing(ctx, 406, 192, dir, !!page._scanning);
    text(ctx, page._scanning ? '慢慢转一圈' : '准备扫描', 18, 30, 'bold 18px sans-serif', C_HI);
    if (!page._sensorOk) text(ctx, '方向参考不可用 · 手动标记', 18, 54, '12px sans-serif', C_MD);
  } else {
    var sel = page._sel || 0;
    corner(ctx);
    objects(ctx, sel % 6, spots);
    // saved spots as small framed notes pinned on the left wall
    var saved = (st && st.spots) ? st.spots.slice(-5) : [];
    for (var i = 0; i < saved.length; i++) {
      var nx = 24 + (i % 3) * 74, ny = 158 + Math.floor(i / 3) * 34;
      rr(ctx, nx, ny, 66, 26, 4);
      ctx.fillStyle = C_FILL2; ctx.fill();
      ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 1.3; ctx.stroke();
      textC(ctx, String(saved[i].name || '').slice(0, 5), nx + 33, ny + 17, '11px sans-serif', C_MD);
    }
    if (!saved.length) text(ctx, '还没有存下的地点', 24, 176, '12px sans-serif', C_DIM);
    text(ctx, '已存 ' + spots + ' 个', 356, 222, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
