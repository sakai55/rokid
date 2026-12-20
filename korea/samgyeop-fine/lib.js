import wx from 'wx';

// 삼겹살 정밀 굽기 (KR49) 공용 라이브러리.
// 고기 데이터, 시간 공식, 저장, 음성, 오류, 캔버스 그림을 한곳에 둔다.

export var KEY = 'samgyeopFineV1';
export var SLUG = 'samgyeop-fine';
export var VERSION = '1.1.3';

// 고기 7종: 면당 기준 초(보통 두께, 완숙), 모두 굽는 면 수, 레싱 기준 초.
export var MEATS = [
  { id: 'samgyeop', name: '삼겹살', side: 50, sides: 2, rest: 60 },
  { id: 'wooseol', name: '우설', side: 25, sides: 2, rest: 30 },
  { id: 'ansim', name: '안심', side: 70, sides: 2, rest: 120 },
  { id: 'steak', name: '스테이크', side: 90, sides: 2, rest: 180 },
  { id: 'dakdari', name: '닭다리', side: 120, sides: 4, rest: 120 },
  { id: 'sosiji', name: '소시지', side: 40, sides: 4, rest: 30 },
  { id: 'yachae', name: '야채', side: 45, sides: 2, rest: 0 }
];
export var THICKS = [
  { name: '얇음', f: 0.7 },
  { name: '보통', f: 1.0 },
  { name: '두꺼움', f: 1.4 }
];
export var DONES = [
  { name: '반숙', f: 0.8 },
  { name: '완숙', f: 1.0 },
  { name: '바삭', f: 1.25 }
];

export function meatById(id) {
  for (var i = 0; i < MEATS.length; i++) if (MEATS[i].id === id) return MEATS[i];
  return MEATS[0];
}
export function sideSeconds(m, t, d) {
  return Math.max(5, Math.round(m.side * THICKS[t].f * DONES[d].f));
}
export function restSeconds(m, t) {
  return Math.round(m.rest * THICKS[t].f);
}

export function defState() {
  return { sel: 0, selMeat: 'samgyeop', cfg: null, prefs: {}, pieces: [], records: [], served: 0, nextPid: 1, lastError: null };
}

export function load(page) {
  try {
    var v = wx.getStorageSync(KEY);
    if (v) {
      var st = (typeof v === 'string') ? JSON.parse(v) : v;
      if (st && typeof st === 'object') {
        var d = defState();
        for (var k in d) if (st[k] === undefined) st[k] = d[k];
        return st;
      }
    }
  } catch (e) { if (page) fail(page, 'E5002', 'storage read'); }
  return defState();
}

export function save(page, st) {
  try { wx.setStorageSync(KEY, st); } catch (e) { if (page) fail(page, 'E5001', 'storage write'); }
}

export function fail(page, code, orig) {
  try {
    var st = null;
    try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {}
    if (!st) st = defState();
    st.lastError = { code: code, slug: SLUG, version: VERSION, orig: String(orig).slice(0, 60) };
    try { wx.setStorageSync(KEY, st); } catch (e3) {}
  } catch (e) {}
  if (page) page.setData({ evt: code + ' ' + String(orig).slice(0, 40) });
}

export function speak(page, text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
    speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
    return true;
  } catch (e) { fail(page, 'E3005', 'speak'); return false; }
}

export function nav(page, url) {
  try { wx.navigateTo({ url: url }); } catch (e) { fail(page, 'E8001', 'navigate'); }
}
export function back(page) {
  try { wx.navigateBack(); } catch (e) { fail(page, 'E8001', 'back'); }
}

// Temple touchpad keys arrive as event.code on device; preview sends
// event.key. Accept both, code first.
export function keyOf(event) {
  if (!event) return '';
  return event.code || event.key || '';
}

// Studio Simulator measured by key-probe (2026-12-20): every temple
// gesture is preceded by a GlobalHook keydown/keyup pair - swipe =
// GlobalHook pair + Arrow pair, tap = GlobalHook pair + Enter pair,
// double-tap = GlobalHook pair + Backspace pair. GlobalHook is a
// host prefix, NOT a confirm: normalising it to Enter made every
// swipe execute the primary action before the Arrow moved selection.
// It is ignored outright below (no ledger entry), and unknown codes
// are ignored too - nothing falls through to execution. The button
// row is plain non-focusable views (no bindtap). Pages therefore
// handle keydown AND keyup through this gate. The ledger is module-level
// and shared across pages: a keydown is processed and recorded, its
// paired keyup is always swallowed (no time window — a long press held
// past the old 300 ms window used to re-fire on release and skip the
// thickness confirmation, audit 2026-12-20), and a lone keyup
// (simulator) is processed. Long-press auto-repeat keydowns only
// refresh the ledger and never act; a ledger entry older than 5 s with
// no keyup is treated as a lost keyup so the next press still works.
var _keyDownAt = {};
export function keyGate(page, event, phase) {
  var key = keyOf(event);
  if (key === 'GlobalHook') return '';
  if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return '';
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[key];
    _keyDownAt[key] = now;
    if (prev && now - prev < 5000) return '';
    return key;
  }
  if (_keyDownAt[key]) { delete _keyDownAt[key]; return ''; }
  return key;
}

// Flip/rest alerts belong to the agent, not to one page: whichever page
// is in front when a side finishes speaks the call. Hidden pages stop
// their timer (onHide), so exactly one page speaks.
export function speakEvents(page, evs) {
  for (var i = 0; i < evs.length; i++) {
    var p = evs[i].piece, m = meatById(p.meat);
    if (evs[i].type === 'flipdue') speak(page, p.pid + '번 ' + m.name + ' 뒤집으세요.');
    else speak(page, p.pid + '번 ' + m.name + ' 레싱 끝났습니다. 빼세요.');
  }
}
export function startAlerts(page, cb) {
  stopAlerts(page);
  page._alertTimer = setInterval(function () {
    var st = load(page);
    var evs = syncPieces(st, Date.now());
    if (evs.length) { speakEvents(page, evs); save(page, st); }
    if (cb) cb(evs);
  }, 500);
}
export function stopAlerts(page) {
  if (page._alertTimer) { clearInterval(page._alertTimer); page._alertTimer = null; }
}

// 머리 방향 센서: 왼쪽/오른쪽 구역에 닿으면 콜백, 가운데로 돌아오면 다시 무장.
export function attachYaw(page) {
  try {
    if (typeof AbsoluteOrientationSensor === 'undefined') { page._sensorOk = false; fail(page, 'E7001', 'sensor unavailable'); return; }
    var s = new AbsoluteOrientationSensor({ frequency: 30 });
    page._armed = true;
    s.addEventListener('reading', function () {
      var q = s.quaternion; if (!q) return;
      var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2]));
      if (Math.abs(yaw) < 0.15) { page._armed = true; }
      else if (page._armed && yaw < -0.35) { page._armed = false; if (page._yawStep) page._yawStep(-1); }
      else if (page._armed && yaw > 0.35) { page._armed = false; if (page._yawStep) page._yawStep(1); }
    });
    s.addEventListener('error', function () { page._sensorOk = false; fail(page, 'E7001', 'sensor error'); });
    s.start();
    page._sensor = s;
    page._sensorOk = true;
  } catch (e) { page._sensorOk = false; fail(page, 'E7001', 'sensor'); }
}

// ---- 점(고기 한 점) 상태 기계 ----
export function addPiece(st, meatId, thick, done) {
  var m = meatById(meatId);
  var p = {
    pid: st.nextPid, meat: meatId, thick: thick, done: done,
    sideSec: sideSeconds(m, thick, done), sides: m.sides, side: 1,
    phase: 'cook', t0: Date.now(), restSec: restSeconds(m, thick), alerted: false
  };
  st.nextPid++;
  st.pieces.push(p);
  st.cfg = { meat: meatId, thick: thick, done: done };
  return p;
}

// 시간 경과로 단계를 진전시킨다. 새로 뒤집기/레싱 완료가 된 점을 이벤트로 돌려준다.
export function syncPieces(st, now) {
  var events = [];
  for (var i = 0; i < st.pieces.length; i++) {
    var p = st.pieces[i];
    if (p.phase === 'cook' && now - p.t0 >= p.sideSec * 1000) {
      p.phase = 'due';
      if (!p.alerted) { p.alerted = true; events.push({ type: 'flipdue', piece: p }); }
    } else if (p.phase === 'rest' && now - p.t0 >= p.restSec * 1000) {
      p.phase = 'restdue';
      if (!p.alerted) { p.alerted = true; events.push({ type: 'restdone', piece: p }); }
    }
  }
  return events;
}

export function flipPiece(st, p) {
  if (p.side >= p.sides) {
    if (p.restSec > 0) { p.phase = 'rest'; p.t0 = Date.now(); p.alerted = false; return 'rest'; }
    p.phase = 'restdue'; return 'restdue';
  }
  p.side++; p.phase = 'cook'; p.t0 = Date.now(); p.alerted = false;
  return 'cook';
}

export function servePiece(st, p) {
  var m = meatById(p.meat);
  for (var i = 0; i < st.pieces.length; i++) if (st.pieces[i].pid === p.pid) { st.pieces.splice(i, 1); break; }
  st.records.push({ kind: '굽기 완료', item: m.name + ' ' + THICKS[p.thick].name + '·' + DONES[p.done].name + ' ' + p.sides + '면', at: new Date().toISOString() });
  if (st.records.length > 30) st.records = st.records.slice(st.records.length - 30);
  st.served++;
}

// ---- 캔버스 그림 공용 ----
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.22)';
export var C_BG = '#04140a';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export function badge(ctx, x, y, num) {
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(4,20,10,0.9)'; ctx.fill();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C_HI; ctx.font = '11px sans-serif';
  ctx.fillText(String(num), x - (num > 9 ? 6 : 3.2), y + 3.8);
}

export function progArc(ctx, cx, cy, r, frac) {
  if (frac < 0) frac = 0; if (frac > 1) frac = 1;
  ctx.strokeStyle = C_FAINT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = C_HI; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
}

export function sizzle(ctx, cx, cy, r, n) {
  ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6;
  for (var i = 0; i < n; i++) {
    var a = (i / n) * Math.PI * 2 + 0.4;
    var x1 = cx + Math.cos(a) * (r + 3), y1 = cy + Math.sin(a) * (r + 3);
    var x2 = cx + Math.cos(a) * (r + 10), y2 = cy + Math.sin(a) * (r + 10);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
}

// 가운데 정렬 글자: 글자 폭을 어림해 가운데에 놓는다(한글=글자 크기, 그 외=0.55배).
export function textC(ctx, text, cx, y, font, color) {
  ctx.font = font; ctx.fillStyle = color;
  var size = parseInt(font, 10) || 12;
  var w = 0;
  for (var i = 0; i < text.length; i++) {
    var c = text.charCodeAt(i);
    w += (c > 0x1100) ? size : size * 0.55;
  }
  ctx.fillText(text, cx - w / 2, y);
}

// 굽기 자국: 익힘 진행(cook 0..1)에 따라 짧은 대각선 자국이 늘어난다.
function searMarks(ctx, cx, cy, s, cook, n) {
  var cnt = Math.floor(cook * n);
  ctx.strokeStyle = 'rgba(125,255,158,0.85)'; ctx.lineWidth = 1.6;
  for (var i = 0; i < cnt; i++) {
    var ox = cx - s * 0.6 + (i % 3) * s * 0.55;
    var oy = cy - s * 0.35 + Math.floor(i / 3) * s * 0.4;
    ctx.beginPath(); ctx.moveTo(ox - 5, oy + 5); ctx.lineTo(ox + 5, oy - 5); ctx.stroke();
  }
}

// 고기 글리프. id별로 모양과 결이 다르다. cook=익힘 진행 0..1.
export function drawMeat(ctx, id, cx, cy, s, cook) {
  ctx.save();
  if (id === 'samgyeop') {
    // 네모난 판에 지방 줄 세 개가 물결로 흐른다.
    rr(ctx, cx - s, cy - s * 0.55, s * 2, s * 1.1, 7);
    ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.9)'; ctx.lineWidth = 3;
    for (var i = 0; i < 3; i++) {
      var yy = cy - s * 0.3 + i * s * 0.3;
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.85, yy);
      ctx.quadraticCurveTo(cx - s * 0.3, yy - 4, cx, yy);
      ctx.quadraticCurveTo(cx + s * 0.3, yy + 4, cx + s * 0.85, yy);
      ctx.stroke();
    }
    searMarks(ctx, cx, cy, s, cook, 6);
  } else if (id === 'wooseol') {
    // 길쭉한 혀 모양, 가운데 홈과 돌기 점들.
    ctx.beginPath();
    ctx.moveTo(cx - s, cy);
    ctx.quadraticCurveTo(cx - s * 0.7, cy - s * 0.62, cx + s * 0.2, cy - s * 0.55);
    ctx.quadraticCurveTo(cx + s, cy - s * 0.4, cx + s, cy);
    ctx.quadraticCurveTo(cx + s, cy + s * 0.4, cx + s * 0.2, cy + s * 0.55);
    ctx.quadraticCurveTo(cx - s * 0.7, cy + s * 0.62, cx - s, cy);
    ctx.fillStyle = 'rgba(64,255,94,0.18)'; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.8, cy); ctx.lineTo(cx + s * 0.8, cy); ctx.stroke();
    ctx.fillStyle = 'rgba(125,255,158,0.75)';
    var dots = 4 + Math.floor(cook * 6);
    for (var d = 0; d < dots; d++) {
      var dx = cx - s * 0.7 + (d % 5) * s * 0.34;
      var dy = cy - s * 0.3 + Math.floor(d / 5) * s * 0.55;
      ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === 'ansim') {
    // 두툼한 원형 단면, 겉 지방 띠와 안쪽 결.
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.18)'; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.72, -0.6, 1.5); ctx.stroke();
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.18, 0, Math.PI * 2); ctx.stroke();
    searMarks(ctx, cx, cy, s * 0.8, cook, 4);
  } else if (id === 'steak') {
    // 울퉁불퉁한 덩어리에 T자 뼈와 마블링 곡선.
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.95, cy - s * 0.2);
    ctx.quadraticCurveTo(cx - s * 0.8, cy - s * 0.75, cx - s * 0.1, cy - s * 0.68);
    ctx.quadraticCurveTo(cx + s * 0.75, cy - s * 0.8, cx + s * 0.95, cy - s * 0.1);
    ctx.quadraticCurveTo(cx + s * 1.05, cy + s * 0.5, cx + s * 0.4, cy + s * 0.66);
    ctx.quadraticCurveTo(cx - s * 0.5, cy + s * 0.85, cx - s * 0.9, cy + s * 0.45);
    ctx.quadraticCurveTo(cx - s * 1.05, cy + s * 0.1, cx - s * 0.95, cy - s * 0.2);
    ctx.fillStyle = 'rgba(64,255,94,0.18)'; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.95)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - s * 0.28, cy - s * 0.1); ctx.lineTo(cx + s * 0.28, cy - s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.1); ctx.lineTo(cx, cy + s * 0.3); ctx.stroke();
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2;
    var mb = 2 + Math.floor(cook * 3);
    for (var mI = 0; mI < mb; mI++) {
      var mx = cx - s * 0.6 + mI * s * 0.4, my = cy + s * 0.25 - (mI % 2) * s * 0.5;
      ctx.beginPath(); ctx.moveTo(mx - 6, my); ctx.quadraticCurveTo(mx, my - 5, mx + 6, my); ctx.stroke();
    }
  } else if (id === 'dakdari') {
    // 통통한 살집 타원과 끝에 매듭 두 개 달린 뼈.
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.15, s * 0.62, s * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(64,255,94,0.20)'; ctx.fill();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -s * 0.3, s * 0.4, 0.4, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.5, 0.4, 2.4); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.95)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.55); ctx.lineTo(s * 0.55, s * 0.95); ctx.stroke();
    ctx.fillStyle = 'rgba(125,255,158,0.95)';
    ctx.beginPath(); ctx.arc(s * 0.62, s * 1.0, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.42, s * 1.06, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    searMarks(ctx, cx, cy, s * 0.8, cook, 5);
  } else if (id === 'sosiji') {
    // 굵은 호 모양 소시지, 비틀린 매듭과 굽기 띠.
    ctx.strokeStyle = 'rgba(64,255,94,0.30)'; ctx.lineWidth = s * 0.52; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.3, s * 0.78, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.3, s * 0.78 + s * 0.26, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.3, s * 0.78 - s * 0.26, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,158,0.85)'; ctx.lineWidth = 2;
    var bands = 2 + Math.floor(cook * 3);
    for (var b = 0; b < bands; b++) {
      var ba = Math.PI * (1.16 + b * 0.2);
      var bx = cx + Math.cos(ba) * s * 0.78, by = cy + s * 0.3 + Math.sin(ba) * s * 0.78;
      ctx.beginPath(); ctx.moveTo(bx - 3, by - s * 0.22); ctx.lineTo(bx + 3, by + s * 0.22); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  } else {
    // 야채 모둠: 버섯 갓, 피망 삼각, 양파 링이 한 묶음.
    ctx.strokeStyle = C_MD; ctx.lineWidth = 1.7;
    ctx.fillStyle = 'rgba(64,255,94,0.20)';
    ctx.beginPath(); ctx.arc(cx - s * 0.4, cy - s * 0.25, s * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = C_MD;
    rr(ctx, cx - s * 0.52, cy - s * 0.25, s * 0.24, s * 0.42, 3); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.35, cy - s * 0.55); ctx.lineTo(cx + s * 0.85, cy + s * 0.3); ctx.lineTo(cx + s * 0.1, cy + s * 0.3); ctx.closePath();
    ctx.fillStyle = 'rgba(64,255,94,0.16)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + s * 0.05, cy + s * 0.55, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + s * 0.05, cy + s * 0.55, s * 0.17, 0, Math.PI * 2); ctx.stroke();
    searMarks(ctx, cx, cy, s * 0.9, cook, 4);
  }
  ctx.restore();
}

// 면 진행 pip: 전체 면 수 중 끝난 면을 채워 그린다.
export function sidePips(ctx, cx, cy, sides, doneSides) {
  for (var i = 0; i < sides; i++) {
    var x = cx - (sides - 1) * 7 + i * 14;
    ctx.beginPath(); ctx.arc(x, cy, 4, 0, Math.PI * 2);
    if (i < doneSides) { ctx.fillStyle = C_HI; ctx.fill(); }
    else { ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2; ctx.stroke(); }
  }
}

// ---- 전 화면 그림의 공통 주석 ----
// 제목·상태·정보·이벤트는 상자가 아니라 그림 위에 직접 쓴다.
// 버튼 줄(y 304..)만 오버레이로 남는다.
export function chrome(ctx, title, status, info, evt) {
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
  // 제목 옆 삼겹살 줄무늬 표식
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2;
  for (var i = 0; i < 3; i++) {
    var yy = 14 + i * 7;
    ctx.beginPath();
    ctx.moveTo(14, yy);
    ctx.quadraticCurveTo(24, yy - 3, 34, yy);
    ctx.quadraticCurveTo(44, yy + 3, 54, yy);
    ctx.stroke();
  }
  ctx.fillStyle = C_HI; ctx.font = 'bold 17px sans-serif';
  ctx.fillText(title, 64, 27);
  ctx.fillStyle = 'rgba(125,255,158,0.78)'; ctx.font = '11px sans-serif';
  ctx.fillText(status || '', 16, 47);
  if (info) textC(ctx, info, 252, 293, '12px sans-serif', C_MD);
  ctx.fillStyle = 'rgba(64,255,94,0.55)'; ctx.font = '8px monospace';
  ctx.fillText(evt || '', 14, 348);
  ctx.fillText('v' + VERSION, 436, 348);
}

// 시선 원뿔: 왼쪽 아래 눈 점에서 대상까지. 아이콘과 같은 시각 언어.
// strong이면 화살촉까지 그려 「지금 이것」을 가리킨다.
export function sightCone(ctx, tx, ty, r, strong, arrow) {
  var ex = 26, ey = 284;
  var dx = tx - ex, dy = ty - ey;
  var d = Math.sqrt(dx * dx + dy * dy) || 1;
  var ux = dx / d, uy = dy / d;
  var px = -uy, py = ux;
  var spread = Math.min(r * 0.62, d * 0.24);
  var gx = tx - ux * r * 0.45, gy = ty - uy * r * 0.45;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(gx + px * spread, gy + py * spread);
  ctx.lineTo(gx - px * spread, gy - py * spread);
  ctx.closePath();
  ctx.fillStyle = strong ? 'rgba(64,255,94,0.13)' : 'rgba(64,255,94,0.06)';
  ctx.fill();
  ctx.strokeStyle = strong ? C_HI : C_DIM; ctx.lineWidth = strong ? 2 : 1.2;
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(gx + px * spread, gy + py * spread); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(gx - px * spread, gy - py * spread); ctx.stroke();
  if (strong && arrow !== false) {
    var ax = tx - ux * (r + 4), ay = ty - uy * (r + 4);
    ctx.fillStyle = C_HI;
    ctx.beginPath();
    ctx.moveTo(ax + ux * 10, ay + uy * 10);
    ctx.lineTo(ax + px * 6, ay + py * 6);
    ctx.lineTo(ax - px * 6, ay - py * 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2);
  ctx.fillStyle = C_HI; ctx.fill();
  ctx.beginPath(); ctx.arc(ex, ey, 10, 0, Math.PI * 2);
  ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.2; ctx.stroke();
}
