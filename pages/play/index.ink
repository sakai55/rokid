<script def>
{
  "title": "투호 던지기",
  "navigationBarTitleText": "투호 던지기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["throwTap", "distTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["던지기", "거리 바꾸기", "겨냥 바꾸기", "음성 안내", "돌아가기"];

// KR21 tuho-game - play: aim with Up/Down, nod or Enter to throw.
// Head yaw from AbsoluteOrientationSensor only nudges the on-screen
// aim hint; selection always works with the buttons too. Aim resets to
// the center after every throw. Scoring is a demo score, not physical
// arrow recognition: a throw scores when the chosen aim matches the
// hidden target zone for that throw.
const KEY = "tuhoGameV1";
const DEF = {"best": 0, "games": []};
const AIMS = ["왼쪽", "가운데", "오른쪽"];
const AIMKEYS = ["L", "C", "R"];
const DISTS = [{"label": "1m", "score": 10}, {"label": "2m", "score": 30}, {"label": "3m", "score": 50}];
const TARGETS = ["C", "L", "R", "C", "R", "L", "R", "C", "L", "C"];
const STATUS = "위아래로 겨냥하고 고개를 끄덕여 던집니다";
const GUIDE = "던지기 판정은 화면 속 시범 점수이고 실제 화살을 인식하지 않습니다";

export default {
  data: { status: '', big: '', aim: '', dist: '', score: '', throws: '', result: '', sensor: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._aim = 1; this._dist = 0; this._n = 0; this._score = 0; this._done = false; this._result = '아직 던지지 않았습니다'; this._yaw = null; this._yaw0 = null; this._zone = 'C'; this._sensorOk = false; this._sensor = null; this._startSensor(); this._recompute(); },
  onShow() { this._focus = 0; this._recompute(); },
  onHide() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var x = q[0], y = q[1], z = q[2], w = q[3]; self._yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)); if (self._yaw0 === null) self._yaw0 = self._yaw; self._zoneTick(); }); s.addEventListener('error', function () {}); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; } },
  _angDiff(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; },
  _zoneTick() { if (this._yaw === null || this._yaw0 === null) return; var dy = this._angDiff(this._yaw, this._yaw0); var z = 'C'; if (dy <= -0.35) z = 'L'; else if (dy >= 0.35) z = 'R'; if (z !== this._zone) { this._zone = z; this._recompute(); } },
  _zoneText() { if (!this._sensorOk) return '감지기 없음 · 버튼으로 겨냥합니다'; return '머리 방향 힌트: ' + (this._zone === 'L' ? '왼쪽' : (this._zone === 'R' ? '오른쪽' : '정면')); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'play', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; d.big = '현재 점수 ' + this._score + '점'; d.aim = '겨냥: ' + AIMS[this._aim] + (this._aim === 1 ? ' · 정면으로 맞췄습니다' : ''); d.dist = '거리: ' + DISTS[this._dist].label + ' · 맞히면 ' + DISTS[this._dist].score + '점'; d.score = '던진 횟수: ' + this._n + ' / 10'; d.throws = this._done ? '게임 종료' : ('다음 던지기: ' + (this._n + 1) + '번째'); d.result = this._result; d.sensor = this._zoneText(); d.guide = GUIDE; d.evt = 'EVT: throw ' + this._n + ' score ' + this._score; this.setData(d); },
  nextTap() { this._aim = (this._aim + 1) % 3; this._recompute(); },
  prevTap() { this._aim = (this._aim + 2) % 3; this._recompute(); },
  distTap() { this._dist = (this._dist + 1) % 3; this._recompute(); },
  throwTap() { if (this._done) { this._aim = 1; this._dist = 0; this._n = 0; this._score = 0; this._done = false; this._hits = []; this._result = '새 게임을 시작합니다'; this._recompute(); return; } var target = TARGETS[this._n]; var hit = (AIMKEYS[this._aim] === target); var gained = hit ? DISTS[this._dist].score : 0; if (!this._hits) this._hits = []; this._hits.push(hit); this._score += gained; var targetText = (target === 'L' ? '왼쪽' : (target === 'R' ? '오른쪽' : '가운데')); this._result = (this._n + 1) + '번째: ' + (hit ? ('맞았습니다! +' + gained + '점') : ('빗나갔습니다 · 목표는 ' + targetText + '였습니다')); this._n += 1; this._aim = 1; if (this._n >= 10) { this._done = true; var st = this._load(); if (!st.games) st.games = []; st.games.push({ score: this._score, at: new Date().toISOString() }); if (this._score > (st.best || 0)) st.best = this._score; this._save(st); this._result += ' · 게임 종료! 최종 ' + this._score + '점'; this._speak('게임 종료! 최종 점수는 ' + this._score + '점입니다'); } else { this._speak(this._result); } this._recompute(); },
  primaryTap() { this.throwTap(); },
  speakTap() { this._speak('겨냥은 ' + AIMS[this._aim] + ', 거리는 ' + DISTS[this._dist].label + ', 현재 점수는 ' + this._score + '점입니다'); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'tuho-game', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix and unknown codes are ignored outright; L.keyOnce ledger dedupes
  // down+up pairs so a long press never executes twice on release.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">투호 던지기</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ result }}</text>
    <text class="foot">{{ evt }} v1.1.0</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:252px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:11px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
