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

// 광장시장 안내 v1.1.0: 시장 십자 골목의 평면도가 곧 화면이다. 여섯
// 가게는 골목을 따라 늘어선 물건 그 자체(녹두전 판, 김밥 말이, 떡볶이
// 냄비, 순대 꼬치, 비빔밥 그릇, 한복 원단 말이)이고, 고른 가게가
// 커지며 빛난다. 확인 화면에서는 확인 항목마다 도장이 찍히고, 기록
// 화면에서는 골목에 도장이 남는다. 방식, 내용, 저장 키, 오류 코드는
// v1.0.0 그대로이다.
var STALLS = ['녹두전', '마약김밥', '떡볶이', '순대', '비빔밥', '한복 원단'];
var CONFIRMS = ['가격을 확인했다', '분량을 확인했다', '개수를 확인했다', '포장했다'];
function ell(ctx, cx, cy, rx, ry, w, color, fill) {
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (color) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
}
function awning(ctx, cx, cy, w, hot) {
  // striped market awning with a scalloped hem
  var pts = [[cx - w / 2, cy], [cx - w * 0.38, cy - w * 0.30], [cx + w * 0.38, cy - w * 0.30], [cx + w / 2, cy]];
  fillPoly(ctx, pts, hot ? 'rgba(125,255,158,0.22)' : 'rgba(64,255,94,0.10)');
  poly(ctx, pts, hot ? 2.6 : 1.8, hot ? C_HI : C_DIM, true);
  for (var i = 1; i < 5; i++) {
    var t = i / 5;
    line(ctx, cx - w / 2 + w * t, cy, cx - w * 0.38 + w * 0.76 * t, cy - w * 0.30, 1.3,
      hot ? C_MD : C_FAINT);
  }
  for (var k = 0; k < 6; k++)
    arc(ctx, cx - w / 2 + w * (k + 0.5) / 6, cy, w / 12, 0, Math.PI, 1.6, hot ? C_HI : C_DIM);
}
function stallObject(ctx, gi, cx, cy, s, hot) {
  var c = hot ? C_HI : C_MD, i;
  if (gi === 0) { // 녹두전: griddle pan, pancake with speckles, spatula
    ell(ctx, cx, cy + s * 0.18, s * 0.95, s * 0.62, 2.6, c, 'rgba(64,255,94,0.10)');
    ell(ctx, cx, cy + s * 0.1, s * 0.72, s * 0.46, 2.2, C_HI, 'rgba(125,255,158,0.20)');
    var sp = [[-0.4, 0], [-0.1, -0.2], [0.25, -0.05], [0.45, 0.22], [-0.25, 0.3], [0.1, 0.32], [0, 0.08]];
    for (i = 0; i < sp.length; i++) disc(ctx, cx + sp[i][0] * s, cy + s * 0.1 + sp[i][1] * s * 0.7, 2.4, C_MD);
    line(ctx, cx + s * 0.8, cy + s * 0.3, cx + s * 1.25, cy + s * 0.62, 3.4, c);
    poly(ctx, [[cx + s * 0.55, cy + s * 0.05], [cx + s * 0.88, cy + s * 0.2], [cx + s * 0.78, cy + s * 0.42], [cx + s * 0.45, cy + s * 0.28]], 2, C_HI, true);
    steam(ctx, cx - s * 0.3, cy - s * 0.45, s * 0.5, C_DIM, 2);
    steam(ctx, cx + s * 0.25, cy - s * 0.5, s * 0.55, C_MD, 2);
  } else if (gi === 1) { // 마약김밥: roll with cut slices showing the filling
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.32);
    rr(ctx, -s * 1.05, -s * 0.34, s * 1.7, s * 0.68, s * 0.3);
    ctx.fillStyle = 'rgba(64,255,94,0.14)'; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 3; i++) line(ctx, -s * 0.55 + i * s * 0.5, -s * 0.34, -s * 0.55 + i * s * 0.5, s * 0.34, 1.8, C_DIM);
    ctx.restore();
    for (i = 0; i < 2; i++) {
      var sx = cx + s * (0.72 + i * 0.52), sy = cy + s * (0.42 - i * 0.3);
      ring(ctx, sx, sy, s * 0.34, 2.6, C_HI);
      ring(ctx, sx, sy, s * 0.2, 1.6, C_MD);
      disc(ctx, sx - s * 0.08, sy, 2.6, C_HI); disc(ctx, sx + s * 0.09, sy + s * 0.07, 2.4, C_MD);
      disc(ctx, sx + s * 0.02, sy - s * 0.1, 2.2, C_MD);
    }
  } else if (gi === 2) { // 떡볶이: wide pan of rice cakes in sauce
    poly(ctx, [[cx - s * 1.0, cy - s * 0.25], [cx + s * 1.0, cy - s * 0.25],
      [cx + s * 0.78, cy + s * 0.7], [cx - s * 0.78, cy + s * 0.7]], 2.8, c, true);
    ell(ctx, cx, cy - s * 0.25, s * 1.0, s * 0.24, 2.6, C_HI, 'rgba(125,255,158,0.18)');
    var cakes = [[-0.62, -0.32, 0.5], [-0.2, -0.42, -0.4], [0.28, -0.3, 0.35], [0.62, -0.4, -0.55], [0.02, -0.18, 0.15]];
    for (i = 0; i < cakes.length; i++) {
      ctx.save(); ctx.translate(cx + cakes[i][0] * s, cy + cakes[i][1] * s); ctx.rotate(cakes[i][2]);
      rr(ctx, -s * 0.26, -s * 0.11, s * 0.52, s * 0.22, s * 0.1);
      ctx.fillStyle = 'rgba(125,255,158,0.35)'; ctx.fill();
      ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
    }
    line(ctx, cx - s * 1.0, cy - s * 0.05, cx - s * 1.22, cy + s * 0.2, 3, c);
    line(ctx, cx + s * 1.0, cy - s * 0.05, cx + s * 1.22, cy + s * 0.2, 3, c);
    steam(ctx, cx - s * 0.35, cy - s * 0.62, s * 0.5, C_DIM, 2);
    steam(ctx, cx + s * 0.3, cy - s * 0.66, s * 0.55, C_MD, 2);
  } else if (gi === 3) { // 순대: skewer of sliced sausage
    line(ctx, cx - s * 1.15, cy + s * 0.55, cx + s * 1.2, cy - s * 0.6, 2.6, c);
    for (i = 0; i < 5; i++) {
      var t = i / 4, px = cx - s * 0.75 + t * s * 1.55, py = cy + s * 0.36 - t * s * 0.76;
      ctx.save(); ctx.translate(px, py); ctx.rotate(-0.46);
      ell(ctx, 0, 0, s * 0.2, s * 0.34, 2.4, i % 2 ? C_MD : C_HI, 'rgba(64,255,94,0.20)');
      ell(ctx, 0, 0, s * 0.1, s * 0.2, 1.4, C_DIM);
      ctx.restore();
    }
    disc(ctx, cx + s * 1.2, cy - s * 0.6, 3.4, C_HI);
  } else if (gi === 4) { // 비빔밥: bowl with topping sectors and egg yolk
    ctx.strokeStyle = c; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 1.0, cy - s * 0.3);
    ctx.quadraticCurveTo(cx, cy + s * 1.05, cx + s * 1.0, cy - s * 0.3); ctx.stroke();
    ell(ctx, cx, cy - s * 0.3, s * 1.0, s * 0.3, 2.6, C_HI, 'rgba(64,255,94,0.12)');
    for (i = 0; i < 6; i++) {
      var a0 = i / 6 * Math.PI * 2;
      line(ctx, cx, cy - s * 0.3, cx + Math.cos(a0) * s * 0.95, cy - s * 0.3 + Math.sin(a0) * s * 0.28,
        1.6, i % 2 ? C_MD : C_DIM);
    }
    disc(ctx, cx, cy - s * 0.3, s * 0.2, 'rgba(125,255,158,0.65)');
    ring(ctx, cx, cy - s * 0.3, s * 0.3, 1.8, C_HI);
    line(ctx, cx - s * 0.45, cy + s * 0.78, cx + s * 0.45, cy + s * 0.78, 3, c);
    line(ctx, cx + s * 0.55, cy - s * 0.55, cx + s * 1.15, cy - s * 1.0, 2.6, C_HI);
    line(ctx, cx + s * 0.72, cy - s * 0.42, cx + s * 1.28, cy - s * 0.82, 2.6, C_MD);
  } else { // 한복 원단: fabric rolls with ribbon
    for (i = 0; i < 3; i++) {
      var rx = cx - s * 0.62 + i * s * 0.58, rh = s * (1.25 - (i % 2) * 0.28);
      rr(ctx, rx - s * 0.24, cy + s * 0.72 - rh, s * 0.48, rh, s * 0.2);
      ctx.fillStyle = i === 1 ? 'rgba(125,255,158,0.20)' : 'rgba(64,255,94,0.10)'; ctx.fill();
      ctx.strokeStyle = i === 1 ? C_HI : c; ctx.lineWidth = 2.4; ctx.stroke();
      ell(ctx, rx, cy + s * 0.72 - rh, s * 0.24, s * 0.11, 2, i === 1 ? C_HI : C_MD);
      ell(ctx, rx, cy + s * 0.72 - rh, s * 0.11, s * 0.05, 1.4, C_DIM);
      line(ctx, rx - s * 0.24, cy + s * 0.1, rx + s * 0.24, cy + s * 0.1, 2, C_DIM);
    }
    poly(ctx, [[cx + s * 0.55, cy - s * 0.72], [cx + s * 1.05, cy - s * 1.05], [cx + s * 1.12, cy - s * 0.5]], 2.2, C_HI, true);
    poly(ctx, [[cx + s * 0.55, cy - s * 0.72], [cx + s * 0.1, cy - s * 1.1], [cx + s * 0.02, cy - s * 0.55]], 2.2, C_MD, true);
    disc(ctx, cx + s * 0.55, cy - s * 0.72, 3.6, C_HI);
  }
}
function stampMark(ctx, x, y, r, label) {
  ring(ctx, x, y, r, 2.4, C_HI);
  ring(ctx, x, y, r * 0.78, 1.4, C_MD);
  if (label) textC(ctx, label, x, y + 4, 'bold 11px sans-serif', C_HI);
}
var SPOTS = [[76, 56], [226, 56], [376, 56], [76, 168], [226, 168], [376, 168]];
function alley(ctx) {
  // cross lanes seen from above, stall counters along both sides
  ctx.fillStyle = 'rgba(64,255,94,0.07)';
  ctx.fillRect(168, 0, 116, 228);
  ctx.fillRect(0, 96, 452, 60);
  line(ctx, 168, 0, 168, 228, 1.6, C_FAINT); line(ctx, 284, 0, 284, 228, 1.6, C_FAINT);
  line(ctx, 0, 96, 168, 96, 1.6, C_FAINT); line(ctx, 284, 96, 452, 96, 1.6, C_FAINT);
  line(ctx, 0, 156, 168, 156, 1.6, C_FAINT); line(ctx, 284, 156, 452, 156, 1.6, C_FAINT);
  for (var i = 0; i < 5; i++) {
    line(ctx, 226, 8 + i * 46, 226, 30 + i * 46, 2, 'rgba(64,255,94,0.35)');
    if (i < 4) line(ctx, 18 + i * 118, 126, 52 + i * 118, 126, 2, 'rgba(64,255,94,0.3)');
  }
}
function drawIndex(ctx, page) {
  var idx = page._idx || 0, st = null;
  try { st = page._load(); } catch (e) {}
  var checks = (st && st.checks) || {};
  alley(ctx);
  for (var i = 0; i < 6; i++) {
    var hot = i === idx, x = SPOTS[i][0], y = SPOTS[i][1];
    if (hot) { ring(ctx, x, y + 2, 44, 1.8, 'rgba(125,255,158,0.55)'); }
    awning(ctx, x, y - 24, hot ? 96 : 84, hot);
    stallObject(ctx, i, x, y + 6, hot ? 31 : 25, hot);
    textC(ctx, STALLS[i], x, y + 40, (hot ? 'bold 14px' : '12px') + ' sans-serif',
      hot ? C_HI : C_MD);
    var prog = checks[String(i)] || 0;
    for (var p = 0; p < 4; p++)
      disc(ctx, x - 18 + p * 12, y + 50, 3, p < prog ? C_HI : 'rgba(64,255,94,0.25)');
    if (prog === 4) stampMark(ctx, x + 42, y - 32, 12, '끝');
  }
  // shopper with baskets at the crossing, looking toward the chosen stall
  beam(ctx, 226, 118, SPOTS[idx][0], SPOTS[idx][1]);
  person(ctx, 226, 140, 15, C_HI);
  rr(ctx, 198, 128, 18, 13, 3); ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, 237, 128, 18, 13, 3); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.stroke();
  arc(ctx, 207, 128, 7, Math.PI, 0, 1.8, C_MD);
  arc(ctx, 246, 128, 7, Math.PI, 0, 1.8, C_MD);
}
function drawGuide(ctx, page) {
  var st = null; try { st = page._load(); } catch (e) {}
  var sel = (st && typeof st.selected === 'number') ? st.selected : 0;
  var n = page._n || 0, i;
  // the chosen stall, big: awning, counter, object
  awning(ctx, 150, 74, 220, true);
  line(ctx, 52, 74, 52, 196, 3, C_MD); line(ctx, 248, 74, 248, 196, 3, C_MD);
  rr(ctx, 40, 168, 220, 34, 6);
  ctx.fillStyle = C_FILL2; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
  for (i = 0; i < 6; i++) line(ctx, 58 + i * 36, 168, 58 + i * 36, 202, 1.4, C_FAINT);
  stallObject(ctx, sel, 150, 128, 52, true);
  textC(ctx, STALLS[sel], 150, 222, 'bold 16px sans-serif', C_HI);
  // four paper tags hanging beside the stall; each confirmation stamps one
  line(ctx, 292, 40, 436, 40, 2.4, C_MD);
  for (i = 0; i < 4; i++) {
    var tx = 310 + i * 36, done = i < n, cur = i === n;
    line(ctx, tx, 40, tx, 56, 1.8, C_DIM);
    rr(ctx, tx - 15, 56, 30, cur ? 132 : 120, 5);
    ctx.fillStyle = cur ? 'rgba(125,255,158,0.16)' : 'rgba(64,255,94,0.07)'; ctx.fill();
    ctx.strokeStyle = cur ? C_HI : C_DIM; ctx.lineWidth = cur ? 2.4 : 1.6; ctx.stroke();
    var label = CONFIRMS[i].replace(' ', '');
    for (var k = 0; k < label.length; k++)
      textC(ctx, label[k], tx, 74 + k * 12, (cur ? 'bold ' : '') + '11px sans-serif',
        done ? C_MD : (cur ? C_HI : C_DIM));
    if (done) stampMark(ctx, tx, 164, 12, '끝');
    else if (cur) poly(ctx, [[tx - 6, 160], [tx + 6, 160], [tx, 170]], 2.2, C_HI, true);
  }
  textC(ctx, n >= 4 ? '4가지 모두 확인함' : '끄덕여 도장 찍기 ' + n + ' / 4', 364, 200,
    'bold 13px sans-serif', C_HI);
  textC(ctx, '마치면 장보기 기록', 364, 218, '11px sans-serif', C_DIM);
}
function drawRecord(ctx, page) {
  var st = null; try { st = page._load(); } catch (e) {}
  var recs = (st && st.records) || [], last = recs.slice(-6).reverse(), i;
  alley(ctx);
  // stalls faint in the background, stamps where shopping was finished
  for (i = 0; i < 6; i++) {
    awning(ctx, SPOTS[i][0], SPOTS[i][1] - 24, 80, false);
    stallObject(ctx, i, SPOTS[i][0], SPOTS[i][1] + 6, 23, false);
    textC(ctx, STALLS[i], SPOTS[i][0], SPOTS[i][1] + 40, '11px sans-serif', C_DIM);
  }
  if (!last.length) {
    textC(ctx, '아직 기록이 없습니다', 226, 120, 'bold 14px sans-serif', C_HI);
    textC(ctx, '확인을 마치면 골목에 도장이 남습니다', 226, 142, '11px sans-serif', C_DIM);
    return;
  }
  for (i = 0; i < last.length; i++) {
    var gi = STALLS.indexOf(last[i].item);
    var x = gi >= 0 ? SPOTS[gi][0] + 40 : 226, y = gi >= 0 ? SPOTS[gi][1] - 28 : 60 + i * 26;
    stampMark(ctx, x, y, i === 0 ? 16 : 13, '끝');
  }
  rr(ctx, 166, 106, 120, 26, 8); ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fill();
  ctx.strokeStyle = C_MD; ctx.lineWidth = 1.6; ctx.stroke();
  textC(ctx, '장보기 기록 ' + recs.length + '건', 226, 124, 'bold 14px sans-serif', C_HI);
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
