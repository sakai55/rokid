import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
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


// Ddakji: six folded paper tiles on the ground, each a diamond with fold
// lines; the chosen tile lifts along a flipping arc. On the play page the
// thrown tile arcs toward the head zone and flipped tiles pile up (v1.1.0).
// Mechanism, content, storage key and error codes unchanged from v1.0.0.
var NAMES = ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'];
var ZONES = ['왼쪽', '가운데', '오른쪽'];
var SPOTS = [[76, 176], [156, 196], [238, 176], [320, 196], [398, 172], [226, 118]];
function rot(x, y, cx, cy, a) {
  var c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// one folded ddakji: outer diamond, corner folds to the centre, inner diamond
function ddakji(ctx, x, y, s, angle, color, flipped) {
  var corners = [[x, y - s], [x + s * 1.18, y], [x, y + s], [x - s * 1.18, y]];
  var pts = [], i;
  for (i = 0; i < 4; i++) pts.push(rot(corners[i][0], corners[i][1], x, y, angle));
  if (flipped) fillPoly(ctx, pts, C_FILL2);
  poly(ctx, pts, 2.4, color, true);
  // fold lines from each corner toward the centre pocket
  for (i = 0; i < 4; i++) {
    var mx = x + (pts[i][0] - x) * 0.42, my = y + (pts[i][1] - y) * 0.42;
    line(ctx, pts[i][0], pts[i][1], mx, my, 1.4, color);
  }
  var inner = [];
  for (i = 0; i < 4; i++) inner.push([x + (pts[i][0] - x) * 0.46, y + (pts[i][1] - y) * 0.46]);
  poly(ctx, inner, 1.6, color, true);
  // tucked flap triangle on one side
  fillPoly(ctx, [pts[0], inner[0], [x, y]], flipped ? 'rgba(125,255,158,0.35)' : 'rgba(64,255,94,0.16)');
  disc(ctx, x, y, 2.6, color);
}
function ground(ctx) {
  // woven mat in perspective under the tiles
  fillPoly(ctx, [[18, 226], [70, 96], [382, 96], [434, 226]], C_FILL);
  poly(ctx, [[18, 226], [70, 96], [382, 96], [434, 226]], 1.8, 'rgba(64,255,94,0.5)', true);
  var i;
  for (i = 1; i < 5; i++) {
    var t = i / 5, y = 96 + 130 * t;
    line(ctx, 70 - 52 * t, y, 382 + 52 * t, y, 1, i % 2 ? C_FAINT : 'rgba(64,255,94,0.28)');
  }
  for (i = 1; i < 7; i++) {
    var t2 = i / 7;
    line(ctx, 70 + 312 * t2, 96, 18 + 416 * t2, 226, 1, i % 2 ? C_FAINT : 'rgba(64,255,94,0.28)');
  }
  // ground shadow ellipses are drawn as flattened arcs under each tile
}
function shadow(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x - s * 1.25, y);
  ctx.quadraticCurveTo(x, y + s * 0.42, x + s * 1.25, y);
  ctx.quadraticCurveTo(x, y - s * 0.3, x - s * 1.25, y); ctx.stroke();
}
function flipArc(ctx, x, y, s) {
  // dotted trajectory of a tile flipping up and over
  for (var i = 0; i <= 10; i++) {
    var t = i / 10, a = Math.PI * (1 - t);
    disc(ctx, x + Math.cos(a) * s * 1.7, y - Math.sin(a) * s * 1.55, i % 3 === 0 ? 2.6 : 1.7,
         'rgba(125,255,158,' + (0.35 + t * 0.55).toFixed(2) + ')');
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    ground(ctx);
    var idx = page._idx || 0;
    for (i = 0; i < 6; i++) {
      var hot = i === idx, x = SPOTS[i][0], y = SPOTS[i][1];
      shadow(ctx, x, y + (hot ? 30 : 24), hot ? 30 : 23);
      if (hot) {
        flipArc(ctx, x, y - 18, 34);
        ring(ctx, x, y - 16, 40, 1.4, 'rgba(125,255,158,0.5)');
        ddakji(ctx, x, y - 18, 30, -0.5, C_HI, true);
      } else {
        ddakji(ctx, x, y, 23, (i % 3 - 1) * 0.22, C_DIM, false);
      }
      textC(ctx, NAMES[i], x, y + (hot ? 52 : 42), (hot ? 'bold 14px' : '12px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    textC(ctx, NAMES[idx] + ' 딱지', 226, 34, 'bold 17px sans-serif', C_HI);
    text(ctx, '딱지 여섯 장', 10, 26, '12px sans-serif', C_DIM);
  } else if (kind === 'play') {
    ground(ctx);
    var round = page._round || 0, zone = (page._zone === undefined) ? 1 : page._zone;
    // target tile on the mat, thrown tile arcing in from the left hand
    var tx = 146 + zone * 80, ty = 178;
    shadow(ctx, tx, ty + 26, 34);
    ddakji(ctx, tx, ty, 32, 0.12, page._done ? C_MD : C_HI, !!page._done);
    if (!page._done && round < 6) {
      person(ctx, 52, 196, 15, C_MD);
      // throwing arc from hand to target, thrown tile mid-flight, tilted
      for (i = 0; i <= 12; i++) {
        var t = i / 12;
        var ax = 66 + (tx - 66) * t, ay = 158 + (ty - 30 - 158) * t - Math.sin(t * Math.PI) * 74;
        if (i % 2 === 0) disc(ctx, ax, ay, 2, 'rgba(125,255,158,0.6)');
      }
      var mx = 66 + (tx - 66) * 0.55, my = 158 + (ty - 30 - 158) * 0.55 - Math.sin(0.55 * Math.PI) * 74;
      ddakji(ctx, mx, my, 20, -0.9, C_HI, true);
      textC(ctx, NAMES[round] + ' 딱지 치기', 226, 34, 'bold 16px sans-serif', C_HI);
    } else {
      textC(ctx, '끝!', 226, 34, 'bold 18px sans-serif', C_HI);
    }
    // flipped tiles so far along the front edge of the mat; rest as outlines
    for (i = 0; i < 6; i++) {
      var fx = 66 + i * 64, fy = 214;
      ddakji(ctx, fx, fy, 15, i < round ? 0.6 : (i % 3 - 1) * 0.2, i < round ? C_MD : C_DIM, i < round);
    }
    for (i = 0; i < 3; i++) {
      var zx = 146 + i * 80, hot2 = i === zone && !page._done;
      if (hot2) arc(ctx, zx, 140, 17, Math.PI, Math.PI * 2, 2.4, C_HI);
      textC(ctx, ZONES[i], zx, 132, (hot2 ? 'bold 14px' : '12px') + ' sans-serif', hot2 ? C_HI : C_DIM);
    }
    text(ctx, round + ' / 6', 10, 26, 'bold 14px sans-serif', C_MD);
    text(ctx, '맞힌 수 ' + (page._hits || 0), 10, 46, '12px sans-serif', C_DIM);
  } else {
    ground(ctx);
    var recs = recordsOf(page);
    textC(ctx, '뒤집힌 딱지 합계 ' + recs.length + ' 건', 226, 36, 'bold 16px sans-serif', C_HI);
    if (!recs.length) {
      ddakji(ctx, 226, 140, 34, 0.15, 'rgba(125,255,158,0.5)', false);
      textC(ctx, '기록이 아직 없습니다', 226, 204, '13px sans-serif', C_DIM);
    } else {
      var n = Math.min(recs.length, 8);
      for (i = 0; i < n; i++) {
        var x2 = 226 + (i - (n - 1) / 2) * 54, y2 = 138 + (i % 2) * 34;
        shadow(ctx, x2, y2 + 24, 22);
        ddakji(ctx, x2, y2, 21, (i % 2 ? 0.65 : -0.4), i === n - 1 ? C_HI : C_MD, true);
      }
      textC(ctx, '최근: ' + String(recs[recs.length - 1].item || ''), 226, 212, '12px sans-serif', C_MD);
      if (recs.length > 8) textC(ctx, '최근 8건 표시', 226, 66, '12px sans-serif', C_DIM);
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
