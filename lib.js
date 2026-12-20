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


// 風呂敷の包み方 v1.1.0 公用描画。
// 画面は広げた風呂敷を真上から見た図。六つの包み方は柄の違う
// 菱形の布で、選んだ布が真ん中で大きくなる。手順画面では布の
// 四隅が一つずつ中央へ折れ、最後に結び目が中央で形になる。
// 記録は包み終わった包みの列。
export var VERSION = '1.1.0';
var STAGES = ['本包み', '花包み', '瓶包み', '箱包み', '二つ包み', '結び目包み'];
var STEPS = [
  ['布を広げる', '荷物を中央に置く', '向かい合う角を結ぶ', '残りの角を結んで仕上げる'],
  ['布を広げる', '荷物を中央に置く', '四隅を中央に集める', '集めた角を花のように結ぶ'],
  ['布を広げる', '瓶を中央に立てる', '両端を持ち上げる', '上で結んで持ち手にする'],
  ['布を広げる', '箱を斜めに置く', '角を箱に沿って折り込む', '上で結んで仕上げる'],
  ['布を広げる', '荷物を二つ並べる', '中央で布を分ける', 'それぞれを結んで仕上げる'],
  ['布を広げる', '荷物を中央に置く', '角を一つ結びにする', '余った角を結び目に通す']
];

// 菱形の布と柄
function cloth(ctx, cx, cy, r, idx, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.11)' : 'rgba(64,255,94,0.04)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy);
  ctx.closePath(); ctx.clip();
  var i, j;
  if (idx === 0) { // 本包み：水玉
    for (j = -2; j <= 2; j++) for (i = -2; i <= 2; i++)
      circ(ctx, cx + i * r * 0.42 + (j % 2) * r * 0.2, cy + j * r * 0.42, r * 0.07, md, null);
  } else if (idx === 1) { // 花包み：花の紋
    for (i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2 - Math.PI / 2;
      circ(ctx, cx + Math.cos(a) * r * 0.4, cy + Math.sin(a) * r * 0.4, r * 0.24, null, md, 1.7);
    }
    circ(ctx, cx, cy, r * 0.16, md, null);
  } else if (idx === 2) { // 瓶包み：縦縞
    for (i = -3; i <= 3; i++) line(ctx, cx + i * r * 0.28, cy - r, cx + i * r * 0.28, cy + r, 1.6, md);
  } else if (idx === 3) { // 箱包み：格子
    for (i = -2; i <= 2; i++) {
      line(ctx, cx + i * r * 0.42, cy - r, cx + i * r * 0.42, cy + r, 1.5, md);
      line(ctx, cx - r, cy + i * r * 0.42, cx + r, cy + i * r * 0.42, 1.5, md);
    }
  } else if (idx === 4) { // 二つ包み：中央で二分
    line(ctx, cx, cy - r, cx, cy + r, 2.4, col);
    circ(ctx, cx - r * 0.42, cy, r * 0.2, null, md, 1.8);
    circ(ctx, cx + r * 0.42, cy, r * 0.2, null, md, 1.8);
  } else { // 結び目包み：青海波の弧
    for (j = 0; j < 4; j++) for (i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * r * 0.44 + (j % 2) * r * 0.22, cy - r * 0.66 + j * r * 0.44, r * 0.22, 0, Math.PI);
      ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }
  ctx.restore();
  // 四隅の折り目線
  line(ctx, cx, cy - r, cx, cy, 1.2, 'rgba(64,255,94,0.25)');
  line(ctx, cx + r, cy, cx, cy, 1.2, 'rgba(64,255,94,0.25)');
  line(ctx, cx, cy + r, cx, cy, 1.2, 'rgba(64,255,94,0.25)');
  line(ctx, cx - r, cy, cx, cy, 1.2, 'rgba(64,255,94,0.25)');
}

// 中央の荷物の形
function parcel(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM;
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 2) { // 瓶
    rr(ctx, -s * 0.34, -s * 0.1, s * 0.68, s * 0.9, 6);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.14, -s * 0.1, -s * 0.14, -s * 0.62, 2.2, col);
    line(ctx, s * 0.14, -s * 0.1, s * 0.14, -s * 0.62, 2.2, col);
    line(ctx, -s * 0.2, -s * 0.62, s * 0.2, -s * 0.62, 2.6, col);
  } else if (idx === 4) { // 二つの荷物
    circ(ctx, -s * 0.42, 0, s * 0.4, 'rgba(64,255,94,0.12)', col, 2.2);
    circ(ctx, s * 0.42, 0, s * 0.4, 'rgba(64,255,94,0.12)', col, 2.2);
  } else if (idx === 1) { // 花の結び
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5, s * 0.42, s * 0.24, a, 0, Math.PI * 2);
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    }
    circ(ctx, 0, 0, s * 0.2, 'rgba(125,255,158,0.35)', col, 2);
  } else { // 箱
    rr(ctx, -s * 0.62, -s * 0.5, s * 1.24, s, 5);
    ctx.fillStyle = 'rgba(64,255,94,0.10)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.62, -s * 0.16, s * 0.62, -s * 0.16, 1.7, col);
    if (idx === 5) { circ(ctx, 0, -s * 0.5, s * 0.22, null, col, 2.2); }
    if (idx === 0) { line(ctx, 0, -s * 0.5, 0, s * 0.5, 1.7, col); }
  }
  ctx.restore();
}

var POS = [[76, 104], [164, 76], [316, 76], [404, 104], [92, 232], [388, 232]];
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  var checks = st.checks || {};
  head(ctx, '風呂敷の包み方', d.status, page);
  for (var i = 0; i < 6; i++) {
    if (i === idx) continue;
    cloth(ctx, POS[i][0], POS[i][1], 40, i, false);
    textC(ctx, STAGES[i], POS[i][0], POS[i][1] + (i === 1 || i === 2 ? -50 : 56), '11px sans-serif', C_DIM);
    if (checks[String(i)] === 4) circ(ctx, POS[i][0], POS[i][1], 7, 'rgba(125,255,158,0.4)', C_HI, 1.8);
  }
  var rHot = (idx === 6);
  // 記録は畳んだ布の重なり、右下
  for (var s = 0; s < 3; s++) {
    rr(ctx, 416 + s * 3, 252 - s * 13, 46 - s * 6, 12, 3);
    ctx.fillStyle = rHot ? 'rgba(64,255,94,0.20)' : 'rgba(64,255,94,0.06)'; ctx.fill();
    ctx.strokeStyle = rHot ? C_HI : C_DIM; ctx.lineWidth = rHot ? 2.2 : 1.5; ctx.stroke();
  }
  textC(ctx, '記録', 439, 282, (rHot ? 'bold ' : '') + '11px sans-serif', rHot ? C_HI : C_DIM);
  if (rHot) {
    cloth(ctx, 240, 158, 86, 0, true);
    parcel(ctx, 0, 240, 158, 44, true);
    textC(ctx, '風呂敷記録 ' + ((st.records || []).length) + '件', 240, 282, 'bold 18px sans-serif', C_HI);
  } else {
    cloth(ctx, 240, 156, 92, idx, true);
    parcel(ctx, idx, 240, 156, 46, true);
    textC(ctx, STAGES[idx], 240, 282, 'bold 22px sans-serif', C_HI);
    textC(ctx, 'できあがり ' + (checks[String(idx)] || 0) + ' / 4', 240, 300, '11px sans-serif', C_DIM);
  }
}

function drawConfirm(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, STAGES[sel], d.status, page);
  var cx = 196, cy = 172, r = 112;
  cloth(ctx, cx, cy, r, sel, true);
  parcel(ctx, sel, cx, cy, 42, true);
  // 四隅が順に中央へ折れる：n 個の角が折れた三角形になる
  var corners = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
  var mids = [[cx + r / 2, cy - r / 2], [cx + r / 2, cy + r / 2], [cx - r / 2, cy + r / 2], [cx - r / 2, cy - r / 2]];
  for (var i = 0; i < 4; i++) {
    var c0 = corners[i], m1 = mids[(i + 3) % 4], m2 = mids[i];
    if (i < n) {
      // 折れた角：先端が中央に届いた三角形
      ctx.beginPath();
      ctx.moveTo(m1[0], m1[1]); ctx.lineTo(m2[0], m2[1]); ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fill();
      ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke();
    } else if (i === n) {
      // 次に折る角：点線の折り目と矢印
      ctx.setLineDash([6, 5]);
      line(ctx, m1[0], m1[1], m2[0], m2[1], 2.2, C_MD);
      ctx.setLineDash([]);
      var dx = cx - c0[0], dy = cy - c0[1], len = Math.sqrt(dx * dx + dy * dy);
      line(ctx, c0[0] + dx / len * 14, c0[1] + dy / len * 14, c0[0] + dx / len * 44, c0[1] + dy / len * 44, 3, C_HI);
    }
  }
  if (n >= 4) {
    // 結び目が中央で形になる
    circ(ctx, cx - 16, cy - 8, 15, 'rgba(64,255,94,0.18)', C_HI, 2.4);
    circ(ctx, cx + 16, cy - 8, 15, 'rgba(64,255,94,0.18)', C_HI, 2.4);
    circ(ctx, cx, cy, 10, 'rgba(125,255,158,0.45)', C_HI, 2.4);
    line(ctx, cx - 6, cy + 8, cx - 20, cy + 34, 2.6, C_HI);
    line(ctx, cx + 6, cy + 8, cx + 20, cy + 34, 2.6, C_HI);
  }
  // 右側に手順の花牌
  for (var j = 0; j < 4; j++) {
    var y = 92 + j * 46, st2 = j < n ? 2 : (j === n ? 1 : 0);
    circ(ctx, 348, y, 10, st2 === 2 ? 'rgba(125,255,158,0.35)' : null, st2 ? C_HI : C_DIM, 1.9);
    if (st2 === 2) { line(ctx, 343, y, 347, y + 4, 2.2, C_HI); line(ctx, 347, y + 4, 354, y - 5, 2.2, C_HI); }
    text(ctx, clip(STEPS[sel][j], 9), 366, y + 4, (st2 === 1 ? 'bold ' : '') + '11px sans-serif', st2 ? C_HI : C_DIM);
  }
  textC(ctx, n >= 4 ? '結び目までできました' : ('次：' + STEPS[sel][n]), 220, 300, 'bold 13px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '風呂敷の記録', d.status, page);
  line(ctx, 10, 256, 470, 256, 1.6, C_FAINT);
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var cx = 58 + i * 73, has = i < last.length;
    var gi = has ? STAGES.indexOf(last[i].item) : -1;
    if (has && gi >= 0) {
      cloth(ctx, cx, 188, 46, gi, true);
      parcel(ctx, gi, cx, 188, 24, true);
      circ(ctx, cx, 146, 8, 'rgba(64,255,94,0.18)', C_HI, 2);
      textC(ctx, last[i].item, cx, 252, '11px sans-serif', C_HI);
    } else {
      cloth(ctx, cx, 196, 38, i, false);
      textC(ctx, '空き', cx, 252, '11px sans-serif', C_DIM);
    }
  }
  // 上に畳んだ布の棚
  for (var s = 0; s < 6; s++) {
    rr(ctx, 44 + s * 73, 78, 52, 14, 3);
    ctx.strokeStyle = 'rgba(64,255,94,0.30)'; ctx.lineWidth = 1.5; ctx.stroke();
    rr(ctx, 50 + s * 73, 64, 40, 14, 3);
    ctx.strokeStyle = 'rgba(64,255,94,0.20)'; ctx.stroke();
  }
  line(ctx, 10, 96, 470, 96, 1.4, 'rgba(64,255,94,0.20)');
  textC(ctx, 'すべて ' + recs.length + '件', 240, 292, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') drawIndex(ctx, page);
    else if (kind === 'confirm') drawConfirm(ctx, page);
    else drawRecord(ctx, page);
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
