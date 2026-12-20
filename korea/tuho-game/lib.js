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

// Tuho vessel seen from above: the pot body is a wide circle, the mouth a
// smaller ring in the middle, two ear handles at the sides. Aim positions
// are feathered arrows leaning in from the lower left, center and right;
// ten throws are ten arcs over the top, a hit arc stays solid and its arrow
// stands in the mouth, a miss fades with a cross. Record page is a quiver.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var AIMS = ['왼쪽', '가운데', '오른쪽'];
var DISTS = ['1m · 10점', '2m · 30점', '3m · 50점'];
function vessel(ctx, cx, cy, r, hot) {
  var i;
  // ground shadow rings under the pot
  arc(ctx, cx, cy + r * 0.16, r * 1.12, 0.15 * Math.PI, 0.85 * Math.PI, 2, C_FAINT);
  arc(ctx, cx, cy + r * 0.16, r * 1.24, 0.2 * Math.PI, 0.8 * Math.PI, 1.4, C_FAINT);
  // two ear handles with holes
  ring(ctx, cx - r * 1.02, cy - r * 0.1, r * 0.24, 3, hot ? C_HI : C_MD);
  ring(ctx, cx + r * 1.02, cy - r * 0.1, r * 0.24, 3, hot ? C_HI : C_MD);
  ring(ctx, cx - r * 1.02, cy - r * 0.1, r * 0.1, 1.6, C_DIM);
  ring(ctx, cx + r * 1.02, cy - r * 0.1, r * 0.1, 1.6, C_DIM);
  // pot body: filled disc, rim rings, belly band arcs, foot ring
  disc(ctx, cx, cy, r, C_FILL);
  ring(ctx, cx, cy, r, hot ? 3.4 : 2.6, hot ? C_HI : C_MD);
  ring(ctx, cx, cy, r * 0.86, 1.4, C_DIM);
  for (i = 0; i < 3; i++) arc(ctx, cx, cy, r * (0.72 - i * 0.09), 0.25 * Math.PI, 0.75 * Math.PI, 1.2, 'rgba(64,255,94,0.3)');
  // mouth: dark opening, double lip
  disc(ctx, cx, cy - r * 0.08, r * 0.42, '#000000');
  ring(ctx, cx, cy - r * 0.08, r * 0.42, 3, C_HI);
  ring(ctx, cx, cy - r * 0.08, r * 0.52, 1.6, C_DIM);
  // glaze drips down the belly
  for (i = -2; i <= 2; i++) {
    var dx = cx + i * r * 0.3;
    poly(ctx, [[dx, cy + r * 0.52], [dx + 3, cy + r * 0.72], [dx - 2, cy + r * 0.86]], 1.3, 'rgba(125,255,158,0.4)');
  }
}
function arrow(ctx, x1, y1, x2, y2, hot, faint) {
  var c = hot ? C_HI : (faint ? C_FAINT : C_DIM);
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  line(ctx, x1, y1, x2, y2, hot ? 3 : 2, c);
  // arrowhead
  fillPoly(ctx, [[x2 + ux * 9, y2 + uy * 9], [x2 + nx * 5, y2 + ny * 5], [x2 - nx * 5, y2 - ny * 5]], c);
  // three feather vanes at the tail
  for (var i = -1; i <= 1; i++) {
    var fx = x1 + ux * 16 + nx * i * 7, fy = y1 + uy * 16 + ny * i * 7;
    poly(ctx, [[x1, y1], [fx, fy], [x1 + ux * 26 + nx * i * 3, y1 + uy * 26 + ny * i * 3]], hot ? 2 : 1.4, c);
  }
  if (hot) ring(ctx, x1, y1, 9, 1.4, 'rgba(125,255,158,0.6)');
}
function throwArcs(ctx, page) {
  var hits = page._hits || [], n = page._n || 0;
  for (var i = 0; i < 10; i++) {
    var x = 26 + i * 42, done = i < n, hit = !!hits[i], cur = i === n && !page._done;
    var c = cur ? C_HI : (done ? (hit ? C_MD : C_FAINT) : 'rgba(64,255,94,0.3)');
    ctx.strokeStyle = c; ctx.lineWidth = cur ? 2.6 : 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 44);
    ctx.quadraticCurveTo(x + 15, 8, x + 30, 44); ctx.stroke();
    fillPoly(ctx, [[x + 30, 44], [x + 22, 38], [x + 27, 32]], c);
    if (done && !hit) { line(ctx, x + 10, 30, x + 20, 40, 1.6, C_DIM); line(ctx, x + 20, 30, x + 10, 40, 1.6, C_DIM); }
    if (cur) ring(ctx, x + 15, 26, 13, 1.4, 'rgba(125,255,158,0.65)');
    textC(ctx, String(i + 1), x + 15, 58, '10px sans-serif', cur ? C_HI : C_DIM);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  var best = (st && st.best) || 0, games = (st && st.games) || [];
  if (kind === 'index') {
    var idx = page._idx || 0;
    vessel(ctx, 226, 112, 62, idx === 0);
    if (idx === 0) {
      // three aim arrows leaning into the mouth from lower left/center/right
      arrow(ctx, 66, 214, 196, 116, true, false);
      arrow(ctx, 226, 222, 226, 122, false, false);
      arrow(ctx, 386, 214, 256, 116, false, false);
      textC(ctx, AIMS[0], 66, 200, 'bold 14px sans-serif', C_HI);
      textC(ctx, AIMS[1], 226, 210, '13px sans-serif', C_MD);
      textC(ctx, AIMS[2], 386, 200, '13px sans-serif', C_MD);
      textC(ctx, '머리 방향으로 겨냥합니다', 226, 24, 'bold 15px sans-serif', C_HI);
    } else if (idx === 1) {
      // three distance rings around the pot, farther ring = more points
      for (i = 0; i < 3; i++) {
        ring(ctx, 226, 112, 84 + i * 22, 2 + i * 0.5, i === 2 ? C_HI : C_DIM);
        textC(ctx, DISTS[i], 226, 112 - 84 - i * 22 + 4, (i === 2 ? 'bold 13px' : '12px') + ' sans-serif', i === 2 ? C_HI : C_MD);
      }
      arrow(ctx, 226, 222, 226, 122, true, false);
    } else {
      // arrows already standing in the mouth = saved games, best on the belly
      for (i = 0; i < Math.min(games.length, 6); i++) {
        var ax = 196 + i * 12;
        arrow(ctx, ax - 14, 34 - (i % 2) * 8, ax, 104, i === games.length - 1, false);
      }
      textC(ctx, '최고 점수 ' + best + '점', 226, 196, 'bold 20px sans-serif', C_HI);
      textC(ctx, '저장된 게임 ' + games.length + '회', 226, 218, '13px sans-serif', C_MD);
    }
  } else if (kind === 'play') {
    throwArcs(ctx, page);
    vessel(ctx, 226, 140, 54, true);
    // distance rings: selected distance ring bright
    for (i = 0; i < 3; i++) {
      var hot = (page._dist || 0) === i;
      arc(ctx, 226, 140, 70 + i * 16, 0.08 * Math.PI, 0.92 * Math.PI, hot ? 3 : 1.4, hot ? C_HI : C_FAINT);
    }
    textC(ctx, DISTS[page._dist || 0], 226, 222, 'bold 13px sans-serif', C_HI);
    // hit arrows stand in the mouth
    var hits = page._hits || [], hc = 0;
    for (i = 0; i < hits.length; i++) if (hits[i]) hc++;
    for (i = 0; i < Math.min(hc, 8); i++) {
      var hx = 204 + i * 7;
      arrow(ctx, hx - 10, 76 - (i % 3) * 6, hx, 132, false, false);
    }
    // three aim arrows at the foot, chosen one bright and raised
    var tails = [[70, 216], [226, 224], [382, 216]];
    var tips = [[204, 140], [226, 128], [248, 140]];
    for (i = 0; i < 3; i++) {
      var sel = (page._aim || 0) === i;
      arrow(ctx, tails[i][0], tails[i][1] - (sel ? 8 : 0), tips[i][0], tips[i][1], sel, !sel);
      textC(ctx, AIMS[i], tails[i][0], tails[i][1] - 16, (sel ? 'bold 14px' : '12px') + ' sans-serif', sel ? C_HI : C_DIM);
    }
    text(ctx, (page._score || 0) + '점', 10, 84, 'bold 18px sans-serif', C_HI);
    text(ctx, (page._n || 0) + ' / 10', 10, 106, '12px sans-serif', C_MD);
    if (page._done) textC(ctx, '게임 종료', 226, 84, 'bold 16px sans-serif', C_HI);
    var zone = page._sensorOk ? ('머리: ' + (page._zone === 'L' ? '왼쪽' : (page._zone === 'R' ? '오른쪽' : '정면'))) : '감지기 없음';
    text(ctx, zone, 452 - textW(zone, 12) - 10, 84, '12px sans-serif', C_DIM);
  } else {
    // record: a quiver, one arrow per recent game, selected arrow taller
    var recent = games.slice(-6);
    textC(ctx, '최고 점수 ' + best + '점', 226, 26, 'bold 18px sans-serif', C_HI);
    // quiver body: trapezoid with rim, bands and a strap
    fillPoly(ctx, [[166, 118], [286, 118], [272, 222], [180, 222]], C_FILL);
    poly(ctx, [[166, 118], [286, 118], [272, 222], [180, 222]], 2.6, C_MD, true);
    line(ctx, 162, 118, 290, 118, 4, C_HI);
    line(ctx, 172, 156, 280, 156, 1.6, C_DIM);
    line(ctx, 176, 192, 276, 192, 1.6, C_DIM);
    poly(ctx, [[166, 118], [120, 76], [132, 66], [186, 112]], 2, C_DIM);
    for (i = 0; i < 5; i++) ring(ctx, 196 + i * 15, 174, 4, 1.2, 'rgba(125,255,158,0.5)');
    if (!recent.length) {
      textC(ctx, '저장된 게임이 없습니다', 226, 84, '14px sans-serif', C_DIM);
    }
    for (i = 0; i < recent.length; i++) {
      var qx = 186 + i * 16, sel2 = (page._idx || 0) === i;
      arrow(ctx, qx - 8, sel2 ? 44 : 62, qx, 120, sel2, false);
      textC(ctx, String(recent[i].score), qx - 4, sel2 ? 34 : 52, (sel2 ? 'bold 14px' : '11px') + ' sans-serif', sel2 ? C_HI : C_MD);
    }
    textC(ctx, '최근 게임 ' + recent.length + '회 · 전체 ' + games.length + '회', 226, 222, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
