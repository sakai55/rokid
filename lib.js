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


// 斗南花市选摊 v1.1.0 公用绘制。
// 画面是花市地面俯视：六个摊位是围成圆阵的花桶，桶口里是
// 各自的花头。选中的桶花束升起放大到中央。确认页里花茎一枝枝
// 扎进花束，记录页是买完的花桶排在地上。
export var VERSION = '1.1.0';
var STALLS = ['玫瑰摊', '百合摊', '康乃馨摊', '向日葵摊', '绣球花摊', '多肉摊'];
var STEPS = [
  ['看今日玫瑰', '挑十枝红玫瑰', '确认花苞紧实', '付钱记一笔'],
  ['看今日百合', '挑五枝白百合', '确认花苞未开', '付钱记一笔'],
  ['看今日康乃馨', '挑一束粉康乃馨', '确认花茎挺直', '付钱记一笔'],
  ['看今日向日葵', '挑三枝向日葵', '确认花盘饱满', '付钱记一笔'],
  ['看今日绣球', '挑一枝蓝绣球', '确认花色均匀', '付钱记一笔'],
  ['看今日多肉', '挑两盆多肉', '确认叶片饱满', '付钱记一笔']
];

// 单朵花头，六种花各有长相
function headGlyph(ctx, idx, cx, cy, r, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  var i, a;
  if (idx === 0) { // 玫瑰：螺旋花苞
    circ(ctx, 0, 0, r, hot ? 'rgba(64,255,94,0.14)' : null, col, 2);
    ctx.beginPath();
    for (i = 0; i <= 44; i++) {
      a = i / 44 * Math.PI * 4.4;
      var rr2 = r * 0.78 * (i / 44);
      var x = Math.cos(a) * rr2, y = Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
  } else if (idx === 1) { // 百合：六瓣张开
    for (i = 0; i < 6; i++) {
      a = i / 6 * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a - 0.42) * r * 0.7, Math.sin(a - 0.42) * r * 0.7, Math.cos(a) * r, Math.sin(a) * r);
      ctx.quadraticCurveTo(Math.cos(a + 0.42) * r * 0.7, Math.sin(a + 0.42) * r * 0.7, 0, 0);
      ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    }
    circ(ctx, 0, 0, r * 0.16, col, null);
  } else if (idx === 2) { // 康乃馨：锯齿花边
    ctx.beginPath();
    for (i = 0; i <= 36; i++) {
      a = i / 36 * Math.PI * 2;
      var rad = r * (i % 2 ? 0.78 : 1);
      var x2 = Math.cos(a) * rad, y2 = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.9; ctx.stroke();
    circ(ctx, 0, 0, r * 0.42, null, md, 1.5);
    circ(ctx, 0, 0, r * 0.18, md, null);
  } else if (idx === 3) { // 向日葵：花盘加花瓣
    for (i = 0; i < 12; i++) {
      a = i / 12 * Math.PI * 2;
      line(ctx, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52, Math.cos(a) * r, Math.sin(a) * r, 2.6, col);
    }
    circ(ctx, 0, 0, r * 0.52, hot ? 'rgba(64,255,94,0.20)' : 'rgba(64,255,94,0.08)', col, 2);
    for (i = 0; i < 9; i++) circ(ctx, (rnd(i * 7 + 1) - 0.5) * r * 0.7, (rnd(i * 11 + 3) - 0.5) * r * 0.7, 1.9, md, null);
  } else if (idx === 4) { // 绣球：小花簇
    var pts = [[0, -0.55], [-0.52, -0.2], [0.52, -0.2], [-0.34, 0.36], [0.34, 0.36], [0, 0.08]];
    for (i = 0; i < pts.length; i++) {
      circ(ctx, pts[i][0] * r, pts[i][1] * r, r * 0.34, hot ? 'rgba(64,255,94,0.13)' : null, col, 1.7);
      circ(ctx, pts[i][0] * r, pts[i][1] * r, 2, md, null);
    }
  } else { // 多肉：莲座叶层
    for (var layer = 3; layer >= 1; layer--) {
      var cnt = layer * 3, rad2 = r * layer / 3.4;
      for (i = 0; i < cnt; i++) {
        a = i / cnt * Math.PI * 2 + layer * 0.5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * rad2 * 0.72, Math.sin(a) * rad2 * 0.72, rad2 * 0.42, rad2 * 0.24, a, 0, Math.PI * 2);
        ctx.strokeStyle = layer === 3 ? col : md; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
    circ(ctx, 0, 0, r * 0.14, col, null);
  }
  ctx.restore();
}

// 花桶俯视：桶口椭圆 + 桶身弧 + 花头
function bucket(ctx, cx, cy, r, idx, hot) {
  var col = hot ? C_HI : C_DIM;
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.52, r * 0.92, r * 0.42, 0, 0, Math.PI);
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.4 : 1.7; ctx.stroke();
  line(ctx, cx - r, cy, cx - r * 0.92, cy + r * 0.52, hot ? 2.4 : 1.7, col);
  line(ctx, cx + r, cy, cx + r * 0.92, cy + r * 0.52, hot ? 2.4 : 1.7, col);
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.52, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.12)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.8, r * 0.4, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hot ? C_MD : C_FAINT; ctx.lineWidth = 1.4; ctx.stroke();
  headGlyph(ctx, idx, cx - r * 0.34, cy - r * 0.1, r * 0.42, hot);
  headGlyph(ctx, idx, cx + r * 0.36, cy - r * 0.16, r * 0.48, hot);
  headGlyph(ctx, idx, cx + r * 0.02, cy + r * 0.16, r * 0.38, hot);
}

var RING = [[240, 70], [390, 108], [390, 200], [240, 238], [90, 200], [90, 108]];
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '斗南花市选摊', d.status, page);
  // 地面圆阵的导线
  ctx.beginPath(); ctx.ellipse(240, 154, 166, 92, 0, 0, Math.PI * 2);
  ctx.setLineDash([4, 7]); ctx.strokeStyle = 'rgba(64,255,94,0.28)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.setLineDash([]);
  for (var i = 0; i < 6; i++) {
    if (i === idx) continue;
    bucket(ctx, RING[i][0], RING[i][1], 36, i, false);
    textC(ctx, STALLS[i], RING[i][0], RING[i][1] + 44, '11px sans-serif', C_DIM);
  }
  // 记录桶位在圆阵右下外侧：一只扎好的花束
  var rHot = (idx === 6);
  bucket(ctx, 442, 262, 26, 0, rHot);
  textC(ctx, '记录', 442, 300, (rHot ? 'bold ' : '') + '11px sans-serif', rHot ? C_HI : C_DIM);
  if (rHot) {
    bucket(ctx, 240, 150, 74, 2, true);
    textC(ctx, '买花记录 ' + ((st.records || []).length) + ' 笔', 240, 272, 'bold 19px sans-serif', C_HI);
    textC(ctx, '点头看记录，滑动回摊位', 240, 294, '11px sans-serif', C_DIM);
  } else {
    // 选中桶的花束升起：茎从桶口束到中央花头
    bucket(ctx, RING[idx][0], RING[idx][1], 36, idx, true);
    for (var s = -1; s <= 1; s++)
      line(ctx, RING[idx][0] + s * 10, RING[idx][1] - 8, 240 + s * 30, 160, 2, C_MD);
    headGlyph(ctx, idx, 210, 140, 30, true);
    headGlyph(ctx, idx, 270, 140, 30, true);
    headGlyph(ctx, idx, 240, 108, 36, true);
    // 扎带
    line(ctx, 226, 182, 254, 182, 3.4, C_HI);
    textC(ctx, STALLS[idx], 240, 214, 'bold 22px sans-serif', C_HI);
  }
}

function drawDetail(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STALLS[sel], d.status, page);
  bucket(ctx, 104, 216, 62, sel, true);
  // 花束在中央长大：确认一步，多一枝茎和花头
  var stems = [[196, 96], [248, 76], [300, 96], [248, 132]];
  for (var i = 0; i < 4; i++) {
    var done = i < n, cur = i === n;
    line(ctx, 248, 252, stems[i][0], stems[i][1] + 18, done ? 3 : 1.8, done ? C_HI : (cur ? C_MD : C_FAINT));
    if (done || cur) headGlyph(ctx, sel, stems[i][0], stems[i][1], done ? 30 : 24, done);
    else circ(ctx, stems[i][0], stems[i][1], 15, null, C_FAINT, 1.5);
  }
  // 扎带随进度收紧
  line(ctx, 230, 238, 266, 238, 3.4, C_HI);
  if (n >= 2) line(ctx, 232, 248, 264, 248, 3, C_MD);
  if (n >= 4) { line(ctx, 248, 238, 232, 266, 2.4, C_HI); line(ctx, 248, 238, 264, 266, 2.4, C_HI); }
  // 右侧四步如花牌插在桶边
  for (var j = 0; j < 4; j++) {
    var y = 92 + j * 44, st2 = j < n ? 2 : (j === n ? 1 : 0);
    circ(ctx, 356, y, 10, st2 === 2 ? 'rgba(125,255,158,0.35)' : null, st2 ? C_HI : C_DIM, 1.9);
    if (st2 === 2) { line(ctx, 351, y, 355, y + 4, 2.2, C_HI); line(ctx, 355, y + 4, 362, y - 5, 2.2, C_HI); }
    text(ctx, STEPS[sel][j], 374, y + 4, (st2 === 1 ? 'bold ' : '') + '12px sans-serif', st2 ? C_HI : C_DIM);
  }
  textC(ctx, n >= 4 ? '四步都确认了' : ('下一步：' + STEPS[sel][n]), 220, 296, 'bold 14px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '买花记录', d.status, page);
  // 地面线与散落花瓣
  line(ctx, 10, 258, 470, 258, 1.6, C_FAINT);
  for (var p = 0; p < 14; p++)
    circ(ctx, 24 + rnd(p * 13) * 432, 268 + rnd(p * 7) * 22, 2.4, 'rgba(64,255,94,0.30)', null);
  // 棚顶垂下的花串
  for (var g = 0; g < 8; g++) {
    var gx = 40 + g * 57;
    line(ctx, gx, 54, gx, 84 + (g % 3) * 12, 1.4, 'rgba(64,255,94,0.35)');
    headGlyph(ctx, g % 6, gx, 96 + (g % 3) * 12, 15, false);
  }
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var cx = 58 + i * 73, has = i < last.length;
    var gi = has ? STALLS.indexOf(last[i].item) : -1;
    if (has && gi >= 0) {
      bucket(ctx, cx, 202, 34, gi, true);
      headGlyph(ctx, gi, cx, 150, 26, true);
      line(ctx, cx, 174, cx, 192, 2.4, C_MD);
      textC(ctx, last[i].item, cx, 248, '11px sans-serif', C_HI);
    } else {
      bucket(ctx, cx, 210, 30, i, false);
      textC(ctx, '空桶', cx, 248, '11px sans-serif', C_DIM);
    }
  }
  textC(ctx, '一共 ' + recs.length + ' 笔', 240, 296, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 2);
}

export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'detail') drawDetail(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
