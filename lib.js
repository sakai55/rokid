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


// Panda base bamboo grove: six enclosures are six bamboo clusters, the
// twelve photo points are lit nodes on the stalks; checking a point makes
// a panda peek out between the stalks (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['太阳产房', '月亮产房', '1号别墅', '2号别墅', '幼儿园', '成年别墅'];
var FULL = ['太阳产房', '月亮产房', '大熊猫1号别墅', '大熊猫2号别墅', '熊猫幼儿园', '成年大熊猫别墅'];
var ITEMS = ['太阳产房 - 产房外活动场', '太阳产房 - 产房内参观窗', '月亮产房 - 产房外活动场', '月亮产房 - 产房内参观窗', '大熊猫1号别墅 - 别墅外竹林', '大熊猫1号别墅 - 别墅内活动场', '大熊猫2号别墅 - 别墅外竹林', '大熊猫2号别墅 - 别墅内活动场', '熊猫幼儿园 - 幼儿园外草坪', '熊猫幼儿园 - 幼儿园内活动室', '成年大熊猫别墅 - 别墅外活动场', '成年大熊猫别墅 - 别墅内参观窗'];
var CX = [44, 117, 190, 263, 336, 409]; // cluster centres
function leaf(ctx, x, y, len, ang, color) {
  var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  var mx = x + Math.cos(ang) * len * 0.55, my = y + Math.sin(ang) * len * 0.55;
  var nx = -Math.sin(ang) * len * 0.16, ny = Math.cos(ang) * len * 0.16;
  fillPoly(ctx, [[x, y], [mx + nx, my + ny], [ex, ey], [mx - nx, my - ny]], color);
}
function stalk(ctx, x, top, bot, w, color) {
  line(ctx, x, top, x, bot, w, color);
  for (var y = top + 26; y < bot - 6; y += 30) line(ctx, x - w, y, x + w, y, 1.6, color); // nodes
  leaf(ctx, x, top + 8, 30, -0.7, 'rgba(64,255,94,0.4)');
  leaf(ctx, x, top + 20, 26, Math.PI + 0.65, 'rgba(64,255,94,0.32)');
  leaf(ctx, x, top + 44, 22, -0.45, 'rgba(64,255,94,0.26)');
}
function grove(ctx, hotIdx) {
  var i, k;
  // distant stalks, faint, filling the gaps
  for (i = 0; i < 11; i++) stalk(ctx, 14 + i * 43, 30 + (i % 3) * 16, 216, 2, 'rgba(64,255,94,0.16)');
  // ground: grass tufts and a path arc
  fillPoly(ctx, [[0, 226], [0, 212], [150, 204], [320, 208], [452, 202], [452, 226]], C_FILL);
  for (i = 0; i < 16; i++) {
    var gx = 12 + i * 28;
    poly(ctx, [[gx, 220], [gx + 3, 208], [gx + 7, 220]], 1.2, 'rgba(64,255,94,0.4)');
  }
  // six enclosure clusters: three stalks each
  for (i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    var c = hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.55)';
    for (k = -1; k <= 1; k++) stalk(ctx, CX[i] + k * 17, 44 + Math.abs(k) * 18, 214, hot ? 4.4 : 3.4, c);
    if (hot) arc(ctx, CX[i], 210, 34, Math.PI, Math.PI * 2, 1.6, 'rgba(125,255,158,0.55)');
  }
}
// Panda head peeking between stalks; s = head radius.
function pandaHead(ctx, x, y, s, hot) {
  var face = hot ? C_HI : C_MD;
  disc(ctx, x - s * 0.78, y - s * 0.78, s * 0.42, C_FILL2); // ears
  disc(ctx, x + s * 0.78, y - s * 0.78, s * 0.42, C_FILL2);
  ring(ctx, x - s * 0.78, y - s * 0.78, s * 0.42, 2, face);
  ring(ctx, x + s * 0.78, y - s * 0.78, s * 0.42, 2, face);
  disc(ctx, x, y, s, '#000000');
  ring(ctx, x, y, s, hot ? 3 : 2.4, face);
  // eye patches: slanted filled ovals (two overlapping discs each)
  disc(ctx, x - s * 0.42, y - s * 0.16, s * 0.3, face);
  disc(ctx, x - s * 0.3, y - s * 0.3, s * 0.24, face);
  disc(ctx, x + s * 0.42, y - s * 0.16, s * 0.3, face);
  disc(ctx, x + s * 0.3, y - s * 0.3, s * 0.24, face);
  disc(ctx, x - s * 0.38, y - s * 0.2, s * 0.1, '#000000'); // eyes
  disc(ctx, x + s * 0.38, y - s * 0.2, s * 0.1, '#000000');
  fillPoly(ctx, [[x - s * 0.16, y + s * 0.28], [x + s * 0.16, y + s * 0.28], [x, y + s * 0.46]], face); // nose
  arc(ctx, x, y + s * 0.44, s * 0.34, 0.25 * Math.PI, 0.75 * Math.PI, 2, face); // mouth
}
// Seated panda holding a bamboo shoot, for the photo page.
function pandaSit(ctx, x, y, s, hot) {
  var face = hot ? C_HI : C_MD;
  arc(ctx, x, y + s * 1.55, s * 1.25, Math.PI * 0.95, Math.PI * 2.05, 3, face); // body back
  line(ctx, x - s * 1.22, y + s * 1.5, x - s * 0.7, y + s * 2.15, 3, face);
  line(ctx, x + s * 1.22, y + s * 1.5, x + s * 0.7, y + s * 2.15, 3, face);
  arc(ctx, x - s * 0.85, y + s * 2.1, s * 0.42, 0, Math.PI, 3, face); // feet
  arc(ctx, x + s * 0.85, y + s * 2.1, s * 0.42, 0, Math.PI, 3, face);
  pandaHead(ctx, x, y, s, hot);
  // arm reaching to a bamboo shoot held diagonally
  line(ctx, x + s * 0.9, y + s * 1.1, x + s * 1.75, y + s * 1.7, s * 0.34, face);
  line(ctx, x + s * 1.45, y + s * 2.3, x + s * 2.15, y + s * 0.55, 4, 'rgba(125,255,158,0.85)');
  for (var i = 0; i < 4; i++) {
    var t = i / 3, bx = x + s * (1.6 + 0.42 * t), by = y + s * (1.95 - 1.15 * t);
    line(ctx, bx - 5, by, bx + 5, by - 3, 1.8, 'rgba(125,255,158,0.8)');
    leaf(ctx, bx, by, s * 0.62, -0.55 - i * 0.18, 'rgba(64,255,94,0.55)');
  }
}
// The two photo-point nodes of a cluster: upper = first, lower = second.
function nodeXY(i, sub) { return [CX[i] + (sub ? 17 : -17), sub ? 150 : 96]; }
function nodeLight(ctx, x, y, done, cur) {
  if (done) { disc(ctx, x, y, 7, C_HI); ring(ctx, x, y, 12, 1.6, 'rgba(125,255,158,0.6)'); }
  else ring(ctx, x, y, 6, 1.8, C_DIM);
  if (cur) ring(ctx, x, y, 17, 2, C_HI);
}
function checksOf(page) {
  try { var st = page._load(); return (st && st.checks) || {}; } catch (e) { return {}; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, done = 0;
  if (kind === 'index') {
    var idx = page._idx || 0, checks = checksOf(page);
    grove(ctx, idx);
    for (i = 0; i < 12; i++) {
      if (checks[String(i)]) done++;
      var p = nodeXY(Math.floor(i / 2), i % 2);
      nodeLight(ctx, p[0], p[1], !!checks[String(i)], false);
    }
    // a panda peeks from every cluster with a checked point; the chosen
    // cluster's panda is bigger and bright
    for (i = 0; i < 6; i++) {
      if (i !== idx && (checks[String(i * 2)] || checks[String(i * 2 + 1)]))
        pandaHead(ctx, CX[i], 168, 15, false);
    }
    pandaHead(ctx, CX[idx], 160, 21, true);
    for (i = 0; i < 6; i++)
      textC(ctx, NAMES[i], CX[i], 224, (i === idx ? 'bold 13px' : '11px') + ' sans-serif', i === idx ? C_HI : C_MD);
    textC(ctx, FULL[idx] + ' · 竹节亮 ' + done + '/12', 226, 26, 'bold 16px sans-serif', C_HI);
  } else if (kind === 'photo') {
    var spot = page._spot || 0, sub = page._sub || 0, marks = page._marks || [];
    for (i = 0; i < marks.length; i++) if (marks[i]) done++;
    grove(ctx, -1);
    // camera frame corners around the big panda; bright once a photo exists
    var fc = page._photo ? C_HI : C_DIM, fx0 = 58, fy0 = 44, fx1 = 300, fy1 = 208, L0 = 26;
    poly(ctx, [[fx0, fy0 + L0], [fx0, fy0], [fx0 + L0, fy0]], 3, fc);
    poly(ctx, [[fx1 - L0, fy0], [fx1, fy0], [fx1, fy0 + L0]], 3, fc);
    poly(ctx, [[fx1, fy1 - L0], [fx1, fy1], [fx1 - L0, fy1]], 3, fc);
    poly(ctx, [[fx0 + L0, fy1], [fx0, fy1], [fx0, fy1 - L0]], 3, fc);
    pandaSit(ctx, 168, 96, 34, true);
    textC(ctx, page._photo ? ('已拍照 · ' + (page._photoBytes || 0) + ' 字节') : '尚未拍照 · 点头拍照', 179, 224, 'bold 13px sans-serif', page._photo ? C_HI : C_MD);
    // right grove strip: twelve nodes in two columns, checked ones have a
    // mini panda peeking beside them; current point ringed
    for (i = 0; i < 12; i++) {
      var col = i % 2, row = Math.floor(i / 2);
      var nx = 352 + col * 62, ny = 58 + row * 30;
      if (marks[i]) { pandaHead(ctx, nx, ny, 11, false); if (i === spot * 2 + sub) ring(ctx, nx, ny, 19, 2, C_HI); }
      else nodeLight(ctx, nx, ny, false, i === spot * 2 + sub);
    }
    textC(ctx, ITEMS[spot * 2 + sub] + ' · ' + done + '/12', 226, 26, 'bold 15px sans-serif', C_HI);
  } else {
    // record: grove lighting up with checked nodes, one peeking panda per
    // completed walk
    var checks2 = checksOf(page), recs = recordsOf(page);
    grove(ctx, -1);
    for (i = 0; i < 12; i++) {
      if (checks2[String(i)]) done++;
      var q = nodeXY(Math.floor(i / 2), i % 2);
      nodeLight(ctx, q[0], q[1], !!checks2[String(i)], false);
    }
    textC(ctx, '走完 ' + recs.length + ' 次 · 竹节亮 ' + done + '/12', 226, 28, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '还没有走完记录', 226, 56, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      pandaHead(ctx, CX[i], 168, 17, i === Math.min(recs.length, 6) - 1);
      var r = recs[recs.length - 1 - i];
      if (r) textC(ctx, String(r.item || '').split(' - ')[0], CX[i], 224, '10px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
