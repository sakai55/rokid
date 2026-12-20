import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook (host prefix before every action key) is ignored
// and never recorded; keydown records, paired keyup always swallowed however
// long held, orphan keyup executes; auto-repeat keydown does not re-execute;
// ledger is module-level so it is shared across pages.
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


// Pingyao old city from above: the rectangular city wall with four corner
// towers frames the frame, the twelve photo points are roof lights inside
// (gates, ticket-office roofs, yamen, temple, old street), a checked point
// lights up. Photo page: the current spot enlarged inside a viewfinder
// frame, its two points as gate lanterns. Record page: wall lights done
// (v1.1.0). Mechanism, content, storage key, error codes unchanged.
var SPOTS = ['古城墙', '日升昌票号', '县衙', '城隍庙', '协同庆票号', '明清街'];
var SUBS = ['南门瓮城', '北门箭楼', '票号正厅', '票号后院', '县衙大堂', '县衙监狱',
  '城隍庙正殿', '城隍庙戏台', '协同庆正厅', '协同庆账房', '明清街牌坊', '明清街老铺'];
// two light points per spot, inside the wall rect x 64..388, y 34..208
var PTS = [[226, 196], [226, 46], [128, 84], [128, 118], [300, 96], [300, 128],
  [356, 72], [356, 106], [128, 162], [128, 190], [226, 104], [226, 140]];
function roof(ctx, cx, cy, w, h, color) {
  // tiled roof from above: trapezoid, ridge line, tile grooves
  poly(ctx, [[cx - w / 2, cy + h / 2], [cx - w * 0.32, cy - h / 2], [cx + w * 0.32, cy - h / 2], [cx + w / 2, cy + h / 2]], 1.8, color, true);
  line(ctx, cx - w * 0.32, cy - h / 2, cx + w * 0.32, cy - h / 2, 2.2, color);
  for (var i = -2; i <= 2; i++) {
    line(ctx, cx + i * w * 0.16, cy - h / 2 + 2, cx + i * w * 0.22, cy + h / 2 - 2, 1, 'rgba(64,255,94,0.35)');
  }
}
function tower(ctx, x, y, color) {
  // corner tower: square base, cross roof ridges, finial
  poly(ctx, [[x - 15, y - 15], [x + 15, y - 15], [x + 15, y + 15], [x - 15, y + 15]], 2, color, true);
  poly(ctx, [[x - 10, y - 10], [x + 10, y - 10], [x + 10, y + 10], [x - 10, y + 10]], 1.4, color, true);
  line(ctx, x - 15, y - 15, x + 15, y + 15, 1.2, 'rgba(64,255,94,0.4)');
  line(ctx, x + 15, y - 15, x - 15, y + 15, 1.2, 'rgba(64,255,94,0.4)');
  disc(ctx, x, y, 3, color);
}
function wallMap(ctx, checks, hotSpot, hotSub) {
  var i;
  // moat shadow outside the wall
  poly(ctx, [[52, 22], [400, 22], [400, 220], [52, 220]], 1.4, 'rgba(64,255,94,0.3)', true);
  // wall body: double line with battlement ticks
  ctx.fillStyle = C_FILL; ctx.fillRect(64, 34, 324, 174);
  poly(ctx, [[64, 34], [388, 34], [388, 208], [64, 208]], 2.6, 'rgba(64,255,94,0.65)', true);
  poly(ctx, [[78, 48], [374, 48], [374, 194], [78, 194]], 1.4, 'rgba(64,255,94,0.4)', true);
  for (i = 0; i < 16; i++) {
    line(ctx, 84 + i * 19, 34, 84 + i * 19, 42, 1.6, 'rgba(64,255,94,0.5)');
    line(ctx, 84 + i * 19, 200, 84 + i * 19, 208, 1.6, 'rgba(64,255,94,0.5)');
  }
  for (i = 0; i < 8; i++) {
    line(ctx, 64, 56 + i * 19, 72, 56 + i * 19, 1.6, 'rgba(64,255,94,0.5)');
    line(ctx, 380, 56 + i * 19, 388, 56 + i * 19, 1.6, 'rgba(64,255,94,0.5)');
  }
  tower(ctx, 64, 34, C_MD); tower(ctx, 388, 34, C_MD);
  tower(ctx, 64, 208, C_MD); tower(ctx, 388, 208, C_MD);
  // gates: south barbican arc below, north arrow tower above
  arc(ctx, 226, 208, 26, 0, Math.PI, 2, C_MD);
  arc(ctx, 226, 208, 17, 0, Math.PI, 1.4, 'rgba(64,255,94,0.5)');
  poly(ctx, [[208, 34], [244, 34], [238, 16], [214, 16]], 1.8, C_MD, true);
  // cross streets and courtyard roofs between the points
  line(ctx, 226, 48, 226, 194, 2, 'rgba(64,255,94,0.35)');
  line(ctx, 78, 121, 374, 121, 2, 'rgba(64,255,94,0.35)');
  roof(ctx, 150, 70, 56, 20, 'rgba(64,255,94,0.45)');
  roof(ctx, 322, 82, 56, 20, 'rgba(64,255,94,0.45)');
  roof(ctx, 150, 176, 56, 20, 'rgba(64,255,94,0.45)');
  roof(ctx, 322, 168, 64, 22, 'rgba(64,255,94,0.45)');
  roof(ctx, 226, 76, 44, 16, 'rgba(64,255,94,0.4)');
  // the twelve roof lights
  for (i = 0; i < 12; i++) {
    var done = !!(checks && checks[String(i)]);
    var hot = Math.floor(i / 2) === hotSpot && (hotSub < 0 || i % 2 === hotSub);
    var x = PTS[i][0], y = PTS[i][1];
    if (hot) { ring(ctx, x, y, 15, 1.8, 'rgba(125,255,158,0.7)'); beam(ctx, 226, 121, x, y); }
    if (done) {
      disc(ctx, x, y, 7, C_HI);
      ring(ctx, x, y, 11, 1.6, 'rgba(125,255,158,0.55)');
      poly(ctx, [[x - 4, y], [x - 1, y + 4], [x + 5, y - 4]], 2, '#06220f');
    } else {
      ring(ctx, x, y, 7, hot ? 2.4 : 1.8, hot ? C_HI : C_DIM);
      disc(ctx, x, y, 2, hot ? C_HI : C_DIM);
    }
  }
  // spot names beside their pair of lights
  var labelAt = [[226, 186], [104, 104], [324, 116], [356, 58], [104, 150], [252, 126]];
  for (i = 0; i < 6; i++) {
    var hotS = i === hotSpot;
    textC(ctx, SPOTS[i], labelAt[i][0], labelAt[i][1], (hotS ? 'bold 14px' : '12px') + ' sans-serif', hotS ? C_HI : C_MD);
  }
}
function doneCount(checks) {
  var n = 0;
  for (var i = 0; i < 12; i++) if (checks && checks[String(i)]) n++;
  return n;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var checks = (st && st.checks) || {};
    wallMap(ctx, checks, page._idx || 0, -1);
    textC(ctx, doneCount(checks) + '/12 已打勾', 318, 20, 'bold 14px sans-serif', C_HI);
  } else if (kind === 'photo') {
    var spot = page._spot || 0, sub = page._sub || 0;
    var marks = page._marks || [];
    var chk = {};
    for (i = 0; i < 12; i++) chk[String(i)] = !!marks[i];
    // enlarged spot inside a viewfinder frame, left
    var fx = 22, fy = 18, fw = 262, fh = 196;
    var corners = [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]];
    for (i = 0; i < 4; i++) {
      line(ctx, corners[i][0], corners[i][1], corners[i][0] + corners[i][2] * 30, corners[i][1], 3, C_MD);
      line(ctx, corners[i][0], corners[i][1], corners[i][0], corners[i][1] + corners[i][3] * 30, 3, C_MD);
    }
    disc(ctx, fx + fw / 2, fy + 62, 3, C_DIM);
    ring(ctx, fx + fw / 2, fy + 62, 14, 1.4, 'rgba(64,255,94,0.4)');
    // building front: double-eaved tiled roof, pillars, plaque
    roof(ctx, fx + fw / 2, fy + 52, 196, 44, C_MD);
    roof(ctx, fx + fw / 2, fy + 92, 232, 40, C_HI);
    for (i = 0; i < 5; i++) {
      var px = fx + 44 + i * 44;
      line(ctx, px, fy + 112, px, fy + 168, 3.4, 'rgba(64,255,94,0.65)');
      disc(ctx, px, fy + 112, 3, C_MD);
    }
    line(ctx, fx + 30, fy + 168, fx + fw - 30, fy + 168, 2.6, C_MD);
    line(ctx, fx + 22, fy + 182, fx + fw - 22, fy + 182, 2, 'rgba(64,255,94,0.5)');
    rr(ctx, fx + fw / 2 - 52, fy + 116, 104, 26, 4);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
    textC(ctx, SPOTS[spot], fx + fw / 2, fy + 134, 'bold 16px sans-serif', C_HI);
    // two sub points as gate lanterns under the eaves
    for (i = 0; i < 2; i++) {
      var lx = fx + 66 + i * 130, ly = fy + 150, hotL = i === sub, doneL = !!marks[spot * 2 + i];
      line(ctx, lx, fy + 112, lx, ly - 14, 1.6, 'rgba(64,255,94,0.55)');
      ctx.strokeStyle = hotL ? C_HI : C_DIM; ctx.lineWidth = hotL ? 2.6 : 2;
      ctx.beginPath(); ctx.arc(lx, ly, 13, 0, Math.PI * 2); ctx.stroke();
      arc(ctx, lx, ly, 8, -Math.PI / 2, Math.PI / 2, 1.2, 'rgba(64,255,94,0.45)');
      arc(ctx, lx, ly, 8, Math.PI / 2, Math.PI * 1.5, 1.2, 'rgba(64,255,94,0.45)');
      if (doneL) disc(ctx, lx, ly, 6, C_HI);
      if (hotL) ring(ctx, lx, ly, 19, 1.5, 'rgba(125,255,158,0.55)');
      textC(ctx, SUBS[spot * 2 + i], lx, ly + 32, (hotL ? 'bold 13px' : '12px') + ' sans-serif', hotL ? C_HI : C_MD);
    }
    // right column: mini wall progress + photo state
    textC(ctx, doneCount(chk) + '/12', 374, 44, 'bold 22px sans-serif', C_HI);
    textC(ctx, '已打勾', 374, 64, '12px sans-serif', C_DIM);
    for (i = 0; i < 12; i++) {
      var gx = 330 + (i % 4) * 30, gy = 88 + Math.floor(i / 4) * 30;
      if (marks[i]) { disc(ctx, gx, gy, 8, C_HI); }
      else ring(ctx, gx, gy, 8, 1.8, (Math.floor(i / 2) === spot && i % 2 === sub) ? C_HI : C_DIM);
    }
    if (page._photo) {
      rr(ctx, 322, 176, 104, 34, 5);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
      textC(ctx, '已拍照', 374, 192, 'bold 14px sans-serif', C_HI);
      textC(ctx, (page._photoBytes || 0) + ' 字节', 374, 206, '11px sans-serif', C_DIM);
    } else {
      textC(ctx, '尚未拍照', 374, 192, 'bold 14px sans-serif', C_MD);
      textC(ctx, '点头拍照核对', 374, 210, '11px sans-serif', C_DIM);
    }
    if (page._notice) textC(ctx, page._notice, 226, 224, '12px sans-serif', C_HI);
  } else {
    // record: wall lights show completion, banner counts finished walks
    var checks2 = (st && st.checks) || {};
    wallMap(ctx, checks2, -1, -1);
    var recs = recordsOf(page);
    textC(ctx, '走完 ' + recs.length + ' 次 · ' + doneCount(checks2) + '/12', 318, 20, 'bold 14px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有走完记录', 130, 224, '12px sans-serif', C_DIM);
    else textC(ctx, String(recs[recs.length - 1].item || ''), 140, 224, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
