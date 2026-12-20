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


// Stove top seen from above (v1.1.0): four burner rings on the hob, each pot
// drawn as its own silhouette (wok, soup pot, steamer tiers, clay pot, milk
// pan, rice cooker); the chosen pot sits large on the front burner with
// steam. Watch page is three burners left/centre/right matching the head
// zones, flame ring and steam density showing the time left; record page is
// the row of pots gone cold after switch-off.
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var POT_SHORT = ['汤锅', '炒锅', '蒸锅', '砂锅', '奶锅', '电饭煲'];
var POT_DISH = ['老火靓汤', '青椒肉丝', '清蒸鲈鱼', '煲仔饭', '热牛奶', '白米饭'];
var POT_MINS = [30, 8, 12, 25, 5, 40];
function potKindByName(name) {
  for (var i = 0; i < POT_SHORT.length; i++) if (String(name || '').indexOf(POT_SHORT[i]) >= 0) return i;
  return 0;
}
function burner(ctx, x, y, r, flame, c) {
  // flame: 0 cold .. 1 full; ring of flame tongues around the burner cap
  ring(ctx, x, y, r, 1.8, 'rgba(64,255,94,0.4)');
  ring(ctx, x, y, r * 0.62, 1.5, 'rgba(64,255,94,0.35)');
  disc(ctx, x, y, r * 0.2, 'rgba(64,255,94,0.5)');
  if (flame > 0) {
    var n = 12, i;
    for (i = 0; i < n; i++) {
      var a = i * Math.PI * 2 / n, len = r * (0.34 + flame * 0.5) * (i % 2 ? 0.75 : 1);
      var bx = x + Math.cos(a) * r * 0.8, by = y + Math.sin(a) * r * 0.8;
      poly(ctx, [[bx - Math.sin(a) * 4, by + Math.cos(a) * 4], [x + Math.cos(a) * (r * 0.8 + len), y + Math.sin(a) * (r * 0.8 + len)], [bx + Math.sin(a) * 4, by - Math.cos(a) * 4]], 1.7, flame > 0.55 ? C_HI : C_MD, true);
    }
  }
}
function pot(ctx, k, x, y, s, c, hot) {
  var i, w = hot ? 2.8 : 2.1;
  if (k === 0) { // soup pot: tall body, two loop handles, lid knob
    poly(ctx, [[x - s * 0.78, y - s * 0.55], [x + s * 0.78, y - s * 0.55], [x + s * 0.68, y + s * 0.8], [x - s * 0.68, y + s * 0.8]], w, c, true);
    arc(ctx, x - s * 0.92, y - s * 0.3, s * 0.24, Math.PI * 0.5, Math.PI * 1.6, w, c);
    arc(ctx, x + s * 0.92, y - s * 0.3, s * 0.24, Math.PI * 1.4, Math.PI * 0.5, w, c);
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.55, s * 0.78, s * 0.2, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    disc(ctx, x, y - s * 0.72, s * 0.13, c);
    wave(ctx, y + s * 0.25, x - s * 0.55, x + s * 0.55, 'rgba(64,255,94,0.5)', 1.5, 3);
  } else if (k === 1) { // wok: wide shallow bowl, long handle, food toss arcs
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.1, s * 1.05, s * 0.42, 0, 0, Math.PI); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.1, s * 1.05, s * 0.24, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x + s * 1.0, y - s * 0.18, x + s * 1.65, y - s * 0.42, 4, c);
    arc(ctx, x - s * 0.4, y - s * 0.55, s * 0.34, Math.PI * 1.05, Math.PI * 1.85, 1.7, c);
    arc(ctx, x + s * 0.25, y - s * 0.62, s * 0.28, Math.PI * 1.1, Math.PI * 1.9, 1.7, c);
    disc(ctx, x - s * 0.55, y - s * 0.78, 2.4, c); disc(ctx, x + s * 0.1, y - s * 0.9, 2.4, c); disc(ctx, x + s * 0.55, y - s * 0.72, 2.4, c);
  } else if (k === 2) { // steamer: three stacked tiers with lid
    for (i = 0; i < 3; i++) {
      var ty = y + s * 0.62 - i * s * 0.42;
      rr(ctx, x - s * 0.82, ty - s * 0.4, s * 1.64, s * 0.4, 4); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
      for (var j = 0; j < 5; j++) line(ctx, x - s * 0.6 + j * s * 0.3, ty - s * 0.3, x - s * 0.6 + j * s * 0.3, ty - s * 0.1, 1.3, 'rgba(64,255,94,0.5)');
    }
    poly(ctx, [[x - s * 0.82, y - s * 1.04], [x, y - s * 1.38], [x + s * 0.82, y - s * 1.04]], w, c);
    disc(ctx, x, y - s * 1.42, s * 0.11, c);
  } else if (k === 3) { // clay pot: round belly, lid, two ear handles
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.12, s * 0.85, s * 0.72, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    arc(ctx, x, y - s * 0.42, s * 0.55, Math.PI, Math.PI * 2, w, c);
    disc(ctx, x, y - s * 1.02, s * 0.14, c);
    arc(ctx, x - s * 0.95, y - s * 0.15, s * 0.2, Math.PI * 0.4, Math.PI * 1.7, w, c);
    arc(ctx, x + s * 0.95, y - s * 0.15, s * 0.2, Math.PI * 1.3, Math.PI * 0.6, w, c);
    arc(ctx, x, y + s * 0.25, s * 0.55, Math.PI * 0.15, Math.PI * 0.85, 1.5, 'rgba(64,255,94,0.5)');
  } else if (k === 4) { // milk pan: small body, long handle, milk surface
    poly(ctx, [[x - s * 0.62, y - s * 0.5], [x + s * 0.62, y - s * 0.5], [x + s * 0.52, y + s * 0.75], [x - s * 0.52, y + s * 0.75]], w, c, true);
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.5, s * 0.62, s * 0.17, 0, 0, Math.PI * 2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    line(ctx, x + s * 0.6, y - s * 0.42, x + s * 1.5, y - s * 0.85, 4, c);
    wave(ctx, y - s * 0.5, x - s * 0.42, x + s * 0.42, 'rgba(125,255,158,0.7)', 1.5, 2.5);
    disc(ctx, x - s * 0.2, y - s * 0.62, 2.2, c); disc(ctx, x + s * 0.25, y - s * 0.58, 1.8, c);
  } else { // rice cooker: rounded box, lid seam, button and lamp
    rr(ctx, x - s * 0.85, y - s * 0.72, s * 1.7, s * 1.5, 12); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
    arc(ctx, x, y - s * 0.72, s * 0.85, Math.PI, Math.PI * 2, w, c);
    line(ctx, x - s * 0.85, y - s * 0.35, x + s * 0.85, y - s * 0.35, 1.6, 'rgba(64,255,94,0.55)');
    ring(ctx, x, y + s * 0.28, s * 0.24, w, c);
    disc(ctx, x - s * 0.5, y + s * 0.28, 3, c);
    line(ctx, x + s * 0.38, y + s * 0.28, x + s * 0.62, y + s * 0.28, 2.4, c);
  }
}
function steamCols(ctx, x, y, n, h, c) {
  for (var i = 0; i < n; i++) steam(ctx, x + (i - (n - 1) / 2) * 17, y, h * (i % 2 ? 0.78 : 1), c, 2);
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null; try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    var sel = page._idx || 0;
    // hob surface with four burners; chosen pot large on the front burner
    rr(ctx, 14, 16, 272, 196, 10); ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    burner(ctx, 76, 66, 34, 0, C_DIM); burner(ctx, 222, 66, 34, 0, C_DIM);
    burner(ctx, 76, 162, 34, 0, C_DIM);
    burner(ctx, 222, 160, 40, 0.85, C_HI);
    pot(ctx, sel, 214, 146, 40, C_HI, true);
    steamCols(ctx, 214, 92, 3, 34, 'rgba(125,255,158,0.75)');
    // the other five pots wait on the side shelf
    textC(ctx, '灶边', 372, 26, '12px sans-serif', C_DIM);
    var shelf = 0;
    for (i = 0; i < 6; i++) {
      if (i === sel) continue;
      var sx = 330 + (shelf % 2) * 84, sy = 62 + Math.floor(shelf / 2) * 62;
      pot(ctx, i, sx, sy, 19, C_DIM, false);
      textC(ctx, POT_SHORT[i], sx, sy + 30, '11px sans-serif', C_MD);
      shelf++;
    }
    textC(ctx, POT_SHORT[sel] + ' · ' + POT_DISH[sel] + ' · ' + POT_MINS[sel] + '分钟', 150, 222, 'bold 14px sans-serif', C_HI);
  } else if (kind === 'watch') {
    var timers = (st && st.timers) || [null, null, null], slot = page._slot != null ? page._slot : 1;
    var zones = ['左', '中', '右'];
    for (i = 0; i < 3; i++) {
      var bx = 78 + i * 148, t = timers[i], cur = i === slot;
      textC(ctx, zones[i] + ' · 槽' + (i + 1), bx, 24, (cur ? 'bold 13px' : '12px') + ' sans-serif', cur ? C_HI : C_DIM);
      if (cur) { rr(ctx, bx - 68, 32, 136, 172, 10); ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 1.8; ctx.stroke(); }
      if (t) {
        var remain = page._remain ? page._remain(t) : 0;
        var frac = t.mins ? Math.max(0, Math.min(1, remain / t.mins)) : 0;
        burner(ctx, bx, 158, 42, remain <= 0 ? 0 : 0.25 + frac * 0.75, C_MD);
        pot(ctx, potKindByName(t.name), bx - 4, 140, 34, cur ? C_HI : C_MD, cur);
        // steam density follows the time left; none once due
        if (remain > 0) steamCols(ctx, bx - 4, 92, 1 + Math.round(frac * 3), 30 + frac * 22, 'rgba(125,255,158,0.8)');
        textC(ctx, remain <= 0 ? '到时了' : ('还剩 ' + remain + ' 分钟'), bx, 196, 'bold 14px sans-serif', remain <= 0 ? C_HI : C_MD);
        textC(ctx, String(t.name || ''), bx, 214, '11px sans-serif', C_DIM);
      } else {
        burner(ctx, bx, 158, 42, 0, C_DIM);
        if (cur) {
          pot(ctx, page._sel || 0, bx - 4, 140, 34, 'rgba(125,255,158,0.55)', false);
          textC(ctx, '待登记', bx, 196, 'bold 14px sans-serif', C_HI);
          textC(ctx, POT_SHORT[page._sel || 0] + ' · ' + POT_MINS[page._sel || 0] + '分钟', bx, 214, '11px sans-serif', C_DIM);
        } else {
          textC(ctx, '空', bx, 196, '13px sans-serif', C_DIM);
        }
      }
    }
  } else {
    var recs = recordsOf(page), last = recs.slice(-6);
    textC(ctx, recs.length ? ('共 ' + recs.length + ' 条关火记录') : '暂无记录', 226, 34, 'bold 16px sans-serif', C_HI);
    // row of pots gone cold, lid on, no flame, one per switch-off
    line(ctx, 14, 168, 438, 168, 2, 'rgba(64,255,94,0.45)');
    for (i = 0; i < 6; i++) {
      var rx = 52 + i * 70, filled = i < last.length;
      burner(ctx, rx, 168, 26, 0, C_DIM);
      if (filled) {
        pot(ctx, potKindByName(last[i].item), rx, 132, 24, C_MD, false);
        ring(ctx, rx + 24, 104, 10, 2, C_HI);
        poly(ctx, [[rx + 18, 104], [rx + 22, 109], [rx + 30, 98]], 2.4, C_HI);
        var nm = String(last[i].item || '').split(' · ')[0];
        textC(ctx, nm, rx, 196, '11px sans-serif', C_MD);
      } else {
        arc(ctx, rx, 150, 20, Math.PI, Math.PI * 2, 1.4, C_FAINT);
      }
    }
    if (!recs.length) textC(ctx, '到时关火后，锅在这里熄火列队', 226, 212, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
