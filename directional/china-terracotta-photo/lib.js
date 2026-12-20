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
  if (key === 'GlobalHook') return false; // host prefix: explicitly ignored, never ledgered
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

// Terracotta pit in top-down lanes (v1.1.0): the six halls are six vertical
// trenches with rammed-earth walls and cross beams, two warrior silhouettes
// stand in each trench, and the twelve check points are the light dots above
// their topknots -- check one point and that warrior lights up. The photo
// page enlarges the current warrior in its own trench between the side lanes;
// the record page shows how much of the pit is lit. Mechanism, content,
// storage key, error codes and CAMERA permission unchanged from v1.0.0.
var SPOTS = ['一号坑', '二号坑', '三号坑', '铜车马展厅', '文物陈列厅', '百戏俑坑'];
var SPOT_SHORT = ['一号坑', '二号坑', '三号坑', '铜车马', '陈列厅', '百戏俑'];
var ITEM_SHORT = ['俑坑全景', '将军俑', '曲尺形坑', '骑兵俑', '指挥部', '军幕', '一号铜车马', '二号铜车马', '彩绘陶俑', '青铜兵器', '百戏俑', '青铜鼎'];
function checksOf(page) {
  var out = [], i;
  if (page._marks && page._marks.length === 12) {
    for (i = 0; i < 12; i++) out.push(!!page._marks[i]);
    return out;
  }
  var st = null; try { st = page._load(); } catch (e) {}
  var c = (st && st.checks) || {};
  for (i = 0; i < 12; i++) out.push(!!c[String(i)]);
  return out;
}
function doneOf(checks) { var n = 0; for (var i = 0; i < 12; i++) if (checks[i]) n++; return n; }
// Warrior silhouette: topknot, hair, face, scale armour, sleeves, robe
// skirt with pleats, leg wraps, square-toe shoes on a square pedestal.
// state: 0 dim, 1 checked (lit), 2 current, 3 current and checked.
function warrior(ctx, x, base, h, state, bright) {
  var lit = state === 1 || state === 3;
  var cur = state >= 2;
  var c = (cur || bright) ? C_HI : (lit ? C_MD : C_DIM);
  var u = h / 100;
  var w = Math.max(1.3, h * 0.017);
  var i, r, k;
  // light dot above the topknot: the check point itself
  var dotY = base - h - 4 - 3 * u;
  if (lit) {
    disc(ctx, x, base - 90 * u, 18 * u, 'rgba(125,255,158,0.13)');
    disc(ctx, x, dotY, 3.4, C_HI);
    ring(ctx, x, dotY, 6.5, 1.2, 'rgba(125,255,158,0.6)');
  } else {
    ring(ctx, x, dotY, 3, 1.2, cur ? C_HI : C_DIM);
  }
  // square pedestal
  ctx.fillStyle = lit ? C_FILL2 : C_FILL;
  ctx.fillRect(x - 26 * u, base - 5 * u, 52 * u, 5 * u);
  ctx.strokeStyle = c; ctx.lineWidth = w;
  ctx.strokeRect(x - 26 * u, base - 5 * u, 52 * u, 5 * u);
  // legs with wraps and square-toe shoes
  line(ctx, x - 9 * u, base - 30 * u, x - 10 * u, base - 9 * u, w * 1.7, c);
  line(ctx, x + 9 * u, base - 30 * u, x + 10 * u, base - 9 * u, w * 1.7, c);
  for (i = 0; i < 3; i++) {
    var ly = base - (13 + i * 6) * u;
    line(ctx, x - 14 * u, ly, x - 6 * u, ly, w * 0.8, c);
    line(ctx, x + 6 * u, ly, x + 14 * u, ly, w * 0.8, c);
  }
  poly(ctx, [[x - 17 * u, base - 5 * u], [x - 17 * u, base - 10 * u], [x - 4 * u, base - 10 * u], [x - 4 * u, base - 5 * u]], w, c, false);
  poly(ctx, [[x + 4 * u, base - 5 * u], [x + 4 * u, base - 10 * u], [x + 17 * u, base - 10 * u], [x + 17 * u, base - 5 * u]], w, c, false);
  // sleeves hanging at both sides, hands half-closed
  var sleeveL = [[x - 21 * u, base - 80 * u], [x - 13 * u, base - 82 * u], [x - 23 * u, base - 55 * u], [x - 30 * u, base - 57 * u]];
  var sleeveR = [[x + 13 * u, base - 82 * u], [x + 21 * u, base - 80 * u], [x + 30 * u, base - 57 * u], [x + 23 * u, base - 55 * u]];
  fillPoly(ctx, sleeveL, lit ? 'rgba(64,255,94,0.16)' : C_FILL);
  fillPoly(ctx, sleeveR, lit ? 'rgba(64,255,94,0.16)' : C_FILL);
  poly(ctx, sleeveL, w, c, true);
  poly(ctx, sleeveR, w, c, true);
  ring(ctx, x - 27 * u, base - 51 * u, 3.6 * u, w, c);
  ring(ctx, x + 27 * u, base - 51 * u, 3.6 * u, w, c);
  // robe skirt with pleats
  var skirt = [[x - 15 * u, base - 58 * u], [x + 15 * u, base - 58 * u], [x + 20 * u, base - 30 * u], [x - 20 * u, base - 30 * u]];
  fillPoly(ctx, skirt, lit ? 'rgba(64,255,94,0.20)' : C_FILL);
  poly(ctx, skirt, w, c, true);
  for (i = -1; i <= 1; i++) line(ctx, x + i * 8 * u, base - 57 * u, x + i * 11 * u, base - 31 * u, w * 0.8, c);
  // scale armour torso
  var torso = [[x - 22 * u, base - 82 * u], [x + 22 * u, base - 82 * u], [x + 16 * u, base - 58 * u], [x - 16 * u, base - 58 * u]];
  fillPoly(ctx, torso, lit ? 'rgba(64,255,94,0.28)' : C_FILL2);
  poly(ctx, torso, w, c, true);
  poly(ctx, [[x - 8 * u, base - 82 * u], [x, base - 74 * u], [x + 8 * u, base - 82 * u]], w, c, false);
  arc(ctx, x - 20 * u, base - 80 * u, 5 * u, Math.PI * 0.9, Math.PI * 1.9, w, c);
  arc(ctx, x + 20 * u, base - 80 * u, 5 * u, Math.PI * 1.1, Math.PI * 2.1, w, c);
  if (h >= 44) {
    for (r = 0; r < 3; r++) {
      var sy = base - (71 - r * 6) * u;
      var spread = 13 - r * 1.5;
      for (k = -2; k <= 2; k++) arc(ctx, x + k * (spread / 2) * u, sy, 3.1 * u, 0, Math.PI, w * 0.75, c);
    }
  }
  line(ctx, x - 16 * u, base - 58 * u, x + 16 * u, base - 58 * u, w * 1.8, c);
  ctx.strokeStyle = c; ctx.lineWidth = w;
  ctx.strokeRect(x - 3 * u, base - 60 * u, 6 * u, 4 * u);
  // neck, head, hair and topknot
  line(ctx, x - 4 * u, base - 82 * u, x - 4 * u, base - 86 * u, w, c);
  line(ctx, x + 4 * u, base - 82 * u, x + 4 * u, base - 86 * u, w, c);
  disc(ctx, x, base - 90.5 * u, 8.5 * u, lit ? 'rgba(125,255,158,0.22)' : C_FILL);
  ring(ctx, x, base - 90.5 * u, 8.5 * u, w, c);
  arc(ctx, x, base - 90.5 * u, 8.5 * u, Math.PI * 1.02, Math.PI * 1.98, w * 1.9, c);
  arc(ctx, x - 8.5 * u, base - 90 * u, 2.2 * u, Math.PI * 0.5, Math.PI * 1.5, w * 0.8, c);
  arc(ctx, x + 8.5 * u, base - 90 * u, 2.2 * u, Math.PI * 1.5, Math.PI * 2.5, w * 0.8, c);
  disc(ctx, x + 7 * u, base - 98 * u, 3.4 * u, lit || cur ? C_MD : C_DIM);
  ring(ctx, x + 7 * u, base - 98 * u, 3.4 * u, w * 0.9, c);
  line(ctx, x + 3 * u, base - 96 * u, x + 5 * u, base - 97 * u, w, c);
  if (h >= 64) {
    line(ctx, x - 5.5 * u, base - 92.5 * u, x - 1.5 * u, base - 92.5 * u, w * 0.9, c);
    line(ctx, x + 1.5 * u, base - 92.5 * u, x + 5.5 * u, base - 92.5 * u, w * 0.9, c);
    disc(ctx, x - 3.5 * u, base - 90.5 * u, Math.max(1, 0.9 * u), c);
    disc(ctx, x + 3.5 * u, base - 90.5 * u, Math.max(1, 0.9 * u), c);
    line(ctx, x, base - 90 * u, x - 1 * u, base - 87.5 * u, w * 0.8, c);
    arc(ctx, x - 2.6 * u, base - 86.5 * u, 2.6 * u, Math.PI * 0.15, Math.PI * 0.95, w * 0.9, c);
    arc(ctx, x + 2.6 * u, base - 86.5 * u, 2.6 * u, Math.PI * 0.05, Math.PI * 0.85, w * 0.9, c);
    line(ctx, x - 2 * u, base - 84.8 * u, x + 2 * u, base - 84.8 * u, w * 0.9, c);
  } else if (h >= 44) {
    disc(ctx, x - 3.5 * u, base - 90.5 * u, 1, c);
    disc(ctx, x + 3.5 * u, base - 90.5 * u, 1, c);
  }
  // current warrior gets viewfinder-style corner brackets
  if (cur && h <= 100) {
    var bx = 34 * u, by0 = base - h - 10 * u, by1 = base + 3 * u, bl = 9 * u;
    poly(ctx, [[x - bx, by0 + bl], [x - bx, by0], [x - bx + bl, by0]], 1.8, C_HI, false);
    poly(ctx, [[x + bx - bl, by0], [x + bx, by0], [x + bx, by0 + bl]], 1.8, C_HI, false);
    poly(ctx, [[x - bx, by1 - bl], [x - bx, by1], [x - bx + bl, by1]], 1.8, C_HI, false);
    poly(ctx, [[x + bx - bl, by1], [x + bx, by1], [x + bx, by1 - bl]], 1.8, C_HI, false);
  }
}
function hwAt(top, bottom, hwT, hwB, y) { return hwT + (hwB - hwT) * (y - top) / (bottom - top); }
// One trench seen from above: trapezoid floor, double rammed-earth walls
// with strata ticks, wooden cross beams pegged across.
function lane(ctx, cx, top, bottom, hwT, hwB, hot) {
  var i;
  fillPoly(ctx, [[cx - hwT, top], [cx + hwT, top], [cx + hwB, bottom], [cx - hwB, bottom]], hot ? C_FILL2 : C_FILL);
  if (hot) fillPoly(ctx, [[cx, top], [cx + hwB, bottom], [cx - hwB, bottom]], 'rgba(125,255,158,0.07)');
  var wall = hot ? C_HI : C_DIM;
  var ww = hot ? 2.4 : 1.6;
  line(ctx, cx - hwT, top, cx - hwB, bottom, ww, wall);
  line(ctx, cx + hwT, top, cx + hwB, bottom, ww, wall);
  line(ctx, cx - hwT + 5, top, cx - hwB + 5, bottom, 1.1, 'rgba(64,255,94,0.35)');
  line(ctx, cx + hwT - 5, top, cx + hwB - 5, bottom, 1.1, 'rgba(64,255,94,0.35)');
  line(ctx, cx - hwT, top, cx + hwT, top, ww, wall);
  line(ctx, cx - hwB, bottom, cx + hwB, bottom, ww, wall);
  for (i = 1; i <= 5; i++) {
    var y = top + (bottom - top) * i / 6;
    var hw = hwAt(top, bottom, hwT, hwB, y);
    line(ctx, cx - hw - 6, y, cx - hw - 1, y, 1.1, 'rgba(64,255,94,0.4)');
    line(ctx, cx + hw + 1, y, cx + hw + 6, y, 1.1, 'rgba(64,255,94,0.4)');
  }
  var beams = [top + (bottom - top) * 0.3, top + (bottom - top) * 0.52, bottom - 3];
  for (i = 0; i < beams.length; i++) {
    var by = beams[i];
    var bhw = hwAt(top, bottom, hwT, hwB, by);
    line(ctx, cx - bhw, by, cx + bhw, by, 3.4, hot ? 'rgba(125,255,158,0.55)' : 'rgba(64,255,94,0.4)');
    disc(ctx, cx - bhw + 3, by, 1.8, wall);
    disc(ctx, cx + bhw - 3, by, 1.8, wall);
    line(ctx, cx - bhw * 0.4, by - 1, cx - bhw * 0.15, by - 1, 1, 'rgba(125,255,158,0.5)');
    line(ctx, cx + bhw * 0.15, by + 1, cx + bhw * 0.4, by + 1, 1, 'rgba(125,255,158,0.5)');
  }
}
function ground(ctx, top, bottom) {
  ctx.fillStyle = 'rgba(64,255,94,0.04)';
  ctx.fillRect(4, top - 4, 444, bottom - top + 8);
  for (var i = 0; i < 70; i++) {
    var x = 10 + (i * 67) % 432;
    var y = top + (i * 37) % Math.max(1, bottom - top);
    line(ctx, x, y, x + 6, y, 1, 'rgba(64,255,94,0.16)');
  }
}
// Six trenches with their twelve warriors; names under the trenches.
function lanesScene(ctx, checks, hotSpot, currentItem, top, bottom, centers, hwT, hwB, names, nameSize) {
  var h = (bottom - top) * 0.35;
  var upperBase = top + (bottom - top) * 0.45;
  var lowerBase = bottom - 4;
  var i, j;
  for (i = 0; i < 6; i++) lane(ctx, centers[i], top, bottom, hwT, hwB, i === hotSpot);
  for (i = 0; i < 6; i++) {
    for (j = 0; j < 2; j++) {
      var idx = i * 2 + j;
      var state = (idx === currentItem ? 2 : 0) + (checks[idx] ? 1 : 0);
      warrior(ctx, centers[i], j === 0 ? upperBase : lowerBase, h, state, i === hotSpot);
    }
    var hot = i === hotSpot;
    textC(ctx, names[i], centers[i], bottom + 15, (hot ? 'bold ' : '') + nameSize + 'px sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  if (page._drawing) return;
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  page._drawing = true;
  try {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
    var checks = checksOf(page);
    var done = doneOf(checks);
    if (kind === 'index') {
      var idx = page._idx || 0;
      text(ctx, '俯视坑道', 8, 18, '11px sans-serif', C_DIM);
      text(ctx, '6 厅 · 12 处', 452 - textW('6 厅 · 12 处', 11) - 8, 18, '11px sans-serif', C_DIM);
      textC(ctx, SPOTS[idx] + ' · 已核对 ' + done + '/12', 226, 19, 'bold 16px sans-serif', C_HI);
      // the two check points of the chosen hall, lit ones bright
      var a = ITEM_SHORT[idx * 2], b = ITEM_SHORT[idx * 2 + 1];
      var totalW = textW(a, 12) + textW(' · ', 12) + textW(b, 12);
      var sx = 226 - totalW / 2;
      text(ctx, a, sx, 34, '12px sans-serif', checks[idx * 2] ? C_HI : C_DIM);
      text(ctx, ' · ', sx + textW(a, 12), 34, '12px sans-serif', C_DIM);
      text(ctx, b, sx + textW(a, 12) + textW(' · ', 12), 34, '12px sans-serif', checks[idx * 2 + 1] ? C_HI : C_DIM);
      ground(ctx, 42, 196);
      lanesScene(ctx, checks, idx, -1, 42, 196, [43, 116, 189, 262, 335, 408], 25, 32, SPOTS, 11);
      textC(ctx, '核对一处，一俑亮起', 226, 222, '11px sans-serif', C_DIM);
    } else if (kind === 'photo') {
      var spot = (typeof page._spot === 'number') ? page._spot : 0;
      var sub = page._sub || 0;
      var cur = spot * 2 + sub;
      text(ctx, '已核对 ' + done + '/12', 8, 18, '11px sans-serif', C_DIM);
      textC(ctx, SPOTS[spot] + ' · ' + ITEM_SHORT[cur], 226, 19, 'bold 16px sans-serif', C_HI);
      ground(ctx, 44, 192);
      // side trenches: three halls each side, checked warriors stay lit
      lanesScene(ctx, checks, spot, cur, 44, 192, [30, 76, 122, 330, 376, 422], 17, 21, SPOT_SHORT, 10);
      // the current warrior enlarged in its own trench, centre stage
      var cx = 226, top = 40, bottom = 196;
      fillPoly(ctx, [[cx - 60, top], [cx + 60, top], [cx + 74, bottom], [cx - 74, bottom]], C_FILL);
      line(ctx, cx - 60, top, cx - 74, bottom, 2.2, 'rgba(125,255,158,0.65)');
      line(ctx, cx + 60, top, cx + 74, bottom, 2.2, 'rgba(125,255,158,0.65)');
      line(ctx, cx - 54, top, cx - 67, bottom, 1.1, 'rgba(64,255,94,0.35)');
      line(ctx, cx + 54, top, cx + 67, bottom, 1.1, 'rgba(64,255,94,0.35)');
      var beamYs = [66, 118, 168];
      for (var i = 0; i < beamYs.length; i++) {
        var bhw = hwAt(top, bottom, 60, 74, beamYs[i]);
        line(ctx, cx - bhw, beamYs[i], cx + bhw, beamYs[i], 3.4, 'rgba(64,255,94,0.35)');
        disc(ctx, cx - bhw + 4, beamYs[i], 2, C_DIM);
        disc(ctx, cx + bhw - 4, beamYs[i], 2, C_DIM);
      }
      warrior(ctx, cx, 202, 158, checks[cur] ? 3 : 2, true);
      // viewfinder brackets: bright once the photo exists
      var vc = page._photo ? C_HI : C_DIM;
      var vx0 = 158, vx1 = 294, vy0 = 32, vy1 = 210, vl = 20;
      poly(ctx, [[vx0, vy0 + vl], [vx0, vy0], [vx0 + vl, vy0]], 2.2, vc, false);
      poly(ctx, [[vx1 - vl, vy0], [vx1, vy0], [vx1, vy0 + vl]], 2.2, vc, false);
      poly(ctx, [[vx0, vy1 - vl], [vx0, vy1], [vx0 + vl, vy1]], 2.2, vc, false);
      poly(ctx, [[vx1 - vl, vy1], [vx1, vy1], [vx1, vy1 - vl]], 2.2, vc, false);
      var foot = page._notice || ((page._photo ? '已拍照 · ' + (page._photoBytes || 0) + ' 字节' : '尚未拍照') + ' · ' + (checks[cur] ? '这一处已核对' : '这一处未核对'));
      textC(ctx, foot, 226, 222, '12px sans-serif', page._notice ? C_HI : C_MD);
    } else {
      // record: how much of the pit is lit, plus completed walks
      var recs = recordsOf(page);
      textC(ctx, '坑道点亮 ' + done + '/12 · 走完 ' + recs.length + ' 次', 226, 19, 'bold 16px sans-serif', C_HI);
      line(ctx, 76, 28, 376, 28, 3, 'rgba(64,255,94,0.3)');
      if (done > 0) {
        line(ctx, 76, 28, 76 + 300 * done / 12, 28, 3.4, C_MD);
        disc(ctx, 76 + 300 * done / 12, 28, 4, C_HI);
        ring(ctx, 76 + 300 * done / 12, 28, 7, 1.2, 'rgba(125,255,158,0.6)');
      }
      ground(ctx, 40, 192);
      lanesScene(ctx, checks, -1, -1, 40, 192, [43, 116, 189, 262, 335, 408], 25, 32, SPOTS, 11);
      if (done === 12) textC(ctx, '十二处全亮', 226, 222, 'bold 12px sans-serif', C_HI);
      else if (recs.length) textC(ctx, '最近走完：' + String(recs[recs.length - 1].item || ''), 226, 222, '11px sans-serif', C_DIM);
      else textC(ctx, '还没有走完记录', 226, 222, '11px sans-serif', C_DIM);
    }
    errStamp(ctx, page);
    labels(ctx, page, list);
    if (ctx.flush) ctx.flush();
  } catch (e) {}
  page._drawing = false;
}
