import wx from 'wx';

// 看向代说 (CC16) 公用库 v1.2.5
// 界面语言 = 策划案里的视线扇区图：眼部原点在左下，视线锥扇形展开指向右侧候选；
// 选中扇区高亮，点头确认时代说扇区收束成一束并发出声波。存储/TTS/错误码与 v1.0.0 一致。

export var KEY = 'sayByLookingV1';
export var SLUG = 'say-by-looking';
export var VERSION = '1.2.5';
export var DEF = { selected: 0, checked: {}, records: [] };

export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.20)';
export var C_BG = '#04140a';

export function rawLoad() {
  try {
    var v = wx.getStorageSync(KEY);
    if (v) return (typeof v === 'string') ? JSON.parse(v) : v;
  } catch (e) {}
  return null;
}
export function load() {
  var v = rawLoad();
  if (v) return v;
  return { selected: 0, checked: {}, records: [] };
}
export function save(page, st) {
  try { wx.setStorageSync(KEY, st); } catch (e) { fail(page, 'E5001', 'storage write'); }
}
export function fail(page, code, orig) {
  try {
    var st = rawLoad() || { selected: 0, checked: {}, records: [] };
    st.lastError = { code: code, slug: SLUG, version: VERSION, orig: String(orig).slice(0, 60) };
    try { wx.setStorageSync(KEY, st); } catch (e2) {}
  } catch (e) {}
  if (page) page.setData({ evt: code + ' ' + String(orig).slice(0, 40) });
}
export function speak(page, text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') { fail(page, 'E3005', 'tts unavailable'); return false; }
    speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
    return true;
  } catch (e) { fail(page, 'E3005', 'speak'); return false; }
}
export function nav(page, url) {
  try { wx.navigateTo({ url: url }); } catch (e) { fail(page, 'E8001', 'navigate'); }
}
export function back(page) {
  try { wx.navigateBack(); } catch (e) { fail(page, 'E8001', 'back'); }
}
// ---- 按键去重（Simulator 兼容，v1.2.1；长按修复 v1.2.3；滑动误执行修复 v1.2.4/v1.2.5）----
// v1.2.5 定案（key-probe Studio 原文 2026-12-20）：每个镜腿手势前宿主先送 GlobalHook
// keydown/keyup 对——滑动=GlobalHook 对+Arrow 对，单击=GlobalHook 对+Enter 对，
// 双击=GlobalHook 对+Backspace 对，无 nod、无 TAP。GlobalHook 是宿主前缀、不是确认：
// 此前与 Enter 同账，滑动的 GlobalHook keydown 先执行主动作（进选句/误代说），
// Arrow 随后才移选。现显式忽略 GlobalHook（不记账、不执行），未知 code 一律忽略。
// v1.2.4：三页屏上标签改非交互 view、无可聚焦按钮。
// 真机 keydown+keyup 成对到达。三页双监听靠这里去重：keydown 处理并记账，配对的 keyup
// 一律吞掉——不设时间窗：长按 Enter 超过旧 800ms 窗松开时，keyup 曾被当新确认在选句页
// 误代说（2026-12-20 审计实跑复现），与「未点头不发声」冲突。无配对 keydown 的 keyup
// （模拟器滑动）照常处理，滑动可移焦点走通流程。
// 长按的重复 keydown（auto-repeat）不执行、只刷新账本时间；账本超过 5s 未见 keyup 视为
// keyup 丢失，下一次 keydown 按新按压处理，避免账本残留把按键锁死。
// 账本在 lib 模块级、跨页共享：Enter 跳页后落在新页的 keyup 也会被吞，不误触发新页主确认（如误代说）。
// 快速连滑（up,up 或 down/up/down/up）逐次处理。
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return false;
  var k = key;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[k];
    _keyDownAt[k] = now;
    if (prev && now - prev < 5000) return false; // 长按重复 keydown：不执行
    return true;
  }
  if (_keyDownAt[k]) { delete _keyDownAt[k]; return false; } // 配对 keyup：无论按了多久都吞
  return true;
}
export function canvas(page, id) {
  try {
    var ctx = wx.createCanvasContext(id);
    if (!ctx) { fail(page, 'E2002', 'canvas'); return null; }
    return ctx;
  } catch (e) { fail(page, 'E2002', 'canvas'); return null; }
}

// ---- 扇区绘制原语 ----
// 画布 452x244。眼部原点 EYE，候选列在右侧 TX..452，行中心由调用方给。
export var EYE = { x: 58, y: 178 };
export var TX = 238; // 候选文字列起点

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
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function textC(ctx, s, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color;
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  ctx.fillText(s, cx - w / 2, y);
}

// 一片扇区：从眼部原点张开到右侧 [y0,y1] 的楔形。hot=选中高亮，beam=收束束。
export function wedge(ctx, y0, y1, hot, beam) {
  var ex = EYE.x, ey = EYE.y, x = TX - 34;
  ctx.beginPath();
  ctx.moveTo(ex, ey); ctx.lineTo(x, y0); ctx.lineTo(x, y1); ctx.closePath();
  ctx.fillStyle = beam ? 'rgba(125,255,158,0.30)' : (hot ? 'rgba(64,255,94,0.22)' : 'rgba(64,255,94,0.05)');
  ctx.fill();
  if (hot || beam) {
    line(ctx, ex, ey, x, y0, beam ? 2.4 : 1.8, C_HI);
    line(ctx, ex, ey, x, y1, beam ? 2.4 : 1.8, C_HI);
  }
}
// 整个候选区的扇面外框 + 虚线扫掠弧（视线扫过全部候选）
export function sectorFrame(ctx, topY, botY) {
  var ex = EYE.x, ey = EYE.y, x = TX - 34;
  line(ctx, ex, ey, x, topY, 1.6, C_MD);
  line(ctx, ex, ey, x, botY, 1.6, C_MD);
  // 虚线弧：半径取到候选列的距离
  var r = x - ex + 6;
  var a0 = Math.atan2(topY - ey, x - ex), a1 = Math.atan2(botY - ey, x - ex);
  ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4;
  var steps = 36, i;
  for (i = 0; i < steps; i++) {
    if (i % 2 === 1) continue;
    var t0 = a0 + (a1 - a0) * i / steps, t1 = a0 + (a1 - a0) * (i + 1) / steps;
    ctx.beginPath();
    ctx.arc(ex, ey, r, t0, t1);
    ctx.stroke();
  }
  // 弧上扫掠点
  var am = (a0 + a1) / 2;
  ctx.beginPath(); ctx.arc(ex + Math.cos(am) * r, ey + Math.sin(am) * r, 3, 0, Math.PI * 2);
  ctx.fillStyle = C_HI; ctx.fill();
}
// 眼：环 + 瞳 + 上方点头弧（箭头朝下前方 = 点头确认）
export function eye(ctx, nodHot) {
  var ex = EYE.x, ey = EYE.y;
  ctx.beginPath(); ctx.arc(ex, ey, 27, 0, Math.PI * 2);
  ctx.fillStyle = C_BG; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(ex + 6, ey - 4, 9, 0, Math.PI * 2);
  ctx.fillStyle = C_HI; ctx.fill();
  // 眼睑弧
  ctx.strokeStyle = C_MD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ex, ey, 34, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // 点头弧 + 箭头
  ctx.strokeStyle = nodHot ? C_HI : C_DIM; ctx.lineWidth = nodHot ? 3 : 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(ex, ey - 14, 46, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
  var tipA = Math.PI * 1.72;
  var tipX = ex + Math.cos(tipA) * 46, tipY = ey - 14 + Math.sin(tipA) * 46;
  line(ctx, tipX, tipY, tipX - 13, tipY - 3, nodHot ? 3 : 2.2, nodHot ? C_HI : C_DIM);
  line(ctx, tipX, tipY, tipX - 4, tipY + 12, nodHot ? 3 : 2.2, nodHot ? C_HI : C_DIM);
  textC(ctx, '点头=确认', ex, ey + 42, '10px sans-serif', nodHot ? C_HI : C_DIM);
}
// 代说声波：从选中句右端向外三道弧（dim=true 时用暗色，供未选中的「看记录」焦点项）
export function waves(ctx, cx, cy, big, dim) {
  ctx.strokeStyle = dim ? C_DIM : C_HI; ctx.lineCap = 'round';
  var radii = big ? [12, 22, 32] : [9, 17, 25];
  for (var i = 0; i < radii.length; i++) {
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, radii[i], -0.95, 0.95); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = dim ? C_DIM : C_HI; ctx.fill();
}
// 候选行首圆点
export function dot(ctx, x, y, hot) {
  ctx.beginPath(); ctx.arc(x, y, hot ? 5 : 3.6, 0, Math.PI * 2);
  ctx.fillStyle = hot ? C_HI : C_DIM; ctx.fill();
  if (hot) {
    ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
  }
}

// 场景小图（线描，单色绿）：0买药 1问路 2点餐 3买票 4找厕所 5求助
export function sceneGlyph(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { // 药盒 + 十字
    rr(ctx, -s * 0.62, -s * 0.62, s * 1.24, s * 1.24, 4);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    line(ctx, 0, -s * 0.36, 0, s * 0.36, 3.4, col);
    line(ctx, -s * 0.36, 0, s * 0.36, 0, 3.4, col);
  } else if (idx === 1) { // 路标
    line(ctx, 0, -s * 0.7, 0, s * 0.75, 2.6, col);
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, -s * 0.62); ctx.lineTo(s * 0.55, -s * 0.62); ctx.lineTo(s * 0.8, -s * 0.38);
    ctx.lineTo(s * 0.55, -s * 0.14); ctx.lineTo(-s * 0.15, -s * 0.14); ctx.closePath();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.12, s * 0.02); ctx.lineTo(-s * 0.55, s * 0.02); ctx.lineTo(-s * 0.8, s * 0.26);
    ctx.lineTo(-s * 0.55, s * 0.5); ctx.lineTo(s * 0.12, s * 0.5); ctx.closePath();
    ctx.strokeStyle = md; ctx.stroke();
  } else if (idx === 2) { // 碗 + 热气
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.72, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.72, -s * 0.05 + Math.sin(0.15 * Math.PI) * s * 0.72, s * 0.72, -s * 0.05 + Math.sin(0.15 * Math.PI) * s * 0.72, 2, col);
    line(ctx, -s * 0.4, s * 0.78, s * 0.4, s * 0.78, 2.4, col);
    var st;
    for (st = -1; st <= 1; st++) {
      ctx.strokeStyle = md; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(st * s * 0.34, -s * 0.28);
      ctx.quadraticCurveTo(st * s * 0.34 - 4, -s * 0.52, st * s * 0.34, -s * 0.78);
      ctx.stroke();
    }
  } else if (idx === 3) { // 票 + 齿孔
    rr(ctx, -s * 0.78, -s * 0.48, s * 1.56, s * 0.96, 4);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = md; ctx.lineWidth = 1.4;
    var py;
    for (py = -0.32; py <= 0.33; py += 0.22) {
      ctx.beginPath(); ctx.moveTo(s * 0.34, py * s); ctx.lineTo(s * 0.34, (py + 0.1) * s); ctx.stroke();
    }
    line(ctx, -s * 0.58, -s * 0.16, s * 0.1, -s * 0.16, 2.4, col);
    line(ctx, -s * 0.58, s * 0.18, -s * 0.08, s * 0.18, 2.4, md);
  } else if (idx === 4) { // 门 + 人形点
    rr(ctx, -s * 0.5, -s * 0.78, s * 1.0, s * 1.56, 5);
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.38, s * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    line(ctx, 0, -s * 0.14, 0, s * 0.34, 3, col);
    line(ctx, 0, s * 0.34, -s * 0.26, s * 0.72, 2.6, col);
    line(ctx, 0, s * 0.34, s * 0.26, s * 0.72, 2.6, col);
    ctx.beginPath(); ctx.arc(s * 0.34, s * 0.05, 2.4, 0, Math.PI * 2); ctx.fillStyle = md; ctx.fill();
  } else { // 求助：呼救气泡 + 感叹号
    rr(ctx, -s * 0.72, -s * 0.66, s * 1.44, s * 1.05, 6);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.38); ctx.lineTo(-s * 0.42, s * 0.78); ctx.lineTo(s * 0.08, s * 0.38);
    ctx.strokeStyle = col; ctx.stroke();
    line(ctx, 0, -s * 0.42, 0, s * 0.02, 3.6, col);
    ctx.beginPath(); ctx.arc(0, s * 0.2, 2.6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  }
  ctx.restore();
}
