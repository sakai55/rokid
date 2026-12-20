import wx from 'wx';
// 강릉 해안선이 지도, 스무 도구는 해안과 철길 위의 역 (v1.1.0). 메커니즘, 내용, 저장 키, 오류 코드는 v1.0.0과 같다.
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

// 강릉 해안선이 지도다: 스무 도구는 해안과 철길을 따라 늘어선 역이고,
// 각 도구 페이지는 그 장소의 그림으로 열린다.
var TOOLS = ['경포해변', '안목해변 커피거리', '오죽헌', '강릉중앙시장', '초당순두부', '정동진', '선교장', '경포호', '강릉역 환승', '대관령',
  '강릉단오제', '아르떼뮤지엄 강릉', '하슬라아트월드', '주문진항', '강릉 올림픽파크', '커피박물관', '강릉 사진 명소', '강릉 기념품 목록', '강릉 날씨 옷차림', '강릉 여행 기록'];
function coast(ctx) {
  // 바다(오른쪽) + 해안선 곡선 + 파도
  fillPoly(ctx, [[318, 0], [452, 0], [452, 224], [300, 224], [330, 160], [306, 104], [336, 48]], 'rgba(64,255,94,0.07)');
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(336, 0);
  ctx.bezierCurveTo(306, 60, 344, 96, 322, 140);
  ctx.bezierCurveTo(306, 172, 312, 200, 300, 224); ctx.stroke();
  var i;
  for (i = 0; i < 5; i++) wave(ctx, 34 + i * 44, 356 + (i % 2) * 22, 448, 'rgba(64,255,94,0.35)', 1.6, 4);
  // 철길(왼쪽): 두 줄 + 침목, 대관령에서 휘어 내려온다
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(30, 224); ctx.bezierCurveTo(70, 150, 44, 90, 96, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(44, 224); ctx.bezierCurveTo(84, 150, 58, 90, 110, 30); ctx.stroke();
  for (i = 0; i < 9; i++) {
    var t = i / 8, x = 37 + t * 66 - Math.sin(t * Math.PI) * 22, y = 216 - t * 178;
    line(ctx, x - 9, y + 4, x + 9, y - 4, 2, 'rgba(64,255,94,0.45)');
  }
  // 경포호
  ctx.beginPath(); ctx.ellipse(238, 58, 44, 20, -0.3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  wave(ctx, 58, 208, 268, 'rgba(64,255,94,0.4)', 1.4, 3);
}
var STATION = [[316, 44], [330, 84], [210, 96], [176, 128], [252, 140], [322, 168], [140, 84], [238, 58], [120, 160], [66, 66],
  [196, 168], [286, 104], [300, 196], [340, 128], [150, 196], [224, 196], [268, 76], [110, 118], [84, 196], [262, 216]];
function pine(ctx, x, y, s, c) {
  line(ctx, x, y, x + s * 0.12, y - s * 1.1, 2.4, c);
  var rows = [[0.6, 0.95], [0.85, 0.68], [1.05, 0.42]], i;
  for (i = 0; i < 3; i++) {
    var by = y - s * rows[i][0], hw = s * rows[i][1];
    poly(ctx, [[x - hw, by + s * 0.16], [x - hw * 0.4, by - s * 0.1], [x + s * 0.12, by - s * 0.16], [x + hw * 0.55, by - s * 0.08], [x + hw, by + s * 0.14]], 2.2, c);
  }
}
function hanok(ctx, x, y, s, c) {
  poly(ctx, [[x - s * 1.3, y - s * 0.9], [x - s * 0.7, y - s * 1.5], [x + s * 0.7, y - s * 1.5], [x + s * 1.3, y - s * 0.9]], 2.8, c);
  line(ctx, x - s * 1.05, y - s * 0.9, x + s * 1.05, y - s * 0.9, 2.2, c);
  line(ctx, x - s * 0.8, y - s * 0.9, x - s * 0.8, y, 2.4, c);
  line(ctx, x + s * 0.8, y - s * 0.9, x + s * 0.8, y, 2.4, c);
  line(ctx, x - s, y, x + s, y, 2.6, c);
  line(ctx, x - s * 0.27, y - s * 0.9, x - s * 0.27, y, 1.6, c);
  line(ctx, x + s * 0.27, y - s * 0.9, x + s * 0.27, y, 1.6, c);
}
function motif(ctx, gi, page) {
  var i, c = C_MD, dim = 'rgba(64,255,94,0.55)';
  if (gi === 0) { // 경포해변: 파라솔 + 소나무 + 해
    disc(ctx, 356, 58, 13, C_HI); ring(ctx, 356, 58, 22, 1.6, 'rgba(125,255,158,0.5)'); ring(ctx, 356, 58, 30, 1.1, 'rgba(125,255,158,0.3)');
    wave(ctx, 178, 240, 452, 'rgba(64,255,94,0.5)', 2, 5); wave(ctx, 196, 220, 452, 'rgba(64,255,94,0.35)', 1.8, 4);
    poly(ctx, [[120, 196], [168, 128], [216, 196]], 2.4, c); line(ctx, 168, 128, 168, 204, 2.6, c);
    for (i = 0; i < 4; i++) line(ctx, 168, 128, 128 + i * 27, 190, 1.4, dim);
    pine(ctx, 66, 208, 34, c); pine(ctx, 262, 206, 26, dim);
  } else if (gi === 1) { // 안목 커피거리: 큰 커피잔 + 바다
    wave(ctx, 190, 0, 452, 'rgba(64,255,94,0.45)', 2, 5); wave(ctx, 206, 0, 452, 'rgba(64,255,94,0.3)', 1.8, 4);
    rr(ctx, 156, 104, 140, 78, 10); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 3; ctx.stroke();
    arc(ctx, 306, 142, 30, -Math.PI / 2, Math.PI / 2, 3.4, C_HI);
    arc(ctx, 226, 118, 52, 0.1 * Math.PI, 0.9 * Math.PI, 2.2, dim);
    steam(ctx, 196, 96, 44, 'rgba(125,255,158,0.85)', 3); steam(ctx, 226, 92, 56, C_HI, 3.4); steam(ctx, 256, 96, 44, 'rgba(125,255,158,0.85)', 3);
    line(ctx, 140, 196, 312, 196, 3, c);
  } else if (gi === 2) { // 오죽헌: 검은 대나무 + 한옥
    hanok(ctx, 250, 196, 62, c);
    for (i = 0; i < 5; i++) {
      var bx = 52 + i * 26, bh = 130 + (i % 3) * 26;
      line(ctx, bx, 208, bx + 6, 208 - bh, 4, i % 2 ? dim : c);
      for (var k = 1; k < 5; k++) line(ctx, bx + k * 1.2 - 5, 208 - bh * k / 5, bx + k * 1.2 + 9, 208 - bh * k / 5, 1.8, dim);
      poly(ctx, [[bx + 6, 208 - bh], [bx + 34, 196 - bh], [bx + 8, 188 - bh]], 1.8, dim, true);
    }
  } else if (gi === 3) { // 중앙시장: 차양 줄 + 가게
    for (i = 0; i < 3; i++) {
      var sx = 84 + i * 142;
      for (var j = 0; j < 4; j++) fillPoly(ctx, [[sx - 62 + j * 31, 84], [sx - 31 + j * 31, 84], [sx - 26 + j * 31, 106], [sx - 67 + j * 31, 106]], j % 2 ? C_FILL : C_FILL2);
      poly(ctx, [[sx - 67, 106], [sx - 62, 84], [sx + 62, 84], [sx + 67, 106]], 2.2, c);
      line(ctx, sx - 54, 106, sx - 54, 200, 2.2, dim); line(ctx, sx + 54, 106, sx + 54, 200, 2.2, dim);
      fillPoly(ctx, [[sx - 58, 168], [sx + 58, 168], [sx + 58, 200], [sx - 58, 200]], C_FILL);
      line(ctx, sx - 58, 168, sx + 58, 168, 2.4, c);
      for (j = 0; j < 4; j++) disc(ctx, sx - 36 + j * 24, 158, 8, 'rgba(64,255,94,0.6)');
    }
    line(ctx, 0, 200, 452, 200, 2.4, c);
  } else if (gi === 4) { // 초당순두부: 두부 그릇 + 김
    arc(ctx, 226, 150, 104, 0.08 * Math.PI, 0.92 * Math.PI, 3.4, C_HI);
    line(ctx, 122, 150, 330, 150, 3, C_HI);
    rr(ctx, 176, 112, 44, 34, 5); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    rr(ctx, 228, 118, 38, 28, 5); ctx.strokeStyle = dim; ctx.stroke();
    steam(ctx, 196, 104, 48, 'rgba(125,255,158,0.85)', 3); steam(ctx, 240, 100, 58, C_HI, 3.4); steam(ctx, 278, 106, 42, 'rgba(125,255,158,0.85)', 3);
    line(ctx, 286, 96, 356, 56, 3.4, c); line(ctx, 296, 108, 364, 72, 3.4, dim); // 젓가락
    line(ctx, 176, 206, 276, 206, 3, dim);
  } else if (gi === 5) { // 정동진: 역 + 바다 위 일출 + 철길
    disc(ctx, 356, 128, 26, C_HI); ring(ctx, 356, 128, 38, 1.8, 'rgba(125,255,158,0.5)');
    wave(ctx, 168, 250, 452, 'rgba(64,255,94,0.55)', 2.2, 5); wave(ctx, 188, 230, 452, 'rgba(64,255,94,0.4)', 2, 4); wave(ctx, 206, 250, 452, 'rgba(64,255,94,0.3)', 1.8, 4);
    rr(ctx, 56, 118, 130, 66, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    poly(ctx, [[44, 118], [121, 84], [198, 118]], 2.8, c);
    textC(ctx, '정동진역', 121, 146, 'bold 17px sans-serif', C_HI);
    rr(ctx, 96, 156, 50, 28, 3); ctx.strokeStyle = dim; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, 0, 200, 260, 200, 3, c); line(ctx, 0, 210, 260, 210, 2, dim);
    for (i = 0; i < 7; i++) line(ctx, 16 + i * 38, 196, 16 + i * 38, 214, 2.4, dim);
    var st = null; try { st = page._load(); } catch (e) {}
    if (st && st.point && page._bearing !== null && page._bearing !== undefined) {
      var ang = page._bearing * Math.PI / 4 - Math.PI / 2;
      beam(ctx, 121, 196, 121 + Math.cos(ang) * 130, 196 + Math.sin(ang) * 100);
    }
  } else if (gi === 6) { // 선교장: 큰 한옥 + 연못
    hanok(ctx, 226, 168, 96, c);
    ctx.beginPath(); ctx.ellipse(226, 202, 150, 18, 0, 0, Math.PI * 2);
    ctx.strokeStyle = dim; ctx.lineWidth = 2; ctx.stroke();
    wave(ctx, 202, 120, 332, 'rgba(64,255,94,0.4)', 1.6, 3);
    pine(ctx, 52, 196, 40, dim); pine(ctx, 404, 196, 36, dim);
    textC(ctx, '99칸', 226, 52, 'bold 16px sans-serif', C_HI);
  } else if (gi === 7) { // 경포호: 호수 + 경포대 + 소나무
    ctx.beginPath(); ctx.ellipse(226, 168, 196, 46, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.08)'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    wave(ctx, 160, 90, 362, 'rgba(64,255,94,0.45)', 1.8, 4); wave(ctx, 182, 70, 382, 'rgba(64,255,94,0.3)', 1.6, 3);
    hanok(ctx, 226, 128, 44, C_HI);
    pine(ctx, 58, 150, 36, c); pine(ctx, 398, 150, 32, c); pine(ctx, 96, 196, 26, dim);
    disc(ctx, 356, 52, 15, C_HI);
  } else if (gi === 8) { // 강릉역: 기차 정면 + 플랫폼
    rr(ctx, 156, 62, 140, 118, 16); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, 172, 80, 108, 44, 8); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, 226, 80, 226, 124, 2, dim);
    disc(ctx, 186, 152, 9, C_HI); disc(ctx, 266, 152, 9, C_HI);
    ring(ctx, 186, 152, 15, 1.4, 'rgba(125,255,158,0.5)'); ring(ctx, 266, 152, 15, 1.4, 'rgba(125,255,158,0.5)');
    line(ctx, 186, 180, 120, 216, 3, dim); line(ctx, 266, 180, 332, 216, 3, dim);
    for (i = 0; i < 4; i++) line(ctx, 158 - i * 12, 188 + i * 8, 294 + i * 12, 188 + i * 8, 2.2, dim);
    textC(ctx, '강릉역', 226, 48, 'bold 16px sans-serif', C_HI);
  } else if (gi === 9) { // 대관령: 굽은 고갯길 + 양
    fillPoly(ctx, [[0, 224], [0, 150], [120, 84], [250, 120], [360, 60], [452, 110], [452, 224]], C_FILL);
    poly(ctx, [[0, 150], [120, 84], [250, 120], [360, 60], [452, 110]], 2.6, c);
    ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(20, 218);
    ctx.bezierCurveTo(140, 190, 90, 150, 200, 138);
    ctx.bezierCurveTo(310, 126, 270, 92, 392, 78); ctx.stroke();
    for (i = 0; i < 5; i++) {
      var sx2 = 70 + i * 76, sy2 = 196 - (i % 2) * 34;
      ctx.beginPath(); ctx.ellipse(sx2, sy2, 17, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = dim; ctx.lineWidth = 2; ctx.stroke();
      disc(ctx, sx2 + 18, sy2 - 4, 6, dim);
      line(ctx, sx2 - 8, sy2 + 10, sx2 - 8, sy2 + 20, 2.2, dim); line(ctx, sx2 + 8, sy2 + 10, sx2 + 8, sy2 + 20, 2.2, dim);
    }
  } else if (gi === 10) { // 단오제: 탈 + 깃발 줄
    ctx.strokeStyle = dim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.quadraticCurveTo(226, 84, 452, 44); ctx.stroke();
    for (i = 0; i < 9; i++) {
      var fx = 28 + i * 50, fy = 50 + Math.sin(i / 8 * Math.PI) * 22;
      fillPoly(ctx, [[fx, fy], [fx + 26, fy + 4], [fx + 4, fy + 30]], i % 2 ? 'rgba(64,255,94,0.5)' : 'rgba(125,255,158,0.7)');
    }
    ctx.beginPath(); ctx.ellipse(226, 152, 56, 64, 0, 0, Math.PI * 2);
    ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 3; ctx.stroke();
    arc(ctx, 200, 134, 15, Math.PI * 1.05, Math.PI * 1.95, 3.4, C_HI);
    arc(ctx, 252, 134, 15, Math.PI * 1.05, Math.PI * 1.95, 3.4, C_HI);
    disc(ctx, 200, 142, 4.5, C_HI); disc(ctx, 252, 142, 4.5, C_HI);
    arc(ctx, 226, 168, 26, 0.15 * Math.PI, 0.85 * Math.PI, 3.4, C_HI);
    disc(ctx, 226, 156, 6, c);
  } else if (gi === 11) { // 아르떼뮤지엄: 파도 벽
    for (i = 0; i < 7; i++) wave(ctx, 62 + i * 22, 36, 416, i % 2 ? 'rgba(64,255,94,0.5)' : 'rgba(125,255,158,0.75)', 2.6, 9);
    rr(ctx, 36, 42, 380, 168, 8); ctx.strokeStyle = dim; ctx.lineWidth = 2.2; ctx.stroke();
    textC(ctx, '9 + 5 = ?', 226, 34, 'bold 18px sans-serif', C_HI);
  } else if (gi === 12) { // 하슬라: 언덕 위 조각 손
    fillPoly(ctx, [[0, 224], [90, 140], [240, 168], [360, 120], [452, 160], [452, 224]], C_FILL);
    poly(ctx, [[0, 224], [90, 140], [240, 168], [360, 120], [452, 160], [452, 224]], 2.4, c);
    wave(ctx, 206, 280, 452, 'rgba(64,255,94,0.45)', 1.8, 4);
    // 손 조각: 손바닥 + 손가락
    rr(ctx, 196, 96, 52, 62, 14); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 3; ctx.stroke();
    for (i = 0; i < 4; i++) { rr(ctx, 198 + i * 13, 58 - (i === 1 || i === 2 ? 12 : 0), 10, 44 + (i === 1 || i === 2 ? 12 : 0), 5); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke(); }
    line(ctx, 196, 128, 168, 104, 5, C_HI);
    pine(ctx, 96, 176, 30, dim); pine(ctx, 356, 168, 28, dim);
  } else if (gi === 13) { // 주문진항: 배들 + 방파제 등대
    wave(ctx, 196, 0, 452, 'rgba(64,255,94,0.5)', 2, 5); wave(ctx, 212, 0, 452, 'rgba(64,255,94,0.35)', 1.8, 4);
    for (i = 0; i < 4; i++) {
      var bx2 = 66 + i * 92, by2 = 178 - (i % 2) * 16;
      poly(ctx, [[bx2 - 36, by2], [bx2 + 36, by2], [bx2 + 24, by2 + 16], [bx2 - 24, by2 + 16]], 2.4, c, true);
      line(ctx, bx2, by2, bx2, by2 - 44, 2.4, dim);
      poly(ctx, [[bx2, by2 - 44], [bx2, by2 - 4], [bx2 + 26, by2 - 4]], 1.8, dim, true);
      rr(ctx, bx2 - 26, by2 - 18, 24, 18, 3); ctx.strokeStyle = dim; ctx.lineWidth = 1.8; ctx.stroke();
    }
    poly(ctx, [[414, 196], [424, 104], [440, 104], [448, 196]], 2.6, C_HI, true);
    line(ctx, 420, 150, 444, 150, 3, C_HI); disc(ctx, 432, 94, 8, C_HI); ring(ctx, 432, 94, 15, 1.4, 'rgba(125,255,158,0.5)');
  } else if (gi === 14) { // 올림픽파크: 빙상장 지붕 + 오륜
    poly(ctx, [[56, 176], [130, 104], [322, 104], [396, 176]], 3, c);
    line(ctx, 56, 176, 396, 176, 3, c);
    for (i = 0; i < 5; i++) line(ctx, 104 + i * 60, 176, 150 + i * 40, 108, 1.6, dim);
    ctx.beginPath(); ctx.ellipse(226, 196, 170, 20, 0, 0, Math.PI * 2);
    ctx.strokeStyle = dim; ctx.lineWidth = 2; ctx.stroke();
    var rings = [[166, 66], [196, 66], [226, 66], [181, 80], [211, 80]];
    for (i = 0; i < 5; i++) ring(ctx, rings[i][0] + 30, rings[i][1], 14, 2.6, C_HI);
    textC(ctx, '2018', 226, 150, 'bold 16px sans-serif', C_HI);
  } else if (gi === 15) { // 커피박물관: 맷돌 그라인더
    rr(ctx, 176, 58, 100, 44, 8); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(196 + (i % 3) * 30, 72 + Math.floor(i / 3) * 18, 10, 7, 0.6, 0, Math.PI * 2); ctx.strokeStyle = dim; ctx.lineWidth = 1.8; ctx.stroke(); }
    poly(ctx, [[196, 102], [256, 102], [240, 138], [212, 138]], 2.4, c, true);
    rr(ctx, 186, 138, 80, 62, 8); ctx.strokeStyle = C_HI; ctx.lineWidth = 3; ctx.stroke();
    ring(ctx, 226, 169, 20, 2.4, C_HI); disc(ctx, 226, 169, 5, C_HI);
    line(ctx, 276, 78, 340, 52, 3.4, c); disc(ctx, 346, 50, 8, C_HI);
    steam(ctx, 120, 150, 40, 'rgba(125,255,158,0.7)', 2.6); steam(ctx, 332, 150, 40, 'rgba(125,255,158,0.7)', 2.6);
    line(ctx, 140, 206, 312, 206, 3, dim);
  } else if (gi === 16) { // 사진 명소: 겹친 사진 액자
    var frames = [[70, 56, -0.06], [176, 40, 0.04], [282, 60, -0.03]];
    for (i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(frames[i][0] + 50, frames[i][1] + 62); ctx.rotate(frames[i][2]);
      rr(ctx, -50, -62, 100, 124, 6); ctx.fillStyle = C_FILL; ctx.fill();
      ctx.strokeStyle = i === 1 ? C_HI : c; ctx.lineWidth = i === 1 ? 3 : 2.2; ctx.stroke();
      disc(ctx, 24, -34, 11, C_HI);
      poly(ctx, [[-42, 34], [-8, -12], [18, 16], [34, -2], [42, 34]], 2, dim);
      wave(ctx, 46, -42, 42, 'rgba(64,255,94,0.5)', 1.6, 3);
      ctx.restore();
    }
  } else if (gi === 17) { // 기념품: 쇼핑백들
    for (i = 0; i < 4; i++) {
      var gx = 76 + i * 100, gh = 92 + (i % 2) * 26;
      poly(ctx, [[gx - 36, 208 - gh], [gx + 36, 208 - gh], [gx + 30, 208], [gx - 30, 208]], 2.6, i === 1 ? C_HI : c, true);
      arc(ctx, gx, 208 - gh, 18, Math.PI, 0, 2.6, i === 1 ? C_HI : dim);
      disc(ctx, gx, 208 - gh / 2, 9, 'rgba(125,255,158,0.65)');
    }
    line(ctx, 20, 208, 432, 208, 2.4, dim);
  } else if (gi === 18) { // 날씨 옷차림: 해/구름 + 옷
    disc(ctx, 92, 66, 24, C_HI);
    for (i = 0; i < 8; i++) {
      var a = i / 8 * Math.PI * 2;
      line(ctx, 92 + Math.cos(a) * 32, 66 + Math.sin(a) * 32, 92 + Math.cos(a) * 42, 66 + Math.sin(a) * 42, 2.6, C_HI);
    }
    arc(ctx, 330, 84, 34, Math.PI * 0.9, Math.PI * 1.9, 3, c);
    arc(ctx, 372, 76, 28, Math.PI * 1.0, Math.PI * 2.05, 3, c);
    line(ctx, 300, 96, 402, 96, 3, c);
    for (i = 0; i < 4; i++) line(ctx, 316 + i * 26, 108, 308 + i * 26, 128, 2.4, dim);
    // 옷걸이 옷
    line(ctx, 226, 70, 226, 92, 3, c); arc(ctx, 226, 64, 9, Math.PI, 0, 2.6, c);
    poly(ctx, [[226, 92], [168, 118], [140, 168], [178, 182], [182, 150], [182, 210], [270, 210], [270, 150], [274, 182], [312, 168], [284, 118]], 2.8, C_HI, true);
    arc(ctx, 226, 96, 22, 0.1 * Math.PI, 0.9 * Math.PI, 2.4, c);
  } else if (gi === 19) { // 여행 기록: 해안 도장들
    coast(ctx);
    var recs = recordsOf(page);
    for (i = 0; i < Math.min(recs.length, 10); i++) {
      var px = 70 + (i % 5) * 72, py = 84 + Math.floor(i / 5) * 76;
      ring(ctx, px, py, 27, 2.6, C_HI); ring(ctx, px, py, 21, 1.4, 'rgba(125,255,158,0.55)');
      textC(ctx, String(recs[i].kind || '').slice(0, 4), px, py + 4, 'bold 11px sans-serif', C_HI);
    }
    if (!recs.length) textC(ctx, '아직 도장이 없습니다', 170, 120, '13px sans-serif', C_DIM);
  }
}
function stateOverlay(ctx, page, gi) {
  var d = page.data || {}, i;
  textC(ctx, TOOLS[gi], 226, 24, 'bold 17px sans-serif', C_HI);
  if (page._done) {
    ring(ctx, 404, 44, 24, 3, C_HI); ring(ctx, 404, 44, 18, 1.6, 'rgba(125,255,158,0.55)');
    textC(ctx, '끝', 404, 50, 'bold 15px sans-serif', C_HI);
  }
  if (typeof page._step === 'number' && gi !== 19) {
    // 다섯 발자국
    for (i = 0; i < 5; i++) {
      var fx = 146 + i * 40, fy = 216 - (i % 2) * 6;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(i % 2 ? 0.3 : -0.3);
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = i < page._step ? C_HI : (i === page._step ? 'rgba(125,255,158,0.55)' : 'rgba(64,255,94,0.25)'); ctx.fill();
      ctx.restore();
    }
    textC(ctx, String(d.big || ''), 226, 44, 'bold 14px sans-serif', C_MD);
  } else if (typeof page._opt === 'number') {
    textC(ctx, String(d.r0 || ''), 226, 44, 'bold 14px sans-serif', C_MD);
    for (i = 0; i < 3; i++) {
      var ox = 106 + i * 120, hot = i === page._opt;
      ctx.beginPath(); ctx.ellipse(ox, 216, 52, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
      ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.8 : 1.8; ctx.stroke();
      var opt = String(d['r' + (i + 1)] || '').replace(/^[>-] /, ''); textC(ctx, opt, ox, 221, (hot ? 'bold ' : '') + (opt.length > 8 ? '10px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
  } else if (typeof page._count === 'number') {
    var goal = gi === 9 ? 10 : 12;
    for (i = 0; i < goal; i++) {
      var cx = 226 - (goal - 1) * 17 + i * 34;
      disc(ctx, cx, 214, i < page._count ? 8 : 5, i < page._count ? C_HI : 'rgba(64,255,94,0.3)');
      if (i < page._count) ring(ctx, cx, 214, 12, 1.2, 'rgba(125,255,158,0.5)');
    }
    textC(ctx, page._count + ' / ' + goal, 404, 44, 'bold 16px sans-serif', C_HI);
  } else if (typeof page._zone === 'number') {
    var zones = ['왼쪽', '가운데', '오른쪽'];
    for (i = 0; i < 3; i++) {
      var zx = 106 + i * 120, hot2 = i === page._zone;
      arc(ctx, zx, 216, 34, Math.PI, 0, hot2 ? 3.4 : 2, hot2 ? C_HI : C_DIM);
      textC(ctx, zones[i], zx, 212, (hot2 ? 'bold 13px' : '12px') + ' sans-serif', hot2 ? C_HI : C_DIM);
    }
    textC(ctx, '목표 ' + String(d.big || '') + ' · ' + ((page._round || 0) + 1) + '/6', 226, 44, 'bold 14px sans-serif', C_MD);
  } else if (page._marks) {
    for (i = 0; i < 4; i++) {
      var mx = 146 + i * 54, done = page._marks[i], cur = i === page._idx;
      if (cur) ring(ctx, mx, 212, 15, 1.8, C_HI);
      disc(ctx, mx, 212, done ? 8 : 5, done ? C_HI : C_DIM);
      if (done) poly(ctx, [[mx - 5, 212], [mx - 1, 217], [mx + 6, 206]], 2.4, '#000000');
    }
    textC(ctx, String(d.big || ''), 226, 44, 'bold 14px sans-serif', page._photo ? C_HI : C_MD);
  } else if (gi === 5) {
    textC(ctx, String(d.big || ''), 226, 44, 'bold 15px sans-serif', C_MD);
  } else if (gi === 19) {
    textC(ctx, String(d.big || ''), 170, 48, 'bold 15px sans-serif', C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    coast(ctx);
    var sel = page._idx || 0;
    beam(ctx, 36, 220, STATION[sel][0], STATION[sel][1]);
    person(ctx, 36, 222, 10, C_MD);
    for (i = 0; i < 20; i++) {
      var hot = i === sel, x = STATION[i][0], y = STATION[i][1];
      if (hot) { ring(ctx, x, y, 13, 1.8, 'rgba(125,255,158,0.7)'); ring(ctx, x, y, 19, 1.1, 'rgba(125,255,158,0.35)'); }
      disc(ctx, x, y, hot ? 6 : 3.6, hot ? C_HI : C_DIM);
      textC(ctx, String(i + 1), x, y - 10, (hot ? 'bold 12px' : '9px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, TOOLS[sel], 168, 24, 'bold 17px sans-serif', C_HI);
    textC(ctx, '해안과 철길 위 스무 역', 168, 42, '11px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    motif(ctx, gi, page);
    stateOverlay(ctx, page, gi);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
