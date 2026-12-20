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
// GlobalHook is the host prefix sent before every temple action: ignore it
// outright, never ledger it, never treat it as Enter.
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

// Jegichagi close-up: the jegi itself is the interface. Paper tassels radiate
// from the coin base into an umbrella, three shoe positions wait below
// (left / centre / right), and the kick is drawn as the arc the jegi flies
// toward the target direction. Play page: the ten kicks are ten arcs, a hit
// stays solid, a miss fades dashed. Record page: the tassel count on the
// big jegi is the best score (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var DIRS = ['왼쪽', '가운데', '오른쪽'];
var FOOT_X = [88, 226, 364];
var GROUND_Y = 196;

// One jegi: coin base at (cx, cy), n paper tassels fanning upward into an
// umbrella of radius r. Each tassel is a curved paper strip with a frayed tip.
function jegi(ctx, cx, cy, r, n, hot) {
  var i;
  // tassels behind the coin, spread from -78deg to +78deg off vertical
  for (i = 0; i < n; i++) {
    var t = n === 1 ? 0.5 : i / (n - 1);
    var ang = (-78 + t * 156) * Math.PI / 180;
    var len = r * (1 - Math.abs(t - 0.5) * 0.34);
    var tx = cx + Math.sin(ang) * len;
    var ty = cy - Math.cos(ang) * len;
    // paper strip droops outward: control point pulled sideways and down
    var mx = cx + Math.sin(ang) * len * 0.52;
    var my = cy - Math.cos(ang) * len * 0.62 + Math.abs(t - 0.5) * r * 0.16;
    var c = hot ? (i % 2 ? C_MD : C_HI) : (i % 2 ? 'rgba(64,255,94,0.5)' : 'rgba(125,255,158,0.65)');
    ctx.strokeStyle = c; ctx.lineWidth = hot ? 3 : 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.08);
    ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
    // frayed paper tip: two short splits
    var dx = Math.sin(ang), dy = -Math.cos(ang);
    line(ctx, tx, ty, tx + dx * r * 0.14 - dy * r * 0.07, ty + dy * r * 0.14 + dx * r * 0.07, 1.4, c);
    line(ctx, tx, ty, tx + dx * r * 0.14 + dy * r * 0.07, ty + dy * r * 0.14 - dx * r * 0.07, 1.4, c);
  }
  // wrapping where the paper is bound through the coin hole
  var bw = r * 0.34;
  fillPoly(ctx, [[cx - bw * 0.55, cy - r * 0.16], [cx + bw * 0.55, cy - r * 0.16], [cx + bw * 0.4, cy + r * 0.1], [cx - bw * 0.4, cy + r * 0.1]], C_FILL2);
  poly(ctx, [[cx - bw * 0.55, cy - r * 0.16], [cx + bw * 0.55, cy - r * 0.16], [cx + bw * 0.4, cy + r * 0.1], [cx - bw * 0.4, cy + r * 0.1]], 1.6, hot ? C_HI : C_MD, true);
  line(ctx, cx - bw * 0.5, cy - r * 0.05, cx + bw * 0.5, cy - r * 0.05, 1.2, C_DIM);
  // coin base: round rim, square hole, struck marks
  var cr = r * 0.3;
  disc(ctx, cx, cy + cr * 0.55, cr, C_FILL);
  ring(ctx, cx, cy + cr * 0.55, cr, hot ? 3 : 2.2, hot ? C_HI : C_MD);
  ring(ctx, cx, cy + cr * 0.55, cr * 0.78, 1.1, C_DIM);
  var hs = cr * 0.34;
  fillPoly(ctx, [[cx - hs, cy + cr * 0.55 - hs], [cx + hs, cy + cr * 0.55 - hs], [cx + hs, cy + cr * 0.55 + hs], [cx - hs, cy + cr * 0.55 + hs]], '#000000');
  poly(ctx, [[cx - hs, cy + cr * 0.55 - hs], [cx + hs, cy + cr * 0.55 - hs], [cx + hs, cy + cr * 0.55 + hs], [cx - hs, cy + cr * 0.55 + hs]], 1.6, hot ? C_HI : C_MD, true);
  disc(ctx, cx - cr * 0.62, cy + cr * 0.55, 1.6, C_DIM);
  disc(ctx, cx + cr * 0.62, cy + cr * 0.55, 1.6, C_DIM);
}

// A shoe in side profile at foot position x, sole on GROUND_Y, toe pointing
// toward the centre (dir = +1 toe right, -1 toe left, 0 toe right).
function shoe(ctx, x, dir, hot, mark) {
  var d = dir === 0 ? 1 : dir;
  var c = hot ? C_HI : C_DIM;
  var y = GROUND_Y;
  // shadow ellipse under the sole
  ctx.beginPath(); ctx.arc(x, y + 6, 40, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.16)' : 'rgba(64,255,94,0.07)'; ctx.fill();
  // upper: heel block rising at the back, instep sloping to a rounded toe
  var pts = [
    [x - d * 36, y], [x - d * 38, y - 26], [x - d * 30, y - 34],
    [x - d * 14, y - 30], [x + d * 6, y - 20], [x + d * 28, y - 13],
    [x + d * 42, y - 8], [x + d * 44, y]
  ];
  fillPoly(ctx, pts, hot ? C_FILL2 : C_FILL);
  poly(ctx, pts, hot ? 2.6 : 1.8, c, true);
  // sole stripe and heel notch
  line(ctx, x - d * 38, y - 5, x + d * 44, y - 5, hot ? 2.4 : 1.6, c);
  line(ctx, x - d * 30, y - 5, x - d * 30, y, 1.6, c);
  // ankle opening and laces
  arc(ctx, x - d * 24, y - 30, 9, Math.PI * 0.05, Math.PI * 0.95, 1.6, c);
  for (var i = 0; i < 3; i++) {
    var lx = x - d * (10 - i * 9), ly = y - 27 + i * 5;
    line(ctx, lx - d * 5, ly + 4, lx + d * 5, ly - 2, 1.5, hot ? C_MD : 'rgba(64,255,94,0.4)');
  }
  // toe cap seam
  ctx.beginPath();
  ctx.moveTo(x + d * 26, y - 13);
  ctx.quadraticCurveTo(x + d * 32, y - 7, x + d * 30, y - 1);
  ctx.strokeStyle = c; ctx.lineWidth = 1.4; ctx.stroke();
  if (hot) {
    // kick flash above the toe: three short rays where the jegi leaves
    for (var k = -1; k <= 1; k++) {
      line(ctx, x + d * 40 + k * 9, y - 20, x + d * 40 + k * 13, y - 32, 2, C_HI);
    }
  }
  if (mark) textC(ctx, mark, x, y - 46, 'bold 12px sans-serif', C_HI);
}

function ground(ctx) {
  line(ctx, 14, GROUND_Y + 10, 438, GROUND_Y + 10, 1.6, 'rgba(64,255,94,0.4)');
  for (var i = 0; i < 12; i++) {
    var x = 30 + i * 36;
    line(ctx, x, GROUND_Y + 14, x + 14, GROUND_Y + 14, 1.1, C_FAINT);
  }
}

// Flight arc from (x1,y1) to (x2,y2) peaking at peakY. dashed = sampled gaps.
function flightArc(ctx, x1, y1, x2, y2, peakY, w, color, dashed) {
  var cx = (x1 + x2) / 2, cy = 2 * peakY - (y1 + y2) / 2;
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  if (!dashed) {
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
    return;
  }
  var steps = 26;
  for (var i = 0; i < steps; i += 2) {
    var t0 = i / steps, t1 = Math.min(i + 1, steps) / steps;
    var ax = (1 - t0) * (1 - t0) * x1 + 2 * (1 - t0) * t0 * cx + t0 * t0 * x2;
    var ay = (1 - t0) * (1 - t0) * y1 + 2 * (1 - t0) * t0 * cy + t0 * t0 * y2;
    var bx = (1 - t1) * (1 - t1) * x1 + 2 * (1 - t1) * t1 * cx + t1 * t1 * x2;
    var by = (1 - t1) * (1 - t1) * y1 + 2 * (1 - t1) * t1 * cy + t1 * t1 * y2;
    line(ctx, ax, ay, bx, by, w, color);
  }
}

function threeFeet(ctx, hotIdx, marks) {
  for (var i = 0; i < 3; i++) {
    shoe(ctx, FOOT_X[i], i === 0 ? 1 : (i === 2 ? -1 : 1), i === hotIdx, marks ? marks[i] : '');
    textC(ctx, DIRS[i], FOOT_X[i], GROUND_Y + 29,
      (i === hotIdx ? 'bold 13px' : '12px') + ' sans-serif', i === hotIdx ? C_HI : C_DIM);
  }
}

export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    var st = null; try { st = page._load(); } catch (e) {}
    var best = st ? st.best : null;
    ground(ctx);
    // the arc the jegi will fly: from the centre foot up over the umbrella
    // and down toward the chosen direction's foot
    flightArc(ctx, idx === 1 ? FOOT_X[1] - 34 : FOOT_X[1], GROUND_Y - 16, idx === 1 ? FOOT_X[1] + 34 : FOOT_X[idx], GROUND_Y - 16, 66,
      2.2, 'rgba(125,255,158,0.75)', idx === 1);
    // motion echoes along the arc
    disc(ctx, (FOOT_X[1] + FOOT_X[idx]) / 2, 78, 3, 'rgba(125,255,158,0.55)');
    ring(ctx, (FOOT_X[1] + FOOT_X[idx]) / 2, 78, 7, 1.2, 'rgba(125,255,158,0.35)');
    jegi(ctx, 226, 96, 58, 13, true);
    threeFeet(ctx, idx, null);
    text(ctx, '제기', 10, 24, '12px sans-serif', C_DIM);
    textC(ctx, '차는 방향 ' + DIRS[idx] + ' · 10번', 226, 24, 'bold 15px sans-serif', C_HI);
    text(ctx, '최고 ' + ((best === null || best === undefined) ? '아직 없음' : best + '/10'),
      442 - textW('최고 ' + ((best === null || best === undefined) ? '아직 없음' : best + '/10'), 12), 24,
      '12px sans-serif', C_MD);
  } else if (kind === 'play') {
    var round = page._round || 0, hits = page._hits || 0, miss = page._miss || 0;
    var sel = page._sel || 0, zone = (page._zone === undefined ? 1 : page._zone);
    var target = (page._target === undefined ? 1 : page._target);
    var done = !!page._done;
    var results = page._results || [];
    // ten kicks, ten arcs across the top: hit solid, miss dashed and faint,
    // the kick in hand bright, kicks to come barely there
    for (i = 0; i < 10; i++) {
      var ax = 26 + i * 42;
      var baseY = 54, peak = 18 + (i % 3) * 5;
      if (i < results.length) {
        if (results[i]) flightArc(ctx, ax, baseY, ax + 34, baseY, peak, 2.6, C_HI, false);
        else flightArc(ctx, ax, baseY, ax + 34, baseY, peak + 14, 1.6, 'rgba(64,255,94,0.35)', true);
        if (results[i]) disc(ctx, ax + 17, peak + 2, 2.6, C_HI);
      } else if (i === round && !done) {
        flightArc(ctx, ax, baseY, ax + 34, baseY, peak, 2.6, C_MD, true);
        ring(ctx, ax + 17, peak + 2, 5, 1.6, C_HI);
      } else {
        flightArc(ctx, ax, baseY, ax + 34, baseY, peak, 1.2, C_FAINT, true);
      }
      textC(ctx, String(i + 1), ax + 17, baseY + 14, '9px sans-serif',
        i === round && !done ? C_HI : C_DIM);
    }
    ground(ctx);
    // live arc: from the chosen foot toward the target foot; when they match
    // the jegi rises straight over that foot and comes back to it
    if (!done) {
      flightArc(ctx, sel === target ? FOOT_X[sel] - 34 : FOOT_X[sel], GROUND_Y - 16, sel === target ? FOOT_X[target] + 34 : FOOT_X[target], GROUND_Y - 16,
        sel === target ? 104 : 112, 2.4,
        sel === target ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.55)', sel !== target);
    }
    jegi(ctx, done ? 226 : (FOOT_X[sel] + FOOT_X[target]) / 2, done ? 128 : 140, done ? 44 : 34, 11, true);
    var marks = ['', '', ''];
    if (!done && target !== sel) marks[target] = '목표';
    threeFeet(ctx, done ? -1 : sel, marks);
    // head zone tick: a small arc over the centre foot showing where the
    // head sits now (left / centre / right), re-armed only at centre
    var zx = FOOT_X[1] + (zone - 1) * 30;
    arc(ctx, FOOT_X[1], GROUND_Y - 44, 34, Math.PI * 1.15, Math.PI * 1.85, 1.4, C_FAINT);
    disc(ctx, zx, GROUND_Y - 44 - Math.sqrt(Math.max(0, 34 * 34 - (zx - FOOT_X[1]) * (zx - FOOT_X[1]))), 3.4, C_HI);
    textC(ctx, done ? ('끝 ' + hits + '/10 · 놓침 ' + miss) :
      ('차례 ' + (round + 1) + '/10 · 목표 ' + DIRS[target] + ' · 고른 방향 ' + DIRS[sel] + ' · 성공 ' + hits),
      226, 86, 'bold 14px sans-serif', C_HI);
  } else {
    // record: the big jegi wears exactly as many paper tassels as the best
    // score; finished games line up below as small jegis
    var st2 = null; try { st2 = page._load(); } catch (e) {}
    var best2 = st2 ? st2.best : null;
    var recs = recordsOf(page);
    ground(ctx);
    if (best2 === null || best2 === undefined) {
      jegi(ctx, 150, 124, 56, 0, false);
      textC(ctx, '최고 기록 아직 없음', 150, 44, 'bold 15px sans-serif', C_MD);
      textC(ctx, '10번 차기를 끝내면', 150, 66, '12px sans-serif', C_DIM);
      textC(ctx, '술 수만큼 최고가 남습니다', 150, 82, '12px sans-serif', C_DIM);
    } else {
      jegi(ctx, 150, 124, 60, best2, true);
      textC(ctx, '최고 ' + best2 + '/10', 150, 40, 'bold 17px sans-serif', C_HI);
      textC(ctx, '종이술 ' + best2 + '가닥', 150, 58, '12px sans-serif', C_MD);
    }
    // recent finished games as a row of small jegis, newest first
    text(ctx, '끝낸 기록 ' + recs.length + '건', 262, 48, 'bold 13px sans-serif', C_HI);
    if (!recs.length) text(ctx, '아직 기록이 없습니다', 262, 72, '12px sans-serif', C_DIM);
    for (i = 0; i < Math.min(recs.length, 6); i++) {
      var r = recs[recs.length - 1 - i];
      var rx = 286 + (i % 3) * 62, ry = 104 + Math.floor(i / 3) * 62;
      var m = String(r.item || '').match(/(\d+)\s*\/\s*10/);
      var n = m ? parseInt(m[1], 10) : 0;
      jegi(ctx, rx, ry, 24, n, i === 0);
      textC(ctx, String(r.item || ''), rx, ry + 34, '10px sans-serif', i === 0 ? C_MD : C_DIM);
    }
    shoe(ctx, 150, 1, false, '');
    textC(ctx, '끝낸 10번 차기만 기록합니다', 226, 224, '11px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
