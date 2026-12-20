import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records and executes, paired keyup always swallowed
// however long held, orphan keyup executes; auto-repeat keydown does not
// re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix before every action: ignore, never book
  var k = key;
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


// Board seen from above (v1.1.0): the twenty games are pieces and tiles on a
// ruled board - xiangqi discs, a junqi flag, cards, mahjong tiles, dice -
// the chosen piece lifts off its intersection and glows. Sub-pages enlarge
// that piece beside its own progress: counted stones, direction gates,
// answer tiles, step stones. g20 shows the whole board filling in.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var NAMES = ['象棋数子', '军棋方向', '扑克问答', '华容道步骤', '接龙算数', '围棋数子', '斗兽棋方向', '麻将问答', '九连环步骤', '数独算数', '五子棋数子', '飞行棋方向', '掷骰子问答', '鲁班锁步骤', '猜拳算数', '跳棋数子', '抽牌方向', '翻牌问答', '孔明锁步骤', '棋牌游戏记录'];
var CH = ['车', '军', 'A', '曹', '接', '围', '兽', '中', '环', '独', '五', '飞', '骰', '鲁', '拳', '跳', '抽', '翻', '锁', '记'];
var COLX = [74, 150, 226, 302, 378];
var ROWY = [52, 96, 140, 184];
function board(ctx) {
  var i;
  rr(ctx, 34, 28, 384, 188, 6); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  for (i = 0; i < 5; i++) line(ctx, COLX[i], 34, COLX[i], 210, 1.1, C_FAINT);
  for (i = 0; i < 4; i++) line(ctx, 40, ROWY[i], 412, ROWY[i], 1.1, C_FAINT);
  // palace diagonals, top and bottom centre, as on a xiangqi board
  poly(ctx, [[150, 34], [302, 96]], 1, 'rgba(64,255,94,0.3)');
  poly(ctx, [[302, 34], [150, 96]], 1, 'rgba(64,255,94,0.3)');
  poly(ctx, [[150, 140], [302, 210]], 1, 'rgba(64,255,94,0.3)');
  poly(ctx, [[302, 140], [150, 210]], 1, 'rgba(64,255,94,0.3)');
  textC(ctx, '楚 河', 150, 122, '12px sans-serif', 'rgba(64,255,94,0.4)');
  textC(ctx, '汉 界', 302, 122, '12px sans-serif', 'rgba(64,255,94,0.4)');
}
function piece(ctx, gi, x, y, r, hot, lit) {
  var c = hot ? C_HI : (lit ? C_MD : C_DIM);
  var w = hot ? 2.8 : 1.9, i;
  if (hot) { ring(ctx, x, y, r + 7, 1.5, 'rgba(125,255,158,0.55)'); line(ctx, x - r * 0.8, y + r + 12, x + r * 0.8, y + r + 12, 3, 'rgba(64,255,94,0.35)'); }
  var fam = gi % 5;
  if (gi === 5 || gi === 10) { // go / gomoku stones: solid discs
    disc(ctx, x, y, r * 0.82, lit || hot ? C_MD : 'rgba(64,255,94,0.35)');
    ring(ctx, x, y, r * 0.82, w, c);
    disc(ctx, x - r * 0.3, y - r * 0.32, r * 0.16, '#000000');
    if (gi === 10) for (i = -1; i <= 1; i++) disc(ctx, x + i * r * 0.5, y + i * r * 0.5, 2.2, '#000000');
  } else if (gi === 8) { // nine linked rings
    for (i = 0; i < 3; i++) ring(ctx, x - r * 0.55 + i * r * 0.55, y + (i % 2 ? -r * 0.3 : r * 0.3), r * 0.52, w, c);
    line(ctx, x - r, y + r * 0.95, x + r, y + r * 0.95, w, c);
  } else if (gi === 12) { // dice with pips
    rr(ctx, x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.3); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    disc(ctx, x - r * 0.42, y - r * 0.42, r * 0.17, c); disc(ctx, x, y, r * 0.17, c); disc(ctx, x + r * 0.42, y + r * 0.42, r * 0.17, c);
  } else if (gi === 11) { // flight-chess plane
    fillPoly(ctx, [[x, y - r], [x + r * 0.32, y - r * 0.1], [x + r, y + r * 0.45], [x + r * 0.3, y + r * 0.4], [x + r * 0.3, y + r * 0.9], [x - r * 0.3, y + r * 0.9], [x - r * 0.3, y + r * 0.4], [x - r, y + r * 0.45], [x - r * 0.32, y - r * 0.1]], hot || lit ? 'rgba(64,255,94,0.5)' : 'rgba(64,255,94,0.2)');
    poly(ctx, [[x, y - r], [x + r * 0.32, y - r * 0.1], [x + r, y + r * 0.45], [x + r * 0.3, y + r * 0.4], [x + r * 0.3, y + r * 0.9], [x - r * 0.3, y + r * 0.9], [x - r * 0.3, y + r * 0.4], [x - r, y + r * 0.45], [x - r * 0.32, y - r * 0.1]], w, c, true);
  } else if (fam === 1) { // flag / pawn pieces
    line(ctx, x - r * 0.5, y + r, x - r * 0.5, y - r, w, c);
    fillPoly(ctx, [[x - r * 0.5, y - r], [x + r * 0.95, y - r * 0.55], [x - r * 0.5, y - r * 0.1]], hot || lit ? 'rgba(64,255,94,0.55)' : 'rgba(64,255,94,0.22)');
    poly(ctx, [[x - r * 0.5, y - r], [x + r * 0.95, y - r * 0.55], [x - r * 0.5, y - r * 0.1]], w, c, true);
    line(ctx, x - r * 0.85, y + r, x + r * 0.6, y + r, w, c);
    textC(ctx, CH[gi], x + r * 0.12, y - r * 0.32, 'bold ' + Math.round(r * 0.72) + 'px sans-serif', hot ? '#000000' : c);
  } else if (fam === 2 || fam === 4) { // cards and tiles
    var tilt = (gi === 16) ? r * 0.35 : 0;
    if (gi === 16) { rr(ctx, x - r * 0.95, y - r * 0.8, r * 1.15, r * 1.6, 3); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke(); }
    rr(ctx, x - r * 0.62 + tilt * 0.4, y - r * 0.92, r * 1.24, r * 1.84, 4);
    ctx.fillStyle = hot || lit ? C_FILL2 : C_FILL; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    if (gi === 17) { ctx.fillStyle = 'rgba(64,255,94,0.35)'; ctx.fillRect(x - r * 0.62, y - r * 0.92, r * 0.62, r * 1.84); }
    if (gi === 9) { for (i = 1; i < 3; i++) { line(ctx, x - r * 0.62 + i * r * 0.41, y - r * 0.92, x - r * 0.62 + i * r * 0.41, y + r * 0.92, 1, C_DIM); line(ctx, x - r * 0.62, y - r * 0.92 + i * r * 0.61, x + r * 0.62, y - r * 0.92 + i * r * 0.61, 1, C_DIM); } }
    textC(ctx, CH[gi], x + tilt * 0.4, y + r * 0.34, 'bold ' + Math.round(r * 0.95) + 'px sans-serif', c);
  } else if (fam === 3) { // blocks and locks: crossed bars
    rr(ctx, x - r * 0.9, y - r * 0.45, r * 1.8, r * 0.9, 3); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    rr(ctx, x - r * 0.45, y - r * 0.95, r * 0.9, r * 1.9, 3); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    if (gi === 3) { rr(ctx, x - r * 0.9, y - r * 0.95, r * 0.8, r * 0.8, 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4; ctx.stroke(); rr(ctx, x + r * 0.1, y + r * 0.15, r * 0.8, r * 0.8, 2); ctx.stroke(); }
    textC(ctx, CH[gi], x, y + r * 0.34, 'bold ' + Math.round(r * 0.9) + 'px sans-serif', c);
  } else { // round xiangqi-style discs
    disc(ctx, x, y, r, hot || lit ? C_FILL2 : C_FILL);
    ring(ctx, x, y, r, w, c); ring(ctx, x, y, r * 0.78, 1.2, c);
    textC(ctx, CH[gi], x, y + r * 0.36, 'bold ' + Math.round(r * 0.95) + 'px sans-serif', c);
  }
  if (lit && !hot) disc(ctx, x + r * 0.85, y - r * 0.85, 3, C_MD);
}
function stripRow(s) { return String(s || '').replace(/^(> |- |done )/, ''); }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || {};
  var recs = (st && st.records) || [];
  var i;
  if (kind === 'index') {
    board(ctx);
    var sel = page._idx || 0;
    for (i = 0; i < 20; i++) {
      var x = COLX[i % 5], y = ROWY[Math.floor(i / 5)], hot = i === sel;
      piece(ctx, i, x, hot ? y - 8 : y, 15, hot, !!best[String(i)]);
      textC(ctx, NAMES[i], x, y + 27, (hot ? 'bold 11px' : '9px') + ' sans-serif', hot ? C_HI : C_DIM);
    }
    text(ctx, NAMES[sel], 8, 20, 'bold 15px sans-serif', C_HI);
    text(ctx, '已结算 ' + recs.length + ' 条', 452 - textW('已结算 ' + recs.length + ' 条', 12) - 8, 20, '12px sans-serif', C_MD);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    if (isNaN(gi) || gi < 0) gi = 0;
    // board fragment under the enlarged piece
    rr(ctx, 14, 24, 188, 192, 6); ctx.fillStyle = C_FILL; ctx.fill(); ctx.strokeStyle = 'rgba(64,255,94,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    for (i = 0; i < 3; i++) { line(ctx, 46 + i * 62, 30, 46 + i * 62, 210, 1, C_FAINT); line(ctx, 20, 62 + i * 58, 196, 62 + i * 58, 1, C_FAINT); }
    piece(ctx, gi, 108, 104, 46, true, !!best[String(gi)]);
    textC(ctx, NAMES[gi], 108, 192, 'bold 16px sans-serif', C_HI);
    textC(ctx, '最佳 ' + (best[String(gi)] || 0), 108, 210, '12px sans-serif', C_DIM);
    var d = page.data || {};
    if (gi === 19) {
      // record board: every game with a best score lights its intersection
      var litN = 0;
      for (i = 0; i < 20; i++) {
        var bx = 238 + (i % 5) * 44, by = 56 + Math.floor(i / 5) * 36, on = !!best[String(i)];
        if (on) litN++;
        piece(ctx, i, bx, by, 13, false, on);
      }
      textC(ctx, '落子 ' + litN + ' / 20 · 记录 ' + recs.length + ' 条', 326, 34, 'bold 15px sans-serif', C_HI);
      var tgt = parseInt(String(d.r0 || '').replace(/[^0-9]/g, ''), 10) || 6;
      for (i = 0; i < tgt; i++) { var sx = 252 + i * 30; if (i < (page._count || 0)) disc(ctx, sx, 208, 9, C_MD); else ring(ctx, sx, 208, 9, 1.6, C_DIM); }
      textC(ctx, '本局 ' + (page._count || 0) + ' / ' + tgt, 326, 188, '12px sans-serif', C_MD);
    } else if (typeof page._count === 'number') {
      var target = parseInt(String(d.r0 || '').replace(/[^0-9]/g, ''), 10) || 10;
      textC(ctx, (page._count || 0) + ' / ' + target, 326, 62, 'bold 34px sans-serif', C_HI);
      for (i = 0; i < target; i++) {
        var px = 232 + (i % 8) * 27, py = 104 + Math.floor(i / 8) * 34;
        if (i < page._count) { disc(ctx, px, py, 10, C_MD); ring(ctx, px, py, 10, 1.6, C_HI); }
        else ring(ctx, px, py, 10, 1.6, C_DIM);
      }
      textC(ctx, page._done ? '已结算' : '点头数一子', 326, 196, '13px sans-serif', C_MD);
    } else if (typeof page._round === 'number') {
      var zones = ['左', '中', '右'];
      var targetZ = String(d.r2 || '').slice(-1), yourZ = String(d.r1 || '').slice(-1);
      for (i = 0; i < 3; i++) {
        var gx = 252 + i * 74;
        poly(ctx, [[gx - 30, 150], [gx - 30, 78], [gx, 58], [gx + 30, 78], [gx + 30, 150]], zones[i] === targetZ ? 3 : 1.8, zones[i] === targetZ ? C_HI : C_DIM);
        if (zones[i] === targetZ) beam(ctx, 226, 170, gx, 92);
        textC(ctx, zones[i], gx, 112, 'bold 22px sans-serif', zones[i] === targetZ ? C_HI : C_MD);
        if (zones[i] === yourZ) { person(ctx, gx, 196, 15, C_HI); }
      }
      textC(ctx, '第 ' + Math.min((page._round || 0) + 1, 6) + ' / 6 轮 · 命中 ' + (page._hits || 0), 326, 36, 'bold 15px sans-serif', C_HI);
      for (i = 0; i < 6; i++) { if (i < (page._round || 0)) disc(ctx, 266 + i * 24, 216, 6, C_MD); else ring(ctx, 266 + i * 24, 216, 6, 1.5, C_DIM); }
    } else if (typeof page._step === 'number') {
      for (i = 0; i < 5; i++) {
        var sy = 44 + i * 40, doneS = i < (page._step || 0), cur = i === (page._step || 0) && !page._done;
        if (i < 4) line(ctx, 248, sy + 12, 248, sy + 28, 2, doneS ? C_MD : C_FAINT);
        if (doneS || page._done) disc(ctx, 248, sy, 12, C_MD); else ring(ctx, 248, sy, 12, cur ? 2.6 : 1.6, cur ? C_HI : C_DIM);
        textC(ctx, String(i + 1), 248, sy + 4, 'bold 12px sans-serif', doneS || page._done ? '#000000' : (cur ? C_HI : C_DIM));
        text(ctx, stripRow(d['r' + i]), 272, sy + 5, (cur ? 'bold 16px' : '14px') + ' sans-serif', cur ? C_HI : (doneS ? C_MD : C_DIM));
      }
    } else {
      // quiz / arithmetic: question above three answer tiles
      textC(ctx, String(d.r0 || ''), 326, 52, 'bold 16px sans-serif', C_HI);
      for (i = 0; i < 3; i++) {
        var tx = 252 + i * 74, hotT = i === (page._opt || 0);
        rr(ctx, tx - 32, 84, 64, 84, 6); ctx.fillStyle = hotT ? C_FILL2 : C_FILL; ctx.fill();
        ctx.strokeStyle = hotT ? C_HI : C_DIM; ctx.lineWidth = hotT ? 2.8 : 1.7; ctx.stroke();
        if (hotT) ring(ctx, tx, 76, 5, 2, C_HI);
        textC(ctx, stripRow(d['r' + (i + 1)]), tx, 134, 'bold 20px sans-serif', hotT ? C_HI : C_MD);
      }
      textC(ctx, page._done ? ('已结算 · 得分 ' + (page._score || 0)) : '下一个换答案 · 计数定答', 326, 202, '13px sans-serif', C_MD);
    }
    if (page._done) { ring(ctx, 424, 34, 17, 2.4, C_HI); textC(ctx, '结', 424, 40, 'bold 15px sans-serif', C_HI); }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
