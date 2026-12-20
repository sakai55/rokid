import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup (Simulator swipe sends keyup only) executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix: explicitly ignored, never ledgered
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

// Task anchor: a ship's anchor sunk under a focus waterline. The chain is
// paid out link by link as the 25-minute segment runs; five surface buoys
// light one per 5-minute check-in. A drift self-report only slackens the
// chain in the telling - the drawing never scolds, it shows elapsed time
// and the next smallest action. Log page is anchor marks on the seabed.
// Mechanism, content, storage key unchanged from v1.0.0. This agent has no
// error-code wiring in v1.0.0 (silent catches); none is invented here.
var TEMPLATES = ['写作业', '写报告', '做家务', '做饭', '复习', '整理房间', '回邮件', '运动'];
var NEXT = ['先写第一题', '先写第一段', '先收拾桌面一件', '先洗一样菜', '先看第一页', '先收一个抽屉', '先回最短的一封', '先热身一分钟'];
function anchor(ctx, cx, cy, s, hot) {
  var c = hot ? C_HI : C_MD, w = hot ? 3.4 : 2.6;
  // shackle ring at the top
  ring(ctx, cx, cy - s * 1.62, s * 0.3, w, c);
  ring(ctx, cx, cy - s * 1.62, s * 0.14, 1.4, C_DIM);
  // shank
  line(ctx, cx, cy - s * 1.34, cx, cy + s * 0.72, w + 0.6, c);
  // cross stock with end knobs
  line(ctx, cx - s * 0.78, cy - s * 1.08, cx + s * 0.78, cy - s * 1.08, w, c);
  disc(ctx, cx - s * 0.82, cy - s * 1.08, s * 0.11, c);
  disc(ctx, cx + s * 0.82, cy - s * 1.08, s * 0.11, c);
  // arms sweeping up from the crown, fluke palms at both ends
  ctx.strokeStyle = c; ctx.lineWidth = w + 0.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * 1.05, cy - s * 0.18);
  ctx.quadraticCurveTo(cx - s * 0.95, cy + s * 0.78, cx, cy + s * 0.78);
  ctx.quadraticCurveTo(cx + s * 0.95, cy + s * 0.78, cx + s * 1.05, cy - s * 0.18);
  ctx.stroke();
  fillPoly(ctx, [[cx - s * 1.05, cy - s * 0.5], [cx - s * 1.28, cy + s * 0.02], [cx - s * 0.78, cy + s * 0.02]], c);
  fillPoly(ctx, [[cx + s * 1.05, cy - s * 0.5], [cx + s * 1.28, cy + s * 0.02], [cx + s * 0.78, cy + s * 0.02]], c);
  // rope wrapping on the shank
  for (var i = 0; i < 3; i++) line(ctx, cx - s * 0.16, cy - s * 0.62 + i * s * 0.22, cx + s * 0.16, cy - s * 0.5 + i * s * 0.22, 1.4, C_DIM);
}
function chain(ctx, x, y0, y1, links, slack) {
  // alternating oval links; slack bows the chain sideways
  for (var i = 0; i < links; i++) {
    var t = links === 1 ? 0 : i / (links - 1);
    var lx = x + Math.sin(t * Math.PI) * slack;
    var ly = y0 + (y1 - y0) * t;
    ctx.strokeStyle = i % 2 ? C_MD : C_HI; ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.ellipse) ctx.ellipse(lx, ly, i % 2 ? 4 : 7, i % 2 ? 7 : 4, 0, 0, Math.PI * 2);
    else ctx.arc(lx, ly, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
}
function buoy(ctx, x, y, hot, label) {
  // surface buoy: dome, mast, pennant
  arc(ctx, x, y, 11, Math.PI, 0, 2.4, hot ? C_HI : C_DIM);
  line(ctx, x - 12, y, x + 12, y, 2, hot ? C_HI : C_DIM);
  line(ctx, x, y - 11, x, y - 24, 2, hot ? C_HI : C_DIM);
  fillPoly(ctx, [[x, y - 24], [x + 13, y - 19], [x, y - 14]], hot ? C_HI : C_FAINT);
  if (label) textC(ctx, label, x, y + 18, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
}
function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  st = st || { current: null, logs: [], totalMinutes: 0, drifts: 0 };
  var logs = st.logs || [];
  if (kind === 'index') {
    // waterline with a buoy flying today's task, anchor sunk below it
    wave(ctx, 52, 0, 452, 'rgba(64,255,94,0.55)', 2, 4);
    wave(ctx, 66, 0, 452, C_FAINT, 1.4, 3);
    var cur = st.current;
    buoy(ctx, 110, 52, !!cur, '');
    chain(ctx, 110, 62, 118, 5, 10);
    anchor(ctx, 110, 168, 34, !!cur);
    textC(ctx, cur ? cur.task : '还没有今日任务', 110, 30, 'bold 19px sans-serif', C_HI);
    textC(ctx, cur ? ('已专注 ' + Math.floor((cur.elapsed || 0) / 60) + ' 分钟' + (cur.done ? ' · 已完成' : '')) : '先选一个任务，再开始', 110, 222, '12px sans-serif', C_MD);
    // eight task templates as small mooring tags along the right shore
    text(ctx, '任务模板 8 个', 238, 30, 'bold 13px sans-serif', C_MD);
    for (i = 0; i < 8; i++) {
      var tx = 258 + (i % 2) * 104, ty = 58 + Math.floor(i / 2) * 40;
      var isCur = cur && cur.task === TEMPLATES[i];
      ring(ctx, tx - 14, ty - 5, 6, 1.8, isCur ? C_HI : C_DIM);
      line(ctx, tx - 14, ty + 1, tx - 14, ty + 12, 1.8, isCur ? C_HI : C_DIM);
      text(ctx, TEMPLATES[i], tx, ty, (isCur ? 'bold 15px' : '14px') + ' sans-serif', isCur ? C_HI : C_MD);
    }
    text(ctx, '累计 ' + (st.totalMinutes || 0) + ' 分钟 · 完成 ' + logs.length + ' 个 · 走神自报 ' + (st.drifts || 0) + ' 次', 238, 222, '12px sans-serif', C_DIM);
  } else if (kind === 'focus') {
    var elapsed = page._elapsed || 0, sel = page._sel || 0;
    var frac = Math.min(1, elapsed / 1500);
    // waterline; five check-in buoys, one lit per 5 minutes elapsed
    wave(ctx, 44, 0, 452, 'rgba(64,255,94,0.55)', 2, 4);
    for (i = 0; i < 5; i++) buoy(ctx, 66 + i * 80, 44, elapsed >= (i + 1) * 300, (i + 1) * 5 + '分');
    // chain paid out link by link with the segment; slack when paused
    var links = 3 + Math.floor(frac * 9);
    chain(ctx, 226, 56, 128, links, page._running ? 4 : 16);
    anchor(ctx, 226, 178, 30, !!page._running);
    // progress arc around the anchor
    arc(ctx, 226, 168, 62, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 3, C_HI);
    arc(ctx, 226, 168, 62, -Math.PI / 2 + frac * Math.PI * 2, Math.PI * 1.5, 1.4, C_FAINT);
    // ripples while running, still water while paused
    if (page._running) { wave(ctx, 216, 120, 332, 'rgba(125,255,158,0.5)', 1.8, 3); wave(ctx, 224, 150, 302, C_FAINT, 1.4, 2); }
    text(ctx, TEMPLATES[sel], 12, 96, 'bold 20px sans-serif', C_HI);
    text(ctx, fmt(elapsed), 12, 126, 'bold 26px monospace', C_HI);
    text(ctx, '剩余 ' + fmt(Math.max(0, 1500 - elapsed)), 12, 148, '13px sans-serif', C_MD);
    text(ctx, page._running ? '进行中' : '已暂停', 12, 170, '13px sans-serif', page._running ? C_HI : C_DIM);
    text(ctx, '下一步', 356, 96, '12px sans-serif', C_DIM);
    // next smallest action, wrapped by hand into two short lines
    var nx = NEXT[sel];
    text(ctx, nx.slice(0, 4), 356, 120, 'bold 16px sans-serif', C_HI);
    if (nx.length > 4) text(ctx, nx.slice(4), 356, 142, 'bold 16px sans-serif', C_HI);
    text(ctx, '走神自报 ' + (st.drifts || 0) + ' 次', 356, 170, '12px sans-serif', C_DIM);
    textC(ctx, page._running ? '走神了就自报：只报已用时与下一步，不斥责' : '开始后锚链逐节放下，25 分钟一段', 226, 222, '12px sans-serif', C_DIM);
  } else {
    // log: anchor marks resting on the seabed, one per finished task
    var recent = logs.slice(-5);
    textC(ctx, '累计专注 ' + (st.totalMinutes || 0) + ' 分钟 · 完成 ' + logs.length + ' 个任务', 226, 28, 'bold 15px sans-serif', C_HI);
    wave(ctx, 52, 0, 452, C_FAINT, 1.6, 3);
    // seabed with shells and weed
    poly(ctx, [[0, 206], [70, 196], [150, 204], [240, 194], [330, 203], [452, 196]], 2.2, 'rgba(64,255,94,0.55)');
    fillPoly(ctx, [[0, 206], [70, 196], [150, 204], [240, 194], [330, 203], [452, 196], [452, 226], [0, 226]], C_FILL);
    for (i = 0; i < 7; i++) {
      var sx = 30 + i * 62;
      arc(ctx, sx, 214, 7, Math.PI, 0, 1.4, C_DIM);
      poly(ctx, [[sx + 22, 216], [sx + 18, 200], [sx + 26, 188]], 1.4, 'rgba(64,255,94,0.4)');
    }
    if (!recent.length) {
      anchor(ctx, 226, 150, 30, false);
      textC(ctx, '还没有完成记录', 226, 84, '15px sans-serif', C_DIM);
      textC(ctx, '完成一段专注，这里会留下一道锚痕', 226, 106, '12px sans-serif', C_DIM);
    }
    for (i = 0; i < recent.length; i++) {
      var ax = 56 + i * 86, hot = (page._sel || 0) === i;
      chain(ctx, ax, 58, 96, 3, hot ? 2 : 8);
      anchor(ctx, ax, 140, hot ? 26 : 20, hot);
      textC(ctx, recent[i].task, ax, 196, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
      textC(ctx, recent[i].minutes + ' 分钟', ax, 84, (hot ? 'bold 13px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
      textC(ctx, String(recent[i].at || '').slice(5, 16), ax, 222, '10px sans-serif', C_DIM);
    }
    textC(ctx, '只记任务名、分钟数与时间，不记评价', 226, 68, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
