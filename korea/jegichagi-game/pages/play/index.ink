<script def>
{
  "title": "제기차기 게임",
  "navigationBarTitleText": "제기차기 게임"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "backTap", "speakTap"];
const LABELS = ["차기", "다음", "돌아가기", "음성"];

const KEY = "jegichagiGameV1";
const SLUG = "jegichagi-game";
const DIRS = ["왼쪽", "가운데", "오른쪽"];
const SEQ = [0, 2, 1, 0, 1, 2, 0, 1, 2, 1];
const ZONES = ["왼쪽", "가운데", "오른쪽"];
const DEF = {"best": null, "records": []};
const STATUS = "목표 방향에 맞춰 차세요";
const GUIDE = "왼쪽으로 돌리면 앞 방향, 오른쪽으로 돌리면 다음 방향, 가운데로 돌아와야 다시 바꿀 수 있습니다. 한 번 돌릴 때 한 방향만 바뀝니다";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._round = 0; this._hits = 0; this._miss = 0; this._zone = 1; this._sel = 0; this._armed = true; this._done = false; this._results = []; this._target = SEQ[0]; this._startSensor(); this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; this._zone = 1; } else if (this._armed && yaw < -0.35) { this._zone = 0; this._sel = (this._sel + 2) % 3; this._armed = false; } else if (this._armed && yaw > 0.35) { this._zone = 2; this._sel = (this._sel + 1) % 3; this._armed = false; } this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'play', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { this._target = SEQ[Math.min(this._round, 9)]; var d = {}; d.status = STATUS; d.r0 = this._done ? '10번 차기 끝' : ('차례 ' + (this._round + 1) + ' / 10'); d.r1 = '목표 방향: ' + DIRS[SEQ[Math.min(this._round, 9)]]; d.r2 = '고른 방향: ' + DIRS[this._sel]; d.r3 = '머리 방향: ' + ZONES[this._zone] + ' (왼쪽은 앞 방향, 오른쪽은 다음 방향, 가운데로 돌아와야 다시 바꿀 수 있음)'; d.r4 = '성공: ' + this._hits + ' - 놓침: ' + this._miss; d.r5 = '가운데로 돌아와야 다시 바꿀 수 있음'; d.big = this._done ? ('끝 ' + this._hits + '/10') : DIRS[this._sel]; d.detail = this._done ? '10번 차기 끝, 기록에 남겼습니다.' : '목표 방향에 맞춰 끄덕이며 차세요'; d.guide = GUIDE; d.evt = 'EVT: ' + this._round + '/10 성공 ' + this._hits; this.setData(d); },
  primaryTap() { if (this._done) { this._nav('/pages/record/index'); return; } var target = SEQ[this._round]; if (this._sel === target) { this._hits++; this._speak('성공.'); } else { this._miss++; this._speak('놓쳤다, 다음 차례.'); } if (!this._results) this._results = []; this._results.push(this._sel === target); this._round++; if (this._round >= 10) { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: '제기차기 10번', item: '성공 ' + this._hits + '/10', at: new Date().toISOString() }); if (st.best === null || st.best === undefined || this._hits > st.best) st.best = this._hits; this._save(st); this._speak('10번 차기 끝, 성공 ' + this._hits + '.'); } this._recompute(); },
  nextTap() { this._sel = (this._sel + 1) % 3; this._recompute(); },
  prevTap() { this._sel = (this._sel + 2) % 3; this._recompute(); },
  speakTap() { this._speak('목표 방향은 ' + DIRS[SEQ[Math.min(this._round, 9)]] + '입니다.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every temple action and is ignored outright; unknown
  // codes are ignored too. Simulator swipe sends keyup only, real device
  // sends down+up pairs; L.keyOnce ledger dedupes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">제기차기 게임</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ detail }}</text>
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
