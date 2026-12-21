import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook is the host prefix, explicitly ignored and never
// recorded; keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; the ledger
// is module-level so it is shared across pages.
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
  try { var st = page._load(); return (st && st.records) || []; } catch (e) { return []; }
}


// Setsubun oni mask and scattered beans (v1.1.0): a big oni mask sits in
// the middle, the twenty games are beans scattered around it (in the masu
// box, on the horns, on the tiger stripes), and the chosen bean glows.
// Each game page draws its own bean vignette. Mechanism unchanged.
var GAMES = [
  { name: '豆数え', kind: 'count', target: 10 },
  { name: '鬼数え', kind: 'count', target: 12 },
  { name: '豆まき順番', kind: 'step', steps: ['豆を用意する', '鬼を呼ぶ', '豆をまく', '福を呼ぶ', '豆を拾う'] },
  { name: '節分クイズ', kind: 'quiz', q: '節分にまくのはどれでしょう', opts: ['豆', '米', '塩'] },
  { name: '鬼方向当て', kind: 'dir', targets: ['左', '右', '中', '左', '右', '中'] },
  { name: '恵方巻き数え', kind: 'count', target: 8 },
  { name: '恵方巻き順番', kind: 'step', steps: ['海苔を広げる', 'ご飯をのせる', '具をのせる', '巻く', '切らずに食べる'] },
  { name: '豆方向当て', kind: 'dir', targets: ['右', '中', '左', '右', '中', '左'] },
  { name: '鬼退治順番', kind: 'step', steps: ['豆を手に持つ', '鬼のほうを向く', '豆をまく', '福を呼ぶ', '戸を閉める'] },
  { name: '恵方巻き色当て', kind: 'quiz', q: '恵方巻きの具で赤いのはどれでしょう', opts: ['まぐろ', 'きゅうり', '卵'] },
  { name: '鬼色当て', kind: 'quiz', q: '鬼の角は何本でしょう', opts: ['2本', '1本', '3本'] },
  { name: '豆色当て', kind: 'quiz', q: 'まく豆は何色でしょう', opts: ['茶色', '白', '赤'] },
  { name: '恵方方向当て', kind: 'dir', targets: ['中', '左', '右', '中', '左', '右'] },
  { name: '豆計算', kind: 'quiz', q: '8 + 6 = ?', opts: ['14', '13', '15'] },
  { name: '節分ステップ', kind: 'step', steps: ['恵方を確かめる', '豆を用意する', '恵方巻きを作る', '豆をまく', '福を呼ぶ'] },
  { name: '鬼計算', kind: 'quiz', q: '7 + 5 = ?', opts: ['12', '11', '13'] },
  { name: '福数え', kind: 'count', target: 15 },
  { name: '福方向当て', kind: 'dir', targets: ['左', '中', '右', '左', '中', '右'] },
  { name: '節分計算', kind: 'quiz', q: '9 + 4 = ?', opts: ['13', '12', '14'] },
  { name: '節分記録', kind: 'count', target: 6 }
];
function bean(ctx, x, y, r, rot, hot, done) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.72, rot, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(125,255,158,0.4)' : (done ? 'rgba(64,255,94,0.28)' : 'rgba(64,255,94,0.07)');
  ctx.fill();
  ctx.strokeStyle = hot ? C_HI : (done ? C_MD : C_DIM);
  ctx.lineWidth = hot ? 2.6 : 1.7; ctx.stroke();
  // bean eye (hilum) as a small arc
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.45, r * 0.3, rot, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = 1.5; ctx.stroke();
  if (hot) {
    for (var k = 0; k < 6; k++) {
      var a = k / 6 * Math.PI * 2 + 0.4;
      line(ctx, x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25,
           x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55, 2, C_HI);
    }
  }
}
function oni(ctx, cx, cy, s, hot) {
  var c = hot ? C_HI : C_MD, dim = hot ? C_MD : C_DIM, i;
  // horns
  poly(ctx, [[cx - 0.52 * s, cy - 0.72 * s], [cx - 0.78 * s, cy - 1.35 * s], [cx - 0.18 * s, cy - 0.92 * s]], 2.4, c, true);
  poly(ctx, [[cx + 0.52 * s, cy - 0.72 * s], [cx + 0.78 * s, cy - 1.35 * s], [cx + 0.18 * s, cy - 0.92 * s]], 2.4, c, true);
  line(ctx, cx - 0.55 * s, cy - 1.02 * s, cx - 0.34 * s, cy - 0.94 * s, 1.6, dim);
  line(ctx, cx + 0.55 * s, cy - 1.02 * s, cx + 0.34 * s, cy - 0.94 * s, 1.6, dim);
  // curly hair
  for (i = -3; i <= 3; i++) ring(ctx, cx + i * 0.24 * s, cy - 0.86 * s - (3 - Math.abs(i)) * 0.05 * s, 0.15 * s, 1.8, dim);
  // face
  ctx.beginPath(); ctx.ellipse(cx, cy, 0.82 * s, 0.95 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
  // angry brows and eyes
  line(ctx, cx - 0.55 * s, cy - 0.42 * s, cx - 0.12 * s, cy - 0.24 * s, 3.4, c);
  line(ctx, cx + 0.55 * s, cy - 0.42 * s, cx + 0.12 * s, cy - 0.24 * s, 3.4, c);
  ring(ctx, cx - 0.34 * s, cy - 0.08 * s, 0.15 * s, 2.2, c);
  ring(ctx, cx + 0.34 * s, cy - 0.08 * s, 0.15 * s, 2.2, c);
  disc(ctx, cx - 0.34 * s, cy - 0.08 * s, 0.06 * s, c);
  disc(ctx, cx + 0.34 * s, cy - 0.08 * s, 0.06 * s, c);
  // nose and wide mouth with fangs
  poly(ctx, [[cx - 0.1 * s, cy + 0.22 * s], [cx, cy + 0.05 * s], [cx + 0.1 * s, cy + 0.22 * s]], 2, dim);
  ctx.beginPath(); ctx.ellipse(cx, cy + 0.52 * s, 0.5 * s, 0.3 * s, 0, 0.08 * Math.PI, 0.92 * Math.PI);
  ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
  poly(ctx, [[cx - 0.42 * s, cy + 0.44 * s], [cx - 0.28 * s, cy + 0.44 * s], [cx - 0.35 * s, cy + 0.72 * s]], 2, c, true);
  poly(ctx, [[cx + 0.42 * s, cy + 0.44 * s], [cx + 0.28 * s, cy + 0.44 * s], [cx + 0.35 * s, cy + 0.72 * s]], 2, c, true);
  // tiger-stripe collar
  for (i = -2; i <= 2; i++) line(ctx, cx + i * 0.3 * s, cy + 0.98 * s, cx + i * 0.36 * s, cy + 1.18 * s, 3, dim);
}
function masu(ctx, cx, cy, w, h, c) {
  poly(ctx, [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2 - 10, cy + h / 2], [cx - w / 2 + 10, cy + h / 2]], 2.4, c, true);
  line(ctx, cx - w / 2, cy - h / 2 + 9, cx + w / 2, cy - h / 2 + 9, 1.6, C_DIM);
  line(ctx, cx - w / 2 + 4, cy + h / 2 - 8, cx + w / 2 - 4, cy + h / 2 - 8, 1.4, C_FAINT);
}
function motif(ctx, g, x, y) {
  if (g.name.indexOf('恵方巻き') >= 0) { // ehomaki roll cross-section, spiral filling
    ring(ctx, x, y, 17, 2.6, C_HI); ring(ctx, x, y, 12, 1.6, C_MD);
    arc(ctx, x, y, 7, 0, Math.PI * 1.5, 2, C_HI); disc(ctx, x, y, 2.6, C_HI);
    disc(ctx, x - 6, y + 5, 2.4, C_MD); disc(ctx, x + 6, y - 5, 2.4, C_MD);
  } else if (g.name.indexOf('福') >= 0) {
    ring(ctx, x, y, 17, 2.2, C_HI);
    textC(ctx, '福', x, y + 7, 'bold 19px sans-serif', C_HI);
  } else if (g.name.indexOf('鬼') >= 0) {
    oni(ctx, x, y + 4, 17, true);
  } else {
    bean(ctx, x, y, 15, -0.5, true, false);
  }
}
function bestOf(page, gi) {
  try { var st = page._load(); return (st.best && st.best[String(gi)]) ? st.best[String(gi)] : null; } catch (e) { return null; }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0, st = null;
    try { st = page._load(); } catch (e) {}
    oni(ctx, 226, 116, 62, true);
    masu(ctx, 52, 196, 74, 34, C_MD);
    masu(ctx, 400, 196, 74, 34, C_MD);
    for (i = 0; i < 20; i++) {
      var a = i / 20 * Math.PI * 2 - Math.PI / 2;
      var x = 226 + Math.cos(a) * 198, y = 114 + Math.sin(a) * 90;
      var has = !!(st && st.best && st.best[String(i)]);
      bean(ctx, x, y, i === idx ? 15 : 10.5, a + 0.7, i === idx, has);
    }
    textC(ctx, GAMES[idx].name, 226, 222, 'bold 16px sans-serif', C_HI);
    var b = bestOf(page, idx);
    text(ctx, 'ベスト：' + (b === null ? 'まだなし' : b), 8, 20, '11px sans-serif', C_DIM);
    text(ctx, '記録：' + ((st && st.records) ? st.records.length : 0) + '件', 392, 20, '11px sans-serif', C_DIM);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1, g = GAMES[gi];
    var best = bestOf(page, gi);
    text(ctx, g.name, 8, 20, 'bold 13px sans-serif', C_HI);
    text(ctx, 'ベスト：' + (best === null ? 'まだなし' : best), 372, 20, '11px sans-serif', C_DIM);
    if (g.kind === 'count') {
      var count = page._count || 0, done = page._done;
      oni(ctx, 76, 104, 46, done);
      motif(ctx, g, 76, 196);
      masu(ctx, 278, 140, 252, 118, C_HI);
      var cols = g.target > 12 ? 5 : (g.target > 8 ? 4 : 4);
      var rows = Math.ceil(g.target / cols);
      for (i = 0; i < g.target; i++) {
        var bx = 278 + ((i % cols) - (cols - 1) / 2) * 52;
        var by = 140 + (Math.floor(i / cols) - (rows - 1) / 2) * 38;
        bean(ctx, bx, by, 15, i * 0.9, i === count && !done, i < count);
      }
      textC(ctx, done ? ('決まり ' + count + ' / ' + g.target) : (count + ' / ' + g.target), 278, 216, 'bold 19px sans-serif', C_HI);
      if (gi === 19) {
        var recs = recordsOf(page);
        textC(ctx, '記録は全部で ' + recs.length + '件', 278, 58, '13px sans-serif', C_MD);
        for (i = 0; i < Math.min(recs.length, 12); i++) {
          var ra = i / 12 * Math.PI * 2 - Math.PI / 2;
          bean(ctx, 76 + Math.cos(ra) * 58, 104 + Math.sin(ra) * 66, 6, ra, false, true);
        }
      } else {
        textC(ctx, 'うなずくたび豆が一つ増えます', 278, 58, '12px sans-serif', C_DIM);
      }
    } else if (g.kind === 'step') {
      var step = page._step || 0, sdone = page._done;
      oni(ctx, 404, 84, 34, sdone);
      masu(ctx, 226, 216, 72, 30, C_MD);
      ctx.beginPath(); ctx.ellipse(226, 238, 182, 168, 0, Math.PI * 1.04, Math.PI * 1.96);
      ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.6; ctx.stroke();
      for (i = 0; i < 5; i++) {
        var sa = Math.PI * (0.92 - i * 0.21);
        var sx = 226 + Math.cos(sa) * 182, sy = 238 - Math.sin(sa) * 168;
        var state = (sdone || i < step) ? 2 : (i === step ? 1 : 0);
        bean(ctx, sx, sy, state === 1 ? 21 : 15, sa, state === 1, state === 2);
        if (state === 2) poly(ctx, [[sx - 7, sy], [sx - 2, sy + 6], [sx + 8, sy - 7]], 2.6, C_HI);
        textC(ctx, g.steps[i], Math.max(54, Math.min(398, sx)), Math.min(sy + 34, 222), (state === 1 ? 'bold 12px' : '10px') + ' sans-serif', state ? C_HI : C_DIM);
      }
      motif(ctx, g, 226, 150);
      textC(ctx, sdone ? 'おわり、5つ全部' : g.steps[step], 226, 196, 'bold 16px sans-serif', C_HI);
    } else if (g.kind === 'quiz') {
      var opt = page._opt || 0, qdone = page._done;
      oni(ctx, 52, 76, 32, qdone);
      textC(ctx, g.q, 252, 52, 'bold 15px sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var qx = 128 + i * 124;
        bean(ctx, qx, 128, i === opt ? 42 : 34, -0.4 + i * 0.4, i === opt, qdone && i === 0);
        textC(ctx, g.opts[i], qx, 134, (i === opt ? 'bold 19px' : '16px') + ' sans-serif', i === opt ? C_HI : C_MD);
        if (qdone && i === 0) {
          ring(ctx, qx + 38, 92, 13, 2.2, C_HI);
          poly(ctx, [[qx + 32, 92], [qx + 37, 98], [qx + 45, 85]], 2.6, C_HI);
        }
      }
      motif(ctx, g, 52, 186);
      textC(ctx, qdone ? ('得点：' + (page._score || 0) + ' / 10') : '豆を選んで、うなずいて決めます', 252, 208, 'bold 14px sans-serif', C_HI);
    } else { // dir
      var round = Math.min(page._round || 0, 5), zone = page._zone, ddone = page._done;
      var zones = ['左', '中', '右'], target = g.targets[round];
      textC(ctx, ddone ? ('決まり ' + (page._hits || 0) + ' / 6') : ('目標は「' + target + '」　あたり ' + (page._hits || 0)), 226, 34, 'bold 15px sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var dx = 92 + i * 134, isZone = zone === i, isTarget = zones[i] === target;
        if (isTarget && !ddone) { bean(ctx, dx, 62, 13, -0.5, true, false); poly(ctx, [[dx - 8, 82], [dx + 8, 82], [dx, 94]], 2, C_HI, true); }
        oni(ctx, dx, 148, isZone ? 44 : 36, isZone);
        textC(ctx, zones[i], dx, 216, (isZone ? 'bold 16px' : '14px') + ' sans-serif', isZone ? C_HI : C_DIM);
      }
      for (i = 0; i < 6; i++) bean(ctx, 24 + i * 21, 56, 7, i, false, i < (page._round || 0));
      if (page._sensorOk === false) text(ctx, 'センサーなし・次へで向き', 8, 222, '11px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
