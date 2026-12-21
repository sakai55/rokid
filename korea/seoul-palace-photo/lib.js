import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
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

// Geunjeongjeon terrace scene: the wide stone woldae carries two rows of
// pumgyeseok rank stones; the twelve photo spots are those stones, and a
// checked spot lights its stone lantern. The check page frames the current
// stone in a viewfinder under the hall roofline; the record page shows how
// complete the terrace paving and lanterns are (v1.1.0). Mechanism,
// content, storage key, error codes unchanged from v1.0.0.
var ZONES = ['광화문', '근정전', '경회루', '자경전', '향원정', '고궁박물관'];
var ITEMS = ['광화문 정문', '광화문 해치상', '근정전 정전', '근정전 월대', '경회루 누각', '경회루 연못', '자경전 침전', '자경전 정원', '향원정 정자', '향원정 연못', '고궁박물관 전시실', '고궁박물관 정원'];
var COLX = [56, 124, 192, 260, 328, 400];
function roof(ctx, cx, y, w, c, lw) {
  // curved tiled roof: upswept eaves, ridge line, tile ribs
  ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, y - 12);
  ctx.quadraticCurveTo(cx - w * 0.28, y + 4, cx, y + 2);
  ctx.quadraticCurveTo(cx + w * 0.28, y + 4, cx + w / 2, y - 12);
  ctx.stroke();
  line(ctx, cx - w * 0.34, y - 16, cx + w * 0.34, y - 16, lw, c);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.34, y - 16);
  ctx.quadraticCurveTo(cx - w * 0.42, y - 4, cx - w / 2, y - 12);
  ctx.moveTo(cx + w * 0.34, y - 16);
  ctx.quadraticCurveTo(cx + w * 0.42, y - 4, cx + w / 2, y - 12);
  ctx.stroke();
  for (var i = -3; i <= 3; i++) {
    if (!i) continue;
    line(ctx, cx + i * w * 0.09, y - 14, cx + i * w * 0.13, y + 1, 1.1, 'rgba(64,255,94,0.4)');
  }
  disc(ctx, cx - w * 0.34, y - 19, 2.6, c); disc(ctx, cx + w * 0.34, y - 19, 2.6, c);
}
function hall(ctx) {
  var i;
  // Geunjeongjeon: double-tier roof, bracket band, pillars, stone base
  roof(ctx, 226, 34, 250, C_MD, 2.8);
  poly(ctx, [[150, 52], [302, 52], [302, 62], [150, 62]], 1.6, 'rgba(64,255,94,0.5)', true);
  roof(ctx, 226, 84, 330, C_MD, 3);
  for (i = 0; i < 7; i++) {
    var x = 96 + i * 43;
    line(ctx, x, 90, x, 118, 3.4, 'rgba(64,255,94,0.65)');
    poly(ctx, [[x - 7, 90], [x + 7, 90], [x + 5, 82], [x - 5, 82]], 1.4, 'rgba(64,255,94,0.5)', true);
  }
  line(ctx, 82, 118, 370, 118, 2.4, C_DIM);
  // side wings and pine silhouettes
  roof(ctx, 44, 96, 84, 'rgba(64,255,94,0.45)', 2);
  roof(ctx, 410, 96, 84, 'rgba(64,255,94,0.45)', 2);
  ring(ctx, 30, 128, 14, 1.6, 'rgba(64,255,94,0.4)'); line(ctx, 30, 142, 30, 158, 2.4, 'rgba(64,255,94,0.45)');
  ring(ctx, 424, 128, 14, 1.6, 'rgba(64,255,94,0.4)'); line(ctx, 424, 142, 424, 158, 2.4, 'rgba(64,255,94,0.45)');
}
function terrace(ctx, fillFrac) {
  var i;
  // woldae: two broad stone steps with paving joints; fill shows completeness
  fillPoly(ctx, [[36, 196], [416, 196], [436, 218], [16, 218]], C_FILL);
  poly(ctx, [[36, 196], [416, 196], [436, 218], [16, 218]], 2.2, C_MD, true);
  poly(ctx, [[56, 176], [396, 176], [416, 196], [36, 196]], 2, 'rgba(64,255,94,0.6)', true);
  for (i = 0; i <= 10; i++) {
    var x = 56 + i * 34;
    line(ctx, x, 176, x - 6, 196, 1.2, C_FAINT);
    line(ctx, x - 6, 196, x - 12, 218, 1.2, C_FAINT);
  }
  line(ctx, 16, 218, 436, 218, 2.4, C_MD);
  if (fillFrac > 0) {
    var w = 400 * Math.min(1, fillFrac);
    fillPoly(ctx, [[26, 207], [26 + w, 207], [22 + w, 217], [22, 217]], 'rgba(64,255,94,0.35)');
  }
  // centre stairway notch
  poly(ctx, [[206, 218], [206, 204], [246, 204], [246, 218]], 1.8, C_DIM);
  line(ctx, 206, 211, 246, 211, 1.4, C_DIM);
}
function rankStone(ctx, x, base, s, c, hot) {
  // pumgyeseok: tapered post with rounded cap on a square base
  var w = hot ? 2.8 : 2.1;
  fillPoly(ctx, [[x - 7 * s, base], [x - 5 * s, base - 30 * s], [x + 5 * s, base - 30 * s], [x + 7 * s, base]], hot ? C_FILL2 : C_FILL);
  poly(ctx, [[x - 7 * s, base], [x - 5 * s, base - 30 * s], [x + 5 * s, base - 30 * s], [x + 7 * s, base]], w, c, true);
  arc(ctx, x, base - 30 * s, 5 * s, Math.PI, Math.PI * 2, w, c);
  line(ctx, x - 4 * s, base - 20 * s, x + 4 * s, base - 20 * s, 1.4, c);
  poly(ctx, [[x - 11 * s, base], [x + 11 * s, base], [x + 11 * s, base + 5 * s], [x - 11 * s, base + 5 * s]], w, c, true);
  if (hot) ring(ctx, x, base - 18 * s, 17 * s, 1.4, 'rgba(125,255,158,0.55)');
}
function lantern(ctx, x, base, lit) {
  // stone lantern beside a checked stone: cap, light box, post, base
  var c = lit ? C_HI : C_FAINT;
  poly(ctx, [[x - 8, base - 26], [x, base - 34], [x + 8, base - 26]], 1.8, c, true);
  poly(ctx, [[x - 5, base - 26], [x + 5, base - 26], [x + 5, base - 16], [x - 5, base - 16]], 1.8, c, true);
  if (lit) { disc(ctx, x, base - 21, 3.2, C_HI); ring(ctx, x, base - 21, 8, 1.2, 'rgba(125,255,158,0.5)'); }
  line(ctx, x, base - 16, x, base - 4, 2.4, c);
  poly(ctx, [[x - 6, base], [x + 6, base], [x + 6, base - 4], [x - 6, base - 4]], 1.6, c, true);
}
function checksOf(page) {
  try { var st = page._load(); return (st && st.checks) || {}; } catch (e) { return {}; }
}
function stoneRows(ctx, page, hotGlobal, selZone) {
  var checks = checksOf(page), i;
  for (i = 0; i < 6; i++) {
    var back = i * 2, front = i * 2 + 1;
    var zoneHot = selZone === i;
    rankStone(ctx, COLX[i], 171, 0.82, hotGlobal === back ? C_HI : (zoneHot ? C_MD : C_DIM), hotGlobal === back);
    lantern(ctx, COLX[i] + 20, 173, !!checks[String(back)]);
    rankStone(ctx, COLX[i], 196, 1, hotGlobal === front ? C_HI : (zoneHot ? C_MD : C_DIM), hotGlobal === front);
    lantern(ctx, COLX[i] + 22, 198, !!checks[String(front)]);
    fillPoly(ctx, [[COLX[i] - 34, 212], [COLX[i] + 34, 212], [COLX[i] + 34, 228], [COLX[i] - 34, 228]], '#000000');
    textC(ctx, ZONES[i], COLX[i], 224, (zoneHot ? 'bold 11px' : '10px') + ' sans-serif', zoneHot ? C_HI : C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, checks = checksOf(page), done = 0;
  for (i = 0; i < 12; i++) if (checks[String(i)]) done++;
  if (kind === 'index') {
    hall(ctx); terrace(ctx, done / 12);
    stoneRows(ctx, page, -1, page._idx || 0);
    beam(ctx, 226, 222, COLX[page._idx || 0], 150);
    text(ctx, ZONES[page._idx || 0] + ' · 체크 ' + done + '/12', 8, 20, 'bold 13px sans-serif', C_HI);
  } else if (kind === 'check') {
    var half = page._half || 0, idx = page._idx || 0, g = half * 6 + idx;
    var col = Math.floor(g / 2), front = g % 2;
    // viewfinder frame with corner brackets aimed at the current stone
    var fx = 66, fy = 26, fw = 320, fh = 168, cl = 30;
    [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(function (cn) {
      line(ctx, cn[0], cn[1], cn[0] + cn[2] * cl, cn[1], 3.4, C_HI);
      line(ctx, cn[0], cn[1], cn[0], cn[1] + cn[3] * cl, 3.4, C_HI);
    });
    if (page._photo) poly(ctx, [[fx + 8, fy + 8], [fx + fw - 8, fy + 8], [fx + fw - 8, fy + fh - 8], [fx + 8, fy + fh - 8]], 1.4, 'rgba(125,255,158,0.6)', true);
    // hall roofline inside the frame, current stone large at centre
    roof(ctx, 226, 76, 270, 'rgba(64,255,94,0.65)', 2.6);
    line(ctx, 110, 96, 342, 96, 2, C_DIM);
    for (i = 0; i < 5; i++) line(ctx, 138 + i * 44, 82, 138 + i * 44, 96, 2.6, 'rgba(64,255,94,0.5)');
    rankStone(ctx, 226, 182, 1.9, C_HI, true);
    lantern(ctx, 272, 184, !!(page._marks && page._marks[g]));
    // the other stones of this half, small along the frame floor
    for (i = 0; i < 6; i++) {
      var gg = half * 6 + i;
      rankStone(ctx, 96 + i * 52, 190, 0.55, i === idx ? C_HI : C_DIM, false);
      if (page._marks && page._marks[gg]) disc(ctx, 96 + i * 52 + 12, 166, 3, C_HI);
    }
    textC(ctx, ITEMS[g], 226, 20, 'bold 16px sans-serif', C_HI);
    textC(ctx, (page._photo ? '사진 보관 중' : '사진 없음') + ' · 체크 ' + done + '/12 · ' + (half + 1) + '/2쪽', 226, 216, '12px sans-serif', C_MD);
  } else {
    hall(ctx); terrace(ctx, done / 12);
    stoneRows(ctx, page, -1, -1);
    var recs = recordsOf(page);
    text(ctx, '월대 완성도 ' + done + '/12 · 정산 ' + recs.length + '건', 8, 20, 'bold 13px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '아직 정산 기록이 없습니다', 226, 128, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
