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


// 回転寿司注文 v1.1.0 公用描画。
// 画面は回転レーンを真上から見た図。六つの皿が楕円のベルトを
// 回り、選んだ皿だけ箸に挟まれて真ん中へ持ち上がり、ベルトには
// 空いた場所が残る。確認画面では四つの添え物が皿の周りに付き、
// 記録は重ねた空き皿の山。
export var VERSION = '1.1.0';
var SUSHI = ['まぐろ', 'サーモン', 'えび', 'たまご', 'いくら', 'あなご'];
var TOPPINGS = ['わさび多め', 'しょうゆ多め', 'ねぎ増し', '生姜'];

// 握り一貫の形
function nigiri(ctx, idx, cx, cy, s, hot) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  ctx.save(); ctx.translate(cx, cy);
  // シャリ
  rr(ctx, -s * 0.72, -s * 0.3, s * 1.44, s * 0.72, s * 0.3);
  ctx.fillStyle = 'rgba(64,255,94,0.08)'; ctx.fill();
  ctx.strokeStyle = md; ctx.lineWidth = 1.7; ctx.stroke();
  var i;
  if (idx === 0) { // まぐろ：赤身の板
    rr(ctx, -s * 0.86, -s * 0.52, s * 1.72, s * 0.62, s * 0.26);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.12)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    line(ctx, -s * 0.6, -s * 0.22, s * 0.6, -s * 0.22, 1.6, md);
  } else if (idx === 1) { // サーモン：脂の縞
    rr(ctx, -s * 0.86, -s * 0.52, s * 1.72, s * 0.62, s * 0.26);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.18)' : 'rgba(64,255,94,0.08)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = -2; i <= 2; i++) line(ctx, i * s * 0.34 - s * 0.12, -s * 0.5, i * s * 0.34 + s * 0.12, s * 0.08, 2.2, col);
  } else if (idx === 2) { // えび：曲がった身と尾
    ctx.beginPath();
    ctx.arc(0, -s * 0.05, s * 0.62, Math.PI * 1.05, Math.PI * 2.15);
    ctx.strokeStyle = col; ctx.lineWidth = s * 0.34; ctx.lineCap = 'round'; ctx.stroke();
    for (i = 0; i < 4; i++) {
      var a = Math.PI * (1.2 + i * 0.28);
      line(ctx, Math.cos(a) * s * 0.42, -s * 0.05 + Math.sin(a) * s * 0.42,
           Math.cos(a) * s * 0.82, -s * 0.05 + Math.sin(a) * s * 0.82, 1.8, md);
    }
    ctx.beginPath();
    ctx.moveTo(s * 0.58, -s * 0.42); ctx.lineTo(s * 0.98, -s * 0.78); ctx.lineTo(s * 0.86, -s * 0.3);
    ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  } else if (idx === 3) { // たまご：海苔の帯
    rr(ctx, -s * 0.8, -s * 0.56, s * 1.6, s * 0.72, s * 0.18);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.20)' : 'rgba(64,255,94,0.10)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    rr(ctx, -s * 0.2, -s * 0.6, s * 0.4, s * 1.06, 3);
    ctx.fillStyle = 'rgba(64,255,94,0.34)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
  } else if (idx === 4) { // いくら：軍艦の粒
    rr(ctx, -s * 0.66, -s * 0.34, s * 1.32, s * 0.8, s * 0.3);
    ctx.fillStyle = 'rgba(64,255,94,0.22)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = 0; i < 11; i++)
      circ(ctx, (rnd(i * 7 + 2) - 0.5) * s * 1.05, -s * 0.42 + (rnd(i * 11 + 5) - 0.5) * s * 0.34, s * 0.13,
           hot ? 'rgba(125,255,158,0.5)' : 'rgba(64,255,94,0.25)', col, 1.4);
  } else { // あなご：長い身にたれの線
    rr(ctx, -s * 1.05, -s * 0.44, s * 2.1, s * 0.56, s * 0.26);
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.08)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath();
    for (i = 0; i <= 24; i++) {
      var x = -s * 0.92 + i / 24 * s * 1.84;
      var y = -s * 0.16 + Math.sin(i / 24 * Math.PI * 5) * s * 0.1;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = md; ctx.lineWidth = 1.8; ctx.stroke();
  }
  ctx.restore();
}

// 皿
function plate(ctx, cx, cy, r, idx, hot, empty) {
  var col = hot ? C_HI : C_DIM;
  ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.10)' : 'rgba(64,255,94,0.04)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.78, r * 0.58, 0, 0, Math.PI * 2);
  ctx.strokeStyle = hot ? C_MD : C_FAINT; ctx.lineWidth = 1.4; ctx.stroke();
  if (!empty) nigiri(ctx, idx, cx, cy - r * 0.06, r * 0.52, hot);
}

var BELT = [[240, 74], [384, 112], [384, 214], [240, 252], [96, 214], [96, 112]];
function beltTrack(ctx) {
  ctx.beginPath(); ctx.ellipse(240, 163, 168, 100, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(64,255,94,0.40)'; ctx.lineWidth = 13; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(240, 163, 168, 100, 0, 0, Math.PI * 2);
  ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(2,13,5,0.85)'; ctx.lineWidth = 13; ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.ellipse(240, 163, 184, 113, 0, 0, Math.PI * 2);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(240, 163, 152, 87, 0, 0, Math.PI * 2);
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.6; ctx.stroke();
  // 進行方向の矢印
  ctx.beginPath();
  ctx.moveTo(398, 150); ctx.lineTo(412, 166); ctx.lineTo(394, 170);
  ctx.closePath(); ctx.fillStyle = C_MD; ctx.fill();
}

function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  var checks = st.checks || {};
  head(ctx, '回転寿司注文', d.status, page);
  beltTrack(ctx);
  for (var i = 0; i < 6; i++) {
    var isSel = (i === idx);
    plate(ctx, BELT[i][0], BELT[i][1], 33, i, isSel, isSel);
    if (isSel) {
      // 空いた場所に残る輪
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.ellipse(BELT[i][0], BELT[i][1], 26, 20, 0, 0, Math.PI * 2);
      ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.setLineDash([]);
    }
    textC(ctx, SUSHI[i], BELT[i][0], BELT[i][1] + 42, (isSel ? 'bold ' : '') + '11px sans-serif', isSel ? C_HI : C_DIM);
  }
  var rHot = (idx === 6);
  // 記録はカウンター脇の重ね皿
  for (var s = 0; s < 3; s++) {
    ctx.beginPath(); ctx.ellipse(442, 262 - s * 9, 26 - s * 2, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = rHot ? 'rgba(64,255,94,0.18)' : 'rgba(64,255,94,0.06)'; ctx.fill();
    ctx.strokeStyle = rHot ? C_HI : C_DIM; ctx.lineWidth = rHot ? 2.2 : 1.5; ctx.stroke();
  }
  textC(ctx, '記録', 442, 292, (rHot ? 'bold ' : '') + '11px sans-serif', rHot ? C_HI : C_DIM);
  if (rHot) {
    plate(ctx, 240, 152, 66, 0, true, true);
    plate(ctx, 240, 138, 66, 0, true, true);
    textC(ctx, '注文記録 ' + ((st.records || []).length) + '件', 240, 252, 'bold 19px sans-serif', C_HI);
  } else {
    // 箸に挟まれて持ち上がった皿
    line(ctx, 196, 92, 150, 58, 3, C_HI);
    line(ctx, 206, 100, 166, 56, 3, C_MD);
    plate(ctx, 240, 146, 58, idx, true, false);
    // 確認ずみの添え物は皿の縁の点
    var done = checks[String(idx)] || 0;
    for (var c = 0; c < 4; c++) {
      var a = Math.PI * (0.15 + c * 0.23);
      circ(ctx, 240 + Math.cos(a) * 53, 146 + Math.sin(a) * 41, 5,
           c < done ? 'rgba(125,255,158,0.55)' : null, c < done ? C_HI : C_DIM, 1.7);
    }
    textC(ctx, SUSHI[idx], 240, 214, 'bold 20px sans-serif', C_HI);
  }
}

function toppingGlyph(ctx, i, cx, cy, s, state) {
  var col = state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM);
  ctx.save(); ctx.translate(cx, cy);
  if (i === 0) { // わさびの山
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.7, 0, -s * 0.72);
    ctx.quadraticCurveTo(s * 0.34, -s * 0.66, s * 0.7, s * 0.5);
    ctx.closePath();
    ctx.fillStyle = state ? 'rgba(64,255,94,0.24)' : 'rgba(64,255,94,0.07)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
  } else if (i === 1) { // しょうゆ小皿
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.85, s * 0.6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.58, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fillStyle = state ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.08)'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (i === 2) { // ねぎの輪
    var pts = [[-0.42, -0.3], [0.05, -0.46], [0.46, -0.22], [-0.24, 0.2], [0.28, 0.16], [0, 0.54]];
    for (var j = 0; j < pts.length; j++) circ(ctx, pts[j][0] * s, pts[j][1] * s, s * 0.2, null, col, 2.1);
  } else { // 生姜の薄切り
    for (var k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse((k - 1) * s * 0.34, (k % 2) * s * 0.22 - s * 0.1, s * 0.42, s * 0.26, (k - 1) * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = state ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  ctx.restore();
}

function drawConfirm(ctx, page) {
  var d = page._d || {}, n = page._n || 0, st = page._load();
  var sel = (typeof st.selected === 'number') ? st.selected : 0;
  head(ctx, SUSHI[sel], d.status, page);
  // 背後にベルトの帯
  ctx.beginPath(); ctx.ellipse(216, 300, 240, 62, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = 'rgba(64,255,94,0.30)'; ctx.lineWidth = 12; ctx.stroke();
  plate(ctx, 208, 172, 84, sel, true, false);
  line(ctx, 158, 104, 108, 62, 3, C_HI);
  line(ctx, 170, 112, 126, 60, 3, C_MD);
  // 添え物は皿の周りに付いていく
  var pos = [[82, 92], [334, 92], [82, 238], [334, 238]];
  for (var i = 0; i < 4; i++) {
    var state = i < n ? 2 : (i === n ? 1 : 0);
    toppingGlyph(ctx, i, pos[i][0], pos[i][1], state === 1 ? 27 : 22, state);
    textC(ctx, TOPPINGS[i], pos[i][0], pos[i][1] + 42, (state === 1 ? 'bold ' : '') + '11px sans-serif', state ? C_HI : C_DIM);
    if (state === 1) {
      ctx.setLineDash([4, 5]);
      line(ctx, pos[i][0], pos[i][1], 208, 172, 1.6, C_DIM);
      ctx.setLineDash([]);
    }
  }
  textC(ctx, n >= 4 ? '4つとも確認ずみ' : ('次：' + TOPPINGS[n]), 208, 300, 'bold 14px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawRecord(ctx, page) {
  var d = page._d || {}, st = page._load(), recs = st.records || [];
  head(ctx, '注文票の記録', d.status, page);
  // カウンター
  line(ctx, 10, 258, 470, 258, 2, C_FAINT);
  for (var w = 0; w < 3; w++) line(ctx, 10, 268 + w * 8, 470, 268 + w * 8, 1.1, 'rgba(64,255,94,0.14)');
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var cx = 58 + i * 73, has = i < last.length;
    var gi = has ? SUSHI.indexOf(last[i].item) : -1;
    // 重ねた皿の山、高さが記録の分
    var stack = has ? 3 : 1;
    for (var s = 0; s < stack; s++) {
      ctx.beginPath(); ctx.ellipse(cx, 238 - s * 13, 32 - s * 2, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = has ? 'rgba(64,255,94,' + (0.08 + s * 0.06) + ')' : 'rgba(64,255,94,0.04)';
      ctx.fill();
      ctx.strokeStyle = has ? (s === stack - 1 ? C_HI : C_MD) : C_FAINT;
      ctx.lineWidth = has ? 2.1 : 1.5; ctx.stroke();
    }
    if (has && gi >= 0) nigiri(ctx, gi, cx, 196, 24, true);
    textC(ctx, has ? last[i].item : '空き', cx, 166, '11px sans-serif', has ? C_HI : C_DIM);
  }
  textC(ctx, 'すべて ' + recs.length + '件', 240, 110, 'bold 16px sans-serif', C_HI);
  // 上のレーンを流れる皿
  ctx.beginPath(); ctx.ellipse(240, 30, 300, 52, 0, Math.PI * 0.12, Math.PI * 0.88);
  ctx.strokeStyle = 'rgba(64,255,94,0.28)'; ctx.lineWidth = 10; ctx.stroke();
  plate(ctx, 120, 76, 26, 1, false, false);
  plate(ctx, 360, 76, 26, 4, false, false);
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
