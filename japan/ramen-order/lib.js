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


// ラーメン注文 v1.1.0 公用描画。
// 画面は丼の真上から見た図：六種の麺はスープの表情で見分け、
// 選んだ丼が真ん中で大きくなる。確認画面では四つのトッピングが
// 丼の縁を回り、確認するたびに一つずつスープへ落ちて、
// スープの水位の弧が注文の進み具合になる。記録は注文票の束。
export var VERSION = '1.1.0';
var RAMEN = ['醤油ラーメン', '塩ラーメン', '味噌ラーメン', '豚骨ラーメン', '担々麺', 'つけ麺'];
var TOPPINGS = ['煮卵', 'チャーシュー増し', 'ねぎ増し', 'のり'];

function bowl(ctx, cx, cy, r, idx, hot, level) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  circ(ctx, cx, cy, r, hot ? 'rgba(64,255,94,0.10)' : 'rgba(64,255,94,0.04)', col, hot ? 2.6 : 1.7);
  circ(ctx, cx, cy, r * 0.86, null, md, 1.4);
  // スープの水位の弧（level 0..4）
  if (level > 0) {
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.93, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * (level / 4));
    ctx.strokeStyle = C_HI; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
  }
  // 麺の渦
  ctx.beginPath();
  for (var i = 0; i <= 70; i++) {
    var a = i / 70 * Math.PI * 5.2, rr2 = r * 0.62 * (i / 70);
    var x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2 * 0.94;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = md; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); ctx.translate(cx, cy);
  if (idx === 0) { // 醤油：濃い渦と油の点
    for (var o = 0; o < 7; o++) circ(ctx, (rnd(o * 3 + 1) - 0.5) * r * 1.2, (rnd(o * 5 + 2) - 0.5) * r * 1.1, r * 0.05, col, null);
  } else if (idx === 1) { // 塩：澄んだ同心円
    circ(ctx, 0, 0, r * 0.42, null, col, 1.4);
    circ(ctx, 0, 0, r * 0.24, null, col, 1.2);
  } else if (idx === 2) { // 味噌：粒の散らばり
    for (var m = 0; m < 22; m++) circ(ctx, (rnd(m * 7) - 0.5) * r * 1.35, (rnd(m * 11 + 4) - 0.5) * r * 1.25, 1.9, md, null);
    circ(ctx, r * 0.3, -r * 0.34, r * 0.16, null, col, 1.8); // コーンの山
    circ(ctx, r * 0.3, -r * 0.34, r * 0.07, col, null);
  } else if (idx === 3) { // 豚骨：白濁の泡
    for (var b = 0; b < 12; b++) circ(ctx, (rnd(b * 13 + 2) - 0.5) * r * 1.25, (rnd(b * 17 + 6) - 0.5) * r * 1.15, r * (0.06 + rnd(b) * 0.07), null, col, 1.3);
  } else if (idx === 4) { // 担々：辛みの点と山
    for (var s = 0; s < 16; s++) circ(ctx, (rnd(s * 19 + 3) - 0.5) * r * 1.3, (rnd(s * 23 + 8) - 0.5) * r * 1.2, 2.1, col, null);
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.22); ctx.lineTo(0, -r * 0.3); ctx.lineTo(r * 0.3, r * 0.22);
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  } else { // つけ麺：麺の山とつけ汁の小鉢
    for (var n = 0; n < 5; n++) {
      ctx.beginPath(); ctx.arc(-r * 0.18, 0, r * (0.16 + n * 0.1), Math.PI * 0.15, Math.PI * 1.5);
      ctx.strokeStyle = n % 2 ? md : col; ctx.lineWidth = 1.7; ctx.stroke();
    }
    circ(ctx, r * 0.52, r * 0.42, r * 0.3, 'rgba(64,255,94,0.14)', col, 2);
    circ(ctx, r * 0.52, r * 0.42, r * 0.18, null, md, 1.4);
  }
  ctx.restore();
  // 箸
  if (hot) {
    line(ctx, cx + r * 0.3, cy - r * 0.72, cx + r * 1.18, cy - r * 1.28, 2.6, C_HI);
    line(ctx, cx + r * 0.44, cy - r * 0.6, cx + r * 1.3, cy - r * 1.12, 2.6, C_MD);
    // 湯気
    for (var k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(cx + k * r * 0.34, cy - r * 1.02);
      ctx.quadraticCurveTo(cx + k * r * 0.34 - 5, cy - r * 1.24, cx + k * r * 0.34, cy - r * 1.46);
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}
function toppingGlyph(ctx, i, cx, cy, s, state) {
  var col = state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM), md = C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  if (i === 0) { // 煮卵の半分
    ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = state ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.04)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    circ(ctx, 0, 0, s * 0.3, state ? 'rgba(125,255,158,0.4)' : null, col, 1.8);
  } else if (i === 1) { // チャーシュー
    circ(ctx, 0, 0, s * 0.66, state ? 'rgba(64,255,94,0.14)' : 'rgba(64,255,94,0.04)', col, 2.2);
    ctx.beginPath();
    for (var k = 0; k <= 44; k++) {
      var a = k / 44 * Math.PI * 4.4, r = s * 0.5 * (k / 44);
      var x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = md; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (i === 2) { // ねぎの輪
    var pts = [[-0.4, -0.3], [0.05, -0.44], [0.44, -0.24], [-0.24, 0.18], [0.26, 0.14], [0, 0.52]];
    for (var j = 0; j < pts.length; j++) circ(ctx, pts[j][0] * s, pts[j][1] * s, s * 0.19, null, col, 2);
  } else { // のり
    rr(ctx, -s * 0.52, -s * 0.66, s * 1.04, s * 1.32, 2);
    ctx.fillStyle = state ? 'rgba(64,255,94,0.22)' : 'rgba(64,255,94,0.06)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    for (var d2 = 0; d2 < 8; d2++) circ(ctx, (rnd(d2 * 3 + 1) - 0.5) * s * 0.8, (rnd(d2 * 7 + 2) - 0.5) * s * 1.05, 1.7, md, null);
  }
  ctx.restore();
}
function ticket(ctx, cx, cy, w, hot, label) {
  var h = w * 1.24;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 3);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.15)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.4 : 1.6; ctx.stroke();
  for (var i = 0; i < 4; i++) line(ctx, cx - w * 0.32, cy - h * 0.28 + i * h * 0.17, cx + w * 0.32, cy - h * 0.28 + i * h * 0.17, 1.6, hot ? C_MD : C_FAINT);
  circ(ctx, cx, cy + h * 0.36, w * 0.13, null, hot ? C_HI : C_DIM, 1.6);
  if (label) textC(ctx, label, cx, cy + h / 2 + 16, '11px sans-serif', hot ? C_HI : C_DIM);
}
var BOWL_POS = [[70, 116], [150, 88], [330, 88], [410, 116], [84, 238], [396, 238]];
function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, 'ラーメン注文', d.status, page);
  // カウンターの木目
  for (var w = 0; w < 4; w++) line(ctx, 12, 262 + w * 9, 468, 262 + w * 9, 1.1, 'rgba(64,255,94,0.13)');
  var i;
  for (i = 0; i < 6; i++) {
    if (i === idx) continue;
    bowl(ctx, BOWL_POS[i][0], BOWL_POS[i][1], 34, i, false, 0);
    textC(ctx, RAMEN[i].replace('ラーメン', ''), BOWL_POS[i][0], BOWL_POS[i][1] + 50, '11px sans-serif', C_DIM);
  }
  ticket(ctx, 442, 176, 34, idx === 6, '記録');
  if (idx === 6) {
    ticket(ctx, 240, 158, 84, true, null);
    textC(ctx, '注文記録', 240, 252, 'bold 23px sans-serif', C_HI);
    textC(ctx, '記録 ' + ((st.records || []).length) + '件 · うなずくと記録を見ます', 240, 276, '12px sans-serif', C_MD);
  } else {
    bowl(ctx, 240, 164, 76, idx, true, (st.checks && st.checks[String(idx)]) || 0);
    textC(ctx, RAMEN[idx], 240, 272, 'bold 23px sans-serif', C_HI);
    textC(ctx, '頭を向けると麺が変わります · うなずくと確認票へ', 240, 294, '11px sans-serif', C_DIM);
  }
}
function drawConfirm(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, RAMEN[sel], d.status, page);
  bowl(ctx, 216, 176, 88, sel, true, n);
  // 確認ずみはスープの中へ
  var inPos = [[176, 138], [252, 128], [196, 214], [262, 206]];
  for (var i = 0; i < n && i < 4; i++) toppingGlyph(ctx, i, inPos[i][0], inPos[i][1], 24, 2);
  // 残りは縁の外で順番待ち
  for (var j = n; j < 4; j++) {
    var x = 368 + (j - n) * 6, y = 88 + (j - n) * 60;
    toppingGlyph(ctx, j, x, y, j === n ? 27 : 19, j === n ? 1 : 0);
    textC(ctx, TOPPINGS[j], x + 8, y + 38, (j === n ? 'bold ' : '') + '11px sans-serif', j === n ? C_HI : C_DIM);
    if (j === n) {
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(x - 30, y + 6);
      ctx.quadraticCurveTo(320, y + 30, 292, 158);
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  textC(ctx, clip(d.r5 || '', 24), 216, 292, 'bold 14px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}
function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '注文票の記録', d.status, page);
  for (var w = 0; w < 4; w++) line(ctx, 12, 262 + w * 9, 468, 262 + w * 9, 1.1, 'rgba(64,255,94,0.13)');
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 62 + i * 72, has = i < last.length;
    ticket(ctx, x, 156, 54, has, has ? clip(last[i].item.replace('ラーメン', ''), 5) : '空き');
    if (has) {
      var gi = RAMEN.indexOf(last[i].item);
      if (gi >= 0) bowl(ctx, x, 118, 17, gi, true, 4);
    }
  }
  textC(ctx, 'すべて ' + recs.length + '件', 240, 252, 'bold 16px sans-serif', C_HI);
  if (d.guide) textC(ctx, clip(d.guide, 42), 240, 292, '11px sans-serif', C_DIM);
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
