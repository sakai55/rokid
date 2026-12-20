import wx from 'wx';
// 도장 매트를 위에서 본 그림, 기술은 표적까지의 발차기 호선 (v1.1.0). 메커니즘, 내용, 저장 키, 오류 코드는 v1.0.0과 같다.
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

// 도장 매트를 위에서 내려다본 그림: 여덟 기술은 매트 둘레 표적까지의
// 발차기 호선이고, 고른 기술의 호선이 밝아진다.
var MOVES = ['앞차기', '돌려차기', '옆차기', '내려차기', '안차기', '뒤차기', '반달차기', '뛰어차기'];
var SEQ = [2, 5, 0, 7, 1, 4, 6, 3, 2, 5];
function mat(ctx) {
  // 매트: 바깥 테두리 + 격자 + 가운데 원
  fillPoly(ctx, [[26, 26], [426, 26], [426, 210], [26, 210]], C_FILL);
  rr(ctx, 26, 26, 400, 184, 8); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke();
  rr(ctx, 40, 40, 372, 156, 6); ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  var i;
  for (i = 1; i < 8; i++) line(ctx, 26 + i * 50, 26, 26 + i * 50, 210, 1, C_FAINT);
  for (i = 1; i < 4; i++) line(ctx, 26, 26 + i * 46, 426, 26 + i * 46, 1, C_FAINT);
  ring(ctx, 226, 118, 46, 2, 'rgba(64,255,94,0.5)');
  ring(ctx, 226, 118, 30, 1.4, C_FAINT);
}
function fighter(ctx, cx, cy, kickAng, hot) {
  // 위에서 본 선수: 머리 원 + 어깨선 + 차는 다리
  disc(ctx, cx, cy, 10, C_FILL2); ring(ctx, cx, cy, 10, 2.6, C_HI);
  disc(ctx, cx, cy, 3.4, C_HI);
  var px = Math.cos(kickAng + Math.PI / 2), py = Math.sin(kickAng + Math.PI / 2);
  line(ctx, cx - px * 18, cy - py * 18, cx + px * 18, cy + py * 18, 4, C_MD); // 어깨
  line(ctx, cx, cy, cx - Math.cos(kickAng) * 24, cy - Math.sin(kickAng) * 24, 4, C_DIM); // 디딤발
  line(ctx, cx, cy, cx + Math.cos(kickAng) * 44, cy + Math.sin(kickAng) * 44, 5, hot ? C_HI : C_MD); // 차는 다리
  disc(ctx, cx + Math.cos(kickAng) * 48, cy + Math.sin(kickAng) * 48, 5, hot ? C_HI : C_MD);
}
function pad(ctx, x, y, hot, label) {
  rr(ctx, x - 21, y - 15, 42, 30, 8);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 3 : 1.8; ctx.stroke();
  ring(ctx, x, y, hot ? 9 : 7, 1.8, hot ? C_HI : C_DIM);
  disc(ctx, x, y, 3, hot ? C_HI : C_DIM);
  if (label) textC(ctx, label, x, y - 22, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
}
var PADS = [[226, 52], [352, 62], [392, 118], [352, 176], [226, 186], [100, 176], [60, 118], [100, 62]];
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    mat(ctx);
    var sel = page._idx || 0;
    for (i = 0; i < 8; i++) {
      var hot = i === sel;
      // 발차기 호선: 가운데에서 표적까지 휘어 나간다
      ctx.strokeStyle = hot ? C_HI : 'rgba(64,255,94,0.28)';
      ctx.lineWidth = hot ? 3.2 : 1.6; ctx.lineCap = 'round';
      var mx = (226 + PADS[i][0]) / 2, my = (118 + PADS[i][1]) / 2;
      var dx = PADS[i][0] - 226, dy = PADS[i][1] - 118;
      ctx.beginPath(); ctx.moveTo(226, 118);
      ctx.quadraticCurveTo(mx - dy * 0.22, my + dx * 0.22, PADS[i][0], PADS[i][1]); ctx.stroke();
      pad(ctx, PADS[i][0], PADS[i][1], hot, MOVES[i]);
    }
    var ang = Math.atan2(PADS[sel][1] - 118, PADS[sel][0] - 226);
    fighter(ctx, 226, 118, ang, true);
    textC(ctx, MOVES[sel], 226, 220, 'bold 14px sans-serif', C_HI);
  } else if (kind === 'play') {
    mat(ctx);
    var target = SEQ[Math.min(page._round || 0, 9)];
    var sel2 = page._sel || 0;
    // 네 표적 자리(기술 % 4), 목표 자리는 이중 원, 고른 자리는 호선
    var four = [[226, 52], [392, 118], [226, 186], [60, 118]];
    for (i = 0; i < 4; i++) {
      pad(ctx, four[i][0], four[i][1], i === sel2 % 4, null);
      if (i === target % 4) { ring(ctx, four[i][0], four[i][1], 26, 1.8, C_HI); ring(ctx, four[i][0], four[i][1], 32, 1.2, 'rgba(125,255,158,0.45)'); }
    }
    ctx.strokeStyle = C_HI; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    var tp = four[sel2 % 4];
    var mx2 = (226 + tp[0]) / 2, my2 = (118 + tp[1]) / 2;
    ctx.beginPath(); ctx.moveTo(226, 118);
    ctx.quadraticCurveTo(mx2 - (tp[1] - 118) * 0.25, my2 + (tp[0] - 226) * 0.25, tp[0], tp[1]); ctx.stroke();
    fighter(ctx, 226, 118, Math.atan2(tp[1] - 118, tp[0] - 226), true);
    // 띠 줄무늬로 차례 표시
    for (i = 0; i < 10; i++) {
      var bx = 146 + i * 18;
      fillPoly(ctx, [[bx, 214], [bx + 12, 214], [bx + 12, 222], [bx, 222]], i < page._round ? 'rgba(125,255,158,0.85)' : 'rgba(64,255,94,0.25)');
    }
    textC(ctx, page._done ? ('끝 ' + page._hits + '/10') : ('목표 ' + MOVES[target] + ' · 내 기술 ' + MOVES[sel2] + ' · 맞힌 ' + page._hits), 226, 16, 'bold 14px sans-serif', C_HI);
  } else {
    // record: 띠 걸이, 끝낸 기록마다 띠 한 줄
    var recs = recordsOf(page);
    textC(ctx, '태권도 기록 ' + recs.length + '번', 226, 36, 'bold 16px sans-serif', C_HI);
    line(ctx, 60, 64, 392, 64, 4, C_MD);
    disc(ctx, 60, 64, 6, C_MD); disc(ctx, 392, 64, 6, C_MD);
    if (!recs.length) textC(ctx, '아직 끝낸 기록이 없습니다', 226, 120, '13px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var bx2 = 86 + i * 56;
      // 매듭 + 두 가닥
      rr(ctx, bx2 - 11, 64, 22, 14, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
      poly(ctx, [[bx2 - 8, 78], [bx2 - 14, 150], [bx2 - 2, 150], [bx2, 78]], 2, C_MD, true);
      poly(ctx, [[bx2 + 8, 78], [bx2 + 14, 150], [bx2 + 2, 150], [bx2, 78]], 2, C_MD, true);
      line(ctx, bx2 - 12, 132, bx2 + 12, 132, 3, C_HI);
      textC(ctx, String(recs[i].item || ''), bx2, 172, '10px sans-serif', C_DIM);
    }
    line(ctx, 26, 206, 426, 206, 2, C_DIM);
    textC(ctx, '도장 매트', 226, 222, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
