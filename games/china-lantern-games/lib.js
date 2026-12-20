import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix before every action key and is
// explicitly ignored, never booked, never executed. Otherwise keydown records,
// paired keyup always swallowed however long held, orphan keyup (Simulator
// swipe) executes; auto-repeat keydown does not re-execute. Module-level, so
// the ledger is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return false; }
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
  try { var st = page._rawLoad(); return (st && st.records) || []; } catch (e) { return []; }
}

// Lantern corridor (v1.1.0): a pergola beam crosses the canvas and the twenty
// games hang under it as twenty differently shaped lanterns (flower, dragon,
// riddle scroll, tangyuan bowl, abacus, rabbit, palace, float, moon, sugar
// painting...); the chosen lantern lights, a lantern with a best score keeps
// a small flame. Each game page draws its own lantern face plus its progress:
// counted lanterns light one by one, direction games show left/mid/right
// lanterns, quiz and math hang three option lanterns, step games walk five
// lanterns along the corridor, and the record page lights the whole corridor.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var GAMES = [
  { name: '花灯数数', kind: 'count', target: 12 },
  { name: '龙灯方向', kind: 'dir', targets: ['左', '右', '中', '左', '右', '中'] },
  { name: '灯谜问答', kind: 'quiz', q: '元宵节吃什么？', opts: ['汤圆', '饺子', '月饼'] },
  { name: '汤圆步骤', kind: 'step', steps: ['和面', '包馅', '搓圆', '下锅', '出锅'] },
  { name: '灯会算数', kind: 'quiz', q: '7 + 5 = ？', opts: ['12', '11', '13'] },
  { name: '兔灯数数', kind: 'count', target: 10 },
  { name: '舞龙方向', kind: 'dir', targets: ['右', '中', '左', '右', '中', '左'] },
  { name: '花灯问答', kind: 'quiz', q: '元宵灯会挂什么？', opts: ['花灯', '风筝', '雨伞'] },
  { name: '剪纸步骤', kind: 'step', steps: ['选红纸', '折纸', '剪花样', '展开', '贴窗上'] },
  { name: '赏灯算数', kind: 'quiz', q: '9 + 4 = ？', opts: ['13', '12', '14'] },
  { name: '宫灯数数', kind: 'count', target: 15 },
  { name: '花车方向', kind: 'dir', targets: ['中', '左', '右', '中', '左', '右'] },
  { name: '元宵问答', kind: 'quiz', q: '元宵节在农历哪天？', opts: ['正月十五', '正月初一', '腊月三十'] },
  { name: '做灯步骤', kind: 'step', steps: ['扎骨架', '糊灯纸', '画图案', '装灯芯', '点灯'] },
  { name: '年货算数', kind: 'quiz', q: '6 + 8 = ？', opts: ['14', '13', '15'] },
  { name: '糖画数数', kind: 'count', target: 8 },
  { name: '灯笼方向', kind: 'dir', targets: ['左', '中', '右', '左', '中', '右'] },
  { name: '民俗问答', kind: 'quiz', q: '舞龙舞狮在哪个节日常见？', opts: ['元宵节', '清明节', '重阳节'] },
  { name: '团圆步骤', kind: 'step', steps: ['摆桌', '上菜', '吃汤圆', '赏花灯', '合影'] },
  { name: '灯会记录', kind: 'count', target: 6 }
];
// shape index per game: 0 round 1 dragon 2 scroll 3 bowl 4 abacus 5 rabbit
// 6 palace 7 lotus 8 paper-cut 9 eye 10 float 11 moon 12 frame 13 bag
// 14 sugar 15 mask 16 table 17 record scroll
var SHAPE = [7, 1, 2, 3, 4, 5, 1, 0, 8, 9, 6, 10, 11, 12, 13, 14, 0, 15, 16, 17];
function lanternBody(ctx, x, y, r, lit, shape) {
  var c = lit ? C_HI : C_DIM, i;
  line(ctx, x, y - r - 14, x, y - r * 0.8, 1.8, c);
  if (shape === 6) { // palace hex lantern
    var pts = [];
    for (i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2 + Math.PI / 6; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 1.08]); }
    fillPoly(ctx, pts, lit ? 'rgba(125,255,158,0.30)' : C_FILL);
    poly(ctx, pts, lit ? 2.6 : 1.9, c, true);
    for (i = 0; i < 6; i++) line(ctx, x, y, pts[i][0], pts[i][1], 1.1, C_FAINT);
  } else if (shape === 7) { // lotus lantern
    for (i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(x + i * r * 0.42, y + Math.abs(i) * r * 0.14, r * 0.34, r * (1 - Math.abs(i) * 0.16), i * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = lit ? 'rgba(125,255,158,0.22)' : C_FILL; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = lit ? 2.4 : 1.8; ctx.stroke();
    }
  } else if (shape === 5) { // rabbit lantern: long ears over round body
    ctx.beginPath(); ctx.ellipse(x - r * 0.36, y - r * 1.05, r * 0.2, r * 0.62, -0.18, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + r * 0.36, y - r * 1.05, r * 0.2, r * 0.62, 0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit ? 'rgba(125,255,158,0.30)' : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = lit ? 2.6 : 1.9; ctx.stroke();
    disc(ctx, x - r * 0.3, y - r * 0.14, 2.6, c); disc(ctx, x + r * 0.3, y - r * 0.14, 2.6, c);
    arc(ctx, x, y + r * 0.16, r * 0.22, 0.2, Math.PI - 0.2, 1.8, c);
  } else {
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.84, r, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit ? 'rgba(125,255,158,0.30)' : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = lit ? 2.6 : 1.9; ctx.stroke();
    for (i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(x, y + i * r * 0.46, r * 0.84 * Math.sqrt(Math.max(0.05, 1 - i * i * 0.21)), r * 0.17, 0, 0, Math.PI * 2);
      ctx.strokeStyle = lit ? C_MD : C_FAINT; ctx.lineWidth = 1.3; ctx.stroke();
    }
  }
  rr(ctx, x - r * 0.34, y - r - 5, r * 0.68, 6, 2); ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.stroke();
  rr(ctx, x - r * 0.34, y + r - 1, r * 0.68, 6, 2); ctx.stroke();
  line(ctx, x, y + r + 5, x, y + r + 15, 1.8, c);
  for (i = -1; i <= 1; i++) line(ctx, x + i * 4, y + r + 15, x + i * 6, y + r + 24, 1.4, lit ? C_MD : C_DIM);
  if (lit) {
    disc(ctx, x, y, r * 0.26, 'rgba(125,255,158,0.55)');
    for (i = 0; i < 6; i++) {
      var a2 = i / 6 * Math.PI * 2 + 0.4;
      line(ctx, x + Math.cos(a2) * r * 1.14, y + Math.sin(a2) * r * 1.14, x + Math.cos(a2) * r * 1.34, y + Math.sin(a2) * r * 1.34, 2, C_HI);
    }
  }
}
function totem(ctx, gi, x, y, s, lit) {
  var c = lit ? C_HI : C_MD, i;
  if (gi === 0) { for (i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.34, s * 0.2, a, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.stroke(); } disc(ctx, x, y, s * 0.2, c); }
  else if (gi === 1 || gi === 6) { // dragon head with horns and whiskers
    poly(ctx, [[x - s * 0.7, y + s * 0.5], [x - s * 0.75, y - s * 0.3], [x - s * 0.2, y - s * 0.65], [x + s * 0.55, y - s * 0.5], [x + s * 0.85, y - s * 0.05], [x + s * 0.5, y + s * 0.3], [x + s * 0.7, y + s * 0.6], [x, y + s * 0.55]], 2.4, c, true);
    disc(ctx, x + s * 0.25, y - s * 0.28, 3.4, c);
    poly(ctx, [[x - s * 0.3, y - s * 0.62], [x - s * 0.62, y - s * 1.05], [x - s * 0.05, y - s * 0.85]], 2.2, c);
    poly(ctx, [[x + s * 0.8, y], [x + s * 1.25, y - s * 0.3]], 2, c);
    poly(ctx, [[x + s * 0.8, y + s * 0.2], [x + s * 1.2, y + s * 0.5]], 2, c);
    for (i = 0; i < 4; i++) poly(ctx, [[x - s * 0.5 + i * s * 0.3, y + s * 0.52], [x - s * 0.35 + i * s * 0.3, y + s * 0.78], [x - s * 0.2 + i * s * 0.3, y + s * 0.52]], 1.8, c);
  }
  else if (gi === 2 || gi === 19) { // riddle / record scroll
    rr(ctx, x - s * 0.55, y - s * 0.85, s * 1.1, s * 1.7, 4); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.stroke();
    line(ctx, x - s * 0.7, y - s * 0.85, x + s * 0.7, y - s * 0.85, 4, c);
    line(ctx, x - s * 0.7, y + s * 0.85, x + s * 0.7, y + s * 0.85, 4, c);
    textC(ctx, gi === 2 ? '谜' : '记', x, y + s * 0.32, 'bold ' + Math.round(s * 0.95) + 'px sans-serif', c);
  }
  else if (gi === 3) { // tangyuan bowl
    ctx.beginPath(); ctx.arc(x, y - s * 0.1, s * 0.95, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.1, s * 0.95, s * 0.22, 0, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    ring(ctx, x - s * 0.42, y - s * 0.28, s * 0.3, 2.2, c); ring(ctx, x + s * 0.1, y - s * 0.42, s * 0.34, 2.2, c); ring(ctx, x + s * 0.58, y - s * 0.24, s * 0.27, 2.2, c);
    steam(ctx, x - s * 0.3, y - s * 0.72, s * 0.5, C_DIM, 2); steam(ctx, x + s * 0.3, y - s * 0.72, s * 0.55, C_DIM, 2);
  }
  else if (gi === 4) { // abacus
    rr(ctx, x - s, y - s * 0.72, s * 2, s * 1.44, 5); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, x - s, y - s * 0.18, x + s, y - s * 0.18, 2.4, c);
    for (i = 0; i < 5; i++) { var bx = x - s * 0.72 + i * s * 0.36; line(ctx, bx, y - s * 0.72, bx, y + s * 0.72, 1.4, C_DIM); disc(ctx, bx, y - s * 0.45 + (i % 2) * s * 0.14, s * 0.13, c); for (var k = 0; k < 3; k++) disc(ctx, bx, y + s * 0.08 + k * s * 0.26 + (i % 2) * s * 0.05, s * 0.13, i % 2 ? C_MD : c); }
  }
  else if (gi === 6) { // dragon dance: wavy body on poles
    wave(ctx, y - s * 0.2, x - s * 1.15, x + s * 0.75, c, 7, s * 0.34);
    wave(ctx, y + s * 0.12, x - s * 1.15, x + s * 0.75, C_MD, 3, s * 0.3);
    for (i = 0; i < 4; i++) line(ctx, x - s * 0.95 + i * s * 0.55, y + s * 0.05, x - s * 0.95 + i * s * 0.55, y + s * 0.95, 2.6, C_DIM);
    disc(ctx, x + s * 0.95, y - s * 0.32, s * 0.3, c);
    disc(ctx, x + s * 1.02, y - s * 0.42, 3, '#000000');
    poly(ctx, [[x + s * 0.82, y - s * 0.58], [x + s * 0.66, y - s * 0.95]], 2.6, c);
  }
  else if (gi === 9) { // watching lanterns: eye over lanterns
    poly(ctx, [[x - s, y - s * 0.35], [x, y - s * 0.95], [x + s, y - s * 0.35], [x, y + s * 0.25]], 2.6, c, true);
    ring(ctx, x, y - s * 0.35, s * 0.3, 2.6, c); disc(ctx, x, y - s * 0.35, s * 0.13, c);
    lanternBody(ctx, x - s * 0.55, y + s * 0.62, s * 0.3, lit, 0);
    lanternBody(ctx, x + s * 0.55, y + s * 0.62, s * 0.3, lit, 7);
  }
  else if (gi === 14) { // new-year goods bag
    poly(ctx, [[x - s * 0.62, y - s * 0.35], [x + s * 0.62, y - s * 0.35], [x + s * 0.85, y + s * 0.9], [x - s * 0.85, y + s * 0.9]], 2.8, c, true);
    arc(ctx, x, y - s * 0.35, s * 0.42, Math.PI, 0, 3, c);
    textC(ctx, '年货', x, y + s * 0.42, 'bold ' + Math.round(s * 0.62) + 'px sans-serif', c);
    ring(ctx, x - s * 0.45, y - s * 0.62, s * 0.24, 2.2, C_MD); ring(ctx, x + s * 0.4, y - s * 0.68, s * 0.28, 2.2, C_MD);
  }
  else if (gi === 5) { disc(ctx, x - s * 0.3, y - s * 0.1, 3, c); disc(ctx, x + s * 0.3, y - s * 0.1, 3, c); arc(ctx, x, y + s * 0.2, s * 0.24, 0.2, Math.PI - 0.2, 2, c); }
  else if (gi === 7) { lanternBody(ctx, x, y, s * 0.8, lit, 0); }
  else if (gi === 8) { // paper-cut: folded paper and scissors
    poly(ctx, [[x - s * 0.8, y + s * 0.8], [x - s * 0.8, y - s * 0.8], [x + s * 0.2, y - s * 0.8], [x + s * 0.2, y + s * 0.8]], 2.4, c, true);
    ring(ctx, x - s * 0.3, y - s * 0.25, s * 0.3, 2, c);
    for (i = 0; i < 6; i++) { var a3 = i / 6 * Math.PI * 2; disc(ctx, x - s * 0.3 + Math.cos(a3) * s * 0.3, y - s * 0.25 + Math.sin(a3) * s * 0.3, 2.6, c); }
    poly(ctx, [[x + s * 0.45, y - s * 0.75], [x + s * 0.95, y + s * 0.35]], 2.6, c);
    poly(ctx, [[x + s * 0.95, y - s * 0.55], [x + s * 0.5, y + s * 0.45]], 2.6, c);
    ring(ctx, x + s * 0.42, y + s * 0.62, s * 0.2, 2.2, c); ring(ctx, x + s * 0.98, y + s * 0.58, s * 0.2, 2.2, c);
  }
  else if (gi === 10) { textC(ctx, '宫', x, y + s * 0.36, 'bold ' + Math.round(s) + 'px sans-serif', c); }
  else if (gi === 11) { // flower float cart
    rr(ctx, x - s, y - s * 0.25, s * 2, s * 0.62, 6); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    ring(ctx, x - s * 0.55, y + s * 0.55, s * 0.3, 2.6, c); ring(ctx, x + s * 0.55, y + s * 0.55, s * 0.3, 2.6, c);
    lanternBody(ctx, x - s * 0.55, y - s * 0.72, s * 0.34, lit, 7);
    lanternBody(ctx, x + s * 0.5, y - s * 0.78, s * 0.38, lit, 0);
    poly(ctx, [[x - s, y - s * 0.25], [x, y - s * 0.55], [x + s, y - s * 0.25]], 2, C_DIM);
  }
  else if (gi === 12) { // full moon
    disc(ctx, x, y, s * 0.82, lit ? 'rgba(125,255,158,0.4)' : 'rgba(64,255,94,0.18)');
    ring(ctx, x, y, s * 0.82, 2.6, c);
    ring(ctx, x - s * 0.3, y - s * 0.2, s * 0.16, 1.6, C_DIM); ring(ctx, x + s * 0.34, y + s * 0.3, s * 0.2, 1.6, C_DIM);
    textC(ctx, '十五', x, y + s * 1.22, 'bold 13px sans-serif', c);
  }
  else if (gi === 13) { // lantern frame ribs and brush
    for (i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(4, s * 0.85 * Math.cos(i * 0.42)), s * 0.95, 0, 0, Math.PI * 2); ctx.strokeStyle = i === 0 ? c : C_DIM; ctx.lineWidth = 1.8; ctx.stroke(); }
    line(ctx, x + s * 0.7, y + s * 0.9, x + s * 1.25, y - s * 0.7, 4, c);
    poly(ctx, [[x + s * 0.7, y + s * 0.9], [x + s * 0.52, y + s * 1.18], [x + s * 0.88, y + s * 1.05]], 2.2, c, true);
  }
  else if (gi === 15) { // sugar painting ladle spiral
    arc(ctx, x, y, s * 0.8, 0.4, 5.4, 3.4, c);
    arc(ctx, x, y, s * 0.52, 2.2, 7.2, 3.2, C_MD);
    arc(ctx, x, y, s * 0.26, 4.0, 9.0, 3, c);
    line(ctx, x + s * 0.55, y - s * 0.62, x + s * 1.2, y - s * 1.15, 4, c);
    ring(ctx, x + s * 1.28, y - s * 1.22, s * 0.18, 2.6, c);
    line(ctx, x, y + s * 0.8, x, y + s * 1.2, 3.4, C_DIM);
  }
  else if (gi === 16) { lanternBody(ctx, x, y, s * 0.85, lit, 0); textC(ctx, '灯', x, y + s * 0.3, 'bold ' + Math.round(s * 0.8) + 'px sans-serif', c); }
  else if (gi === 17) { // lion mask
    ring(ctx, x, y, s * 0.85, 2.8, c);
    for (i = 0; i < 12; i++) { var a4 = i / 12 * Math.PI * 2; line(ctx, x + Math.cos(a4) * s * 0.85, y + Math.sin(a4) * s * 0.85, x + Math.cos(a4) * s * 1.08, y + Math.sin(a4) * s * 1.08, 2.4, C_MD); }
    ring(ctx, x - s * 0.34, y - s * 0.22, s * 0.2, 2.4, c); ring(ctx, x + s * 0.34, y - s * 0.22, s * 0.2, 2.4, c);
    disc(ctx, x - s * 0.34, y - s * 0.22, 3, c); disc(ctx, x + s * 0.34, y - s * 0.22, 3, c);
    disc(ctx, x, y + s * 0.08, s * 0.14, c);
    arc(ctx, x, y + s * 0.34, s * 0.42, 0.15, Math.PI - 0.15, 2.6, c);
    for (i = 0; i < 5; i++) line(ctx, x - s * 0.32 + i * s * 0.16, y + s * 0.62, x - s * 0.32 + i * s * 0.16, y + s * 0.78, 2.2, c);
  }
  else if (gi === 18) { // reunion table
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.25, s * 1.05, s * 0.42, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    ring(ctx, x, y + s * 0.18, s * 0.34, 2.2, c);
    ring(ctx, x - s * 0.62, y + s * 0.32, s * 0.2, 2, C_MD); ring(ctx, x + s * 0.62, y + s * 0.32, s * 0.2, 2, C_MD);
    line(ctx, x - s * 0.5, y + s * 0.58, x - s * 0.5, y + s * 0.95, 3, c);
    line(ctx, x + s * 0.5, y + s * 0.58, x + s * 0.5, y + s * 0.95, 3, c);
    person(ctx, x - s * 1.25, y + s * 0.75, s * 0.42, C_MD);
    person(ctx, x + s * 1.25, y + s * 0.75, s * 0.42, C_MD);
    lanternBody(ctx, x, y - s * 0.85, s * 0.36, lit, 0);
  }
}
function corridor(ctx, page, hotIdx, litAll) {
  var i, st = null;
  try { st = page._rawLoad(); } catch (e) {}
  var best = (st && st.best) || {};
  // pergola posts and beams
  line(ctx, 18, 224, 18, 44, 5, C_MD); line(ctx, 434, 224, 434, 44, 5, C_MD);
  line(ctx, 8, 44, 444, 44, 5, C_MD);
  line(ctx, 8, 58, 444, 58, 2.4, C_DIM);
  for (i = 0; i < 9; i++) line(ctx, 34 + i * 48, 44, 34 + i * 48, 58, 2, C_DIM);
  poly(ctx, [[18, 78], [52, 58]], 3, C_DIM); poly(ctx, [[434, 78], [400, 58]], 3, C_DIM);
  // two sagging strings of ten lanterns
  for (i = 0; i < 20; i++) {
    var row = i < 10 ? 0 : 1, col = i % 10;
    var x = 48 + col * 39.5;
    var sag = Math.sin(Math.PI * col / 9) * 12;
    var y = (row === 0 ? 98 : 168) + sag;
    if (col < 9) {
      var nx = 48 + (col + 1) * 39.5, nsag = Math.sin(Math.PI * (col + 1) / 9) * 12;
      ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.beginPath();
      ctx.moveTo(x, y - 30); ctx.quadraticCurveTo((x + nx) / 2, (row === 0 ? 98 : 168) + (sag + nsag) / 2 - 22, nx, (row === 0 ? 98 : 168) + nsag - 30); ctx.stroke();
    }
    var lit = litAll || i === hotIdx || (best[String(i)] || 0) > 0;
    lanternBody(ctx, x, y, i === hotIdx ? 19 : 15, lit, SHAPE[i]);
    if (i === hotIdx) ring(ctx, x, y, 27, 1.8, 'rgba(125,255,158,0.65)');
  }
}
function bestOf(page, gi) {
  try { var st = page._rawLoad(); return (st && st.best && st.best[String(gi)]) || 0; } catch (e) { return 0; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    corridor(ctx, page, idx, false);
    textC(ctx, GAMES[idx].name, 226, 30, 'bold 19px sans-serif', C_HI);
    var b = bestOf(page, idx);
    textC(ctx, b ? '最佳 ' + b : '还没玩过', 226, 224, '12px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    var g = GAMES[gi];
    var best = bestOf(page, gi);
    textC(ctx, g.name + (best ? ' · 最佳 ' + best : ''), 226, 26, 'bold 16px sans-serif', C_HI);
    if (gi === 19) {
      // record page: whole corridor, lanterns light with the count
      corridor(ctx, page, -1, !!page._done);
      var recs = recordsOf(page);
      textC(ctx, '已结算 ' + recs.length + ' 条 · 本页 ' + (page._count || 0) + ' / 6', 226, 224, 'bold 13px sans-serif', C_MD);
    } else if (g.kind === 'count') {
      lanternBody(ctx, 128, 104, 52, true, SHAPE[gi]);
      totem(ctx, gi, 128, 104, 30, true);
      var n = page._count || 0;
      textC(ctx, page._done ? '已结算 ' + n : n + ' / ' + g.target, 330, 78, 'bold 30px sans-serif', C_HI);
      var per = Math.ceil(g.target / 2);
      for (i = 0; i < g.target; i++) {
        var lx = 238 + (i % per) * (184 / Math.max(1, per - 1 || 1));
        var ly = 118 + Math.floor(i / per) * 52;
        lanternBody(ctx, lx, ly, 13, i < n, SHAPE[gi]);
      }
      textC(ctx, '点头数一个，灯亮一盏', 330, 212, '12px sans-serif', C_DIM);
    } else if (g.kind === 'dir') {
      var round = Math.min(page._round || 0, 5);
      var target = g.targets[round];
      var zones = ['左', '中', '右'];
      for (i = 0; i < 3; i++) {
        var zx = 96 + i * 130;
        lanternBody(ctx, zx, 96, zones[i] === target ? 42 : 32, zones[i] === target, SHAPE[gi]);
        textC(ctx, zones[i], zx, 168, (zones[i] === target ? 'bold 20px' : '16px') + ' sans-serif', zones[i] === target ? C_HI : C_DIM);
        if ((page._zone || 1) === i) { poly(ctx, [[zx - 12, 182], [zx + 12, 182], [zx, 196]], 2.6, C_HI, true); person(ctx, zx, 224, 10, C_MD); }
      }
      totem(ctx, gi, 226, 96, 20, true);
      textC(ctx, page._done ? '已结算 ' + (page._hits || 0) + ' / 6' : '第 ' + (round + 1) + ' / 6 轮 · 命中 ' + (page._hits || 0), 226, 52, 'bold 15px sans-serif', C_MD);
    } else if (g.kind === 'quiz') {
      totem(ctx, gi, 72, 104, 36, true);
      var qSize = textW(g.q, 19) > 300 ? 15 : 19;
      textC(ctx, g.q, 292, 66, 'bold ' + qSize + 'px sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var ox = 196 + i * 96, hot = (page._opt || 0) === i;
        lanternBody(ctx, ox, 128, hot ? 34 : 27, hot, SHAPE[gi]);
        var os = textW(g.opts[i], 15) > 84 ? 12 : 15;
        textC(ctx, g.opts[i], ox, 190, (hot ? 'bold ' : '') + os + 'px sans-serif', hot ? C_HI : C_DIM);
      }
      if (page._done) textC(ctx, '得分 ' + (page._score || 0), 292, 214, 'bold 15px sans-serif', C_MD);
    } else if (g.kind === 'step') {
      lanternBody(ctx, 92, 92, 44, true, SHAPE[gi]);
      totem(ctx, gi, 92, 92, 26, true);
      var step = page._step || 0;
      for (i = 0; i < 5; i++) {
        var sx = 196 + i * 56, sy = 150 - Math.sin(i / 4 * Math.PI) * 44;
        if (i > 0) {
          var px = 196 + (i - 1) * 56, py = 150 - Math.sin((i - 1) / 4 * Math.PI) * 44;
          ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.beginPath();
          ctx.moveTo(px, py - 26); ctx.quadraticCurveTo((px + sx) / 2, Math.min(py, sy) - 40, sx, sy - 26); ctx.stroke();
        }
        lanternBody(ctx, sx, sy, i === step && !page._done ? 24 : 19, i < step || !!page._done || i === step, SHAPE[gi]);
        var ss = textW(g.steps[i], 12) > 54 ? 10 : 12;
        textC(ctx, g.steps[i], sx, sy + 44, (i === step ? 'bold ' : '') + ss + 'px sans-serif', i === step ? C_HI : C_DIM);
      }
      textC(ctx, page._done ? '完成' : '第 ' + (step + 1) + ' / 5 步', 316, 56, 'bold 16px sans-serif', C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
