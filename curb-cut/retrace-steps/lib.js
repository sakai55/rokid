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
  if (sub) text(ctx, clip(sub, 44), 16, 46, (String(sub).length > 36 ? '10px' : '11px') + ' sans-serif', C_DIM);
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


// 找回来的路 v1.1.0 公用绘制。
// 画面是自己走过的小径俯视：脚印一左一右排成弯路，落过的锚点
// 是亮起的脚印。逆序引导时脚印从现在的位置逐个回亮，指回
// 来路；选中的脚印放大。没有地图，路就是脚印本身。
export var VERSION = '1.1.0';

// 一只脚印：脚掌加五趾，rot 为朝向（弧度，0=向上）
function footprint(ctx, cx, cy, s, rot, lit, mirror) {
  var col = lit ? C_HI : C_DIM, md = lit ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  if (mirror) ctx.scale(-1, 1);
  // 前掌
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.28, s * 0.52, s * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(64,255,94,0.22)' : 'rgba(64,255,94,0.06)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = lit ? 2.5 : 1.8; ctx.stroke();
  // 脚跟
  ctx.beginPath();
  ctx.ellipse(0, s * 0.72, s * 0.4, s * 0.46, 0, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(64,255,94,0.18)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = col; ctx.stroke();
  // 五趾
  var toes = [[-0.44, -1.12, 0.2], [-0.16, -1.24, 0.17], [0.12, -1.24, 0.15], [0.38, -1.16, 0.13], [0.58, -1.0, 0.11]];
  for (var i = 0; i < toes.length; i++)
    circ(ctx, toes[i][0] * s, toes[i][1] * s, toes[i][2] * s,
         lit ? 'rgba(125,255,158,0.45)' : null, col, 1.7);
  // 鞋底纹
  line(ctx, -s * 0.3, -s * 0.5, s * 0.3, -s * 0.5, 1.6, md);
  line(ctx, -s * 0.34, -s * 0.12, s * 0.34, -s * 0.12, 1.6, md);
  ctx.restore();
  if (lit) {
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 1.05, s * 1.35, rot, 0, Math.PI * 2);
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.setLineDash([]);
  }
}

// 小径的弯：参数 t 0..1，从现在（下）到起点（上）
function pathPoint(t) {
  var y = 266 - t * 180;
  var x = 240 + Math.sin(t * Math.PI * 1.7) * 118;
  return [x, y];
}
function pathAngle(t) {
  var p1 = pathPoint(Math.max(0, t - 0.03)), p2 = pathPoint(Math.min(1, t + 0.03));
  return Math.atan2(p2[0] - p1[0], -(p2[1] - p1[1]));
}
function drawPath(ctx, litUpTo, total) {
  // 路面
  ctx.beginPath();
  for (var i = 0; i <= 40; i++) {
    var p = pathPoint(i / 40);
    if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
  }
  ctx.strokeStyle = 'rgba(64,255,94,0.20)'; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  for (var j = 0; j <= 40; j++) {
    var q = pathPoint(j / 40);
    if (j === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
  }
  ctx.setLineDash([3, 9]); ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.setLineDash([]);
  // 路边的草叶
  for (var g = 0; g < 16; g++) {
    var t = rnd(g * 17 + 3), pp = pathPoint(t), side = g % 2 ? 1 : -1;
    var gx = pp[0] + side * (26 + rnd(g * 7) * 22), gy = pp[1] + (rnd(g * 11) - 0.5) * 26;
    line(ctx, gx, gy, gx - 4, gy - 11, 1.6, 'rgba(64,255,94,0.4)');
    line(ctx, gx, gy, gx + 1, gy - 13, 1.6, 'rgba(64,255,94,0.4)');
    line(ctx, gx, gy, gx + 6, gy - 10, 1.6, 'rgba(64,255,94,0.4)');
  }
  // 起点的小旗
  var top = pathPoint(1);
  line(ctx, top[0], top[1] - 6, top[0], top[1] - 42, 2.6, C_HI);
  ctx.beginPath();
  ctx.moveTo(top[0], top[1] - 42); ctx.lineTo(top[0] + 26, top[1] - 34); ctx.lineTo(top[0], top[1] - 26);
  ctx.closePath(); ctx.fillStyle = 'rgba(125,255,158,0.5)'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.stroke();
  textC(ctx, '起点', top[0] + 4, top[1] + 22, 'bold 12px sans-serif', C_HI);
  var bot = pathPoint(0);
  textC(ctx, '现在', bot[0] + 34, bot[1] + 6, 'bold 12px sans-serif', C_MD);
}

function drawIndex(ctx, page) {
  var st = page._load(), anchors = st.anchors || [], guides = st.guides || [];
  head(ctx, '找回来的路', '锚点 ' + anchors.length + ' 个 · 已完成逆序引导 ' + guides.length + ' 次', page);
  drawPath(ctx);
  // 已落锚点沿小径亮起（最多画 8 个，均匀分布）
  var shown = Math.min(anchors.length, 8);
  for (var i = 0; i < shown; i++) {
    var t = shown === 1 ? 0.5 : 0.08 + (i / (shown - 1)) * 0.84;
    var p = pathPoint(t);
    footprint(ctx, p[0], p[1], 13, pathAngle(t), true, i % 2 === 0);
  }
  if (!anchors.length) {
    var p0 = pathPoint(0.32);
    footprint(ctx, p0[0], p0[1], 15, pathAngle(0.32), false, false);
    textC(ctx, '还没有锚点，先去落第一个点', 240, 300, '12px sans-serif', C_DIM);
  }
  // 两个去向是路口的大脚印
  var sel = page._idx || 0;
  footprint(ctx, 84, 196, sel === 0 ? 30 : 22, -0.5, sel === 0, false);
  textC(ctx, '锚点落点', 84, 252, (sel === 0 ? 'bold ' : '') + '14px sans-serif', sel === 0 ? C_HI : C_DIM);
  footprint(ctx, 396, 196, sel === 1 ? 30 : 22, 0.5, sel === 1, true);
  textC(ctx, '逆序引导', 396, 252, (sel === 1 ? 'bold ' : '') + '14px sans-serif', sel === 1 ? C_HI : C_DIM);
  if (anchors.length) {
    var last = anchors[anchors.length - 1];
    var yawTxt = (last.yawDeg !== null && last.yawDeg !== undefined) ? ('朝向约 ' + last.yawDeg + '°') : '朝向未记录';
    textC(ctx, '最近锚点 ' + anchors.length + ' · ' + yawTxt + ' · ' + last.at, 240, 300, '11px sans-serif', C_DIM);
  }
}

function drawAnchors(ctx, page) {
  var st = page._load(), anchors = st.anchors || [];
  var sensorTxt = page._sensorOk
    ? ('方向参考可用 · 当前朝向约 ' + (page._yaw === null || page._yaw === undefined ? '—' : page._yaw) + '°')
    : '方向参考不可用，仍可用顺序引导';
  head(ctx, '锚点落点', sensorTxt, page);
  drawPath(ctx);
  var n = anchors.length;
  var shown = Math.min(n, 8);
  var start = n - shown;
  for (var i = 0; i < shown; i++) {
    var gi = start + i;
    var t = shown === 1 ? 0.5 : 0.08 + (i / (shown - 1)) * 0.84;
    var p = pathPoint(t);
    var hot = (gi === page._idx);
    footprint(ctx, p[0], p[1], hot ? 21 : 13, pathAngle(t), hot, gi % 2 === 0);
    circ(ctx, p[0] + 20, p[1] - 18, 10, hot ? 'rgba(125,255,158,0.45)' : 'rgba(64,255,94,0.12)',
         hot ? C_HI : C_DIM, 1.8);
    textC(ctx, String(gi + 1), p[0] + 20, p[1] - 14, 'bold 11px sans-serif', hot ? C_HI : C_DIM);
  }
  if (!n) {
    var p0 = pathPoint(0.3);
    footprint(ctx, p0[0], p0[1], 18, pathAngle(0.3), false, false);
    textC(ctx, '走到转弯或地标处，点头落第一个点', 240, 300, '12px sans-serif', C_DIM);
  } else {
    var a = anchors[page._idx] || anchors[n - 1];
    var yawTxt = (a.yawDeg !== null && a.yawDeg !== undefined) ? ('朝向约 ' + a.yawDeg + '°') : '朝向未记录';
    textC(ctx, '锚点 ' + ((page._idx || 0) + 1) + ' / ' + n + ' · ' + yawTxt + ' · ' + a.at + '　点头再落一个',
          240, 300, '12px sans-serif', C_MD);
    // 朝向箭头
    if (a.yawDeg !== null && a.yawDeg !== undefined) {
      var rad = a.yawDeg * Math.PI / 180;
      var ax = 424, ay = 92;
      circ(ctx, ax, ay, 26, null, C_DIM, 1.8);
      line(ctx, ax, ay, ax + Math.sin(rad) * 20, ay - Math.cos(rad) * 20, 3, C_HI);
      textC(ctx, '北', ax, ay - 34, '11px sans-serif', C_DIM);
    }
  }
}

function drawGuide(ctx, page) {
  var st = page._load(), anchors = st.anchors || [];
  var rev = anchors.slice().reverse();
  head(ctx, '逆序引导', rev.length ? ('逆序第 ' + ((page._step || 0) + 1) + ' / ' + rev.length + ' 段') : '还没有锚点', page);
  drawPath(ctx);
  var n = rev.length;
  if (!n) {
    var p0 = pathPoint(0.3);
    footprint(ctx, p0[0], p0[1], 18, pathAngle(0.3), false, false);
    textC(ctx, '先去落点：每个转弯点头落一个，再回来', 240, 300, '12px sans-serif', C_DIM);
    return;
  }
  var shown = Math.min(n, 8);
  for (var i = 0; i < shown; i++) {
    // i=0 是最近锚点（离现在最近），沿小径向上排
    var t = shown === 1 ? 0.5 : 0.08 + (i / (shown - 1)) * 0.84;
    var p = pathPoint(t);
    var state = i < page._step ? 2 : (i === page._step ? 1 : 0);
    footprint(ctx, p[0], p[1], state === 1 ? 22 : 13, pathAngle(t), state > 0, i % 2 === 0);
    if (state === 1) {
      circ(ctx, p[0], p[1], 34, null, C_HI, 2.2);
      circ(ctx, p[0], p[1], 42, null, 'rgba(64,255,94,0.4)', 1.6);
    }
    textC(ctx, String(rev[i].n), p[0] + 22, p[1] - 14, 'bold 11px sans-serif', state ? C_HI : C_DIM);
  }
  var a = rev[Math.min(page._step || 0, n - 1)];
  var yawTxt = (a.yawDeg !== null && a.yawDeg !== undefined) ? ('，落点时朝向约 ' + a.yawDeg + '°') : '（无朝向记录，按顺序走）';
  textC(ctx, '回到锚点 ' + a.n + yawTxt, 240, 300, 'bold 15px sans-serif', C_HI);
}

export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'anchors') drawAnchors(ctx, page);
    else drawGuide(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
