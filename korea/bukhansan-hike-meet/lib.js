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


// Bukhansan ridge section: the granite ridge of Insubong crosses the frame,
// the six meeting points are flags planted along the ridge line, and a beam
// of light runs from the chosen flag. Guide page: bearing beam + distance
// rings from the hiker. Record page: one planted flag per arrival (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['백운대', '인수봉', '만경대', '대성문', '북한산성', '우이동'];
var CARD = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
// flag bases sit on the ridge crest, left (high peak) to right (trailhead)
var FLAG = [[52, 128], [126, 96], [198, 118], [268, 146], [338, 164], [406, 188]];
function pine(ctx, x, y, s, color) {
  line(ctx, x, y, x + s * 0.12, y - s * 0.7, 2, color);
  arc(ctx, x - s * 0.34, y - s * 0.78, s * 0.42, Math.PI * 1.05, Math.PI * 1.95, 2, color);
  arc(ctx, x + s * 0.3, y - s * 0.95, s * 0.46, Math.PI * 1.05, Math.PI * 1.95, 2, color);
  arc(ctx, x, y - s * 1.18, s * 0.4, Math.PI * 1.05, Math.PI * 1.95, 2, color);
}
function ridge(ctx) {
  var i;
  // distant peaks behind, left and right
  poly(ctx, [[0, 118], [44, 58], [88, 102], [132, 44], [182, 92]], 1.6, 'rgba(64,255,94,0.32)');
  poly(ctx, [[308, 92], [362, 40], [414, 84], [452, 52]], 1.6, 'rgba(64,255,94,0.28)');
  // Insubong granite dome rising behind the crest, centre
  ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(88, 150);
  ctx.bezierCurveTo(104, 74, 150, 40, 196, 42);
  ctx.bezierCurveTo(242, 44, 272, 92, 282, 150); ctx.stroke();
  // granite slab cracks running down the dome
  for (i = 0; i < 5; i++) {
    var x = 122 + i * 32;
    poly(ctx, [[x, 58 + Math.abs(i - 2) * 10], [x - 8, 96], [x + 4, 140]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.3)');
  }
  arc(ctx, 196, 96, 58, Math.PI * 1.12, Math.PI * 1.88, 1.2, 'rgba(64,255,94,0.3)');
  arc(ctx, 196, 112, 74, Math.PI * 1.12, Math.PI * 1.88, 1.2, C_FAINT);
  // the ridge body itself, crest through the flag bases
  fillPoly(ctx, [[0, 226], [0, 160], [52, 128], [126, 96], [198, 118], [268, 146], [338, 164], [406, 188], [452, 198], [452, 226]], C_FILL);
  poly(ctx, [[0, 160], [52, 128], [126, 96], [198, 118], [268, 146], [338, 164], [406, 188], [452, 198]], 2.4, 'rgba(64,255,94,0.6)');
  // rock strata under the crest and a fortress-wall stretch on the right
  for (i = 0; i < 8; i++) {
    var sx = 30 + i * 54, sy = 168 + (i > 4 ? (i - 4) * 9 : -i * 3);
    poly(ctx, [[sx, 226], [sx + 10, sy + 26], [sx - 2, sy]], 1.2, i % 2 ? C_FAINT : 'rgba(64,255,94,0.28)');
  }
  for (i = 0; i < 6; i++) line(ctx, 316 + i * 20, 204 - i * 2, 316 + i * 20, 220 - i * 2, 1.4, 'rgba(64,255,94,0.4)');
  line(ctx, 308, 204, 432, 194, 1.6, 'rgba(64,255,94,0.4)');
  line(ctx, 308, 220, 432, 210, 1.6, 'rgba(64,255,94,0.4)');
  pine(ctx, 30, 196, 26, 'rgba(64,255,94,0.55)');
  pine(ctx, 428, 220, 22, 'rgba(64,255,94,0.5)');
  pine(ctx, 238, 210, 18, 'rgba(64,255,94,0.4)');
  // cloud band drifting under the high crest
  wave(ctx, 206, 0, 240, 'rgba(64,255,94,0.22)', 1.6, 4);
}
function flagAt(ctx, x, y, hot, planted) {
  var c = hot ? C_HI : (planted ? C_MD : C_DIM);
  var h = hot ? 44 : 34;
  line(ctx, x, y, x, y - h, hot ? 2.8 : 2.2, c);
  disc(ctx, x, y - h - 2, hot ? 3.4 : 2.6, c);
  // pennant streaming right, two wave edges meeting at the tip
  var w = hot ? 30 : 23;
  ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 2; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - h);
  ctx.quadraticCurveTo(x + w * 0.55, y - h - 5, x + w, y - h + 4);
  ctx.quadraticCurveTo(x + w * 0.55, y - h + 11, x, y - h + 13);
  ctx.closePath();
  if (hot || planted) { ctx.fillStyle = hot ? 'rgba(125,255,158,0.3)' : C_FILL2; ctx.fill(); }
  ctx.stroke();
  if (hot) ring(ctx, x, y - h + 4, 24, 1.5, 'rgba(125,255,158,0.5)');
}
function flags(ctx, hotIdx, plantedIdx) {
  for (var i = 0; i < 6; i++) {
    var hot = i === hotIdx;
    flagAt(ctx, FLAG[i][0], FLAG[i][1], hot, i === plantedIdx);
    textC(ctx, NAMES[i], FLAG[i][0] + 8, FLAG[i][1] + 20, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    ridge(ctx);
    var idx = page._idx || 0;
    flags(ctx, idx, st && st.point ? NAMES.indexOf(st.point.name) : -1);
    // light runs from the hiker on the trail up to the chosen flag
    beam(ctx, 26, 186, FLAG[idx][0], FLAG[idx][1] - 40);
    person(ctx, 26, 218, 13, C_MD);
    text(ctx, '인수봉 능선', 8, 26, '12px sans-serif', C_DIM);
    textC(ctx, NAMES[idx], 372, 34, 'bold 20px sans-serif', C_HI);
  } else if (kind === 'guide') {
    ridge(ctx);
    var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
    flags(ctx, sel, st && st.point ? NAMES.indexOf(st.point.name) : -1);
    // distance rings around the hiker at the trailhead
    for (i = 1; i <= 3; i++) arc(ctx, 40, 214, i * 34, -Math.PI * 0.62, -Math.PI * 0.08, 1.2, 'rgba(64,255,94,0.3)');
    person(ctx, 40, 218, 13, C_MD);
    if (st && st.point) {
      if (page._bearing !== null && page._bearing !== undefined) {
        var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
        var ex = 40 + Math.cos(ang) * 200, ey = 196 + Math.sin(ang) * 104;
        beam(ctx, 40, 196, ex, ey);
        disc(ctx, ex, ey, 5, C_HI);
        ring(ctx, ex, ey, 11, 1.6, 'rgba(125,255,158,0.6)');
        textC(ctx, CARD[page._bearing] + '  ' + page._dist + ' m', 300, 34, 'bold 20px sans-serif', C_HI);
        textC(ctx, st.point.name, 300, 56, '13px sans-serif', C_MD);
      } else {
        beam(ctx, 40, 196, FLAG[sel][0], FLAG[sel][1] - 40);
        textC(ctx, '등록됨 · 위치를 재세요', 300, 34, '14px sans-serif', C_MD);
        textC(ctx, st.point.name, 300, 56, '13px sans-serif', C_DIM);
      }
    } else {
      textC(ctx, '아직 등록 안 됨', 300, 34, 'bold 15px sans-serif', C_MD);
      textC(ctx, '만남 장소에 서서 등록하세요', 300, 56, '12px sans-serif', C_DIM);
    }
  } else {
    // record: flags planted along the foreground trail, one per arrival
    ridge(ctx);
    flags(ctx, -1, st && st.point ? NAMES.indexOf(st.point.name) : -1);
    var recs = recordsOf(page);
    textC(ctx, '도착 기록 ' + recs.length, 226, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, '아직 도착 기록이 없습니다', 226, 60, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 8); i++) {
      var fx = 44 + i * 52;
      flagAt(ctx, fx, 222, false, true);
      text(ctx, String(recs[i].item || ''), fx + 15, 216, '10px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
