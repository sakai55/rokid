import wx from 'wx';
// ---- keyup pairing ledger (Simulator: swipe sends keyup only; device sends down+up) ----
// keydown executes and is booked; the paired keyup is always swallowed, however long
// the press lasted (no time window). An orphan keyup (simulator swipe) executes.
// Auto-repeat keydowns do not re-execute. Ledger is module-level, shared across pages,
// so a keyup landing on the next page after Enter navigation is swallowed too.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  var k = (key === 'GlobalHook') ? 'Enter' : key;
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
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.55)';
export var C_FAINT = 'rgba(64,255,94,0.26)';
export var C_FILL = '#071f0d';
export var C_FILL2 = '#0d3317';
export var C_BG = '#020d05';
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function circ(ctx, x, y, r, fill, stroke, w) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w || 1.6; ctx.stroke(); }
}
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y);
}
export function textC(ctx, s, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(String(s), cx, y); ctx.textAlign = 'left';
}
export function textR(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'right';
  ctx.fillText(String(s), x, y); ctx.textAlign = 'left';
}
export function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n) : s; }
export function bg(ctx) { ctx.fillStyle = C_BG; ctx.fillRect(0, 0, 480, 352); }
export function head(ctx, title, sub, page) {
  text(ctx, title, 16, 28, 'bold 19px sans-serif', C_HI);
  if (sub) text(ctx, clip(sub, 34), 16, 46, '11px sans-serif', C_DIM);
  if (page && page._err) textR(ctx, page._err, 464, 28, 'bold 13px monospace', C_HI);
}
export function info(ctx, d) {
  if (!d) return;
  if (d.detail) textC(ctx, clip(d.detail, 40), 240, 284, '12px sans-serif', C_MD);
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 300, '11px sans-serif', C_DIM);
}
export function focusMark(ctx, page, n) {
  var f = (typeof page._focus === 'number') ? page._focus : 0;
  var seg = 452 / n, cx = 14 + seg * f + seg / 2;
  ctx.beginPath(); ctx.moveTo(cx - 7, 303); ctx.lineTo(cx + 7, 303); ctx.lineTo(cx, 310); ctx.closePath();
  ctx.fillStyle = C_HI; ctx.fill();
}
export function stamp(ctx, x, y, s, hot) {
  rr(ctx, x - 13, y - 13, 26, 26, 4);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.2 : 1.3; ctx.stroke();
  textC(ctx, s, x, y + 5, 'bold 13px sans-serif', hot ? C_HI : C_DIM);
}


// 제주시장 안내 v1.1.0 공용 그림.
// 화면은 아치 골목이 아니라 열린 하늘 아래 현무암 돌담이다: 한라산 능선과
// 바다 물결 아래 돌담이 가로로 지나고, 가게는 담 앞 감귤 상자 더미로 서 있다.
// 고른 가게의 상자가 가운데 앞으로 커져 나오고, 확인은 바구니에 물건이
// 하나씩 담기는 모습으로 진행된다. 기록은 돌담에 걸린 바구니 이름표다.
export var VERSION = '1.1.0';
var STALLS = ['감귤', '한치', '고기국수', '오메기떡', '갈치', '흑돼지'];
var CONFIRMS = ['가격을 확인했다', '분량을 확인했다', '개수를 확인했다', '포장했다'];

function goods(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { // 감귤: 둥근 열매와 잎
    circ(ctx, -s * 0.34, s * 0.18, s * 0.42, hot ? 'rgba(64,255,94,0.20)' : null, col, 2);
    circ(ctx, s * 0.36, s * 0.22, s * 0.38, null, col, 2);
    circ(ctx, 0, -s * 0.34, s * 0.4, hot ? 'rgba(64,255,94,0.26)' : null, col, 2.2);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.72);
    ctx.quadraticCurveTo(s * 0.5, -s * 1.0, s * 0.72, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.5, 0, -s * 0.72);
    ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, 0, -s * 0.72, s * 0.1, -s * 0.92, 2.2, col);
  } else if (idx === 1) { // 한치: 몸통과 다리
    ctx.beginPath(); ctx.moveTo(0, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.2, s * 0.34, s * 0.3);
    ctx.lineTo(-s * 0.34, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.2, 0, -s * 0.95);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.15, s * 0.3);
      ctx.quadraticCurveTo(i * s * 0.24, s * 0.62, i * s * 0.13, s * 0.92);
      ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
    }
    circ(ctx, -s * 0.16, s * 0.08, s * 0.07, col, null);
    circ(ctx, s * 0.16, s * 0.08, s * 0.07, col, null);
  } else if (idx === 2) { // 고기국수: 그릇과 김
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.78, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, -s * 0.76, s * 0.18, s * 0.76, s * 0.18, 2.2, col);
    line(ctx, -s * 0.42, s * 0.82, s * 0.42, s * 0.82, 2.6, col);
    for (var k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(k * s * 0.36, -s * 0.24);
      ctx.quadraticCurveTo(k * s * 0.36 - 5, -s * 0.52, k * s * 0.36, -s * 0.84);
      ctx.strokeStyle = md; ctx.lineWidth = 2; ctx.stroke();
    }
    circ(ctx, -s * 0.3, s * 0.02, s * 0.13, null, md, 1.8);
    circ(ctx, s * 0.28, -s * 0.02, s * 0.11, null, md, 1.8);
  } else if (idx === 3) { // 오메기떡: 둥근 떡 더미
    var pts = [[-0.42, 0.34], [0, 0.4], [0.42, 0.34], [-0.22, -0.08], [0.24, -0.1], [0, -0.5]];
    for (var j = 0; j < pts.length; j++) {
      ctx.beginPath(); ctx.arc(pts[j][0] * s, pts[j][1] * s, s * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = hot ? 'rgba(64,255,94,0.18)' : 'rgba(64,255,94,0.05)'; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
      for (var d2 = 0; d2 < 4; d2++) circ(ctx, pts[j][0] * s + (rnd(j * 9 + d2) - 0.5) * s * 0.34, pts[j][1] * s + (rnd(j * 7 + d2 + 3) - 0.5) * s * 0.3, 1.7, md, null);
    }
  } else if (idx === 4) { // 갈치: 길고 납작한 몸
    ctx.beginPath(); ctx.moveTo(-s * 0.95, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.18, s * 0.92, s * 0.42);
    ctx.quadraticCurveTo(s * 0.1, s * 0.3, -s * 0.72, -s * 0.08);
    ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    circ(ctx, -s * 0.68, -s * 0.3, s * 0.08, col, null);
    for (var f = 0; f < 4; f++) line(ctx, -s * 0.3 + f * s * 0.32, -s * 0.28 + f * s * 0.14, -s * 0.38 + f * s * 0.32, s * 0.02 + f * s * 0.12, 1.5, md);
  } else { // 흑돼지: 몸통과 귀, 코
    ctx.beginPath(); ctx.arc(-s * 0.08, s * 0.05, s * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.14)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.42); ctx.lineTo(-s * 0.34, -s * 0.82); ctx.lineTo(-s * 0.08, -s * 0.52); ctx.closePath();
    ctx.strokeStyle = col; ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.42, s * 0.18, s * 0.26, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, s * 0.34, s * 0.18, s * 0.05, col, null);
    circ(ctx, s * 0.52, s * 0.18, s * 0.05, col, null);
    circ(ctx, -s * 0.24, -s * 0.12, s * 0.06, col, null);
    line(ctx, -s * 0.4, s * 0.58, -s * 0.4, s * 0.88, 2.4, col);
    line(ctx, s * 0.22, s * 0.58, s * 0.22, s * 0.88, 2.4, col);
  }
  ctx.restore();
}
function crate(ctx, cx, cy, w, hot) {
  var h = w * 0.52;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 3);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.5; ctx.stroke();
  line(ctx, cx - w / 2, cy - h / 6, cx + w / 2, cy - h / 6, 1.3, hot ? C_MD : C_FAINT);
  line(ctx, cx - w / 2, cy + h / 6, cx + w / 2, cy + h / 6, 1.3, hot ? C_MD : C_FAINT);
  line(ctx, cx - w / 6, cy - h / 2, cx - w / 6, cy + h / 2, 1.2, hot ? C_MD : C_FAINT);
  line(ctx, cx + w / 6, cy - h / 2, cx + w / 6, cy + h / 2, 1.2, hot ? C_MD : C_FAINT);
}
function basaltWall(ctx, y, h) {
  var x = 8, row;
  for (row = 0; row < 2; row++) {
    x = 8 + (row ? 22 : 0);
    while (x < 466) {
      var w = 34 + rnd(x * 3 + row * 77) * 26;
      rr(ctx, x, y + row * (h / 2), Math.min(w, 472 - x), h / 2 - 3, 7);
      ctx.fillStyle = 'rgba(64,255,94,0.07)'; ctx.fill();
      ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.3; ctx.stroke();
      for (var p = 0; p < 3; p++) circ(ctx, x + 6 + rnd(x + p * 13 + row) * (w - 12), y + row * (h / 2) + 5 + rnd(x + p * 7) * (h / 2 - 12), 1.6, C_FAINT, null);
      x += w + 4;
    }
  }
}
function basket(ctx, cx, cy, w, hot) {
  var h = w * 0.62;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h / 2); ctx.lineTo(cx + w / 2, cy - h / 2);
  ctx.lineTo(cx + w * 0.36, cy + h / 2); ctx.lineTo(cx - w * 0.36, cy + h / 2);
  ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.14)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  for (var i = -2; i <= 2; i++) line(ctx, cx + i * w * 0.18, cy - h / 2, cx + i * w * 0.13, cy + h / 2, 1.2, C_FAINT);
  line(ctx, cx - w * 0.44, cy - h * 0.12, cx + w * 0.44, cy - h * 0.12, 1.2, C_FAINT);
  line(ctx, cx - w * 0.4, cy + h * 0.2, cx + w * 0.4, cy + h * 0.2, 1.2, C_FAINT);
  ctx.beginPath(); ctx.arc(cx, cy - h / 2, w * 0.34, Math.PI, 0);
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 2; ctx.stroke();
}
function skyline(ctx) {
  // 한라산 능선
  ctx.beginPath(); ctx.moveTo(0, 108);
  ctx.quadraticCurveTo(120, 58, 238, 66);
  ctx.quadraticCurveTo(300, 50, 348, 74);
  ctx.quadraticCurveTo(420, 92, 480, 104);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 118);
  ctx.quadraticCurveTo(160, 84, 320, 96);
  ctx.quadraticCurveTo(410, 104, 480, 114);
  ctx.strokeStyle = 'rgba(64,255,94,0.16)'; ctx.stroke();
  // 바다 물결
  for (var i = 0; i < 7; i++) {
    var x = 18 + i * 66, y = 128 + (i % 2) * 7;
    ctx.beginPath(); ctx.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4; ctx.stroke();
  }
}
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '제주시장 안내', d.status, page);
  skyline(ctx);
  basaltWall(ctx, 196, 52);
  // 담 앞 상자 줄: 고른 가게만 가운데 앞으로 커진다
  var i, x;
  for (i = 0; i < 6; i++) {
    x = 52 + i * 62;
    if (i === idx) continue;
    crate(ctx, x, 224, 52, false);
    goods(ctx, i, x, 196, 17, false);
    textC(ctx, STALLS[i], x, 262, '11px sans-serif', C_DIM);
    var c = (st.checks && st.checks[String(i)]) || 0;
    if (c) textC(ctx, c + '/4', x, 276, '10px sans-serif', C_MD);
  }
  // 기록 바구니: 선택 고리의 마지막 자리
  basket(ctx, 442, 222, 46, idx === 6);
  textC(ctx, '기록', 442, 262, '11px sans-serif', idx === 6 ? C_HI : C_DIM);
  if (idx === 6) {
    basket(ctx, 240, 168, 118, true);
    textC(ctx, '장보기 기록', 240, 246, 'bold 24px sans-serif', C_HI);
    textC(ctx, '기록 ' + ((st.records || []).length) + '건 · 끄덕이면 기록을 봅니다', 240, 268, '12px sans-serif', C_MD);
  } else {
    crate(ctx, 240, 202, 132, true);
    goods(ctx, idx, 240, 140, 46, true);
    textC(ctx, STALLS[idx], 240, 262, 'bold 25px sans-serif', C_HI);
    var cc = (st.checks && st.checks[String(idx)]) || 0;
    textC(ctx, '확인 ' + cc + ' / 4 · 고개를 돌리면 가게가 바뀝니다', 240, 280, '12px sans-serif', C_MD);
  }
}
function confirmGlyph(ctx, i, cx, cy, s, state) {
  var col = state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM), md = C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (i === 0) { // 가격표
    rr(ctx, -s * 0.7, -s * 0.44, s * 1.4, s * 0.88, 4);
    ctx.fillStyle = state ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, -s * 0.46, 0, s * 0.1, null, col, 1.8);
    line(ctx, -s * 0.2, -s * 0.16, s * 0.48, -s * 0.16, 2.4, col);
    line(ctx, -s * 0.2, s * 0.16, s * 0.3, s * 0.16, 2.4, md);
  } else if (i === 1) { // 저울
    line(ctx, 0, -s * 0.7, 0, s * 0.5, 2.4, col);
    line(ctx, -s * 0.72, -s * 0.52, s * 0.72, -s * 0.52, 2.2, col);
    line(ctx, -s * 0.72, -s * 0.52, -s * 0.92, -s * 0.08, 1.5, md);
    line(ctx, -s * 0.72, -s * 0.52, -s * 0.52, -s * 0.08, 1.5, md);
    ctx.beginPath(); ctx.arc(-s * 0.72, -s * 0.08, s * 0.24, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, s * 0.72, -s * 0.52, s * 0.52, -s * 0.08, 1.5, md);
    line(ctx, s * 0.72, -s * 0.52, s * 0.92, -s * 0.08, 1.5, md);
    ctx.beginPath(); ctx.arc(s * 0.72, -s * 0.08, s * 0.24, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.strokeStyle = col; ctx.stroke();
    line(ctx, -s * 0.4, s * 0.78, s * 0.4, s * 0.78, 2.6, col);
    circ(ctx, 0, -s * 0.7, s * 0.1, col, null);
  } else if (i === 2) { // 개수 점
    var pts = [[-0.44, -0.34], [0, -0.44], [0.44, -0.34], [-0.24, 0.16], [0.24, 0.16], [0, 0.56]];
    for (var j = 0; j < pts.length; j++) circ(ctx, pts[j][0] * s, pts[j][1] * s, s * 0.17, state ? 'rgba(64,255,94,0.22)' : null, col, 1.8);
  } else { // 포장 꾸러미
    rr(ctx, -s * 0.62, -s * 0.4, s * 1.24, s * 0.92, 4);
    ctx.fillStyle = state ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, 0, -s * 0.4, 0, s * 0.52, 1.8, md);
    line(ctx, -s * 0.62, s * 0.06, s * 0.62, s * 0.06, 1.8, md);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.4);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.86, -s * 0.14, -s * 0.62);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.9, s * 0.34, -s * 0.58);
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
}
function drawGuide(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STALLS[sel] + ' 가게', d.status, page);
  basaltWall(ctx, 238, 40);
  goods(ctx, sel, 84, 120, 44, true);
  textC(ctx, STALLS[sel], 84, 196, 'bold 20px sans-serif', C_HI);
  textC(ctx, n + ' / 4', 84, 218, '13px sans-serif', C_MD);
  // 바구니: 확인한 물건이 하나씩 담긴다
  basket(ctx, 268, 208, 150, true);
  for (var i = 0; i < n && i < 4; i++) confirmGlyph(ctx, i, 218 + i * 34, 150 - (i % 2) * 14, 19, 1);
  // 남은 확인: 바구니 위로 떨어질 차례
  for (var j = n; j < 4; j++) {
    var x = 356 + (j - n) * 34, y = 92 + (j - n) * 26;
    confirmGlyph(ctx, j, x, y, j === n ? 24 : 16, j === n ? 2 : 0);
    if (j === n) {
      ctx.setLineDash([4, 5]);
      line(ctx, x - 18, y + 34, 282, 150, 1.6, C_DIM);
      ctx.setLineDash([]);
    }
  }
  textC(ctx, n >= 4 ? '네 가지 모두 확인했습니다' : ('다음 확인: ' + CONFIRMS[n]), 268, 272, 'bold 15px sans-serif', C_HI);
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 292, '11px sans-serif', C_DIM);
  focusMark(ctx, page, 4);
}
function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '장보기 기록', d.status, page);
  skyline(ctx);
  basaltWall(ctx, 138, 62);
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 56 + i * 74, has = i < last.length;
    line(ctx, x, 142, x, 166, 1.6, C_DIM);
    basket(ctx, x, 196, 52, has);
    if (has) {
      var gi = STALLS.indexOf(last[i].item);
      if (gi >= 0) goods(ctx, gi, x, 182, 15, true);
      textC(ctx, clip(last[i].item, 5), x, 238, '11px sans-serif', C_HI);
    } else textC(ctx, '빈 바구니', x, 238, '10px sans-serif', C_FAINT);
  }
  textC(ctx, '모두 ' + recs.length + '건', 240, 264, 'bold 17px sans-serif', C_HI);
  info(ctx, d);
  focusMark(ctx, page, 4);
}
export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'guide') drawGuide(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
