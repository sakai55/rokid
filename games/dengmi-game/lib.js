import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook host prefix ignored outright; keydown records,
// paired keyup always swallowed however long held, orphan keyup executes;
// auto-repeat keydown does not re-execute; ledger shared across pages.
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


// Round lattice window with riddle slips (v1.1.0): a big circular window
// lattice is the ground, twelve paper slips hang beneath it and the chosen
// slip unfolds large. Play page fans the four options out as lattice sectors
// under the riddle slip; record page is the bundle of guessed slips tied up.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var TOPIC_SHORT = ['天上圆盘', '屋里四腿', '千里说话', '夏日清凉', '天亮打鸣', '池塘粉衣', '桌上双棍', '蓝天牵线', '越洗越小', '玻璃亮房', '沙漠双峰', '藤上玛瑙'];
function windowLattice(ctx, cx, cy, r, c) {
  var i;
  ring(ctx, cx, cy, r, 3, c);
  ring(ctx, cx, cy, r * 0.78, 1.6, 'rgba(64,255,94,0.55)');
  ring(ctx, cx, cy, r * 0.34, 1.6, 'rgba(64,255,94,0.55)');
  for (i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 + Math.PI / 8;
    line(ctx, cx + Math.cos(a) * r * 0.34, cy + Math.sin(a) * r * 0.34, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5, 'rgba(64,255,94,0.5)');
    // small arc petals between spokes
    arc(ctx, cx + Math.cos(a + Math.PI / 8) * r * 0.56, cy + Math.sin(a + Math.PI / 8) * r * 0.56, r * 0.2, a - 2.2, a + 2.2, 1.3, 'rgba(64,255,94,0.4)');
  }
  ring(ctx, cx, cy, r * 0.13, 2, c);
  disc(ctx, cx, cy, 3, c);
}
function slip(ctx, x, y, w, h, c, hot) {
  // paper slip: string hole at top, slight taper, tassel below
  poly(ctx, [[x, y], [x + w, y], [x + w - 3, y + h], [x + 3, y + h]], hot ? 2.6 : 1.8, c, true);
  if (hot) { ctx.fillStyle = C_FILL2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 3, y + h); ctx.lineTo(x + 3, y + h); ctx.closePath(); ctx.fill(); poly(ctx, [[x, y], [x + w, y], [x + w - 3, y + h], [x + 3, y + h]], 2.6, c, true); }
  ring(ctx, x + w / 2, y + 7, 2.6, 1.4, c);
  line(ctx, x + w / 2, y + h, x + w / 2, y + h + 9, 1.6, c);
  poly(ctx, [[x + w / 2 - 4, y + h + 9], [x + w / 2 + 4, y + h + 9], [x + w / 2, y + h + 17]], 1.5, c, true);
}
function vText(ctx, s, x, y, size, c, gap) {
  for (var i = 0; i < s.length; i++) textC(ctx, s[i], x, y + i * (size + (gap || 3)), size + 'px sans-serif', c);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var sel = page._idx || 0;
    windowLattice(ctx, 128, 100, 86, C_MD);
    // lantern glow behind lattice centre, moon disc upper right of window
    disc(ctx, 128, 100, 10, 'rgba(125,255,158,0.35)');
    ring(ctx, 196, 34, 13, 2, C_HI); arc(ctx, 190, 34, 11, -1.2, 1.2, 1.6, C_DIM);
    // twelve slips hanging from a cord under the window
    line(ctx, 16, 196, 268, 196, 1.6, 'rgba(64,255,94,0.5)');
    for (i = 0; i < 12; i++) {
      var sx = 20 + i * 21, hot = i === sel, lift = hot ? -14 : 0;
      line(ctx, sx + 8, 196, sx + 8, 202 + lift, 1.2, C_DIM);
      slip(ctx, sx, 202 + lift, 17, hot ? 30 : 24, hot ? C_HI : C_DIM, hot);
      textC(ctx, String(i + 1), sx + 8, 216 + lift, (hot ? 'bold 10px' : '9px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    // chosen slip unfolded large at right
    slip(ctx, 318, 22, 104, 176, C_HI, true);
    textC(ctx, '第' + (sel + 1) + '谜', 370, 58, 'bold 17px sans-serif', C_HI);
    line(ctx, 338, 68, 402, 68, 1.6, C_MD);
    vText(ctx, TOPIC_SHORT[sel], 370, 96, 20, C_HI, 7);
    var recs0 = recordsOf(page);
    textC(ctx, '已玩 ' + recs0.length + ' 局', 128, 222, '12px sans-serif', C_DIM);
  } else if (kind === 'play') {
    var qi = page._qi || 0, selOpt = page._sel || 0, score = page._score || 0;
    // progress: twelve small slips along the top, guessed ones filled
    for (i = 0; i < 12; i++) {
      var px = 26 + i * 35, doneI = i < qi, curI = i === qi && !page._done;
      slip(ctx, px, 8, 20, 26, curI ? C_HI : (doneI ? C_MD : C_DIM), curI || doneI);
      if (doneI) disc(ctx, px + 10, 24, 3, C_HI);
    }
    if (page._done) {
      windowLattice(ctx, 226, 140, 74, C_HI);
      textC(ctx, '结算', 226, 128, 'bold 20px sans-serif', C_HI);
      textC(ctx, score + ' / 12', 226, 162, 'bold 30px sans-serif', C_HI);
      textC(ctx, '猜对 ' + score + ' 条，已记入记录', 226, 220, '13px sans-serif', C_MD);
    } else {
      // riddle slip hanging centre, text in two columns
      var riddle = String((page.data && page.data.big) || '');
      slip(ctx, 156, 48, 140, 84, C_HI, true);
      var half = Math.ceil(riddle.length / 2);
      textC(ctx, riddle.slice(0, half), 226, 84, '15px sans-serif', C_HI);
      textC(ctx, riddle.slice(half), 226, 108, '15px sans-serif', C_HI);
      textC(ctx, '第' + (qi + 1) + '谜 · 已对 ' + score, 226, 44, '12px sans-serif', C_DIM);
      // four options as lattice fan sectors below the slip
      var cx = 226, cy = 138;
      for (i = 0; i < 4; i++) {
        var a0 = Math.PI * (0.08 + i * 0.21), a1 = Math.PI * (0.08 + (i + 1) * 0.21) - 0.045;
        var hot = i === selOpt, rOut = hot ? 88 : 76, rIn = 30;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, a0, a1); ctx.arc(cx, cy, rIn, a1, a0, true); ctx.closePath();
        if (hot) { ctx.fillStyle = C_FILL2; ctx.fill(); }
        ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = hot ? 2.6 : 1.7; ctx.stroke();
        // lattice ribs inside the sector
        var am = (a0 + a1) / 2;
        line(ctx, cx + Math.cos(am) * rIn, cy + Math.sin(am) * rIn, cx + Math.cos(am) * rOut, cy + Math.sin(am) * rOut, 1.2, 'rgba(64,255,94,0.4)');
        arc(ctx, cx, cy, (rIn + rOut) / 2, a0 + 0.03, a1 - 0.03, 1.2, 'rgba(64,255,94,0.4)');
        var opt = String((page.data && page.data['r' + i]) || '').replace(/^[▶·]\s*/, '');
        textC(ctx, opt, cx + Math.cos(am) * (rOut - 17), cy + Math.sin(am) * (rOut - 17) + 5, (hot ? 'bold 15px' : '13px') + ' sans-serif', hot ? C_HI : C_MD);
      }
      disc(ctx, cx, cy, 4, C_MD);
    }
  } else {
    var recs = recordsOf(page), last = recs.slice(-6);
    textC(ctx, recs.length ? ('共 ' + recs.length + ' 局') : '暂无记录', 226, 32, 'bold 16px sans-serif', C_HI);
    windowLattice(ctx, 78, 74, 52, 'rgba(64,255,94,0.6)');
    if (!recs.length) {
      slip(ctx, 196, 66, 60, 110, C_DIM, false);
      vText(ctx, '暂无', 226, 104, 16, C_DIM, 6);
      textC(ctx, '猜完 12 谜，签束记在这里', 226, 212, '12px sans-serif', C_DIM);
    } else {
      // bundle of guessed slips fanned and tied, score on each
      for (i = 0; i < last.length; i++) {
        var bx = 150 + i * 34, tilt = (i - (last.length - 1) / 2) * 7;
        slip(ctx, bx, 58 + Math.abs(tilt), 44, 118, i === last.length - 1 ? C_HI : C_MD, i === last.length - 1);
        textC(ctx, String(last[i].score != null ? last[i].score : '?'), bx + 22, 104 + Math.abs(tilt), 'bold 19px sans-serif', C_HI);
        textC(ctx, '/12', bx + 22, 124 + Math.abs(tilt), '11px sans-serif', C_DIM);
        vText(ctx, '灯谜', bx + 22, 146 + Math.abs(tilt), 12, C_MD, 3);
      }
      // cord tying the bundle
      line(ctx, 146, 168, 150 + last.length * 34, 168, 2.6, C_HI);
      ring(ctx, 226, 182, 7, 2, C_HI);
      line(ctx, 226, 189, 218, 206, 1.8, C_MD); line(ctx, 226, 189, 234, 206, 1.8, C_MD);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
