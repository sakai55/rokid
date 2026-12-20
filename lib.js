import wx from 'wx';
export var VERSION = '2.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; GlobalHook
// (host prefix before every simulator action) is ignored and never recorded;
// ledger is module-level so it is shared across pages.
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

// Threshold and footprints: a door frame in perspective, alternating left and
// right footprints stepping along the beat line toward the light beyond the
// door; the four rhythm sets are tick groups carved into the threshold
// (v2.1.0). Mechanism, content, storage key unchanged.
var RHY = [
  { name: '慢稳', bpm: 50, target: 16, note: '刚起步、家里门口' },
  { name: '日常', bpm: 60, target: 20, note: '平时过门厅、进电梯' },
  { name: '门口短程', bpm: 72, target: 12, note: '只差几步到门口' },
  { name: '长廊', bpm: 56, target: 24, note: '走廊一段、步数多' }
];
function footprint(ctx, x, y, s, left, color, filled) {
  var dir = left ? -1 : 1, i, pts;
  // forefoot pad: wide ellipse approximated by polygon points
  pts = [];
  for (i = 0; i < 14; i++) {
    var a = i / 14 * Math.PI * 2;
    pts.push([x + Math.cos(a) * s * 0.62, y - s * 0.42 + Math.sin(a) * s * 0.55]);
  }
  if (filled) fillPoly(ctx, pts, C_FILL2);
  poly(ctx, pts, 2, color, true);
  // arch curve on the inner side joining forefoot to heel
  ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.beginPath();
  ctx.moveTo(x - dir * s * 0.5, y - s * 0.05);
  ctx.quadraticCurveTo(x - dir * s * 0.05, y + s * 0.3, x - dir * s * 0.3, y + s * 0.55);
  ctx.stroke();
  // heel pad
  pts = [];
  for (i = 0; i < 12; i++) {
    var b = i / 12 * Math.PI * 2;
    pts.push([x + dir * s * 0.05 + Math.cos(b) * s * 0.42, y + s * 0.68 + Math.sin(b) * s * 0.32]);
  }
  if (filled) fillPoly(ctx, pts, C_FILL2);
  poly(ctx, pts, 2, color, true);
  // toes fanning at the front, big toe on the inner side
  for (i = 0; i < 4; i++) {
    var tx = x - dir * s * 0.48 + dir * i * s * 0.3;
    disc(ctx, tx, y - s * 1.14 + Math.abs(i - 1) * s * 0.1, s * (0.22 - i * 0.03), color);
  }
}
function doorFrame(ctx, cx, topY, w, h, light) {
  var i;
  // wall plane with skirting lines running to the vanishing point
  poly(ctx, [[0, 226], [cx - w / 2, topY + h], [cx - w / 2, topY], [0, 6]], 1.6, 'rgba(64,255,94,0.35)');
  poly(ctx, [[452, 226], [cx + w / 2, topY + h], [cx + w / 2, topY], [452, 6]], 1.6, 'rgba(64,255,94,0.35)');
  line(ctx, 0, 196, cx - w / 2, topY + h - 14, 1.4, 'rgba(64,255,94,0.3)');
  line(ctx, 452, 196, cx + w / 2, topY + h - 14, 1.4, 'rgba(64,255,94,0.3)');
  // light beyond the door
  if (light > 0) {
    fillPoly(ctx, [[cx - w / 2 + 8, topY + h], [cx - w / 2 + 8, topY + 8],
                   [cx + w / 2 - 8, topY + 8], [cx + w / 2 - 8, topY + h]],
             'rgba(125,255,158,' + (0.05 + light * 0.1) + ')');
    for (i = 0; i < 5; i++) {
      var lx = cx - w / 2 + 24 + i * (w - 48) / 4;
      line(ctx, lx, topY + h, lx + (lx - cx) * 0.5, 226, 1.4, 'rgba(125,255,158,0.35)');
    }
  }
  // frame: outer architrave, inner jamb, lintel, handle
  rr(ctx, cx - w / 2 - 12, topY - 12, w + 24, h + 12, 4);
  ctx.strokeStyle = 'rgba(64,255,94,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, cx - w / 2, topY, w, h, 3);
  ctx.strokeStyle = C_HI; ctx.lineWidth = 3.4; ctx.stroke();
  line(ctx, cx + w / 2 - 22, topY + h * 0.52, cx + w / 2 - 6, topY + h * 0.52, 4, C_HI);
  disc(ctx, cx + w / 2 - 24, topY + h * 0.52, 4, C_HI);
  // threshold bar with worn centre
  fillPoly(ctx, [[cx - w / 2 - 20, topY + h], [cx + w / 2 + 20, topY + h],
                 [cx + w / 2 + 30, topY + h + 12], [cx - w / 2 - 30, topY + h + 12]], C_FILL2);
  poly(ctx, [[cx - w / 2 - 20, topY + h], [cx + w / 2 + 20, topY + h],
             [cx + w / 2 + 30, topY + h + 12], [cx - w / 2 - 30, topY + h + 12]], 2, C_MD, true);
}
function beatTicks(ctx, x, y, w, pos, count) {
  var i;
  line(ctx, x, y, x + w, y, 1.6, 'rgba(64,255,94,0.5)');
  for (i = 0; i < count; i++) {
    var tx = x + (count > 1 ? i * w / (count - 1) : 0);
    var hot = i === pos;
    line(ctx, tx, y - (hot ? 11 : 6), tx, y + (hot ? 11 : 6), hot ? 3.6 : 2, hot ? C_HI : C_DIM);
    if (hot) disc(ctx, tx, y, 4.5, C_HI);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var i;
  if (kind === 'index') {
    var sel = page._sel || 0;
    doorFrame(ctx, 226, 34, 212, 142, 0.4);
    // footprints approaching the threshold, growing toward the viewer
    var approach = [[164, 202, 10], [290, 208, 12]];
    for (i = 0; i < approach.length; i++) {
      footprint(ctx, approach[i][0], approach[i][1], approach[i][2], i % 2 === 0, C_MD, true);
    }
    footprint(ctx, 208, 136, 10, true, 'rgba(64,255,94,0.6)', false);
    footprint(ctx, 248, 114, 8, false, 'rgba(64,255,94,0.45)', false);
    // four rhythm tick groups carved across the threshold
    for (i = 0; i < 4; i++) {
      var gx = 122 + i * 56, hot = i === sel, r = RHY[i];
      var ticks = Math.round(r.bpm / 12);
      for (var k = 0; k < ticks; k++) {
        line(ctx, gx + k * 8, 178, gx + k * 8, 178 + (hot ? 12 : 8), hot ? 3.4 : 2.2, hot ? C_HI : C_DIM);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(gx - 4, 152, 52, 18);
      textC(ctx, r.name, gx + 20, 166, (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_DIM);
      if (hot) ring(ctx, gx + 20, 188, 30, 1.4, 'rgba(125,255,158,0.45)');
    }
    var cur = RHY[sel];
    textC(ctx, cur.name + ' · ' + cur.bpm + ' 拍/分 · 目标 ' + cur.target + ' 步', 226, 16, 'bold 16px sans-serif', C_HI);
    textC(ctx, cur.note, 226, 54, '12px sans-serif', 'rgba(125,255,158,0.85)');
  } else if (kind === 'cue') {
    var r2 = page._r || RHY[1];
    var steps = page._steps || 0, beats = page._beats || 0;
    var frac = Math.min(1, steps / Math.max(1, r2.target));
    doorFrame(ctx, 150, 22, 150, 158, frac);
    // footprint path: target steps climbing through the door, filled as walked
    var n = r2.target;
    for (i = 0; i < n; i++) {
      var t = n > 1 ? i / (n - 1) : 0;
      var fy = 208 - t * 136;
      var fx = 150 + (i % 2 === 0 ? -1 : 1) * (30 - t * 16);
      var fs = 8.5 - t * 3.5;
      var walked = i < steps;
      var isNext = i === steps && page._running;
      footprint(ctx, fx, fy, fs, i % 2 === 0,
                walked ? C_HI : (isNext ? C_HI : 'rgba(64,255,94,0.4)'), walked);
      if (isNext) ring(ctx, fx, fy, fs + 9, 1.6, 'rgba(125,255,158,0.6)');
    }
    // right side: big count, beat line, state
    textC(ctx, steps + ' / ' + r2.target + ' 步', 348, 62, 'bold 34px sans-serif', C_HI);
    textC(ctx, r2.name + ' · ' + r2.bpm + ' 拍/分', 348, 90, '14px sans-serif', C_MD);
    beatTicks(ctx, 262, 122, 172, page._running || page._done ? beats % 20 : -1, 20);
    textC(ctx, '第 ' + beats + ' 拍', 348, 148, '13px sans-serif', C_DIM);
    var state = '扶稳站好，准备开始';
    if (page._done) state = steps >= r2.target ? '走起来了' : '先扶稳，休息一下';
    else if (page._running) state = page._sensorOk ? '一步一拍，不要抢拍' : '单击记步，一步一拍';
    textC(ctx, state, 348, 178, 'bold 16px sans-serif', C_HI);
    if (page._done && steps >= r2.target) {
      footprint(ctx, 318, 204, 12, true, C_HI, true);
      footprint(ctx, 378, 204, 12, false, C_HI, true);
    } else {
      // handrail to hold while resting / preparing
      line(ctx, 272, 196, 424, 196, 4, C_MD);
      line(ctx, 286, 196, 286, 216, 3, C_MD);
      line(ctx, 410, 196, 410, 216, 3, C_MD);
      textC(ctx, '扶稳', 348, 222, '11px sans-serif', C_DIM);
    }
    textC(ctx, '生活辅助，不是医疗判断', 110, 222, '11px sans-serif', C_DIM);
  } else {
    var sessions = (st && st.sessions) || [];
    textC(ctx, '共 ' + sessions.length + ' 次 · 累计 ' + ((st && st.totalSteps) || 0) + ' 步', 226, 30, 'bold 17px sans-serif', C_HI);
    if (!sessions.length) {
      doorFrame(ctx, 226, 52, 140, 128, 0.2);
      footprint(ctx, 196, 210, 14, true, C_DIM, false);
      footprint(ctx, 258, 210, 14, false, C_DIM, false);
      textC(ctx, '还没有会话记录', 226, 48, '14px sans-serif', C_DIM);
    } else {
      // winding footprint trail, one pair per session (latest eight)
      var recent = sessions.slice(-8);
      ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.beginPath();
      for (i = 0; i < recent.length; i++) {
        var px = 226 - (recent.length - 1) * 25 + i * 50, py = 116 + Math.sin(i * 1.15) * 30;
        if (i === 0) ctx.moveTo(px, py); else ctx.quadraticCurveTo(px - 25, py + (i % 2 ? 34 : -34), px, py);
      }
      ctx.stroke();
      for (i = 0; i < recent.length; i++) {
        var sx = 226 - (recent.length - 1) * 25 + i * 50, sy = 116 + Math.sin(i * 1.15) * 30;
        var s = recent[i], walked2 = s.result === '走起来了';
        footprint(ctx, sx - 11, sy, 11, true, walked2 ? C_HI : C_MD, walked2);
        footprint(ctx, sx + 13, sy - 8, 11, false, walked2 ? C_HI : C_MD, walked2);
        textC(ctx, String(s.steps) + '步', sx, sy + 34, 'bold 12px sans-serif', walked2 ? C_HI : C_MD);
        textC(ctx, String(s.rhythm || ''), sx, sy - 34, '11px sans-serif', C_DIM);
        textC(ctx, String(s.result || ''), sx, sy + 50, '10px sans-serif', C_DIM);
      }
      // latest five as small tags along the bottom
      var last5 = sessions.slice(-5).reverse();
      for (i = 0; i < last5.length; i++) {
        var tx2 = 226 - (last5.length - 1) * 43 + i * 86;
        rr(ctx, tx2 - 40, 196, 80, 24, 6); ctx.fillStyle = C_FILL; ctx.fill();
        ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
        textC(ctx, String(last5[i].date || '').slice(5) + ' ' + last5[i].steps + '步', tx2, 212, '11px sans-serif', C_MD);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
