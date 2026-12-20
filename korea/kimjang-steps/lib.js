import wx from 'wx';

// 김장 단계 공용 부분: 저장, 음성, 이동, 오류 코드, 배추 단면 그리기.
// 진행은 목록이 아니라 배추의 형태 변화로 보인다: 통배추에서 잎층이
// 펼쳐지고 소금과 양념이 층 사이로 떨어져, 마지막에 말려 항아리에 든다.

export const KEY = 'kimjangStepsV1';
export const VERSION = '1.1.0';
export const STAGES = ['배추 절이기', '양념 만들기', '버무리기', '통에 담기', '숙성 확인', '나눔 기록'];
export const STEPS = [
  ['배추를 반으로 가른다', '소금물에 배추를 담근다', '배추를 뒤집어 골고루 절인다', '절인 배추를 물에 헹군다'],
  ['고춧가루를 준비한다', '마늘과 생강을 다진다', '젓갈과 설탕을 섞는다', '양념 맛을 본다'],
  ['절인 배추에 양념을 바른다', '배추 잎 사이사이 양념을 넣는다', '버무린 배추를 한 번 더 확인한다', '남은 양념을 위에 얹는다'],
  ['통을 깨끗이 씻는다', '버무린 배추를 통에 차곡차곡 담는다', '통 윗면을 평평하게 누른다', '뚜껑을 닫고 날짜를 적는다'],
  ['하루 뒤 거품이 이는지 본다', '이틀 뒤 냄새를 맡아본다', '맛을 보아 익었는지 확인한다', '먹기 좋은 상태인지 적어둔다'],
  ['나눌 이웃을 정한다', '나눌 양을 따로 담는다', '나눔 날짜를 기록한다', '다음 김장 날짜를 정한다']
];
export const INGREDIENT = ['소금', '고춧가루와 마늘', '양념과 젓갈', '항아리', '거품', '나눔 그릇'];
const DEF = { pos: 0, doneCount: 0, records: [] };

export const C_HI = '#7dff9e';
export const C_MD = '#40ff5e';
export const C_DIM = 'rgba(64,255,94,0.62)';
export const C_FAINT = 'rgba(64,255,94,0.30)';
export const C_FILL = '#071f0d';
export const C_FILL2 = '#0d3317';

export function load(page) {
  var v = null;
  try {
    var raw = wx.getStorageSync(KEY);
    if (raw) v = (typeof raw === 'string') ? JSON.parse(raw) : raw;
  } catch (e) { fail(page, 'E5002', 'storage read'); }
  if (v) return v;
  return { pos: DEF.pos, doneCount: DEF.doneCount, records: [] };
}
export function save(page, st) {
  try { wx.setStorageSync(KEY, st); } catch (e) { fail(page, 'E5001', 'storage write'); }
}
export function fail(page, code, orig) {
  try {
    var st = null;
    try {
      var raw = wx.getStorageSync(KEY);
      if (raw) st = (typeof raw === 'string') ? JSON.parse(raw) : raw;
    } catch (e2) {}
    if (!st) st = { pos: 0, doneCount: 0, records: [] };
    st.lastError = { code: code, slug: 'kimjang-steps', version: VERSION, orig: String(orig).slice(0, 60) };
    try { wx.setStorageSync(KEY, st); } catch (e3) {}
  } catch (e) {}
  if (page && page.setData) page.setData({ evt: code });
  if (page) page._err = code;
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

// ---- 그리기 도우미 ----
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}
export function textC(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center';
  ctx.fillText(s, x, y); ctx.textAlign = 'left';
}
export function wrap(s, per) {
  var words = String(s).split(' '), lines = [], cur = '';
  for (var i = 0; i < words.length; i++) {
    var t = cur ? cur + ' ' + words[i] : words[i];
    if (t.length > per && cur) { lines.push(cur); cur = words[i]; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// 잎 한 층: 물결치는 닫힌 곡선. open이 클수록 위쪽이 벌어진다.
function leafLayer(ctx, cx, cy, r, layer, open, color, width) {
  ctx.beginPath();
  var N = 56;
  for (var i = 0; i <= N; i++) {
    var a = (i / N) * Math.PI * 2;
    var wob = Math.sin(a * 7 + layer * 1.7) * r * 0.045 + Math.sin(a * 3 - layer) * r * 0.03;
    var lift = Math.max(0, -Math.sin(a)) * open * r * 0.16;
    var rr2 = r + wob + lift;
    var x = cx + Math.cos(a) * rr2 * 0.92;
    var y = cy + Math.sin(a) * rr2 - lift * 0.55;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

// 항아리 윤곽 (통에 담기 단계부터 배추를 감싼다)
export function drawJar(ctx, cx, cy, w, h, color, width, lid) {
  var pts = [];
  var N = 40;
  for (var i = 0; i <= N; i++) {
    var t = i / N;              // 0 위 -> 1 아래, 오른쪽 면
    var bulge = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72);
    pts.push([cx + (w / 2) * (0.52 + 0.48 * bulge), cy - h / 2 + t * h]);
  }
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.26, cy - h / 2);
  for (var j = 0; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
  for (var k = pts.length - 1; k >= 0; k--) ctx.lineTo(2 * cx - pts[k][0], pts[k][1]);
  ctx.closePath();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  // 입구 테두리
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.30, cy - h / 2);
  ctx.lineTo(cx + w * 0.30, cy - h / 2);
  ctx.lineWidth = width + 1.4; ctx.stroke();
  if (lid) {
    ctx.beginPath();
    ctx.arc(cx, cy - h / 2 - 2, w * 0.30, Math.PI, 0);
    ctx.lineWidth = width; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - h / 2 - w * 0.30 - 4, 4, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
  }
}

// 배추 단면: pos 0..23에 따라 형태가 변한다.
// 여섯 잎층이 여섯 단계이고, 층마다 네 단계만큼 양념 알갱이가 차오른다.
export function drawCabbage(ctx, cx, cy, R, pos, showParticles) {
  var stage = Math.min(5, Math.floor(pos / 4));
  var open = Math.min(1, pos / 14);            // 잎이 벌어지는 정도
  var inJar = stage >= 3 && showParticles;
  if (inJar) drawJar(ctx, cx, cy + R * 0.16, R * 2.24, R * 2.3, C_DIM, 2.2, stage >= 4);
  // 바깥 잎 실루엣 채움
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.02, 0, Math.PI * 2);
  ctx.fillStyle = C_FILL; ctx.fill();
  for (var layer = 5; layer >= 0; layer--) {
    var done = Math.max(0, Math.min(4, pos - layer * 4 + (layer === stage ? 1 : 0)));
    var r = R * (1 - layer * 0.145);
    var isCur = layer === stage;
    var col = isCur ? C_HI : (done >= 4 ? C_MD : (done > 0 ? C_DIM : C_FAINT));
    leafLayer(ctx, cx, cy, r, layer, open * (1 - layer * 0.1), col, isCur ? 3 : 1.7);
    // 잎맥: 중심에서 층으로 뻗는 가는 선
    ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1;
    for (var v = 0; v < 6; v++) {
      var va = v * Math.PI / 3 + layer * 0.35;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(va) * r * 0.55, cy + Math.sin(va) * r * 0.55);
      ctx.lineTo(cx + Math.cos(va) * r * 0.9, cy + Math.sin(va) * r * 0.97);
      ctx.stroke();
    }
    // 층 사이에 차오른 알갱이: 소금은 네모, 양념은 둥근 점, 젓갈은 작은 호
    var grains = done * 13;
    for (var g = 0; g < grains; g++) {
      var seed = layer * 100 + g;
      var ga = rnd(seed) * Math.PI * 2;
      var gr = r * (0.86 + rnd(seed + 50) * 0.16);
      var gx = cx + Math.cos(ga) * gr * 0.92;
      var gy = cy + Math.sin(ga) * gr;
      if (layer === 0) {
        ctx.fillStyle = C_HI; ctx.fillRect(gx - 1.6, gy - 1.6, 3.2, 3.2);
      } else if (layer === 1 || layer === 2) {
        ctx.beginPath(); ctx.arc(gx, gy, 2.4 + rnd(seed + 9) * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = layer === 2 ? C_HI : C_MD; ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(gx, gy, 3.4, ga, ga + 2.2);
        ctx.strokeStyle = C_MD; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
  }
  // 심: 나선
  ctx.beginPath();
  for (var s = 0; s <= 60; s++) {
    var sa = s / 60 * Math.PI * 5;
    var sr = R * 0.16 * (s / 60);
    var sx = cx + Math.cos(sa) * sr, sy = cy + Math.sin(sa) * sr;
    if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.strokeStyle = C_HI; ctx.lineWidth = 2; ctx.stroke();
  // 반으로 가른 자국 (첫 단계)
  if (pos === 0) {
    ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.12); ctx.lineTo(cx, cy + R * 1.12); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (!showParticles) return;
  // 지금 층으로 떨어지는 재료
  var topY = cy - R - 40;
  for (var p = 0; p < 16; p++) {
    var px = cx + (rnd(p * 3 + stage * 40) - 0.5) * R * 1.5;
    var py = topY + rnd(p * 7 + stage * 13) * 40;
    if (stage === 0) { ctx.fillStyle = C_HI; ctx.fillRect(px - 2, py - 2, 4, 4); }
    else if (stage === 1 || stage === 2) {
      ctx.beginPath(); ctx.arc(px, py, 3 + rnd(p) * 2.4, 0, Math.PI * 2);
      ctx.fillStyle = stage === 2 ? C_HI : C_MD; ctx.fill();
    } else if (stage === 4) {
      ctx.beginPath(); ctx.arc(px, py + 26, 2.6 + rnd(p) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = C_HI; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (stage === 5) {
      ctx.beginPath(); ctx.arc(px, py + 14, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = C_MD; ctx.lineWidth = 2; ctx.stroke();
    }
    if (stage <= 2) {
      ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py + 5); ctx.lineTo(px, py + 15); ctx.stroke();
    }
  }
  textC(ctx, INGREDIENT[stage], cx, topY - 8, 'bold 13px sans-serif', C_MD);
}
