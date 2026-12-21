import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; GlobalHook host prefix ignored, never recorded; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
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


// Speak-up cue as a voice staircase: a small figure at lower left, sound
// arcs expanding toward the upper right, and the six scenes as vignettes
// the voice reaches step by step; the current sentence sits large and
// clear inside the arcs (v1.1.0). Mechanism, content, storage key, error
// codes unchanged. No sound level is measured; ratings are self-reported.
var SCENES = ['家里', '办公室', '餐厅', '医院', '教室', '电话'];
var CUES = ['慢一点, 让家人听清每个字', '大声一点, 盖过空调声', '面向对方, 别对着桌子说话',
            '慢一点, 把症状说清楚', '大声一点, 让后排也听见', '对着话筒, 语速放慢'];
var SENTENCES = ['请帮我倒一杯水, 谢谢。', '我想预约明天下午三点。', '请问去火车站怎么走?',
                 '这件衣服有没有大一号的?', '麻烦您说慢一点, 我没听清。', '今天天气真好, 适合出去走走。'];
// vignette centres climbing the staircase
var POS = [[112, 188], [172, 170], [232, 152], [292, 134], [352, 116], [408, 98]];
function speaker(ctx, x, y, s) {
  // figure leaning into the voice: head, torso, one arm raised to mouth height
  ring(ctx, x, y - s * 1.9, s * 0.42, 2.8, C_HI);
  line(ctx, x, y - s * 1.45, x + s * 0.18, y - s * 0.55, 3.2, C_HI);
  line(ctx, x + s * 0.18, y - s * 0.55, x - s * 0.42, y, 2.8, C_MD);
  line(ctx, x + s * 0.18, y - s * 0.55, x + s * 0.72, y, 2.8, C_MD);
  line(ctx, x + s * 0.06, y - s * 1.15, x + s * 0.85, y - s * 1.55, 2.6, C_MD);
  line(ctx, x + s * 0.06, y - s * 1.15, x - s * 0.55, y - s * 0.8, 2.6, C_MD);
  disc(ctx, x + s * 0.4, y - s * 1.9, 2.6, C_HI); // mouth
}
function arcs(ctx, x, y, n, r0, step, hotR) {
  for (var i = 0; i < n; i++) {
    var r = r0 + i * step, hot = (i === hotR);
    arc(ctx, x, y, r, -1.25, 0.15, hot ? 3.4 : 2,
        hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,' + (0.55 - i * 0.07) + ')');
  }
}
function stairs(ctx) {
  // six steps climbing to the upper right, each holding one vignette
  for (var i = 0; i < 6; i++) {
    var x = POS[i][0], y = POS[i][1];
    line(ctx, x - 30, y + 26, x + 30, y + 26, 2.6, 'rgba(64,255,94,0.65)');
    line(ctx, x + 30, y + 26, x + 30, y + 26 - 24, 1.6, C_FAINT);
    line(ctx, x - 30, y + 26, x - 30, y + 38, 1.6, C_FAINT);
  }
  line(ctx, 30, 224, 442, 224, 2, 'rgba(64,255,94,0.4)'); // floor
}
function vignette(ctx, i, hot) {
  var x = POS[i][0], y = POS[i][1], c = hot ? C_HI : C_MD, w = hot ? 2.8 : 2;
  if (i === 0) { // home
    poly(ctx, [[x - 20, y - 2], [x, y - 24], [x + 20, y - 2]], w, c);
    poly(ctx, [[x - 15, y - 6], [x - 15, y + 22], [x + 15, y + 22], [x + 15, y - 6]], w, c);
    poly(ctx, [[x - 5, y + 22], [x - 5, y + 6], [x + 5, y + 6], [x + 5, y + 22]], 1.8, c);
    disc(ctx, x + 9, y + 2, 3, c);
  } else if (i === 1) { // office block with lit windows and AC unit
    poly(ctx, [[x - 16, y + 22], [x - 16, y - 26], [x + 16, y - 26], [x + 16, y + 22]], w, c, true);
    for (var r = 0; r < 3; r++) for (var col = 0; col < 3; col++)
      disc(ctx, x - 9 + col * 9, y - 16 + r * 13, 2.4, (r + col) % 2 ? c : C_DIM);
    rr(ctx, x + 18, y - 20, 16, 11, 2); ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.stroke();
    wave(ctx, y - 4, x + 19, x + 34, C_DIM, 1.4, 2.4); // AC airflow
  } else if (i === 2) { // restaurant table with cloche
    line(ctx, x - 24, y + 8, x + 24, y + 8, w + 0.6, c);
    line(ctx, x - 18, y + 8, x - 18, y + 24, w, c); line(ctx, x + 18, y + 8, x + 18, y + 24, w, c);
    arc(ctx, x, y + 8, 17, Math.PI, Math.PI * 2, w, c);
    disc(ctx, x, y - 12, 3, c);
    steam(ctx, x - 7, y - 14, 14, C_DIM, 1.6); steam(ctx, x + 7, y - 14, 17, C_DIM, 1.6);
    person(ctx, x + 30, y + 24, 9, C_DIM);
  } else if (i === 3) { // hospital with cross
    poly(ctx, [[x - 18, y + 22], [x - 18, y - 20], [x + 18, y - 20], [x + 18, y + 22]], w, c, true);
    line(ctx, x, y - 14, x, y + 2, 4.5, c); line(ctx, x - 8, y - 6, x + 8, y - 6, 4.5, c);
    arc(ctx, x, y + 22, 7, Math.PI, Math.PI * 2, 1.8, c);
    disc(ctx, x - 12, y + 12, 2.2, C_DIM); disc(ctx, x + 12, y + 12, 2.2, C_DIM);
  } else if (i === 4) { // classroom blackboard and back row
    rr(ctx, x - 24, y - 24, 48, 30, 3); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x - 17, y - 15, x + 10, y - 15, 1.8, C_DIM);
    line(ctx, x - 17, y - 7, x + 16, y - 7, 1.8, C_DIM);
    line(ctx, x - 17, y + 1, x + 2, y + 1, 1.8, C_DIM);
    person(ctx, x - 14, y + 26, 8, C_DIM); person(ctx, x + 2, y + 26, 8, c); person(ctx, x + 18, y + 26, 8, C_DIM);
  } else { // telephone handset with cord
    ctx.strokeStyle = c; ctx.lineWidth = w + 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 18, y - 16);
    ctx.quadraticCurveTo(x, y + 6, x + 18, y - 16); ctx.stroke();
    rr(ctx, x - 25, y - 24, 13, 17, 4); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    rr(ctx, x + 12, y - 24, 13, 17, 4); ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x + 18, y - 7);
    ctx.bezierCurveTo(x + 26, y + 4, x + 8, y + 10, x + 16, y + 22); ctx.stroke();
  }
  if (hot) ring(ctx, x, y, 36, 1.6, 'rgba(125,255,158,0.55)');
  textC(ctx, SCENES[i], x, y + 42 > 224 ? 224 : y + 42, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
}
function bigText(ctx, s, cx, y, size) {
  // current sentence / cue, large and clear on a dark backing inside the arcs
  var per = Math.ceil(s.length / (s.length > 11 ? 2 : 1));
  var lines = [s.slice(0, per)];
  if (s.length > per) lines.push(s.slice(per));
  var wMax = 0, i;
  for (i = 0; i < lines.length; i++) wMax = Math.max(wMax, textW(lines[i], size));
  rr(ctx, cx - wMax / 2 - 16, y - size - 10, wMax + 32, lines.length * (size + 8) + 14, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(125,255,158,0.65)'; ctx.lineWidth = 1.8; ctx.stroke();
  for (i = 0; i < lines.length; i++)
    textC(ctx, lines[i], cx, y + i * (size + 8), 'bold ' + size + 'px sans-serif', C_HI);
  return lines.length;
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, idx = page._idx || 0;
  if (kind === 'index') {
    arcs(ctx, 62, 168, 6, 52, 58, idx);
    stairs(ctx);
    for (i = 0; i < 6; i++) vignette(ctx, i, i === idx);
    speaker(ctx, 44, 222, 17);
    bigText(ctx, CUES[idx], 190, 50, 20);
    textC(ctx, SCENES[idx] + '场面', 190, 22, 'bold 14px sans-serif', C_MD);
  } else if (kind === 'check') {
    arcs(ctx, 58, 150, 5, 66, 62, -1);
    speaker(ctx, 42, 216, 18);
    // sentence dots: where this sentence sits among the six
    for (i = 0; i < 6; i++) {
      var dx = 150 + i * 32;
      if (i === idx) { ring(ctx, dx, 206, 9, 2.2, C_HI); disc(ctx, dx, 206, 3.4, C_HI); }
      else ring(ctx, dx, 206, 6, 1.6, C_DIM);
    }
    textC(ctx, '第 ' + (idx + 1) + ' / 6 句', 226, 188, '12px sans-serif', C_DIM);
    bigText(ctx, SENTENCES[idx], 252, 104, 27);
    var st = null; try { st = page._load(); } catch (e) {}
    var ratings = (st && st.ratings) || [];
    if (ratings.length) {
      var r = ratings[ratings.length - 1];
      textC(ctx, '上次自评: ' + r.rate + ' · 已评 ' + ratings.length + ' 条', 252, 168, '13px sans-serif', C_MD);
    } else {
      textC(ctx, '还没有自评', 252, 168, '13px sans-serif', C_DIM);
    }
  } else {
    // record: one sound column per conversation, tall and bright when heard
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    var logs = (st2 && st2.logs) || [], total = (st2 && st2.total) || 0, heard = (st2 && st2.heard) || 0;
    speaker(ctx, 40, 222, 16);
    arcs(ctx, 58, 172, 3, 44, 44, -1);
    textC(ctx, total ? ('对话 ' + total + ' 次 · 听清 ' + heard + ' 次 · 听清率 ' + Math.round(heard * 100 / total) + '%')
                      : '还没有对话确认记录', 256, 34, 'bold 17px sans-serif', C_HI);
    var last = logs.slice(-6);
    for (i = 0; i < 6; i++) {
      var cx = 118 + i * 56, has = i < last.length, ok = has && last[i].result === '听清';
      // voice column: stacked arcs widening upward, height tells the outcome
      var levels = ok ? 5 : (has ? 2 : 0);
      for (var lv = 0; lv < 5; lv++) {
        var yy = 196 - lv * 26, rr2 = 9 + lv * 5;
        arc(ctx, cx, yy, rr2, Math.PI * 1.08, Math.PI * 1.92, lv < levels ? 3 : 1.4,
            lv < levels ? (ok ? C_HI : C_MD) : C_FAINT);
      }
      disc(ctx, cx, 204, 3.4, has ? (ok ? C_HI : C_MD) : C_FAINT);
      textC(ctx, has ? String(last[i].result) : '—', cx, 222, has ? 'bold 13px sans-serif' : '12px sans-serif',
            has ? (ok ? C_HI : C_MD) : C_DIM);
    }
    if (logs.length) textC(ctx, '最近一次: ' + logs[logs.length - 1].result, 256, 62, '13px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
