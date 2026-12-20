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
  if (key === 'GlobalHook') return false; // host prefix: ignore, never ledger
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

// Karuta scattered on tatami: taking cards lie at varied angles on the mat,
// the chosen card lifts large; in play the reading card sits centre with its
// motif while four candidates scatter below, the cursor card glowing; taken
// cards pile up as a stack (v1.1.0). Mechanism, phrases, storage key
// unchanged from v1.0.0; this agent wires no error codes.
var PHRASES = [
  '春の朝 まどをあけると さくら舞う', '夏の夜 せみの声きく 庭の隅',
  '秋の風 きんもくせいが 香る道', '冬の朝 ゆげのたつお茶 手を温める',
  '雨あがり 水たまりには 空うつる', '夕焼けに 帰り道ゆく 自転車',
  '朝ごはん 湯気のごはんに 卵焼き', '昼下がり 猫はひなたで 丸くなる',
  '夕方の 台所からは カレーの香り', '星空に 流れ星ひとつ 願い込む',
  '春の川 桜の花びら 流れてく', '夏祭り 提灯ゆれる 夜店の灯',
  '秋の山 栗ひろいする 子どもたち', '雪の朝 足あとつづく 白い道',
  '風の強い日 洗濯物が 踊ってる', '本を読む 窓辺の椅子で 午後の光',
  '散歩道 犬としっぽを ふりながら', 'お月さま 雲の合間から 顔を出す',
  '朝の駅 電車のドアが 閉まる音', '夜の海 波の音だけ 聞こえてる'
];
// deterministic scatter: x, y, angle(deg) for the 20 taking cards
var SCATTER = [
  [38, 40, -14], [96, 30, 9], [152, 44, -6], [310, 34, 12], [368, 44, -10], [418, 36, 7],
  [34, 104, 11], [88, 150, -9], [40, 196, 6], [412, 102, -12], [366, 152, 8], [416, 198, -7],
  [96, 204, 13], [152, 210, -8], [310, 208, 10], [362, 206, -13], [120, 92, 16], [332, 92, -16],
  [180, 26, 5], [262, 24, -5]
];
function tatami(ctx) {
  // mat field with woven border strips and seams
  rr(ctx, 4, 4, 444, 220, 6); ctx.fillStyle = C_FILL; ctx.fill();
  ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 2.4; ctx.stroke();
  rr(ctx, 14, 14, 424, 200, 4); ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 1.4; ctx.stroke();
  line(ctx, 152, 4, 152, 224, 1.6, 'rgba(64,255,94,0.35)');
  line(ctx, 300, 4, 300, 224, 1.6, 'rgba(64,255,94,0.35)');
  line(ctx, 4, 114, 448, 114, 1.6, 'rgba(64,255,94,0.35)');
  // weave ticks along the border
  for (var i = 0; i < 22; i++) line(ctx, 16 + i * 20, 4, 16 + i * 20, 12, 1.1, 'rgba(64,255,94,0.4)');
  for (i = 0; i < 22; i++) line(ctx, 16 + i * 20, 216, 16 + i * 20, 224, 1.1, 'rgba(64,255,94,0.4)');
}
function motif(ctx, cx, cy, s, idx, color) {
  var k = idx % 5, i;
  if (k === 0) { // sakura: five petals
    for (i = 0; i < 5; i++) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      arc(ctx, cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.55, s * 0.42, 0, Math.PI * 2, 1.7, color);
    }
    disc(ctx, cx, cy, 2.4, color);
  } else if (k === 1) { // waves
    wave(ctx, cy - s * 0.4, cx - s, cx + s, color, 1.9, s * 0.28);
    wave(ctx, cy + s * 0.15, cx - s, cx + s, color, 1.9, s * 0.28);
    wave(ctx, cy + s * 0.7, cx - s * 0.7, cx + s * 0.7, color, 1.6, s * 0.24);
  } else if (k === 2) { // moon and star
    arc(ctx, cx, cy, s * 0.8, Math.PI * 0.35, Math.PI * 1.65, 2.2, color);
    arc(ctx, cx + s * 0.42, cy, s * 0.66, Math.PI * 0.42, Math.PI * 1.58, 1.7, color);
    disc(ctx, cx + s * 0.75, cy - s * 0.7, 2.4, color);
  } else if (k === 3) { // leaf
    poly(ctx, [[cx - s * 0.8, cy + s * 0.8], [cx - s * 0.7, cy - s * 0.5], [cx + s * 0.8, cy - s * 0.8], [cx + s * 0.6, cy + s * 0.6]], 1.9, color, true);
    line(ctx, cx - s * 0.8, cy + s * 0.8, cx + s * 0.75, cy - s * 0.75, 1.6, color);
  } else { // snow crystal
    for (i = 0; i < 6; i++) {
      var a2 = i * Math.PI / 3;
      line(ctx, cx, cy, cx + Math.cos(a2) * s * 0.85, cy + Math.sin(a2) * s * 0.85, 1.8, color);
      line(ctx, cx + Math.cos(a2) * s * 0.55, cy + Math.sin(a2) * s * 0.55,
        cx + Math.cos(a2 + 0.6) * s * 0.8, cy + Math.sin(a2 + 0.6) * s * 0.8, 1.3, color);
    }
  }
}
function card(ctx, cx, cy, w, h, ang, hot, taken) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(ang * Math.PI / 180);
  if (hot) { rr(ctx, -w / 2 + 5, -h / 2 + 7, w, h, 6); ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fill(); }
  rr(ctx, -w / 2, -h / 2, w, h, 6);
  ctx.fillStyle = hot ? C_FILL2 : (taken ? '#0d3d1c' : C_FILL); ctx.fill();
  ctx.strokeStyle = hot ? C_HI : (taken ? C_MD : 'rgba(64,255,94,0.55)');
  ctx.lineWidth = hot ? 2.8 : 1.7; ctx.stroke();
  rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 4);
  ctx.strokeStyle = hot ? 'rgba(125,255,158,0.7)' : 'rgba(64,255,94,0.35)';
  ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i, st = null;
  try { st = page._load(); } catch (e) {}
  if (kind === 'index') {
    tatami(ctx);
    var taken = {};
    ((st && st.lastTaken) || []).forEach(function (n) { taken[n] = true; });
    var spot = page._spot || 0;
    for (i = 0; i < 20; i++) {
      if (i === spot) continue;
      card(ctx, SCATTER[i][0], SCATTER[i][1], 44, 60, SCATTER[i][2], false, !!taken[i]);
      textC(ctx, String(i + 1), SCATTER[i][0], SCATTER[i][1] + 4, 'bold 13px monospace', taken[i] ? C_HI : C_DIM);
      if (taken[i]) disc(ctx, SCATTER[i][0], SCATTER[i][1] + 16, 3.4, C_MD);
    }
    // chosen card lifted large at centre with its phrase
    card(ctx, 226, 108, 128, 168, -3, true, !!taken[spot]);
    motif(ctx, 226, 62, 22, spot, C_HI);
    var parts = PHRASES[spot].split(' ');
    for (i = 0; i < parts.length; i++)
      textC(ctx, parts[i], 226, 112 + i * 24, 'bold 16px sans-serif', C_HI);
    textC(ctx, (spot + 1) + ' / 20', 226, 184, '11px monospace', C_MD);
    text(ctx, '前回 ' + ((st && st.lastCorrect) || 0) + '枚', 16, 24, '12px sans-serif', C_MD);
    var bt = 'ベスト ' + ((st && st.best) || 0) + '点';
    text(ctx, bt, 436 - textW(bt, 12), 24, '12px sans-serif', C_MD);
  } else if (kind === 'play') {
    tatami(ctx);
    var playing = !!page._playing;
    // reading card centre-top: motif + sound arcs, phrase stays unheard-only
    card(ctx, 226, 46, 168, 72, 0, true, false);
    if (playing) {
      var target = page._order[page._round];
      motif(ctx, 186, 46, 20, target, C_HI);
      for (i = 0; i < 3; i++) arc(ctx, 226, 46, 12 + i * 9, -0.9, 0.9, 2, i === 1 ? C_HI : C_MD);
      text(ctx, '聞いて', 262, 42, 'bold 14px sans-serif', C_HI);
      text(ctx, 'ください', 262, 62, 'bold 14px sans-serif', C_HI);
    } else {
      motif(ctx, 186, 46, 20, 0, C_MD);
      textC(ctx, '取る で開始', 262, 52, 'bold 15px sans-serif', C_HI);
    }
    text(ctx, playing ? ('第' + (page._round + 1) + '首 / 20') : '20首の対戦', 16, 28, 'bold 14px sans-serif', C_MD);
    var sc = 'SCORE ' + (page._score || 0);
    text(ctx, sc, 436 - textW(sc, 13), 28, 'bold 13px monospace', C_MD);
    text(ctx, '取った札 ' + (page._correct || 0) + '枚', 16, 50, '12px sans-serif', C_DIM);
    if (playing && page._cands && page._cands.length === 4) {
      var pos = [[118, 122, -4], [334, 122, 3], [118, 186, 3], [334, 186, -3]];
      for (i = 0; i < 4; i++) {
        var ci = page._cands[i], hot = i === page._cursor;
        card(ctx, pos[i][0], pos[i][1] - (hot ? 5 : 0), 204, 56, pos[i][2], hot, false);
        motif(ctx, pos[i][0] - 82, pos[i][1] - (hot ? 5 : 0), 13, ci, hot ? C_HI : C_DIM);
        var pp = PHRASES[ci].split(' ');
        text(ctx, (ci + 1) + ' ' + pp[0] + ' ' + pp[1], pos[i][0] - 62, pos[i][1] - (hot ? 5 : 0) - 3,
          (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
        text(ctx, pp[2] || '', pos[i][0] - 62, pos[i][1] - (hot ? 5 : 0) + 16,
          (hot ? 'bold 12px' : '11px') + ' sans-serif', hot ? C_HI : C_MD);
      }
    } else {
      for (i = 0; i < 8; i++) {
        var s3 = SCATTER[i * 2];
        card(ctx, s3[0], 150 + (i % 2) * 44, 44, 60, s3[2], false, false);
        motif(ctx, s3[0], 150 + (i % 2) * 44, 13, i * 2, C_DIM);
      }
      textC(ctx, page.data && page.data.target ? String(page.data.target) : '', 226, 218, '13px sans-serif', C_MD);
    }
  } else {
    tatami(ctx);
    var best = (st && st.best) || 0, total = (st && st.takenTotal) || 0, plays = (st && st.plays) || 0;
    // stack of taken cards, height grows with the total taken
    var layers = Math.max(1, Math.min(10, total));
    for (i = 0; i < layers; i++)
      card(ctx, 108 + (i % 3 - 1) * 5, 138 - i * 8, 104, 132, (i % 5 - 2) * 3, i === layers - 1, true);
    motif(ctx, 108, 138 - (layers - 1) * 8 - 24, 20, 2, C_HI);
    textC(ctx, '取札の束', 108, 214, '12px sans-serif', C_MD);
    // three stat cards fanned on the right; label focus lights one
    var stats = [['ベスト', best + '点'], ['取札総数', total + '枚'], ['プレイ', plays + '回']];
    for (i = 0; i < 3; i++) {
      var hot2 = (page._focus || 0) === i;
      card(ctx, 316 + (i - 1) * 7, 58 + i * 62, 216, 52, (i - 1) * 3, hot2, false);
      text(ctx, stats[i][0], 226, 64 + i * 62, '13px sans-serif', hot2 ? C_HI : C_DIM);
      var v = stats[i][1];
      text(ctx, v, 408 - textW(v, 19), 66 + i * 62, 'bold 19px sans-serif', hot2 ? C_HI : C_MD);
    }
    textC(ctx, '前回 ' + ((st && st.lastScore) || 0) + '点・' + ((st && st.lastCorrect) || 0) + '枚（20首中）', 316, 220, '12px sans-serif', C_DIM);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
