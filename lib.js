import wx from 'wx';

// 中药煎药守候 (WA49) 公用库 v1.1.0
// 界面语言 = 砂锅剖面：药液水位随剩余时间下降，火苗与蒸汽卷曲随煎煮阶段
// 生长，药材在液中沉浮，到时蒸汽顶开锅盖。存储键/计时/记录/错误码与
// v1.0.0 一致，仅新增画布失败码 E2002（码表登记的画布创建失败）。

export var KEY = 'chinaHerbalWatchV1';
export var SLUG = 'china-herbal-watch';
export var VERSION = '1.1.0';
export var ITEMS = [['当归', 1800], ['黄芪', 2400], ['甘草', 1200], ['茯苓', 1800], ['白芍', 1500], ['陈皮', 900]];
export var DEF = { timers: {}, records: [], total: 0 };

export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_BG = '#04140a';

export function rawLoad(page) {
  try {
    var v = wx.getStorageSync(KEY);
    if (v) return (typeof v === 'string') ? JSON.parse(v) : v;
  } catch (e) { if (page) page._readErr = true; }
  return null;
}
export function load(page) {
  var v = rawLoad(page);
  if (page && page._readErr) { page._readErr = false; fail(page, 'E5002', 'storage read'); }
  if (v) return v;
  return { timers: {}, records: [], total: 0 };
}
export function save(page, st) {
  try { wx.setStorageSync(KEY, st); } catch (e) { fail(page, 'E5001', 'storage write'); }
}
export function fail(page, code, orig) {
  try {
    var st = null;
    try {
      var v = wx.getStorageSync(KEY);
      if (v) st = (typeof v === 'string') ? JSON.parse(v) : v;
    } catch (e2) {}
    if (!st) st = { timers: {}, records: [], total: 0 };
    st.lastError = { code: code, slug: SLUG, version: VERSION, orig: String(orig).slice(0, 60) };
    try { wx.setStorageSync(KEY, st); } catch (e3) {}
  } catch (e) {}
  if (page) page.setData({ evt: code + ' ' + String(orig).slice(0, 40) });
}
export function speak(page, text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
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
export function canvas(page, id) {
  try {
    var ctx = wx.createCanvasContext(id);
    if (!ctx) { fail(page, 'E2002', 'canvas'); return null; }
    return ctx;
  } catch (e) { fail(page, 'E2002', 'canvas'); return null; }
}

// ---- 砂锅剖面绘制原语（画布 452x224，单色绿色阶）----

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
function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  var steps = 40, i;
  for (i = 0; i <= steps; i++) {
    var a = i / steps * Math.PI * 2;
    var x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

// 蒸汽：一缕 S 形卷曲，phase 让它摆动，h 为高度
export function steam(ctx, x, y, h, amp, phase, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  var sway = Math.sin(phase * 0.9 + x * 0.05) * amp * 0.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + amp + sway, y - h * 0.32, x - amp + sway, y - h * 0.62, x + sway * 1.6, y - h);
  ctx.stroke();
}

// 火苗：三舌 teardrop，phase 抖动
export function flame(ctx, cx, baseY, h, phase, hot) {
  var tongues = [[0, 1], [-0.85, 0.72], [0.85, 0.72], [-0.42, 0.55], [0.42, 0.55]];
  for (var i = 0; i < tongues.length; i++) {
    var dx = tongues[i][0] * h * 0.5;
    var th = h * tongues[i][1] * (1 + 0.14 * Math.sin(phase * 2.1 + i * 2.2));
    var tw = h * 0.38;
    ctx.beginPath();
    ctx.moveTo(cx + dx - tw / 2, baseY);
    ctx.bezierCurveTo(cx + dx - tw / 2, baseY - th * 0.45, cx + dx - tw * 0.12, baseY - th * 0.72, cx + dx + Math.sin(phase * 1.7 + i) * 2, baseY - th);
    ctx.bezierCurveTo(cx + dx + tw * 0.12, baseY - th * 0.72, cx + dx + tw / 2, baseY - th * 0.45, cx + dx + tw / 2, baseY);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? (hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.6)') : 'rgba(64,255,94,0.38)';
    ctx.fill();
  }
}

// 六味药材各自的形态（s = 半径量级）
export function herbGlyph(ctx, idx, cx, cy, s, color, w) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  var i;
  if (idx === 0) { // 当归：主根 + 须根
    line(ctx, cx, cy - s, cx, cy + s * 0.4, w * 1.6, color);
    for (i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.1);
      ctx.quadraticCurveTo(cx + i * s * 0.34, cy + s * 0.75, cx + i * s * 0.46, cy + s * 1.05);
      ctx.stroke();
    }
  } else if (idx === 1) { // 黄芪：斜切片
    for (i = -1; i <= 1; i++) {
      ctx.save(); ctx.translate(cx + i * s * 0.62, cy + (i % 2) * s * 0.3); ctx.rotate(-0.5);
      ellipse(ctx, 0, 0, s * 0.42, s * 0.24); ctx.stroke();
      ellipse(ctx, 0, 0, s * 0.2, s * 0.11); ctx.stroke();
      ctx.restore();
    }
  } else if (idx === 2) { // 甘草：短棒束
    for (i = -1; i <= 1; i++) {
      line(ctx, cx + i * s * 0.5 - s * 0.3, cy + s * 0.7, cx + i * s * 0.5 + s * 0.3, cy - s * 0.7, w * 1.8, color);
    }
  } else if (idx === 3) { // 茯苓：方块
    var pts = [[-0.55, -0.2], [0.1, -0.55], [0.6, 0.05], [-0.05, 0.6]];
    for (i = 0; i < pts.length; i++) {
      var bx = cx + pts[i][0] * s, by = cy + pts[i][1] * s, bs = s * 0.42;
      ctx.beginPath();
      ctx.moveTo(bx - bs / 2, by - bs / 2 + 2); ctx.lineTo(bx, by - bs / 2 - 2);
      ctx.lineTo(bx + bs / 2, by - bs / 2 + 2); ctx.lineTo(bx + bs / 2, by + bs / 2);
      ctx.lineTo(bx - bs / 2, by + bs / 2); ctx.closePath(); ctx.stroke();
    }
  } else if (idx === 4) { // 白芍：圆片叠
    for (i = 0; i < 3; i++) {
      ellipse(ctx, cx + (i - 1) * s * 0.55, cy + (i % 2 ? -s * 0.28 : s * 0.22), s * 0.4, s * 0.4);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + (i - 1) * s * 0.55, cy + (i % 2 ? -s * 0.28 : s * 0.22), 1.6, 0, Math.PI * 2); ctx.fill();
    }
  } else { // 陈皮：卷曲皮瓣
    for (i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * s * 0.58, cy, s * 0.42, Math.PI * 0.15, Math.PI * 1.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + i * s * 0.58, cy, s * 0.24, Math.PI * 0.3, Math.PI * 1.4);
      ctx.stroke();
    }
  }
}

function potBodyPath(ctx, cx, rimY, w, h) {
  var rx = w / 2, botW = w * 0.34;
  ctx.beginPath();
  ctx.moveTo(cx - rx, rimY);
  ctx.bezierCurveTo(cx - rx * 1.04, rimY + h * 0.42, cx - botW * 1.35, rimY + h * 0.86, cx - botW, rimY + h);
  ctx.lineTo(cx + botW, rimY + h);
  ctx.bezierCurveTo(cx + botW * 1.35, rimY + h * 0.86, cx + rx * 1.04, rimY + h * 0.42, cx + rx, rimY);
  ctx.closePath();
}

// 一口砂锅剖面。o: {level 0..1 药液水位, lid 0 盖严/1 半掀/2 顶起,
// fire 0..1, steamAmt 0..1, phase, herb 药材下标或 -1, hot 是否选中锅,
// bubbles 气泡数}
export function pot(ctx, cx, rimY, w, h, o) {
  var rx = w / 2, ry = Math.max(3, w * 0.075);
  var phase = o.phase || 0;
  // 蒸汽（在锅盖之后画，先画以便盖压住汽根）
  if (o.steamAmt > 0) {
    var n = o.steamAmt > 0.8 ? 4 : 3;
    for (var i = 0; i < n; i++) {
      var sx = cx + (i - (n - 1) / 2) * w * 0.2;
      var sh = h * (0.55 + o.steamAmt * 0.75) * (1 - Math.abs(i - (n - 1) / 2) * 0.14);
      steam(ctx, sx, rimY - ry - 2, sh, w * 0.07, phase + i * 1.3,
        o.hot ? 'rgba(125,255,158,0.75)' : 'rgba(64,255,94,0.5)', Math.max(1.4, w * 0.016));
    }
  }
  // 锅身底色
  potBodyPath(ctx, cx, rimY, w, h);
  ctx.fillStyle = o.hot ? 'rgba(64,255,94,0.13)' : 'rgba(64,255,94,0.06)';
  ctx.fill();
  // 药液（裁进锅身，水位 = level）
  if (o.level > 0.02) {
    var liqY = rimY + h * (1 - o.level * 0.86);
    ctx.save();
    potBodyPath(ctx, cx, rimY, w, h);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(cx - rx - 4, liqY);
    var seg = 8;
    for (var s2 = 0; s2 <= seg; s2++) {
      var lx = cx - rx - 4 + (w + 8) * s2 / seg;
      var ly = liqY + Math.sin(phase * 1.4 + s2 * 1.15) * (o.fire > 0 ? 1.8 : 0.5);
      ctx.lineTo(lx, ly);
    }
    ctx.lineTo(cx + rx + 4, rimY + h + 4);
    ctx.lineTo(cx - rx - 4, rimY + h + 4);
    ctx.closePath();
    ctx.fillStyle = o.hot ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.16)';
    ctx.fill();
    // 液面亮线
    ctx.beginPath();
    for (var s3 = 0; s3 <= seg; s3++) {
      var mx = cx - rx + w * s3 / seg;
      var my = liqY + Math.sin(phase * 1.4 + s3 * 1.15) * (o.fire > 0 ? 1.8 : 0.5);
      if (s3 === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    }
    ctx.strokeStyle = o.hot ? C_HI : C_MD; ctx.lineWidth = Math.max(1.2, w * 0.012); ctx.stroke();
    // 药材沉浮：煎得越久沉得越低
    if (o.herb >= 0) {
      var sink = 1 - o.level;
      var hy = liqY + (rimY + h - liqY) * (0.32 + sink * 0.4) + Math.sin(phase * 1.1) * 1.5;
      herbGlyph(ctx, o.herb, cx - w * 0.16, hy, Math.min(34, w * 0.16), o.hot ? C_HI : C_MD, Math.max(1.2, w * 0.013));
      herbGlyph(ctx, o.herb, cx + w * 0.22, hy + h * 0.16, Math.min(24, w * 0.11), C_DIM, Math.max(1, w * 0.01));
    }
    // 气泡
    if (o.bubbles) {
      ctx.fillStyle = 'rgba(125,255,158,0.8)';
      for (var b = 0; b < o.bubbles; b++) {
        var bx = cx + Math.sin(b * 2.7) * rx * 0.62;
        var rise = ((phase * 9 + b * 23) % Math.max(8, (rimY + h - liqY)));
        var by = rimY + h - 4 - rise;
        if (by > liqY + 3) { ctx.beginPath(); ctx.arc(bx, by, 1.4 + (b % 3) * 0.7, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
  }
  // 锅身轮廓 + 陶纹
  potBodyPath(ctx, cx, rimY, w, h);
  ctx.strokeStyle = o.hot ? C_HI : C_MD;
  ctx.lineWidth = o.hot ? 2.6 : 1.8;
  ctx.stroke();
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.1;
  for (var t = 1; t <= 2; t++) {
    var ty = rimY + h * (0.34 + t * 0.24);
    var tw2 = rx * (1.0 - t * 0.13);
    ctx.beginPath();
    ctx.moveTo(cx - tw2, ty);
    ctx.quadraticCurveTo(cx, ty + h * 0.07, cx + tw2, ty);
    ctx.stroke();
  }
  // 双耳
  ctx.strokeStyle = o.hot ? C_HI : C_MD; ctx.lineWidth = Math.max(1.6, w * 0.016);
  ctx.beginPath(); ctx.arc(cx - rx - w * 0.045, rimY + h * 0.2, w * 0.075, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + rx + w * 0.045, rimY + h * 0.2, w * 0.075, Math.PI * 1.4, Math.PI * 0.5); ctx.stroke();
  // 锅口
  ellipse(ctx, cx, rimY, rx, ry);
  ctx.strokeStyle = o.hot ? C_HI : C_MD; ctx.lineWidth = o.hot ? 2.4 : 1.7; ctx.stroke();
  // 锅盖：0 盖严 / 1 半掀（侧移）/ 2 被蒸汽顶起
  var lidDx = o.lid === 1 ? w * 0.16 : 0;
  var lidDy = o.lid === 2 ? -h * 0.2 : (o.lid === 1 ? -h * 0.05 : 0);
  var lidRx = rx * 0.88, lidH = h * 0.44;
  ctx.beginPath();
  ctx.moveTo(cx + lidDx - lidRx, rimY + lidDy);
  ctx.bezierCurveTo(cx + lidDx - lidRx * 0.7, rimY + lidDy - lidH, cx + lidDx + lidRx * 0.7, rimY + lidDy - lidH, cx + lidDx + lidRx, rimY + lidDy);
  ctx.closePath();
  ctx.fillStyle = o.hot ? 'rgba(64,255,94,0.20)' : 'rgba(64,255,94,0.10)';
  ctx.fill();
  ctx.strokeStyle = o.hot ? C_HI : C_MD; ctx.lineWidth = o.hot ? 2.4 : 1.7; ctx.stroke();
  // 盖钮
  ctx.beginPath();
  ctx.arc(cx + lidDx, rimY + lidDy - lidH * 0.8 - Math.max(2.5, w * 0.028), Math.max(3, w * 0.036), 0, Math.PI * 2);
  ctx.fillStyle = o.hot ? C_HI : C_MD; ctx.fill();
  // 火（锅底之下）
  if (o.fire > 0) flame(ctx, cx, rimY + h + h * 0.34, h * 0.46 * o.fire + 7, phase, o.hot);
}

// 灶台：一条灶面 + 灶口
export function stove(ctx, x0, x1, y, hot) {
  line(ctx, x0, y, x1, y, 2.2, hot ? C_MD : C_DIM);
  line(ctx, x0, y + 7, x1, y + 7, 1.1, C_FAINT);
}

// 药签：挂在锅沿的小签，竖排药名
export function tag(ctx, x, y, name, hot, sc) {
  sc = sc || 1;
  var tw = 21 * sc, th = (13 + name.length * 15) * sc;
  line(ctx, x, y - 9 * sc, x, y, 1.2 * sc, C_DIM);
  ctx.beginPath();
  ctx.rect(x - tw / 2, y, tw, th);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.10)';
  ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = 1.4 * sc; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + 6 * sc, 2 * sc, 0, Math.PI * 2);
  ctx.fillStyle = hot ? C_HI : C_MD; ctx.fill();
  for (var i = 0; i < name.length; i++) {
    textC(ctx, name[i], x, y + (24 + i * 15) * sc, 'bold ' + Math.round(13 * sc) + 'px sans-serif', hot ? C_HI : C_MD);
  }
}

// 计时状态 -> 剖面参数。state: 'idle' 未登记 / 'brew' 煎煮中 / 'due' 到时
export function stageOf(timer, now) {
  if (!timer) return { state: 'idle', level: 0.92, lid: 0, fire: 0, steamAmt: 0, bubbles: 0, left: 0, frac: 1 };
  var el = Math.floor((now - timer.startAt) / 1000);
  if (el >= timer.secs) return { state: 'due', level: 0.2, lid: 2, fire: 0.3, steamAmt: 1, bubbles: 10, left: 0, frac: 0 };
  var frac = (timer.secs - el) / timer.secs;
  return {
    state: 'brew', level: 0.24 + frac * 0.66, lid: 1, fire: 0.85,
    steamAmt: 0.45 + (1 - frac) * 0.35, bubbles: 7, left: timer.secs - el, frac: frac
  };
}
export function stateText(timer, now) {
  var s = stageOf(timer, now);
  if (s.state === 'idle') return '未登记';
  if (s.state === 'due') return '到时了';
  return '还剩 ' + s.left + ' 秒';
}
