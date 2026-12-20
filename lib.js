import wx from 'wx';
export var VERSION = '1.1.0';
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

// Station platform in cross-section: a tactile-paving band runs across the
// platform, six stations hang as pillar signs, the chosen sign lights and an
// umbrella opens over it; the elevator tower stands on the side the chosen
// station declares (v1.1.0). Mechanism, content, storage key unchanged.
var STN = ['東京駅', '新宿駅', '渋谷駅', '池袋駅', '品川駅', '上野駅'];
var SIDE = ['中央', '左', '右', '左', '右', '中央'];
var HOURS = [6, 4, 4, 5, 6, 5];
var PILLAR_X = [48, 120, 192, 264, 336, 408];
function umbrella(ctx, x, y, s, open, color) {
  var i;
  if (open) {
    // canopy: scalloped half-dome with ribs
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x - s * 0.55, y - s * 0.95, x, y - s * 0.95);
    ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.95, x + s, y);
    for (i = 3; i >= 0; i--) {
      var x1 = x - s + (i + 1) * s * 0.5, x0 = x - s + i * s * 0.5;
      ctx.quadraticCurveTo((x0 + x1) / 2, y - s * 0.22, x0, y);
    }
    ctx.closePath(); ctx.fillStyle = C_FILL2; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.stroke();
    for (i = -2; i <= 2; i++) line(ctx, x, y - s * 0.95, x + i * s * 0.5, y, 1.1, 'rgba(125,255,158,0.55)');
    line(ctx, x, y - s * 0.95, x, y - s * 1.18, 2, color);
    line(ctx, x, y, x, y + s * 1.15, 2.2, color);
    arc(ctx, x + s * 0.16, y + s * 1.15, s * 0.16, Math.PI, Math.PI * 2, 2.2, color);
  } else {
    // furled umbrella: slim teardrop with strap bands
    poly(ctx, [[x, y - s], [x + s * 0.36, y + s * 0.5], [x, y + s * 0.72], [x - s * 0.36, y + s * 0.5]], 2, color, true);
    line(ctx, x, y - s * 0.85, x, y + s * 0.6, 1.2, 'rgba(125,255,158,0.5)');
    line(ctx, x - s * 0.27, y - s * 0.1, x + s * 0.27, y - s * 0.1, 1.2, 'rgba(125,255,158,0.6)');
    line(ctx, x - s * 0.33, y + s * 0.3, x + s * 0.33, y + s * 0.3, 1.2, 'rgba(125,255,158,0.6)');
    line(ctx, x, y + s * 0.72, x, y + s * 1.05, 2.2, color);
    arc(ctx, x + s * 0.14, y + s * 1.05, s * 0.14, Math.PI, Math.PI * 2, 2.2, color);
    line(ctx, x, y - s, x, y - s * 1.22, 2, color);
  }
}
function platform(ctx) {
  var i, j;
  // roof beams slanting over the platform
  for (i = 0; i < 7; i++) line(ctx, i * 76 - 20, 0, i * 76 + 26, 30, 2.4, 'rgba(64,255,94,0.28)');
  line(ctx, 0, 30, 452, 30, 2, 'rgba(64,255,94,0.4)');
  // platform slab and edge warning line
  fillPoly(ctx, [[0, 226], [0, 196], [452, 196], [452, 226]], C_FILL);
  line(ctx, 0, 196, 452, 196, 2.6, 'rgba(125,255,158,0.75)');
  line(ctx, 0, 210, 452, 210, 1.6, 'rgba(64,255,94,0.5)');
  // tactile paving: double row of truncated domes along the platform
  for (i = 0; i < 28; i++) {
    for (j = 0; j < 2; j++) {
      var x = 12 + i * 16, y = 186 + j * 7;
      disc(ctx, x, y, 2.6, 'rgba(125,255,158,0.8)');
      arc(ctx, x, y, 4.2, Math.PI, Math.PI * 2, 1, 'rgba(64,255,94,0.45)');
    }
  }
  // track bed below the edge: sleepers and a rail glint
  for (i = 0; i < 15; i++) line(ctx, 8 + i * 31, 226, 20 + i * 31, 214, 2.4, 'rgba(64,255,94,0.35)');
  line(ctx, 0, 219, 452, 219, 1.4, 'rgba(125,255,158,0.5)');
}
function elevatorTower(ctx, side) {
  var cx = side === '左' ? 84 : (side === '右' ? 368 : 226);
  var x = cx - 30;
  // glass shaft behind the signs, cabin part-way up, arrows both ways
  rr(ctx, x, 44, 60, 140, 5); ctx.fillStyle = 'rgba(10,47,22,0.55)'; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  line(ctx, x + 20, 44, x + 20, 184, 1, 'rgba(64,255,94,0.3)');
  line(ctx, x + 40, 44, x + 40, 184, 1, 'rgba(64,255,94,0.3)');
  rr(ctx, x + 7, 92, 46, 58, 4); ctx.strokeStyle = C_MD; ctx.lineWidth = 2.2; ctx.stroke();
  line(ctx, cx, 92, cx, 150, 1.6, 'rgba(125,255,158,0.7)');
  poly(ctx, [[cx + 16, 66], [cx + 10, 78], [cx + 22, 78]], 2, C_HI, true);   // up arrow
  poly(ctx, [[cx - 16, 168], [cx - 22, 156], [cx - 10, 156]], 2, C_HI, true); // down arrow
  ctx.fillStyle = '#000000'; ctx.fillRect(cx - 42, 26, 84, 18);
  textC(ctx, '昇降機 ' + side, cx, 40, 'bold 13px sans-serif', C_HI);
}
function pillarSigns(ctx, hotIdx) {
  var i;
  for (i = 0; i < 6; i++) {
    var x = PILLAR_X[i], hot = i === hotIdx;
    var c = hot ? C_HI : C_DIM;
    line(ctx, x, 30, x, 196, hot ? 4 : 3, hot ? 'rgba(125,255,158,0.9)' : 'rgba(64,255,94,0.45)');
    // hanging sign board with the station name stacked vertically
    rr(ctx, x - 17, 58, 34, 86, 5);
    ctx.fillStyle = hot ? C_FILL2 : C_FILL; ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = hot ? 2.6 : 1.6; ctx.stroke();
    line(ctx, x - 10, 30, x - 10, 58, 1.4, 'rgba(64,255,94,0.6)');
    line(ctx, x + 10, 30, x + 10, 58, 1.4, 'rgba(64,255,94,0.6)');
    var name = STN[i];
    for (var k = 0; k < name.length; k++) {
      textC(ctx, name[k], x, 84 + k * 24, (hot ? 'bold 19px' : '17px') + ' sans-serif', hot ? C_HI : C_MD);
    }
    // side + hours rivets under the board
    disc(ctx, x, 158, hot ? 5 : 3.5, c);
    textC(ctx, SIDE[i] + '・' + HOURS[i] + 'h', x, 178, (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_DIM);
    if (hot) ring(ctx, x, 101, 52, 1.4, 'rgba(125,255,158,0.4)');
  }
}
function umbrellaStand(ctx, x, y, count, hotCount) {
  var i;
  // stand: two rails and a drip tray, furled umbrellas leaning in slots
  line(ctx, x - 52, y, x + 52, y, 2.6, C_MD);
  line(ctx, x - 52, y - 34, x + 52, y - 34, 1.8, 'rgba(64,255,94,0.6)');
  line(ctx, x - 52, y, x - 52, y - 44, 2.2, C_MD);
  line(ctx, x + 52, y, x + 52, y - 44, 2.2, C_MD);
  poly(ctx, [[x - 56, y + 8], [x + 56, y + 8], [x + 48, y + 16], [x - 48, y + 16]], 1.8, 'rgba(64,255,94,0.7)', true);
  for (i = 0; i < count; i++) {
    var ux = x - 40 + i * (count > 1 ? 80 / (count - 1) : 0);
    var tilt = (i % 3 - 1) * 4;
    umbrella(ctx, ux + tilt, y - 52, 30, false, i < hotCount ? C_HI : C_MD);
  }
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var st = null; try { st = page._load(); } catch (e) {}
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0;
    elevatorTower(ctx, SIDE[idx]);
    platform(ctx);
    pillarSigns(ctx, idx);
    umbrella(ctx, PILLAR_X[idx], 34, 30, true, C_HI);
    // borrowed umbrella marker on the stand at the far end
    var borrowed = !!(st && st.kasa && st.kasa.active);
    umbrella(ctx, 428, 168, 20, borrowed, borrowed ? C_HI : C_DIM);
    text(ctx, '駅ホーム断面', 8, 20, '12px sans-serif', C_DIM);
    text(ctx, borrowed ? '傘：借りています' : '傘：借りていません', 8, 46, '11px sans-serif', borrowed ? C_HI : C_DIM);
    var head = String((page.data && page.data.head) || '');
    if (head) {
      ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(226 - textW(head, 12) / 2 - 8, 208, textW(head, 12) + 16, 18);
      textC(ctx, head, 226, 222, 'bold 12px sans-serif', C_HI);
    }
  } else if (kind === 'kasa') {
    platform(ctx);
    // rain streaks over the platform
    for (i = 0; i < 26; i++) {
      var rx = (i * 67) % 452, ry = (i * 41) % 150;
      line(ctx, rx, ry, rx - 6, ry + 16, 1.2, 'rgba(64,255,94,0.35)');
    }
    var active = !!(st && st.kasa && st.kasa.active);
    var phase = (page.data && page.data.phase) || '';
    if (active) {
      var total = Math.max(1, st.kasa.deadline - st.kasa.borrowedAt);
      var frac = Math.max(0, Math.min(1, (st.kasa.deadline - Date.now()) / total));
      // deadline arc sweeping around the open umbrella
      ring(ctx, 150, 104, 86, 3, C_FAINT);
      arc(ctx, 150, 104, 86, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2, 5, frac > 0 ? C_HI : C_MD);
      for (i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        disc(ctx, 150 + Math.cos(a) * 86, 104 + Math.sin(a) * 86, 2.2, 'rgba(125,255,158,0.6)');
      }
      umbrella(ctx, 150, 92, 62, true, C_HI);
      person(ctx, 150, 196, 15, C_MD);
      umbrellaStand(ctx, 330, 196, 2, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(238, 44, 206, 112);
      textC(ctx, phase, 341, 66, 'bold 19px sans-serif', C_HI);
      textC(ctx, String(st.kasa.station || ''), 341, 94, 'bold 16px sans-serif', C_MD);
      textC(ctx, '返す場所', 341, 124, '12px sans-serif', C_DIM);
      textC(ctx, String(st.kasa.point || ''), 341, 146, '13px sans-serif', C_MD);
    } else {
      umbrellaStand(ctx, 150, 196, 3, 3);
      umbrella(ctx, 150, 92, 62, true, 'rgba(64,255,94,0.55)');
      textC(ctx, phase, 330, 66, 'bold 18px sans-serif', C_HI);
      textC(ctx, String((page.data && page.data.line1) || ''), 330, 100, '13px sans-serif', C_MD);
      textC(ctx, String((page.data && page.data.line2) || ''), 330, 126, '13px sans-serif', C_MD);
      // three step raindrops: register, watch, return
      var steps = ['1 登録', '2 期限守候', '3 返却確認'];
      for (i = 0; i < 3; i++) {
        var dx = 262 + i * 68;
        poly(ctx, [[dx, 148], [dx + 13, 172], [dx, 182], [dx - 13, 172]], 2, i === 0 ? C_HI : C_DIM, true);
        textC(ctx, steps[i], dx, 202, '11px sans-serif', i === 0 ? C_HI : C_DIM);
      }
    }
  } else {
    platform(ctx);
    var trips = (st && st.trips) || [];
    textC(ctx, 'お出かけ ' + trips.length + ' 件', 226, 34, 'bold 17px sans-serif', C_HI);
    textC(ctx, String((page.data && page.data.freq) || ''), 226, 58, '14px sans-serif', C_MD);
    if (!trips.length) {
      umbrellaStand(ctx, 226, 196, 0, 0);
      textC(ctx, 'まだ記録がありません', 226, 120, '14px sans-serif', C_DIM);
      umbrella(ctx, 226, 108, 40, false, C_DIM);
    } else {
      var n = Math.min(trips.length, 8);
      umbrellaStand(ctx, 196, 196, n, n);
      umbrella(ctx, 386, 128, 42, true, C_MD);
      person(ctx, 386, 196, 15, C_MD);
      // hanging tags on the rail: latest trips
      var recent = trips.slice(-5).reverse();
      for (i = 0; i < recent.length; i++) {
        var tx = 226 - (recent.length - 1) * 40 + i * 80;
        line(ctx, tx, 64, tx, 74, 1.4, 'rgba(64,255,94,0.6)');
        rr(ctx, tx - 36, 72, 72, 46, 5); ctx.fillStyle = C_FILL; ctx.fill();
        ctx.strokeStyle = 'rgba(64,255,94,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
        disc(ctx, tx, 82, 2.6, C_MD);
        textC(ctx, String(recent[i].station || ''), tx, 98, '12px sans-serif', C_HI);
        textC(ctx, String(recent[i].date || '').slice(5) + ' ' + String(recent[i].at || ''), tx, 108, '10px sans-serif', C_DIM);
        textC(ctx, String(recent[i].phase || ''), tx, 120, '10px sans-serif', C_MD);
      }
    }
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
