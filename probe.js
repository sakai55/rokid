// probe.js —— 模拟器盲区探针共用件：按键去重、结果存取、朝向换算、
// 统计、拍照编码、TTS 与绘制原语。站逻辑在 pages/index/index.ink。
import wx from 'wx';
import { ERR, fail, codedError, VERSION } from './err.js';

export var RESULTS_KEY = 'simgap.results.v1';
export var MARKER_KEY = 'simgap.marker.v1';

export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_BG = '#04140a';

// ---- 按键去重（Simulator 兼容；形态同 say-by-looking lib.keyOnce）----
// Simulator 滑动只送 keyup、bindtap 不触发；真机 keydown+keyup 成对。
// keydown 处理并记账，配对 keyup 一律吞掉（不设时间窗，防长按松开
// 被当新确认）；长按重复 keydown 不执行、只刷新账本；账本超 5s 未见
// keyup 视为 keyup 丢失。账本模块级跨页共享。GlobalHook 与 Enter 同账。
var _keyDownAt = {};
export function keyOnce(key, phase) {
  var k = (key === 'GlobalHook') ? 'Enter' : key;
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

// ---- 结果与跨会话标记（wx 存储）----
export function loadResults() {
  try {
    var v = wx.getStorageSync(RESULTS_KEY);
    if (v) {
      var r = (typeof v === 'string') ? JSON.parse(v) : v;
      if (r && r.stations) return r;
    }
  } catch (e) { fail(ERR.LOAD, e); }
  return { v: 1, version: VERSION, at: '', stations: {} };
}
export function saveResults(r) {
  try { wx.setStorageSync(RESULTS_KEY, r); return true; }
  catch (e) { fail(ERR.SAVE, e); return false; }
}
// 每次启动先读后写标记：上次启动时间与启动次数本身就是跨会话实证。
export function touchMarker() {
  var prev = null;
  try {
    var v = wx.getStorageSync(MARKER_KEY);
    if (v) prev = (typeof v === 'string') ? JSON.parse(v) : v;
  } catch (e) {}
  var now = new Date().toISOString();
  var m = {
    v: 1,
    firstTs: (prev && prev.firstTs) || now,
    lastTs: now,
    launches: ((prev && prev.launches) || 0) + 1
  };
  try { wx.setStorageSync(MARKER_KEY, m); } catch (e) { fail(ERR.SAVE, e); }
  return { marker: m, prevLastTs: (prev && prev.lastTs) || '' };
}

// ---- 朝向 ----
export function yawFromQuat(q) {
  if (!q || q.length < 4) return null;
  var x = q[0], y = q[1], z = q[2], w = q[3];
  var yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
  return (yaw * 180 / Math.PI + 360) % 360;
}
export function angDiff(a, b) {
  var d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}
export function cardinal(deg) {
  var names = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];
  return names[Math.round(deg / 45) % 8];
}
// 圆统计：样本角数组 → 圆均值/圆标准差/最大偏离（度）
export function circStats(degs) {
  if (!degs.length) return null;
  var sx = 0, sy = 0, i, r;
  for (i = 0; i < degs.length; i++) {
    r = degs[i] * Math.PI / 180;
    sx += Math.cos(r); sy += Math.sin(r);
  }
  var mean = (Math.atan2(sy / degs.length, sx / degs.length) * 180 / Math.PI + 360) % 360;
  var R = Math.sqrt(sx * sx + sy * sy) / degs.length;
  var sd = R > 0.999999 ? 0 : Math.sqrt(-2 * Math.log(Math.max(R, 1e-9))) * 180 / Math.PI;
  var maxDev = 0;
  for (i = 0; i < degs.length; i++) maxDev = Math.max(maxDev, angDiff(degs[i], mean));
  return { mean: mean, sd: sd, maxDev: maxDev, n: degs.length };
}
export function haversineM(a, b) {
  var R = 6371000, p = Math.PI / 180;
  var dLat = (b.lat - a.lat) * p, dLon = (b.lon - a.lon) * p;
  var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}
export function r1(x) { return Math.round(x * 10) / 10; }
export function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
export function withTimeout(p, ms, code) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var tm = setTimeout(function () {
      if (!done) { done = true; reject(codedError(code || ERR.UNKNOWN, 'timeout ' + ms + 'ms')); }
    }, ms);
    p.then(function (v) { if (!done) { done = true; clearTimeout(tm); resolve(v); } },
           function (e) { if (!done) { done = true; clearTimeout(tm); reject(e); } });
  });
}

// ---- TTS（不设 lang：官方文档明文 lang 不生效）----
export function speak(text) {
  try {
    if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
    speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
    return true;
  } catch (e) { return false; }
}

// ---- 拍照编码（Blob→data URL：arrayBuffer + 分块 btoa）----
export async function blobToDataUrl(blob) {
  try {
    if (!blob || typeof blob.arrayBuffer !== 'function') throw codedError(ERR.ENCODE_TEXT, 'blob.arrayBuffer unavailable');
    var bytes = new Uint8Array(await blob.arrayBuffer());
    var bin = '', CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    return 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin);
  } catch (e) {
    if (e && e.code) throw e;
    throw codedError(ERR.ENCODE_TEXT, String((e && e.message) || e));
  }
}
export function camError(e) {
  var n = (e && e.name) || '';
  if (n === 'NotAllowedError' || n === 'SecurityError') return ERR.CAM_DENIED;
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return ERR.CAM_MISSING;
  if (n === 'NotReadableError') return ERR.CAM_UNREADABLE;
  return ERR.CAM_OPEN;
}

// ---- 绘制原语（单色绿，画布 452x236）----
export function canvas(page, id) {
  try {
    var ctx = wx.createCanvasContext(id);
    if (!ctx) { fail(ERR.RUNTIME_NA, 'canvas context null'); return null; }
    return ctx;
  } catch (e) { fail(ERR.RUNTIME_NA, e); return null; }
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function ring(ctx, cx, cy, r, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
}
export function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}
export function arc(ctx, cx, cy, r, a0, a1, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
}
export function text(ctx, s, x, y, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.fillText(s, x, y);
}
export function textW(s, size) {
  var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  return w;
}
export function textC(ctx, s, cx, y, font, color) {
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  text(ctx, s, cx - textW(s, size) / 2, y, font, color);
}
// 倒计时弧：frac 0..1 剩余比例，画在仪器外圈
export function countdown(ctx, cx, cy, r, frac) {
  if (frac === null || frac === undefined) return;
  arc(ctx, cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, frac)), 3, C_HI);
}
// 十一站进度轨：底部一排站位点，已完成实心、当前大环、未到空心
export function progressRail(ctx, total, cur, doneSet, y) {
  var x0 = 226 - (total - 1) * 17, i, x;
  line(ctx, x0, y, x0 + (total - 1) * 34, y, 1.2, C_FAINT);
  for (i = 0; i < total; i++) {
    x = x0 + i * 34;
    if (doneSet[i]) disc(ctx, x, y, 5, C_MD);
    else ring(ctx, x, y, 5, 1.4, C_DIM);
    if (i === cur) ring(ctx, x, y, 10, 2, C_HI);
    textC(ctx, String(i + 1), x, y + 20, '9px sans-serif', i === cur ? C_HI : C_DIM);
  }
}
