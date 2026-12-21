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
  if (key === 'GlobalHook') return false; // host prefix: ignored, never booked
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


// County fair drawn as its ferris wheel (v1.1.0): the hub is a big wheel
// with twenty gondolas, one per game, bulbs around the rim and the chosen
// gondola lit and swinging; games already played ride filled. Each game
// page keeps a small wheel in the corner with its own gondola lit and draws
// that booth's scene (ring-toss pegs, duck pond, pie rhythm, fireworks...)
// with the live round, zone and score woven in. Mechanism, content set,
// storage key, head-direction wiring and error codes unchanged from v1.0.0.
var GAMES = ['Ring Toss', 'Balloon Pop', 'Duck Pond Pick', 'Pie Eating Rhythm', 'Corn Hole Aim', 'Milk Bottle Knock', 'Horseshoe Toss', 'Face Painting Pick', 'Ferris Wheel Order', 'Livestock Weight Guess', 'Pie Contest Quiz', 'Lemonade Price Calc', 'Sack Race Steps', 'Bean Bag Aim', 'Fishing Pond Count', 'Photo Booth Poses', 'Hay Bale Lift', 'Apple Bobbing Timing', 'Fireworks Sequence', 'Fair Food Quiz'];
function clean(s) { return String(s || '').replace(/^[▶·]\s*/, '').replace(/\s+done$/, '').replace(/\s+picked$/, ''); }
function wrapText(ctx, s, cx, y, size, color, maxW, lh, bold) {
  var words = String(s || '').split(' '), lines = [], cur = '', i;
  for (i = 0; i < words.length; i++) {
    var t = cur ? cur + ' ' + words[i] : words[i];
    if (textW(t, size) > maxW && cur) { lines.push(cur); cur = words[i]; } else cur = t;
  }
  if (cur) lines.push(cur);
  if (!lines.length) lines = [''];
  for (i = 0; i < lines.length; i++) textC(ctx, lines[i], cx, y + i * (lh || size + 5), (bold ? 'bold ' : '') + size + 'px sans-serif', color);
  return lines.length;
}
function gondola(ctx, x, y, s, state, swing) {
  // state: 0 unplayed, 1 played, 2 chosen; swing tilts the hanger
  var dx = swing || 0;
  line(ctx, x, y, x + dx, y + 7 * s, 1.6, state === 2 ? C_HI : C_DIM);
  var cx = x + dx, cy = y + 7 * s;
  fillPoly(ctx, [[cx - 9 * s, cy], [cx + 9 * s, cy], [cx + 7 * s, cy + 11 * s], [cx - 7 * s, cy + 11 * s]],
    state === 2 ? 'rgba(125,255,158,0.5)' : (state === 1 ? 'rgba(64,255,94,0.45)' : 'rgba(64,255,94,0.08)'));
  poly(ctx, [[cx - 9 * s, cy], [cx + 9 * s, cy], [cx + 7 * s, cy + 11 * s], [cx - 7 * s, cy + 11 * s]], state === 2 ? 2.2 : 1.4, state === 2 ? C_HI : (state === 1 ? C_MD : C_DIM), true);
  arc(ctx, cx, cy, 9 * s, Math.PI, Math.PI * 2, 1.6, state === 2 ? C_HI : C_DIM);
  if (state === 2) { disc(ctx, cx, cy + 5 * s, 2.6 * s, C_HI); }
}
function wheel(ctx, cx, cy, r, hotIdx, played, mini) {
  var i;
  // A-frame supports and ground
  line(ctx, cx, cy, cx - r * 0.62, cy + r + 26, 3, C_DIM);
  line(ctx, cx, cy, cx + r * 0.62, cy + r + 26, 3, C_DIM);
  line(ctx, cx - r * 0.4, cy + r * 0.72, cx + r * 0.4, cy + r * 0.72, 2, C_FAINT);
  // spokes
  for (i = 0; i < 20; i++) {
    var a = i / 20 * Math.PI * 2 - Math.PI / 2;
    line(ctx, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.1, i === hotIdx ? 'rgba(125,255,158,0.8)' : C_FAINT);
  }
  ring(ctx, cx, cy, r, 2.6, C_MD);
  ring(ctx, cx, cy, r * 0.86, 1.4, C_DIM);
  // rim bulbs
  for (i = 0; i < 40; i++) {
    var b = i / 40 * Math.PI * 2;
    disc(ctx, cx + Math.cos(b) * r * 0.93, cy + Math.sin(b) * r * 0.93, mini ? 1.3 : 2, i % 2 ? C_DIM : 'rgba(125,255,158,0.75)');
  }
  ring(ctx, cx, cy, mini ? 6 : 10, 2.4, C_HI);
  disc(ctx, cx, cy, mini ? 2.5 : 4, C_HI);
  for (i = 0; i < 20; i++) {
    if (i === hotIdx) continue;
    var a2 = i / 20 * Math.PI * 2 - Math.PI / 2;
    gondola(ctx, cx + Math.cos(a2) * r, cy + Math.sin(a2) * r, mini ? 0.55 : 1, played && played[i] ? 1 : 0, 0);
  }
  if (hotIdx >= 0) {
    var ah = hotIdx / 20 * Math.PI * 2 - Math.PI / 2;
    var hx = cx + Math.cos(ah) * r, hy = cy + Math.sin(ah) * r;
    ring(ctx, hx, hy + (mini ? 8 : 14), mini ? 13 : 22, 1.6, 'rgba(125,255,158,0.55)');
    gondola(ctx, hx, hy, mini ? 0.8 : 1.45, 2, mini ? 3 : 6);
  }
}
function playedSet(page) {
  var out = [], recs = recordsOf(page), i, j;
  for (i = 0; i < 20; i++) { out.push(false); for (j = 0; j < recs.length; j++) if (recs[j].item === GAMES[i]) out[i] = true; }
  return out;
}
function zoneGauge(ctx, page, x, y) {
  if (typeof page._zone !== 'number') return;
  arc(ctx, x, y, 30, Math.PI * 1.08, Math.PI * 1.92, 2.2, C_DIM);
  var angs = [Math.PI * 1.22, Math.PI * 1.5, Math.PI * 1.78], i;
  for (i = 0; i < 3; i++) disc(ctx, x + Math.cos(angs[i]) * 30, y + Math.sin(angs[i]) * 30, i === page._zone ? 5 : 3, i === page._zone ? C_HI : C_DIM);
  line(ctx, x, y, x + Math.cos(angs[page._zone]) * 24, y + Math.sin(angs[page._zone]) * 24, 3, C_HI);
  disc(ctx, x, y, 3.5, C_MD);
  textC(ctx, ['LEFT', 'CENTER', 'RIGHT'][page._zone], x, y + 14, 'bold 10px sans-serif', C_MD);
}
function booth(ctx, x, y, w, h) {
  var i, n = Math.floor(w / 30);
  for (i = 0; i < n; i++) {
    var ax = x + i * (w / n);
    fillPoly(ctx, [[ax, y], [ax + w / n, y], [ax + w / n - 4, y + 20], [ax + 4, y + 20]], i % 2 ? C_FILL : C_FILL2);
    poly(ctx, [[ax, y], [ax + w / n, y], [ax + w / n - 4, y + 20], [ax + 4, y + 20]], 1.4, C_DIM, true);
  }
  line(ctx, x + 6, y + 20, x + 6, y + h, 2.6, C_DIM);
  line(ctx, x + w - 6, y + 20, x + w - 6, y + h, 2.6, C_DIM);
  line(ctx, x, y + h, x + w, y + h, 2.2, C_DIM);
}
function duck(ctx, x, y, s, hot, hat) {
  ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = hot ? 'rgba(64,255,94,0.35)' : C_FILL2; ctx.fill();
  ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 2.6 : 2; ctx.stroke();
  ring(ctx, x + 20 * s, y - 14 * s, 10 * s, hot ? 2.6 : 2, hot ? C_HI : C_MD);
  fillPoly(ctx, [[x + 28 * s, y - 14 * s], [x + 42 * s, y - 10 * s], [x + 28 * s, y - 7 * s]], hot ? C_HI : C_MD);
  disc(ctx, x + 23 * s, y - 17 * s, 2 * s, C_HI);
  arc(ctx, x - 4 * s, y - 2 * s, 13 * s, Math.PI * 1.1, Math.PI * 1.9, 2, C_DIM);
  if (hat) { line(ctx, x + 8 * s, y - 24 * s, x + 32 * s, y - 24 * s, 3, C_HI); rr(ctx, x + 13 * s, y - 38 * s, 14 * s, 14 * s, 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke(); }
  wave(ctx, y + 17 * s, x - 34 * s, x + 40 * s, C_DIM, 1.6, 3);
}
function burst(ctx, x, y, r, hot, done) {
  var i, c = hot ? C_HI : (done ? C_MD : C_DIM);
  for (i = 0; i < 10; i++) {
    var a = i / 10 * Math.PI * 2 + 0.3;
    line(ctx, x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, x + Math.cos(a) * r, y + Math.sin(a) * r, hot ? 2.6 : 1.8, c);
    disc(ctx, x + Math.cos(a) * r * 1.12, y + Math.sin(a) * r * 1.12, hot ? 2.6 : 1.8, c);
  }
  disc(ctx, x, y, 3.5, c);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, d = page.data || {};
  if (kind === 'index') {
    var idx = page._idx || 0, played = playedSet(page);
    // string lights to the midway tents
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(238, 26); ctx.quadraticCurveTo(344, 58, 446, 22); ctx.stroke();
    for (i = 0; i <= 10; i++) {
      var t = i / 10, lx = (1 - t) * (1 - t) * 238 + 2 * (1 - t) * t * 344 + t * t * 446;
      var ly = (1 - t) * (1 - t) * 26 + 2 * (1 - t) * t * 58 + t * t * 22;
      disc(ctx, lx, ly + 5, 2.6, i % 2 ? C_HI : C_DIM);
    }
    wheel(ctx, 140, 110, 84, idx, played, false);
    line(ctx, 16, 222, 264, 222, 2, C_DIM);
    // midway tents bottom right
    var tents = [[292, 196, 54], [362, 186, 68]];
    for (i = 0; i < 2; i++) {
      var tx = tents[i][0], ty = tents[i][1], tw = tents[i][2];
      fillPoly(ctx, [[tx - tw / 2, ty + 26], [tx, ty - 22], [tx + tw / 2, ty + 26]], C_FILL);
      poly(ctx, [[tx - tw / 2, ty + 26], [tx, ty - 22], [tx + tw / 2, ty + 26]], 2, C_DIM, true);
      line(ctx, tx, ty - 22, tx, ty - 34, 2, C_DIM);
      fillPoly(ctx, [[tx, ty - 34], [tx + 14, ty - 29], [tx, ty - 24]], C_MD);
      fillPoly(ctx, [[tx - 9, ty + 26], [tx, ty + 2], [tx + 9, ty + 26]], C_FILL2);
    }
    var nameLines = wrapText(ctx, GAMES[idx], 356, 86, 21, C_HI, 176, 25, true);
    var ty = 86 + nameLines * 25;
    textC(ctx, 'game ' + (idx + 1) + ' of 20', 356, ty, '12px sans-serif', C_MD);
    var detLines = wrapText(ctx, d.detail, 356, ty + 18, 11, C_DIM, 180, 14, false);
    var nPlayed = 0; for (i = 0; i < 20; i++) if (played[i]) nPlayed++;
    textC(ctx, 'lit gondolas: ' + nPlayed, 356, ty + 18 + detLines * 14 + 8, 'bold 12px sans-serif', C_MD);
  } else {
    var gi = parseInt(kind.slice(1), 10) - 1;
    wheel(ctx, 64, 62, 46, gi, playedSet(page), true);
    wrapText(ctx, GAMES[gi], 64, 132, 11, C_HI, 118, 14, true);
    zoneGauge(ctx, page, 416, 44);
    var cx = 292; // scene center x (right of mini wheel)
    if (page._done) {
      burst(ctx, 196, 52, 30, true, false); burst(ctx, 392, 46, 24, false, true); burst(ctx, 296, 34, 18, false, true);
      wrapText(ctx, d.big, cx, 116, 26, C_HI, 300, 30, true);
      wrapText(ctx, d.detail, cx, 152, 13, C_MD, 300, 17, false);
    } else if (kind === 'g01' || kind === 'g06' || kind === 'g15') {
      var target = kind === 'g01' ? 6 : (kind === 'g06' ? 5 : 7), count = page._count || 0;
      booth(ctx, 150, 30, 284, 150);
      if (kind === 'g01') { // pegs with tossed rings
        for (i = 0; i < target; i++) {
          var px = 196 + (i % 3) * 96, py = 96 + Math.floor(i / 3) * 62;
          line(ctx, px, py + 26, px, py - 16, 3.4, C_MD);
          disc(ctx, px, py - 19, 3.5, C_HI);
          if (i < count) { ctx.beginPath(); ctx.ellipse(px, py + 14, 26, 9, 0, 0, Math.PI * 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 3.4; ctx.stroke(); }
          else { ctx.beginPath(); ctx.ellipse(px, py + 24, 26, 9, 0, 0, Math.PI * 2); ctx.strokeStyle = C_FAINT; ctx.lineWidth = 2; ctx.stroke(); }
        }
      } else if (kind === 'g06') { // milk bottle pyramid
        var rows = [3, 2], bi = 0;
        for (var r2 = 0; r2 < 2; r2++) for (i = 0; i < rows[r2]; i++) {
          var bx = 226 + i * 66 + r2 * 33, by = 138 - r2 * 62;
          var down = bi < count; bi++;
          ctx.save(); ctx.translate(bx, by); if (down) ctx.rotate(1.35);
          rr(ctx, -13, -30, 26, 52, 6); ctx.fillStyle = down ? 'rgba(64,255,94,0.3)' : C_FILL2; ctx.fill();
          ctx.strokeStyle = down ? C_DIM : C_HI; ctx.lineWidth = 2.4; ctx.stroke();
          rr(ctx, -7, -42, 14, 14, 3); ctx.strokeStyle = down ? C_DIM : C_MD; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.restore();
        }
        line(ctx, 180, 166, 404, 166, 2.4, C_DIM);
      } else { // fishing pond with toy fish
        ctx.beginPath(); ctx.ellipse(cx, 128, 132, 48, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(64,255,94,0.08)'; ctx.fill(); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.4; ctx.stroke();
        wave(ctx, 112, 190, 394, C_DIM, 1.6, 3); wave(ctx, 146, 200, 384, C_FAINT, 1.6, 3);
        for (i = 0; i < target; i++) {
          var fx = 206 + (i % 4) * 58, fy = 108 + Math.floor(i / 4) * 42, caught = i < count;
          ctx.beginPath(); ctx.ellipse(fx, fy, 19, 8, 0, 0, Math.PI * 2);
          ctx.fillStyle = caught ? 'rgba(125,255,158,0.45)' : C_FILL2; ctx.fill();
          ctx.strokeStyle = caught ? C_HI : C_DIM; ctx.lineWidth = 2; ctx.stroke();
          fillPoly(ctx, [[fx - 18, fy], [fx - 30, fy - 8], [fx - 30, fy + 8]], caught ? C_HI : C_DIM);
          disc(ctx, fx + 11, fy - 2, 2, C_HI);
        }
        line(ctx, 404, 44, 356, 96, 2.4, C_MD); line(ctx, 356, 96, 356, 116, 1.4, C_DIM); disc(ctx, 356, 119, 3, C_HI);
      }
      textC(ctx, d.big, cx, 208, 'bold 20px sans-serif', C_HI);
    } else if (kind === 'g02' || kind === 'g05' || kind === 'g07' || kind === 'g14') {
      wrapText(ctx, d.big, cx, 34, 18, C_HI, 300, 22, true);
      for (i = 0; i < 3; i++) {
        var zx = 196 + i * 96, hot = i === page._zone;
        if (kind === 'g02') { // balloons
          ctx.beginPath(); ctx.ellipse(zx, 96, hot ? 30 : 25, hot ? 38 : 32, 0, 0, Math.PI * 2);
          ctx.fillStyle = hot ? 'rgba(125,255,158,0.4)' : C_FILL2; ctx.fill();
          ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = hot ? 3 : 2.2; ctx.stroke();
          arc(ctx, zx - 9, 82, 12, Math.PI * 0.9, Math.PI * 1.5, 2, 'rgba(125,255,158,0.7)');
          fillPoly(ctx, [[zx - 5, 134], [zx + 5, 134], [zx, 142]], hot ? C_HI : C_MD);
          ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(zx, 142); ctx.quadraticCurveTo(zx - 8, 162, zx, 182); ctx.stroke();
        } else if (kind === 'g05' || kind === 'g14') { // angled boards with hole
          fillPoly(ctx, [[zx - 38, 176], [zx + 38, 176], [zx + 26, 92], [zx - 26, 92]], hot ? 'rgba(64,255,94,0.22)' : C_FILL);
          poly(ctx, [[zx - 38, 176], [zx + 38, 176], [zx + 26, 92], [zx - 26, 92]], hot ? 3 : 2.2, hot ? C_HI : C_MD, true);
          ctx.beginPath(); ctx.ellipse(zx, 116, 15, 10, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#000000'; ctx.fill(); ctx.strokeStyle = hot ? C_HI : C_MD; ctx.lineWidth = 2.4; ctx.stroke();
          if (hot) { ctx.beginPath(); ctx.ellipse(zx, 116, 11, 7, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(125,255,158,0.65)'; ctx.fill(); }
          line(ctx, zx - 30, 150, zx + 30, 150, 1.6, C_FAINT);
          if (kind === 'g14') { rr(ctx, zx - 16, 182, 32, 12, 6); ctx.fillStyle = hot ? 'rgba(125,255,158,0.5)' : C_FILL2; ctx.fill(); ctx.strokeStyle = hot ? C_HI : C_DIM; ctx.lineWidth = 1.8; ctx.stroke(); }
        } else { // horseshoe stakes
          line(ctx, zx, 182, zx, 108, 4, hot ? C_HI : C_MD);
          disc(ctx, zx, 104, 4.5, hot ? C_HI : C_MD);
          ctx.beginPath(); ctx.ellipse(zx, 184, 30, 8, 0, 0, Math.PI * 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
          if (hot) arc(ctx, zx, 138, 20, Math.PI * 0.15, Math.PI * 0.85, 5, C_HI);
          else arc(ctx, zx + 34, 176, 14, Math.PI * 0.1, Math.PI * 0.9, 4, C_DIM);
        }
        textC(ctx, ['Left', 'Center', 'Right'][i], zx, 204, (hot ? 'bold ' : '') + '13px sans-serif', hot ? C_HI : C_DIM);
      }
      textC(ctx, 'score ' + (page._score || 0), cx, 222, '12px sans-serif', C_MD);
    } else if (kind === 'g03' || kind === 'g08' || kind === 'g16') {
      var prompt = String(d.detail || '').split(' - turn')[0];
      wrapText(ctx, prompt, cx, 34, 16, C_HI, 300, 20, true);
      if (kind === 'g03') {
        ctx.beginPath(); ctx.ellipse(cx, 140, 140, 44, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(64,255,94,0.07)'; ctx.fill(); ctx.strokeStyle = C_DIM; ctx.lineWidth = 2; ctx.stroke();
      }
      for (i = 0; i < 3; i++) {
        var ox = 196 + i * 96, hot2 = i === (page._sel || 0);
        if (kind === 'g03') duck(ctx, ox - 8, 128, hot2 ? 1.15 : 0.95, hot2, i === 2);
        else if (kind === 'g08') { // painted faces
          ring(ctx, ox, 112, hot2 ? 36 : 30, hot2 ? 3 : 2.2, hot2 ? C_HI : C_MD);
          disc(ctx, ox - 12, 104, 3, C_HI); disc(ctx, ox + 12, 104, 3, C_HI);
          arc(ctx, ox, 118, 16, Math.PI * 0.15, Math.PI * 0.85, 2.4, hot2 ? C_HI : C_MD);
          if (i === 0) { // star on cheek
            poly(ctx, [[ox + 20, 122], [ox + 24, 132], [ox + 34, 132], [ox + 26, 138], [ox + 29, 148], [ox + 20, 142], [ox + 11, 148], [ox + 14, 138], [ox + 6, 132], [ox + 16, 132]], 1.8, C_HI, true);
          } else if (i === 1) { // flower
            for (var p = 0; p < 5; p++) { var pa = p / 5 * Math.PI * 2; ring(ctx, ox - 22 + Math.cos(pa) * 8, 92 + Math.sin(pa) * 8, 6, 1.8, C_MD); }
            disc(ctx, ox - 22, 92, 3.5, C_HI);
          } else { // stripes
            line(ctx, ox - 24, 88, ox + 24, 88, 3, C_MD); line(ctx, ox - 28, 98, ox - 16, 98, 3, C_DIM); line(ctx, ox + 16, 98, ox + 28, 98, 3, C_DIM);
          }
        } else { // photo booth frames with poses
          rr(ctx, ox - 38, 66, 76, 92, 6); ctx.fillStyle = hot2 ? 'rgba(64,255,94,0.18)' : C_FILL; ctx.fill();
          ctx.strokeStyle = hot2 ? C_HI : C_MD; ctx.lineWidth = hot2 ? 3 : 2.2; ctx.stroke();
          person(ctx, ox, 140, 17, hot2 ? C_HI : C_MD);
          if (i === 0) { line(ctx, ox - 18, 96, ox + 18, 96, 3.4, C_HI); rr(ctx, ox - 11, 80, 22, 16, 3); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2; ctx.stroke(); }
          else if (i === 1) { line(ctx, ox - 26, 104, ox - 10, 118, 3, hot2 ? C_HI : C_MD); line(ctx, ox + 26, 104, ox + 10, 118, 3, hot2 ? C_HI : C_MD); }
        }
        wrapText(ctx, clean(d['r' + i]), ox, 196, 12, hot2 ? C_HI : C_DIM, 92, 14, hot2);
      }
    } else if (kind === 'g04' || kind === 'g18') {
      if (kind === 'g04') { // pie with slices eaten per step
        ctx.beginPath(); ctx.ellipse(cx, 92, 92, 40, 0, 0, Math.PI * 2);
        ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, 92, 74, 30, 0, 0, Math.PI * 2); ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
        for (i = 0; i < 8; i++) {
          var a3 = i / 8 * Math.PI * 2;
          line(ctx, cx, 92, cx + Math.cos(a3) * 74, 92 + Math.sin(a3) * 30, 1.6, i < (page._step || 0) ? C_FAINT : C_DIM);
          if (i < (page._step || 0)) disc(ctx, cx + Math.cos(a3 + 0.39) * 44, 92 + Math.sin(a3 + 0.39) * 18, 5, 'rgba(64,255,94,0.5)');
        }
        for (i = 0; i < 12; i++) { var a4 = i / 12 * Math.PI * 2; disc(ctx, cx + Math.cos(a4) * 92, 92 + Math.sin(a4) * 40, 4, C_DIM); }
      } else { // apple bobbing tub
        fillPoly(ctx, [[cx - 104, 66], [cx + 104, 66], [cx + 84, 150], [cx - 84, 150]], C_FILL);
        poly(ctx, [[cx - 104, 66], [cx + 104, 66], [cx + 84, 150], [cx - 84, 150]], 2.6, C_MD, true);
        ctx.beginPath(); ctx.ellipse(cx, 66, 104, 16, 0, 0, Math.PI * 2); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
        wave(ctx, 66, cx - 92, cx + 92, C_DIM, 1.8, 3);
        for (i = 0; i < 5; i++) {
          var apx = cx - 66 + i * 33, apy = 62 + (i % 2) * 7;
          ring(ctx, apx, apy, 13, 2.4, i === (page._step || 0) % 5 ? C_HI : C_MD);
          line(ctx, apx, apy - 13, apx + 4, apy - 21, 2.2, C_MD);
          ctx.beginPath(); ctx.ellipse(apx + 10, apy - 19, 7, 3.4, -0.5, 0, Math.PI * 2); ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6; ctx.stroke();
        }
        person(ctx, cx, 52, 15, C_MD);
      }
      for (i = 0; i < 8; i++) {
        var sx2 = 172 + i * 34, hot3 = i === (page._step || 0), done3 = i < (page._step || 0);
        ring(ctx, sx2, 186, hot3 ? 15 : 12, hot3 ? 2.8 : 2, hot3 ? C_HI : (done3 ? C_MD : C_DIM));
        if (done3) poly(ctx, [[sx2 - 5, 186], [sx2 - 1, 191], [sx2 + 6, 180]], 2.2, C_HI);
        else textC(ctx, String(i + 1), sx2, 190, '11px sans-serif', hot3 ? C_HI : C_DIM);
        textC(ctx, clean(d['r' + i]).split(' ')[0], sx2, 214, '10px sans-serif', hot3 ? C_HI : C_DIM);
      }
      textC(ctx, d.big, cx, 168, 'bold 15px sans-serif', C_MD);
    } else if (kind === 'g09') {
      textC(ctx, d.big + ' - tallest first', cx, 34, 'bold 16px sans-serif', C_HI);
      var heights = [150, 126, 112, 100];
      for (i = 0; i < 4; i++) {
        var gx = 188 + i * 72, hot4 = i === (page._sel || 0), picked = String(d['r' + i] || '').indexOf('picked') >= 0;
        line(ctx, gx, 196, gx, 196 - heights[i] + 26, 2.4, C_DIM);
        gondola(ctx, gx, 196 - heights[i], hot4 ? 1.7 : 1.35, picked ? 1 : (hot4 ? 2 : 0), hot4 ? 5 : 0);
        textC(ctx, clean(d['r' + i]).split(' - ')[0], gx, 214, '11px sans-serif', hot4 ? C_HI : C_DIM);
        textC(ctx, clean(d['r' + i]).split(' - ')[1] || '', gx, 226, '10px sans-serif', C_DIM);
      }
      line(ctx, 150, 198, 434, 198, 2, C_DIM);
    } else if (kind === 'g13') {
      var hops = page._count || 0;
      line(ctx, 156, 150, 436, 150, 2.6, C_MD); line(ctx, 156, 196, 436, 196, 2.6, C_MD);
      for (i = 0; i <= 20; i++) {
        var hx2 = 162 + i * 13.2;
        line(ctx, hx2, 150, hx2, 196, 1.2, i <= hops ? 'rgba(125,255,158,0.6)' : C_FAINT);
        if (i > 0 && i <= hops) disc(ctx, hx2 - 6, 173, 3, C_HI);
      }
      // finish flags
      line(ctx, 436, 196, 436, 108, 3, C_HI);
      for (i = 0; i < 3; i++) for (var j2 = 0; j2 < 3; j2++)
        if ((i + j2) % 2 === 0) { ctx.fillStyle = C_MD; ctx.fillRect(436 - 27 + j2 * 9, 108 + i * 9, 9, 9); }
      var racerX = 162 + hops * 13.2;
      fillPoly(ctx, [[racerX - 13, 196], [racerX + 13, 196], [racerX + 9, 158], [racerX - 9, 158]], 'rgba(64,255,94,0.35)');
      poly(ctx, [[racerX - 13, 196], [racerX + 13, 196], [racerX + 9, 158], [racerX - 9, 158]], 2.4, C_HI, true);
      ring(ctx, racerX, 146, 10, 2.6, C_HI);
      line(ctx, racerX - 9, 162, racerX - 22, 146, 2.6, C_MD); line(ctx, racerX + 9, 162, racerX + 22, 146, 2.6, C_MD);
      textC(ctx, d.big, cx, 76, 'bold 24px sans-serif', C_HI);
      textC(ctx, (hops * 3) + ' of 60 feet', cx, 100, '13px sans-serif', C_MD);
    } else if (kind === 'g17') {
      textC(ctx, d.big, cx, 36, 'bold 18px sans-serif', C_HI);
      for (var s2 = 0; s2 < 3; s2++) {
        var bx2 = 204 + s2 * 92, hot5 = s2 === (page._set || 0);
        var lifted = s2 < (page._set || 0) ? 4 : (hot5 ? (page._rep || 0) : 0);
        for (i = 0; i < 4; i++) {
          var by2 = 182 - i * 30, up = i < lifted;
          rr(ctx, bx2 - 34, by2 - 26, 68, 26, 12);
          ctx.fillStyle = up ? 'rgba(125,255,158,0.4)' : C_FILL2; ctx.fill();
          ctx.strokeStyle = hot5 && i === lifted ? C_HI : C_MD; ctx.lineWidth = hot5 && i === lifted ? 2.8 : 2; ctx.stroke();
          arc(ctx, bx2 - 16, by2 - 13, 9, 0, Math.PI * 2, 1.4, C_DIM);
          arc(ctx, bx2 + 14, by2 - 13, 7, 0, Math.PI * 2, 1.4, C_DIM);
        }
        textC(ctx, 'Set ' + (s2 + 1), bx2, 204, (hot5 ? 'bold ' : '') + '12px sans-serif', hot5 ? C_HI : C_DIM);
      }
      line(ctx, 150, 190, 434, 190, 2, C_DIM);
    } else if (kind === 'g19') {
      wrapText(ctx, d.big, cx, 34, 18, C_HI, 300, 22, true);
      for (i = 0; i < 4; i++) {
        var fx2 = 196 + i * 68, hot6 = i === (page._step || 0), done6 = i < (page._step || 0);
        burst(ctx, fx2, 108, hot6 ? 34 : 26, hot6, done6);
        line(ctx, fx2, 196, fx2, 140, 1.6, C_FAINT);
        textC(ctx, clean(d['r' + i]).replace(/^\d+\.\s*/, ''), fx2, 214, '11px sans-serif', hot6 ? C_HI : C_DIM);
      }
      textC(ctx, 'score ' + (page._score || 0), cx, 226, '12px sans-serif', C_MD);
    } else { // quiz g10 g11 g12 g20
      var q = String(d.detail || '').split(' - turn')[0];
      if (kind === 'g10') { // livestock silhouettes
        var pig = function (x, y, s, c) {
          ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.stroke();
          ring(ctx, x + 30 * s, y - 4 * s, 11 * s, 2.2, c); ring(ctx, x + 40 * s, y - 2 * s, 5 * s, 2, c);
          line(ctx, x - 18 * s, y + 16 * s, x - 18 * s, y + 28 * s, 3, c); line(ctx, x + 16 * s, y + 16 * s, x + 16 * s, y + 28 * s, 3, c);
          arc(ctx, x - 32 * s, y - 8 * s, 7 * s, 0, Math.PI * 1.6, 2, c);
        };
        pig(216, 84, 0.9, C_MD); pig(300, 76, 1.15, C_HI); pig(388, 88, 0.75, C_DIM);
        line(ctx, 156, 122, 428, 122, 2, C_DIM);
        for (i = 0; i < 7; i++) line(ctx, 164 + i * 42, 122, 164 + i * 42, 104, 2, C_FAINT);
        line(ctx, 156, 106, 428, 106, 1.6, C_FAINT);
      } else if (kind === 'g11') { // contest pie with ribbon
        ctx.beginPath(); ctx.ellipse(cx, 88, 88, 38, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.6; ctx.stroke();
        for (i = -2; i <= 2; i++) { line(ctx, cx + i * 28 - 30, 66, cx + i * 28 + 30, 110, 2, C_DIM); line(ctx, cx + i * 28 + 30, 66, cx + i * 28 - 30, 110, 2, C_FAINT); }
        ring(ctx, cx + 92, 52, 15, 2.6, C_HI); disc(ctx, cx + 92, 52, 5, C_HI);
        poly(ctx, [[cx + 84, 64], [cx + 76, 92], [cx + 92, 82], [cx + 104, 94], [cx + 100, 64]], 2.2, C_MD);
      } else if (kind === 'g12') { // lemonade pitcher and glass
        fillPoly(ctx, [[cx - 92, 44], [cx - 28, 44], [cx - 36, 124], [cx - 84, 124]], C_FILL2);
        poly(ctx, [[cx - 92, 44], [cx - 28, 44], [cx - 36, 124], [cx - 84, 124]], 2.6, C_HI, true);
        wave(ctx, 66, cx - 86, cx - 34, C_MD, 2, 3);
        arc(ctx, cx - 96, 84, 18, Math.PI * 0.5, Math.PI * 1.5, 3, C_MD);
        ring(ctx, cx - 60, 96, 13, 2.2, C_MD); line(ctx, cx - 60, 83, cx - 60, 109, 1.6, C_DIM); line(ctx, cx - 73, 96, cx - 47, 96, 1.6, C_DIM);
        fillPoly(ctx, [[cx + 26, 58], [cx + 82, 58], [cx + 74, 124], [cx + 34, 124]], C_FILL2);
        poly(ctx, [[cx + 26, 58], [cx + 82, 58], [cx + 74, 124], [cx + 34, 124]], 2.6, C_HI, true);
        line(ctx, cx + 66, 58, cx + 92, 22, 3.4, C_MD);
        ring(ctx, cx + 30, 54, 11, 2.2, C_MD);
      } else { // g20 fair food: corn dog, cotton candy, pretzel
        line(ctx, 216, 128, 216, 84, 3.4, C_MD);
        ctx.beginPath(); ctx.ellipse(216, 62, 15, 26, 0, 0, Math.PI * 2); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.beginPath();
        for (i = 0; i <= 20; i++) { var tt = i / 20, wx2 = 216 + Math.sin(tt * Math.PI * 5) * 9, wy2 = 42 + tt * 40; if (i === 0) ctx.moveTo(wx2, wy2); else ctx.lineTo(wx2, wy2); }
        ctx.stroke();
        line(ctx, 300, 128, 300, 92, 3, C_MD);
        var puffs = [[0, -34, 24], [-20, -18, 17], [20, -18, 17], [0, -12, 19]];
        for (i = 0; i < 4; i++) { ring(ctx, 300 + puffs[i][0], 92 + puffs[i][1], puffs[i][2], 2, i === 0 ? C_HI : C_MD); }
        ring(ctx, 384, 82, 26, 5, C_MD);
        arc(ctx, 384, 96, 17, Math.PI * 0.1, Math.PI * 0.9, 5, C_HI);
        line(ctx, 368, 66, 400, 98, 4, C_DIM); line(ctx, 400, 66, 368, 98, 4, C_DIM);
      }
      wrapText(ctx, q, cx, 150, 15, C_HI, 300, 19, true);
      for (i = 0; i < 3; i++) {
        var qx = 196 + i * 96, hot7 = i === (page._sel || 0);
        rr(ctx, qx - 44, 176, 88, 34, 8);
        ctx.fillStyle = hot7 ? 'rgba(64,255,94,0.3)' : C_FILL; ctx.fill();
        ctx.strokeStyle = hot7 ? C_HI : C_DIM; ctx.lineWidth = hot7 ? 2.6 : 1.8; ctx.stroke();
        wrapText(ctx, clean(d['r' + i]), qx, 190, 12, hot7 ? C_HI : C_MD, 82, 14, hot7);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
