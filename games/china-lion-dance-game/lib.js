import wx from 'wx';
// 狮头正面作舞台，八式是鬃毛簇，招式落在耳眼口须四部位（v1.1.0）。机制、内容集、存储键、错误码与 v1.0.0 一致。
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

// 狮头正面作舞台：八式是鬃毛上八簇毛，招式落在耳、眼、口、须四部位，
// 选中的部位亮起，目标招式在鼓面上报出。
var MOVES = ['起势', '采青', '酣睡', '出洞', '抓痒', '施礼', '惊跃', '上楼台'];
var SEQ = [5, 1, 7, 0, 4, 6, 2, 3, 5, 1];
var ZONE = ['耳', '眼', '口', '须'];
function lionHead(ctx, cx, cy, s, zoneHot, selTuft) {
  var i;
  // 鬃毛：两圈 scallop
  for (i = 0; i < 16; i++) {
    var a = i / 16 * Math.PI * 2;
    var mx = cx + Math.cos(a) * s * 1.28, my = cy + Math.sin(a) * s * 1.18;
    var hot = selTuft === (i % 8) && i < 8;
    ring(ctx, mx, my, s * 0.34, hot ? 3 : 2, hot ? C_HI : 'rgba(64,255,94,0.5)');
    if (hot) disc(ctx, mx, my, s * 0.12, C_HI);
  }
  for (i = 0; i < 12; i++) {
    var a2 = (i + 0.5) / 12 * Math.PI * 2;
    ring(ctx, cx + Math.cos(a2) * s * 1.02, cy + Math.sin(a2) * s * 0.95, s * 0.26, 1.8, 'rgba(64,255,94,0.65)');
  }
  // 脸
  ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.92, s * 0.85, 0, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.6; ctx.stroke();
  // 耳（部位0）
  var earC = zoneHot === 0 ? C_HI : C_MD;
  ring(ctx, cx - s * 0.78, cy - s * 0.72, s * 0.24, zoneHot === 0 ? 3.4 : 2.2, earC);
  ring(ctx, cx + s * 0.78, cy - s * 0.72, s * 0.24, zoneHot === 0 ? 3.4 : 2.2, earC);
  if (zoneHot === 0) { disc(ctx, cx - s * 0.78, cy - s * 0.72, s * 0.1, C_HI); disc(ctx, cx + s * 0.78, cy - s * 0.72, s * 0.1, C_HI); }
  // 额镜 + 眉
  ring(ctx, cx, cy - s * 0.52, s * 0.17, 2.4, C_HI); disc(ctx, cx, cy - s * 0.52, s * 0.07, C_HI);
  arc(ctx, cx - s * 0.42, cy - s * 0.34, s * 0.24, Math.PI * 1.1, Math.PI * 1.9, 3, C_MD);
  arc(ctx, cx + s * 0.42, cy - s * 0.34, s * 0.24, Math.PI * 1.1, Math.PI * 1.9, 3, C_MD);
  // 眼（部位1）：大圆眼，选中时瞳孔放大发光
  var eyeC = zoneHot === 1 ? C_HI : C_MD;
  ring(ctx, cx - s * 0.42, cy - s * 0.12, s * 0.21, zoneHot === 1 ? 3.6 : 2.4, eyeC);
  ring(ctx, cx + s * 0.42, cy - s * 0.12, s * 0.21, zoneHot === 1 ? 3.6 : 2.4, eyeC);
  disc(ctx, cx - s * 0.42, cy - s * 0.12, s * (zoneHot === 1 ? 0.12 : 0.08), eyeC);
  disc(ctx, cx + s * 0.42, cy - s * 0.12, s * (zoneHot === 1 ? 0.12 : 0.08), eyeC);
  // 鼻
  poly(ctx, [[cx - s * 0.16, cy + s * 0.18], [cx + s * 0.16, cy + s * 0.18], [cx, cy + s * 0.36]], 2.4, C_MD, true);
  // 口（部位2）：大张口 + 齿 + 舌，选中时张得更开
  var open = zoneHot === 2 ? s * 0.34 : s * 0.2, mouthC = zoneHot === 2 ? C_HI : C_MD;
  ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.58, s * 0.46, open, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#000000'; ctx.fill(); ctx.strokeStyle = mouthC; ctx.lineWidth = zoneHot === 2 ? 3.4 : 2.4; ctx.stroke();
  for (i = -2; i <= 2; i++) poly(ctx, [[cx + i * s * 0.17 - s * 0.06, cy + s * 0.58 - open + 2], [cx + i * s * 0.17 + s * 0.06, cy + s * 0.58 - open + 2], [cx + i * s * 0.17, cy + s * 0.58 - open + s * 0.14]], 1.6, mouthC, true);
  arc(ctx, cx, cy + s * 0.58 + open * 0.4, s * 0.2, 0.15 * Math.PI, 0.85 * Math.PI, 2.2, mouthC);
  // 须（部位3）：两侧长须，选中时抖亮
  var whiskC = zoneHot === 3 ? C_HI : 'rgba(64,255,94,0.7)';
  for (i = 0; i < 3; i++) {
    var wy = cy + s * (0.42 + i * 0.16);
    ctx.strokeStyle = whiskC; ctx.lineWidth = zoneHot === 3 ? 3 : 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s * 0.5, wy); ctx.quadraticCurveTo(cx - s * 1.05, wy + s * 0.1, cx - s * 1.3, wy + s * (0.28 + i * 0.08)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s * 0.5, wy); ctx.quadraticCurveTo(cx + s * 1.05, wy + s * 0.1, cx + s * 1.3, wy + s * (0.28 + i * 0.08)); ctx.stroke();
  }
  // 下巴胡须
  for (i = -2; i <= 2; i++) line(ctx, cx + i * s * 0.18, cy + s * 0.82, cx + i * s * 0.24, cy + s * 1.08, 2, 'rgba(64,255,94,0.6)');
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    lionHead(ctx, 196, 112, 62, page._idx % 4, page._idx);
    // 八式沿右侧鼓边排开（不是列表行：贴着鼓面弧）
    ring(ctx, 376, 112, 54, 2.4, C_DIM); ring(ctx, 376, 112, 43, 1.4, C_FAINT);
    for (i = 0; i < 8; i++) {
      var a = -Math.PI / 2 + i / 8 * Math.PI * 2;
      var x = 376 + Math.cos(a) * 48, y = 112 + Math.sin(a) * 48, hot = i === page._idx;
      disc(ctx, x, y, hot ? 5 : 3, hot ? C_HI : C_DIM);
      textC(ctx, MOVES[i], 376 + Math.cos(a) * 68, 112 + Math.sin(a) * 68 + 4, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    textC(ctx, MOVES[page._idx] + ' · 落在' + ZONE[page._idx % 4], 196, 216, 'bold 15px sans-serif', C_HI);
  } else if (kind === 'play') {
    var target = SEQ[Math.min(page._round || 0, 9)];
    lionHead(ctx, 170, 110, 60, (page._sel || 0) % 4, page._sel);
    // 目标鼓：右上，鼓面写目标招式与部位
    ring(ctx, 372, 74, 52, 3, C_HI); ring(ctx, 372, 74, 42, 1.6, 'rgba(125,255,158,0.5)');
    for (i = 0; i < 10; i++) {
      var a2 = i / 10 * Math.PI * 2;
      disc(ctx, 372 + Math.cos(a2) * 52, 74 + Math.sin(a2) * 52, 2.6, C_MD);
    }
    textC(ctx, '目标', 372, 52, '11px sans-serif', C_DIM);
    textC(ctx, MOVES[target], 372, 82, 'bold 22px sans-serif', C_HI);
    textC(ctx, '落在' + ZONE[target % 4], 372, 104, '12px sans-serif', C_MD);
    line(ctx, 344, 122, 332, 156, 3, C_DIM); line(ctx, 400, 122, 412, 156, 3, C_DIM); // 鼓架
    // 十轮梅花桩进度
    for (i = 0; i < 10; i++) {
      var px = 286 + i * 17;
      line(ctx, px, 196, px, 178, 3, i < page._round ? C_HI : C_DIM);
      disc(ctx, px, 174, i < page._round ? 5 : 3.4, i < page._round ? C_HI : C_DIM);
    }
    textC(ctx, page._done ? ('已结算 ' + page._hits + '/10') : ('第 ' + (page._round + 1) + ' 轮 · 你的招式 ' + MOVES[page._sel] + ' · 命中 ' + page._hits), 226, 216, 'bold 14px sans-serif', C_HI);
  } else {
    // record：梅花桩阵，每次结算在一根桩上留一面小旗，鼓在侧
    var recs = recordsOf(page);
    textC(ctx, '舞狮记录 ' + recs.length + ' 次', 226, 36, 'bold 16px sans-serif', C_HI);
    ring(ctx, 64, 150, 42, 3, C_DIM); ring(ctx, 64, 150, 32, 1.4, C_FAINT);
    textC(ctx, '鼓', 64, 158, 'bold 18px sans-serif', C_DIM);
    var heights = [150, 118, 164, 132, 176, 108, 146, 124];
    for (i = 0; i < 8; i++) {
      var px2 = 150 + i * 38, top = 210 - heights[i] * 0.55;
      line(ctx, px2, 212, px2, top, 5, 'rgba(64,255,94,0.55)');
      disc(ctx, px2, top - 4, 9, C_FILL2); ring(ctx, px2, top - 4, 9, 2, C_MD);
      if (i < recs.length) {
        line(ctx, px2, top - 4, px2, top - 34, 2.2, C_HI);
        fillPoly(ctx, [[px2, top - 34], [px2 + 24, top - 27], [px2, top - 20]], 'rgba(125,255,158,0.8)');
        textC(ctx, String(recs[i].item || ''), px2 + 8, top - 42, '10px sans-serif', C_DIM);
      }
    }
    if (!recs.length) textC(ctx, '还没有结算记录，桩上无旗', 300, 84, '13px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
