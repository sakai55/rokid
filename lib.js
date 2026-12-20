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


// 盆踊りゲーム集 v1.1.0 公用描画。
// 入口は櫓を真ん中に置いた盆踊りの輪：二十のゲームは櫓を囲む
// 踊り手の位置で、選んだ位置の提灯が灯る。各ゲームの画面も
// 櫓と提灯と踊り手で描く——数えるゲームは提灯が一つずつ灯り、
// 順番ゲームは踊り手が輪を進み、クイズは三つの提灯から選び、
// 方向当ては左・中・右の踊り手に合わせる。
export var VERSION = '1.1.0';
var GAMES = [{"gi": 0, "name": "盆踊り数え", "kind": "count", "target": 10}, {"gi": 1, "name": "盆踊り提灯数え", "kind": "count", "target": 12}, {"gi": 2, "name": "盆踊り順番", "kind": "step", "steps": ["やぐらを見る", "輪に入る", "太鼓に合わせる", "手を上げる", "ゆっくり回る"]}, {"gi": 3, "name": "盆踊りクイズ", "kind": "quiz", "q": "盆踊りの真ん中のやぐらで何をする？", "opts": ["太鼓を打つ", "提灯を数える", "浴衣を着る"]}, {"gi": 4, "name": "提灯方向当て", "kind": "dir", "targets": ["左", "右", "中", "左", "右", "中"]}, {"gi": 5, "name": "うちわ数え", "kind": "count", "target": 8}, {"gi": 6, "name": "やぐら飾り順番", "kind": "step", "steps": ["提灯を下げる", "太鼓を置く", "花を飾る", "輪を作る", "太鼓を打つ"]}, {"gi": 7, "name": "盆踊り方向当て", "kind": "dir", "targets": ["右", "左", "右", "中", "左", "右"]}, {"gi": 8, "name": "提灯順番", "kind": "step", "steps": ["提灯を出す", "提灯を広げる", "提灯を下げる", "提灯に灯りをともす", "提灯の明かりを見る"]}, {"gi": 9, "name": "提灯色当て", "kind": "quiz", "q": "盆踊りの提灯はふつう何色？", "opts": ["赤", "青", "緑"]}, {"gi": 10, "name": "浴衣色当て", "kind": "quiz", "q": "夏祭りの浴衣でよく見る色は？", "opts": ["藍色", "金色", "銀色"]}, {"gi": 11, "name": "盆踊りお盆クイズ", "kind": "quiz", "q": "盆踊りはお盆に何を迎える踊り？", "opts": ["ご先祖さま", "新年", "桜の花"]}, {"gi": 12, "name": "浴衣方向当て", "kind": "dir", "targets": ["中", "右", "左", "右", "中", "左"]}, {"gi": 13, "name": "提灯計算", "kind": "quiz", "q": "8 + 6 = ?", "opts": ["14", "12", "16"]}, {"gi": 14, "name": "盆踊り振り付け順番", "kind": "step", "steps": ["手をたたく", "手を上げる", "手を横に伸ばす", "足をふみ出す", "輪になって回る"]}, {"gi": 15, "name": "盆踊り計算", "kind": "quiz", "q": "7 + 5 = ?", "opts": ["12", "11", "13"]}, {"gi": 16, "name": "浴衣数え", "kind": "count", "target": 15}, {"gi": 17, "name": "うちわ方向当て", "kind": "dir", "targets": ["左", "中", "右", "左", "中", "右"]}, {"gi": 18, "name": "浴衣計算", "kind": "quiz", "q": "9 + 4 = ?", "opts": ["13", "12", "14"]}, {"gi": 19, "name": "盆踊り記録", "kind": "record"}];

// 提灯
function lantern(ctx, cx, cy, r, lit, label) {
  var col = lit ? C_HI : C_DIM;
  line(ctx, cx, cy - r - 12, cx, cy - r * 0.82, 1.8, col);
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(125,255,158,0.34)' : 'rgba(64,255,94,0.06)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = lit ? 2.5 : 1.8; ctx.stroke();
  for (var i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.ellipse(cx, cy + i * r * 0.44, r * 0.82 * Math.sqrt(1 - (i * 0.44) * (i * 0.44)), r * 0.16, 0, 0, Math.PI * 2);
    ctx.strokeStyle = lit ? C_MD : C_FAINT; ctx.lineWidth = 1.3; ctx.stroke();
  }
  rr(ctx, cx - r * 0.34, cy - r - 4, r * 0.68, 6, 2);
  ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
  rr(ctx, cx - r * 0.34, cy + r - 2, r * 0.68, 6, 2);
  ctx.stroke();
  if (lit) {
    circ(ctx, cx, cy, r * 0.3, 'rgba(125,255,158,0.55)', null);
    for (var k = 0; k < 6; k++) {
      var a = k / 6 * Math.PI * 2;
      line(ctx, cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r * 1.12,
           cx + Math.cos(a) * r * 1.34, cy + Math.sin(a) * r * 1.34, 2, C_HI);
    }
  }
  if (label) textC(ctx, label, cx, cy + r + 20, (lit ? 'bold ' : '') + '12px sans-serif', lit ? C_HI : C_DIM);
}

// 踊り手（浴衣姿）
function dancer(ctx, cx, cy, s, hot, armUp) {
  var col = hot ? C_HI : C_DIM, md = hot ? C_MD : C_FAINT;
  circ(ctx, cx, cy - s * 0.92, s * 0.3, hot ? 'rgba(64,255,94,0.20)' : null, col, 2);
  // 浴衣の身頃
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.34, cy - s * 0.6);
  ctx.lineTo(cx + s * 0.34, cy - s * 0.6);
  ctx.lineTo(cx + s * 0.58, cy + s * 0.95);
  ctx.lineTo(cx - s * 0.58, cy + s * 0.95);
  ctx.closePath();
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.05)'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = hot ? 2.4 : 1.8; ctx.stroke();
  line(ctx, cx - s * 0.34, cy - s * 0.6, cx, cy - s * 0.08, 1.7, md);
  line(ctx, cx + s * 0.34, cy - s * 0.6, cx, cy - s * 0.08, 1.7, md);
  // 帯
  line(ctx, cx - s * 0.44, cy + s * 0.18, cx + s * 0.44, cy + s * 0.18, 3.4, col);
  // 腕：盆踊りの振り
  if (armUp) {
    line(ctx, cx - s * 0.32, cy - s * 0.5, cx - s * 0.95, cy - s * 1.15, 3, col);
    line(ctx, cx + s * 0.32, cy - s * 0.5, cx + s * 0.95, cy - s * 1.15, 3, col);
  } else {
    line(ctx, cx - s * 0.32, cy - s * 0.5, cx - s * 1.0, cy - s * 0.05, 3, col);
    line(ctx, cx + s * 0.32, cy - s * 0.5, cx + s * 1.0, cy - s * 0.05, 3, col);
  }
  // うちわ
  circ(ctx, cx + s * (armUp ? 1.05 : 1.12), cy - s * (armUp ? 1.32 : 0.22), s * 0.3, null, md, 1.8);
}

// 櫓
function yagura(ctx, cx, cy, s) {
  var col = C_MD;
  // 屋根
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.95, cy - s * 1.15);
  ctx.lineTo(cx, cy - s * 1.72);
  ctx.lineTo(cx + s * 0.95, cy - s * 1.15);
  ctx.quadraticCurveTo(cx, cy - s * 0.92, cx - s * 0.95, cy - s * 1.15);
  ctx.closePath();
  ctx.fillStyle = 'rgba(64,255,94,0.14)'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
  // 柱と足場
  line(ctx, cx - s * 0.62, cy - s * 1.05, cx - s * 0.78, cy + s * 1.25, 3, col);
  line(ctx, cx + s * 0.62, cy - s * 1.05, cx + s * 0.78, cy + s * 1.25, 3, col);
  line(ctx, cx - s * 0.78, cy + s * 1.25, cx + s * 0.78, cy + s * 1.25, 3, col);
  line(ctx, cx - s * 0.7, cy + s * 0.35, cx + s * 0.7, cy + s * 0.35, 2.4, col);
  line(ctx, cx - s * 0.7, cy + s * 0.35, cx + s * 0.78, cy + s * 1.25, 1.8, C_FAINT);
  line(ctx, cx + s * 0.7, cy + s * 0.35, cx - s * 0.78, cy + s * 1.25, 1.8, C_FAINT);
  // 太鼓
  circ(ctx, cx, cy - s * 0.42, s * 0.52, 'rgba(64,255,94,0.16)', C_HI, 2.6);
  circ(ctx, cx, cy - s * 0.42, s * 0.34, null, col, 1.8);
  circ(ctx, cx, cy - s * 0.42, s * 0.1, C_HI, null);
  line(ctx, cx - s * 0.3, cy - s * 0.95, cx - s * 0.08, cy - s * 0.55, 3, C_HI);
  line(ctx, cx + s * 0.3, cy - s * 0.95, cx + s * 0.08, cy - s * 0.55, 3, C_HI);
  // 軒の提灯
  lantern(ctx, cx - s * 0.85, cy - s * 0.78, s * 0.2, true, null);
  lantern(ctx, cx + s * 0.85, cy - s * 0.78, s * 0.2, true, null);
}

function drawIndex(ctx, page) {
  var d = page._d || {}, idx = page._idx || 0, st = page._load();
  head(ctx, '盆踊りゲーム集', d.status, page);
  // 提灯の輪の導線
  ctx.beginPath(); ctx.ellipse(240, 166, 196, 90, 0, 0, Math.PI * 2);
  ctx.setLineDash([4, 7]); ctx.strokeStyle = 'rgba(64,255,94,0.30)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.setLineDash([]);
  yagura(ctx, 240, 160, 56);
  // 二十の踊り手位置
  for (var i = 0; i < 20; i++) {
    var a = i / 20 * Math.PI * 2 - Math.PI / 2;
    var x = 240 + Math.cos(a) * 196, y = 166 + Math.sin(a) * 90;
    var hot = (i === idx);
    if (hot) {
      lantern(ctx, x, y - 16, 17, true, null);
      dancer(ctx, x, y + 22, 17, true, true);
    } else {
      dancer(ctx, x, y + 8, 12, false, i % 2 === 0);
      circ(ctx, x, y - 18, 3.4, (st.best && st.best[String(i)]) ? C_HI : C_FAINT, null);
    }
  }
  textC(ctx, GAMES[idx].name, 240, 292, 'bold 20px sans-serif', C_HI);
  var best = (st.best && st.best[String(idx)]) ? st.best[String(idx)] : null;
  textC(ctx, 'ベスト：' + (best === null ? 'まだなし' : best) + '　記録：' + ((st.records || []).length) + '件',
        240, 306, '11px sans-serif', C_DIM);
}

function gameHead(ctx, g, page) {
  head(ctx, g.name, (page._d || {}).status, page);
  // 小さな櫓を左上に
  yagura(ctx, 52, 108, 30);
}

function drawCount(ctx, page, g) {
  gameHead(ctx, g, page);
  var count = page._count || 0, done = page._done;
  // 目標の数だけ提灯が並び、数えた分だけ灯る
  var cols = g.target > 12 ? 8 : 6;
  for (var i = 0; i < g.target; i++) {
    var x = 150 + (i % cols) * 44, y = 96 + Math.floor(i / cols) * 76;
    lantern(ctx, x, y, 17, i < count, null);
  }
  dancer(ctx, 66, 238, 30, true, count % 2 === 0);
  textC(ctx, done ? ('終わり ' + count + ' / ' + g.target) : (count + ' / ' + g.target),
        280, 272, 'bold 24px sans-serif', C_HI);
  textC(ctx, 'うなずくたび提灯が一つ灯ります', 280, 294, '11px sans-serif', C_DIM);
  focusMark(ctx, page, 4);
}

function drawStep(ctx, page, g) {
  gameHead(ctx, g, page);
  var step = page._step || 0, done = page._done;
  // 五人の踊り手が輪の弧に並び、順に進む
  for (var i = 0; i < 5; i++) {
    var a = Math.PI * (0.85 - i * 0.175);
    var x = 262 + Math.cos(a) * 168, y = 252 - Math.sin(a) * 138;
    var state = done || i < step ? 2 : (i === step ? 1 : 0);
    if (state === 2) lantern(ctx, x, y - 52, 14, true, null);
    dancer(ctx, x, y, state === 1 ? 27 : 21, state > 0, state === 1);
    textC(ctx, clip(g.steps[i], 7), x, y + 46, (state === 1 ? 'bold ' : '') + '10px sans-serif',
          state ? C_HI : C_DIM);
  }
  ctx.beginPath(); ctx.ellipse(262, 252, 168, 138, 0, Math.PI * 1.02, Math.PI * 1.98);
  ctx.setLineDash([4, 7]); ctx.strokeStyle = 'rgba(64,255,94,0.30)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.setLineDash([]);
  textC(ctx, done ? '終わり、5つ全部' : g.steps[step], 262, 300, 'bold 16px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawQuiz(ctx, page, g) {
  gameHead(ctx, g, page);
  var opt = page._opt || 0, done = page._done;
  textC(ctx, g.q, 272, 84, 'bold 16px sans-serif', C_HI);
  for (var i = 0; i < 3; i++) {
    var x = 152 + i * 120;
    lantern(ctx, x, 168, 40, i === opt, g.opts[i]);
    if (done && i === 0) {
      circ(ctx, x + 34, 128, 13, 'rgba(125,255,158,0.4)', C_HI, 2.2);
      line(ctx, x + 28, 128, x + 33, 134, 2.6, C_HI);
      line(ctx, x + 33, 134, x + 41, 121, 2.6, C_HI);
    }
  }
  dancer(ctx, 66, 238, 30, true, false);
  textC(ctx, done ? ('点数：' + (page._score || 0)) : '提灯を選んで、うなずいて決めます',
        280, 286, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawDir(ctx, page, g) {
  gameHead(ctx, g, page);
  var round = Math.min(page._round || 0, 5), zone = page._zone, done = page._done;
  var target = g.targets[round];
  var zones = ['左', '中', '右'];
  for (var i = 0; i < 3; i++) {
    var x = 140 + i * 130;
    var isZone = (zone === i), isTarget = (zones[i] === target);
    if (isTarget && !done) lantern(ctx, x, 92, 20, true, null);
    dancer(ctx, x, 196, isZone ? 40 : 30, isZone, isZone);
    textC(ctx, zones[i], x, 262, (isZone ? 'bold ' : '') + '16px sans-serif', isZone ? C_HI : C_DIM);
    if (isTarget && !done) {
      ctx.beginPath();
      ctx.moveTo(x - 9, 128); ctx.lineTo(x + 9, 128); ctx.lineTo(x, 142);
      ctx.closePath(); ctx.fillStyle = C_HI; ctx.fill();
    }
  }
  // 回数の提灯
  for (var r = 0; r < 6; r++)
    circ(ctx, 176 + r * 26, 292, 7, r < (page._round || 0) ? 'rgba(125,255,158,0.5)' : null,
         r === (page._round || 0) ? C_HI : C_DIM, 1.8);
  textC(ctx, done ? ('終わり ' + (page._hits || 0) + ' / 6') : ('目標は「' + target + '」　あたり ' + (page._hits || 0)),
        280, 78, 'bold 15px sans-serif', C_HI);
  focusMark(ctx, page, 4);
}

function drawRecord(ctx, page, g) {
  var st = page._load(), recs = st.records || [];
  head(ctx, '盆踊り記録', (page._d || {}).status, page);
  yagura(ctx, 66, 168, 48);
  // 提灯の列に最近の記録が灯る
  var last = recs.slice(-6);
  for (var i = 0; i < 6; i++) {
    var x = 150 + i * 56, has = i < last.length;
    lantern(ctx, x, 130, 21, has, null);
    if (has) {
      textC(ctx, clip(last[i].kind.replace('盆踊り', ''), 5), x, 186, '10px sans-serif', C_HI);
      textC(ctx, last[i].item, x, 202, '11px sans-serif', C_MD);
    } else {
      textC(ctx, '空き', x, 186, '10px sans-serif', C_DIM);
    }
  }
  line(ctx, 126, 96, 462, 96, 1.8, C_FAINT);
  dancer(ctx, 180, 258, 26, true, true);
  dancer(ctx, 280, 258, 26, false, false);
  dancer(ctx, 380, 258, 26, true, true);
  textC(ctx, '記録：' + recs.length + '件', 280, 300, 'bold 16px sans-serif', C_HI);
  focusMark(ctx, page, 2);
}

export function drawScene(ctx, kind, page) {
  try {
    bg(ctx);
    if (kind === 'index') { drawIndex(ctx, page); }
    else {
      var n = parseInt(kind.slice(1), 10) - 1;
      var g = GAMES[n];
      if (g.kind === 'count') drawCount(ctx, page, g);
      else if (g.kind === 'step') drawStep(ctx, page, g);
      else if (g.kind === 'quiz') drawQuiz(ctx, page, g);
      else if (g.kind === 'dir') drawDir(ctx, page, g);
      else drawRecord(ctx, page, g);
    }
    if (ctx.flush) ctx.flush();
  } catch (e) { /* drawing must never break the loop */ }
}
