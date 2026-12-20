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
  if (key === 'GlobalHook') return false; // host prefix, explicitly ignored, never ledgered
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


// Ekiden roadside bend from above: the road curves across the canvas, a wide
// tasuki sash lies diagonally over the bend, and the six teams are runner
// silhouettes on the curve; the chosen runner's sash lights up. On the play
// page the runner advances along the bend leg by leg and each recorded pass
// raises a cheering flag at the roadside; the record page is the flag array.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var TEAMS = ['青山学院大学', '駒澤大学', '東洋大学', '早稲田大学', '順天堂大学', '國學院大學'];
var SHORT = ['青山学院', '駒澤', '東洋', '早稲田', '順天堂', '國學院'];
// bend geometry: ellipse centre/radii, angle in degrees (180 = left, 0 = right)
var CX = 226, CY = 218, RX = 196, RY = 146;
function bendPt(deg, rr) {
  var a = deg * Math.PI / 180;
  return [CX + Math.cos(a) * RX * rr, CY - Math.sin(a) * RY * rr];
}
function bendArc(ctx, rr, w, color, a0, a1) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath();
  for (var d = a0; d <= a1; d += 4) {
    var p = bendPt(d, rr);
    if (d === a0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
  }
  ctx.stroke();
}
function road(ctx) {
  var i, p;
  // road surface band along the bend, outer and inner kerbs, centre dashes
  bendArc(ctx, 1.0, 52, C_FILL, 4, 176);
  bendArc(ctx, 1.14, 2.4, 'rgba(64,255,94,0.55)', 4, 176);
  bendArc(ctx, 0.86, 2.4, 'rgba(64,255,94,0.55)', 4, 176);
  for (i = 0; i < 12; i++) {
    var d0 = 10 + i * 14, p1 = bendPt(d0, 1.0), p2 = bendPt(d0 + 6, 1.0);
    line(ctx, p1[0], p1[1], p2[0], p2[1], 2, 'rgba(125,255,158,0.4)');
  }
  // roadside crowd: heads and small flags outside the outer kerb
  for (i = 0; i < 16; i++) {
    p = bendPt(14 + i * 10, 1.3);
    if (p[1] > 220) continue;
    ring(ctx, p[0], p[1], 3.4, 1.3, 'rgba(64,255,94,0.4)');
    if (i % 3 === 0) {
      line(ctx, p[0] + 5, p[1] + 2, p[0] + 5, p[1] - 12, 1.2, 'rgba(64,255,94,0.45)');
      fillPoly(ctx, [[p[0] + 5, p[1] - 12], [p[0] + 15, p[1] - 9], [p[0] + 5, p[1] - 6]], 'rgba(64,255,94,0.35)');
    }
  }
  // infield grass strokes
  for (i = 0; i < 7; i++) {
    var gx = 120 + i * 34;
    poly(ctx, [[gx, 216], [gx + 4, 204], [gx + 9, 216]], 1.2, 'rgba(64,255,94,0.3)');
  }
}
function sashBand(ctx, hot) {
  // the tasuki itself: a wide diagonal band lying over the bend, striped,
  // with a knot where it crosses the road centre
  var c = hot ? 'rgba(125,255,158,0.20)' : 'rgba(64,255,94,0.10)';
  fillPoly(ctx, [[118, 226], [300, 26], [348, 26], [176, 226]], c);
  line(ctx, 118, 226, 300, 26, 2, hot ? C_HI : C_DIM);
  line(ctx, 176, 226, 348, 26, 2, hot ? C_HI : C_DIM);
  for (var i = 1; i <= 4; i++) {
    var t = i / 5;
    line(ctx, 118 + 182 * t, 226 - 200 * t, 176 + 172 * t, 226 - 200 * t, 1.4, 'rgba(125,255,158,0.45)');
  }
  ring(ctx, 252, 118, 9, 2.4, hot ? C_HI : C_MD);
  line(ctx, 252, 127, 242, 146, 2.2, hot ? C_HI : C_MD);
  line(ctx, 252, 127, 264, 144, 2.2, hot ? C_HI : C_MD);
}
function runner(ctx, x, y, s, color, sashLit, flip) {
  var f = flip ? -1 : 1;
  // leaning torso, head, bent arms, striding legs; sash diagonal on the chest
  ring(ctx, x + f * s * 0.34, y - s * 1.62, s * 0.3, 2.4, color);
  line(ctx, x + f * s * 0.22, y - s * 1.34, x - f * s * 0.1, y - s * 0.55, 3, color);
  line(ctx, x - f * s * 0.1, y - s * 0.55, x + f * s * 0.62, y - s * 0.28, 2.6, color);
  line(ctx, x + f * s * 0.62, y - s * 0.28, x + f * s * 0.5, y, 2.6, color);
  line(ctx, x - f * s * 0.1, y - s * 0.55, x - f * s * 0.72, y - s * 0.42, 2.6, color);
  line(ctx, x - f * s * 0.72, y - s * 0.42, x - f * s * 0.95, y - s * 0.78, 2.4, color);
  line(ctx, x + f * s * 0.14, y - s * 1.12, x + f * s * 0.66, y - s * 0.92, 2.4, color);
  line(ctx, x + f * s * 0.66, y - s * 0.92, x + f * s * 0.42, y - s * 0.66, 2.4, color);
  line(ctx, x + f * s * 0.14, y - s * 1.12, x - f * s * 0.4, y - s * 0.98, 2.4, color);
  line(ctx, x - f * s * 0.4, y - s * 0.98, x - f * s * 0.18, y - s * 0.72, 2.4, color);
  line(ctx, x + f * s * 0.3, y - s * 1.3, x - f * s * 0.16, y - s * 0.62, sashLit ? 4.4 : 2.2, sashLit ? C_HI : 'rgba(64,255,94,0.5)');
}
function flag(ctx, x, y, h, lit, label) {
  line(ctx, x, y, x, y - h, 2.2, lit ? C_MD : C_DIM);
  fillPoly(ctx, [[x, y - h], [x + 26, y - h + 7], [x, y - h + 15]], lit ? C_FILL2 : 'rgba(64,255,94,0.12)');
  poly(ctx, [[x, y - h], [x + 26, y - h + 7], [x, y - h + 15]], 1.6, lit ? C_HI : C_DIM, true);
  if (label) text(ctx, label, x + 4, y - h + 12, 'bold 10px sans-serif', lit ? C_HI : C_DIM);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, p;
  if (kind === 'index') {
    road(ctx);
    sashBand(ctx, true);
    var idx = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var deg = 158 - i * 27;
      p = bendPt(deg, 1.0);
      var hot = i === idx;
      if (hot) ring(ctx, p[0], p[1] - 16, 27, 1.6, 'rgba(125,255,158,0.6)');
      runner(ctx, p[0], p[1] + 14, hot ? 19 : 13, hot ? C_HI : C_DIM, hot, deg > 90);
      var lp = bendPt(deg, 0.68);
      textC(ctx, SHORT[i], lp[0], lp[1] + 4, (hot ? 'bold 14px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    textC(ctx, TEAMS[idx], 226, 24, 'bold 17px sans-serif', C_HI);
    // head-direction zone: left / centre / right wedge at the infield
    var zone = (page._zone === undefined) ? 1 : page._zone;
    for (i = 0; i < 3; i++) {
      var zx = 196 + i * 30, zc = i === zone ? C_HI : C_DIM;
      poly(ctx, [[zx, 196], [zx + 11, 182], [zx + 22, 196]], i === zone ? 2.6 : 1.5, zc, i === zone);
    }
    textC(ctx, ['左', '中', '右'][zone], 226, 214, '11px sans-serif', C_MD);
  } else if (kind === 'play') {
    road(ctx);
    var leg = page._leg || 1, done = !!page._done;
    var recs = recordsOf(page).filter(function (r) { return r.team === page._team; });
    // ten leg posts along the bend; recorded legs raise a flag
    for (i = 1; i <= 10; i++) {
      var dgr = 168 - (i - 1) * 15.5;
      p = bendPt(dgr, 1.22);
      var got = false;
      for (var j = 0; j < recs.length; j++) if (recs[j].leg === i) got = true;
      if (got) flag(ctx, p[0], p[1] + 16, 34, true, String(i));
      else { line(ctx, p[0], p[1] + 16, p[0], p[1] - 8, 1.6, C_DIM); disc(ctx, p[0], p[1] - 10, 2.4, C_DIM); }
    }
    var rd = 168 - Math.min(leg - 1, 9) * 15.5 - (done ? 8 : 0);
    p = bendPt(Math.max(rd, 6), 1.0);
    ring(ctx, p[0], p[1] - 18, 30, 1.6, 'rgba(125,255,158,0.6)');
    runner(ctx, p[0], p[1] + 16, 21, C_HI, true, rd > 90);
    sashBand(ctx, done);
    textC(ctx, done ? '応援おわり' : (page._team || '') + ' 第' + leg + '区', 226, 24, 'bold 16px sans-serif', C_HI);
    textC(ctx, '通過記録 ' + recs.length + '件 / 全10区', 226, 214, '12px sans-serif', C_MD);
  } else {
    // record: the flag array along a straight roadside verge
    var all = recordsOf(page);
    bendArc(ctx, 1.0, 40, C_FILL, 4, 176);
    bendArc(ctx, 1.12, 2.2, 'rgba(64,255,94,0.5)', 4, 176);
    sashBand(ctx, false);
    textC(ctx, '応援記録 ' + all.length + '件', 226, 26, 'bold 16px sans-serif', C_HI);
    if (!all.length) textC(ctx, 'まだ通過記録はない', 226, 56, '13px sans-serif', C_DIM);
    var show = all.slice(-8);
    for (i = 0; i < show.length; i++) {
      var fx = 34 + i * 52, fy = 196 - (i % 2) * 26;
      flag(ctx, fx, fy, 58, true, String(show[i].leg || ''));
      var tm = String(show[i].team || '');
      for (var k = 0; k < 6; k++) if (TEAMS[k] === tm) tm = SHORT[k];
      textC(ctx, tm, fx + 12, fy + 16, '10px sans-serif', C_MD);
      textC(ctx, String(show[i].at || ''), fx + 12, fy + 29, '9px monospace', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
