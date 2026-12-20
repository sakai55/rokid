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


// Great Wall ridge section: the wall winds over the mountains with its
// crenellated parapet, the six meeting points are six beacon towers, and
// the chosen tower lights its beacon fire (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['八达岭', '居庸关', '慕田峪', '金山岭', '司马台', '箭扣'];
var FULL = ['八达岭长城入口', '居庸关售票处', '慕田峪索道站', '金山岭东门', '司马台东门', '箭扣山下停车场'];
var CARD = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
// Tower seats along the ridge (x, wall-top y); wall rises and falls.
var TOW = [[48, 150], [124, 128], [200, 142], [276, 116], [352, 130], [420, 104]];
function ridgeY(x) {
  // smooth-ish wall line through the tower seats, extended to both edges
  var pts = [[0, 162]].concat(TOW).concat([[452, 96]]);
  for (var i = 0; i < pts.length - 1; i++) {
    if (x >= pts[i][0] && x <= pts[i + 1][0]) {
      var t = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
      return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t;
    }
  }
  return 120;
}
function mountains(ctx) {
  var i;
  // far ridges behind the wall
  poly(ctx, [[0, 118], [70, 58], [140, 100], [215, 44], [290, 92], [365, 38], [452, 84]], 1.6, 'rgba(64,255,94,0.3)');
  poly(ctx, [[0, 140], [90, 92], [180, 128], [270, 78], [360, 116], [452, 70]], 1.4, 'rgba(64,255,94,0.2)');
  wave(ctx, 34, 250, 452, 'rgba(64,255,94,0.25)', 1.5, 4); // cloud band
  wave(ctx, 52, 0, 170, 'rgba(64,255,94,0.2)', 1.5, 4);
  // slope below the wall, filled, with pine trees and contour strokes
  var slope = [[0, 226]];
  for (i = 0; i <= 12; i++) slope.push([i * 452 / 12, ridgeY(i * 452 / 12) + 34]);
  slope.push([452, 226]);
  fillPoly(ctx, slope, C_FILL);
  for (i = 0; i < 9; i++) {
    var x = 30 + i * 50, y = ridgeY(x) + 58 + (i % 3) * 16;
    if (y > 218) y = 218;
    line(ctx, x, y, x, y - 12, 2, 'rgba(64,255,94,0.5)'); // pine trunk
    poly(ctx, [[x - 9, y - 10], [x, y - 24], [x + 9, y - 10]], 1.6, 'rgba(64,255,94,0.55)');
    poly(ctx, [[x - 6, y - 18], [x, y - 30], [x + 6, y - 18]], 1.4, 'rgba(64,255,94,0.45)');
  }
}
function wall(ctx) {
  var i, x, y;
  // wall body: band between the parapet line and 30px below it
  var top = [], bot = [];
  for (i = 0; i <= 24; i++) { x = i * 452 / 24; top.push([x, ridgeY(x)]); }
  for (i = 24; i >= 0; i--) { x = i * 452 / 24; bot.push([x, ridgeY(x) + 30]); }
  fillPoly(ctx, top.concat(bot), C_FILL2);
  poly(ctx, top, 2.4, 'rgba(64,255,94,0.75)');
  var botLine = [];
  for (i = 0; i <= 24; i++) { x = i * 452 / 24; botLine.push([x, ridgeY(x) + 30]); }
  poly(ctx, botLine, 1.8, 'rgba(64,255,94,0.45)');
  // brick courses following the slope
  for (var c = 1; c <= 2; c++) {
    var course = [];
    for (i = 0; i <= 24; i++) { x = i * 452 / 24; course.push([x, ridgeY(x) + c * 10]); }
    poly(ctx, course, 1, 'rgba(64,255,94,0.22)');
  }
  // crenellations: merlons standing on the parapet, tilted with the slope
  for (x = 6; x < 452; x += 18) {
    y = ridgeY(x);
    var nearTower = false;
    for (i = 0; i < 6; i++) if (Math.abs(x - TOW[i][0]) < 26) nearTower = true;
    if (nearTower) continue;
    var dy = ridgeY(x + 8) - y;
    fillPoly(ctx, [[x, y], [x + 8, y + dy], [x + 8, y + dy - 9], [x, y - 9]], 'rgba(64,255,94,0.5)');
  }
}
function tower(ctx, i, hot, lit) {
  var x = TOW[i][0], y = TOW[i][1]; // wall-top seat
  var c = hot ? C_HI : (lit ? C_MD : C_DIM);
  var wTop = 17, wBot = 22, h = 44;
  // tapered body rising above the wall, battlements on top
  fillPoly(ctx, [[x - wBot, y + 16], [x - wTop, y - h], [x + wTop, y - h], [x + wBot, y + 16]], hot ? '#0d3d1c' : C_FILL);
  poly(ctx, [[x - wBot, y + 16], [x - wTop, y - h], [x + wTop, y - h], [x + wBot, y + 16]], hot ? 2.6 : 2, c);
  for (var m = -1; m <= 1; m++)
    fillPoly(ctx, [[x + m * 13 - 5, y - h], [x + m * 13 + 5, y - h], [x + m * 13 + 5, y - h - 9], [x + m * 13 - 5, y - h - 9]], c);
  line(ctx, x - wTop - 2, y - h + 12, x + wTop + 2, y - h + 12, 1.6, c); // string course
  // arched window and door
  arc(ctx, x, y - h + 26, 6, Math.PI, Math.PI * 2, 2, c);
  line(ctx, x - 6, y - h + 26, x - 6, y - h + 34, 2, c);
  line(ctx, x + 6, y - h + 26, x + 6, y - h + 34, 2, c);
  arc(ctx, x, y + 2, 7, Math.PI, Math.PI * 2, 2, c);
  line(ctx, x - 7, y + 2, x - 7, y + 15, 2, c);
  line(ctx, x + 7, y + 2, x + 7, y + 15, 2, c);
  if (hot || lit) beacon(ctx, x, y - h - 9);
  textC(ctx, NAMES[i], x, y + 48, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
function beacon(ctx, x, y) {
  // beacon fire: layered flame teardrops over a brazier, smoke curling up
  line(ctx, x - 9, y, x + 9, y, 2.6, C_HI);
  line(ctx, x - 6, y, x - 3, y + 6, 2, C_HI);
  line(ctx, x + 6, y, x + 3, y + 6, 2, C_HI);
  fillPoly(ctx, [[x - 8, y - 2], [x - 3, y - 18], [x + 2, y - 30], [x + 6, y - 16], [x + 8, y - 2]], 'rgba(125,255,158,0.75)');
  fillPoly(ctx, [[x - 4, y - 2], [x, y - 20], [x + 4, y - 2]], C_HI);
  steam(ctx, x + 4, y - 32, 17, 'rgba(125,255,158,0.55)', 2);
  steam(ctx, x - 5, y - 29, 13, 'rgba(125,255,158,0.4)', 1.8);
  ring(ctx, x, y - 14, 24, 1.4, 'rgba(125,255,158,0.4)');
}
function flag(ctx, x, y, label) {
  line(ctx, x, y, x, y - 34, 2.4, C_MD);
  fillPoly(ctx, [[x, y - 34], [x + 20, y - 28], [x, y - 21]], 'rgba(125,255,158,0.8)');
  if (label) textC(ctx, label, x + 8, y - 40, '10px sans-serif', C_DIM);
}
function scene(ctx, hotIdx, litIdx) {
  mountains(ctx);
  wall(ctx);
  for (var i = 0; i < 6; i++) tower(ctx, i, i === hotIdx, i === litIdx);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    scene(ctx, idx, -1);
    person(ctx, 16, ridgeY(16) - 2, 11, C_MD); // walker on the wall
    text(ctx, FULL[idx] + ' · 点烽火', 8, 26, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'guide') {
    var st = null; try { st = page._load(); } catch (e) {}
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    var regIdx = -1;
    if (st && st.point) for (i = 0; i < 6; i++) if (FULL[i] === st.point.name) regIdx = i;
    scene(ctx, regIdx >= 0 ? regIdx : sel, -1);
    person(ctx, 16, ridgeY(16) - 2, 12, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 16 + Math.cos(ang) * 200, ey = ridgeY(16) - 30 + Math.sin(ang) * 100;
        if (ex < 30) ex = 30; if (ex > 430) ex = 430;
        if (ey < 44) ey = 44; if (ey > 200) ey = 200;
        beam(ctx, 16, ridgeY(16) - 30, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        textC(ctx, CARD[page._bearing] + '  ' + page._dist + ' 米', 240, 30, 'bold 20px sans-serif', C_HI);
      } else {
        beam(ctx, 16, ridgeY(16) - 30, TOW[regIdx >= 0 ? regIdx : sel][0], TOW[regIdx >= 0 ? regIdx : sel][1] - 58);
        textC(ctx, '已登记 · 测位置看方位', 240, 30, '13px sans-serif', C_MD);
      }
    } else {
      textC(ctx, '尚未登记 · 站到集合点再登记', 240, 30, '13px sans-serif', C_MD);
    }
  } else {
    // record: a flag planted on the wall for every arrival back
    var recs = recordsOf(page);
    scene(ctx, -1, -1);
    textC(ctx, '回到集合点 ' + recs.length + ' 次', 226, 28, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有到达记录', 226, 54, '13px sans-serif', C_DIM);
    // each flag is planted on the tower that arrival belonged to;
    // repeat arrivals at one tower fan out along its battlements
    var perTower = [0, 0, 0, 0, 0, 0];
    for (i = 0; i < Math.min(recs.length, 12); i++) {
      var r = recs[recs.length - 1 - i], ti = -1;
      if (r) for (var k = 0; k < 6; k++) if (FULL[k] === r.item) ti = k;
      if (ti < 0) ti = i % 6;
      var off = perTower[ti]++;
      flag(ctx, TOW[ti][0] - 13 + (off % 3) * 13, TOW[ti][1] - 52, '');
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
