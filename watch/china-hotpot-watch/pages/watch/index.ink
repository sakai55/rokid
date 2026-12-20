<script def>
{
  "title": "火锅守候",
  "navigationBarTitleText": "火锅守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap", "nextTap", "speakTap"];
const LABELS = ["返回", "登记计时", "切换锅位", "语音播报"];

const KEY = "chinaHotpotWatchV1";
const SLUG = "china-hotpot-watch";
const POTS = [["毛肚", 15], ["羊肉卷", 30], ["虾滑", 180], ["豆腐", 120], ["金针菇", 60], ["菠菜", 30]];
const DEF = {"timers": {}, "records": []};
const ZONES = ["左", "中", "右"];
const STATUS = "看向锅位，点头登记计时，到时提醒出锅";
const GUIDE = "左转切上一锅，右转切下一锅，须回中再切 · 计时未到时点登记只报剩余时间 · 到时再点登记即出锅记录";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._pot = 0; this._zone = 1; this._armed = true; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'watch', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; this._zone = 1; } else if (this._armed && yaw < -0.35) { this._zone = 0; this._pot = (this._pot + 5) % 6; this._armed = false; } else if (this._armed && yaw > 0.35) { this._zone = 2; this._pot = (this._pot + 1) % 6; this._armed = false; } this._recompute(); },
  _timerState(i) { var st = this._load(); var t = (st.timers || {})[String(i)]; if (!t) return '未登记'; var el = Math.floor((Date.now() - t.startAt) / 1000); if (el >= t.secs) return '到时了'; return '还剩 ' + (t.secs - el) + ' 秒'; },
  _recomputeRaw() { var st = this._load(); var timers = st.timers || {}; var now = Date.now(); var k; for (k in timers) { var t = timers[k]; if (!t.reminded && now - t.startAt >= t.secs * 1000) { t.reminded = true; this._speak(POTS[Number(k)][0] + '可以出锅了。'); } } this._save(st); var d = {}; d.status = STATUS; var i; for (i = 0; i < POTS.length; i++) { d['r' + i] = ((i === this._pot ? '▶ ' : '· ') + POTS[i][0] + ' · ' + this._timerState(i)); } d.big = POTS[this._pot][0] + ' · ' + this._timerState(this._pot); d.detail = '头向区域：' + ZONES[this._zone] + ' · 建议 ' + POTS[this._pot][1] + ' 秒'; d.guide = GUIDE; d.evt = 'EVT: pot ' + this._pot; this.setData(d); },
  primaryTap() { var st = this._load(); if (!st.timers) st.timers = {}; var t = st.timers[String(this._pot)]; if (!t) { st.timers[String(this._pot)] = { dish: POTS[this._pot][0], secs: POTS[this._pot][1], startAt: Date.now(), reminded: false }; this._save(st); this._speak(POTS[this._pot][0] + '开始计时，' + POTS[this._pot][1] + '秒。'); } else if (Date.now() - t.startAt >= t.secs * 1000) { if (!st.records) st.records = []; st.records.push({ kind: '火锅出锅', item: POTS[this._pot][0], at: new Date().toISOString() }); delete st.timers[String(this._pot)]; this._save(st); this._speak(POTS[this._pot][0] + '已出锅，记录好了。'); } else { var left = t.secs - Math.floor((Date.now() - t.startAt) / 1000); this._speak(POTS[this._pot][0] + '还剩' + left + '秒，不记录。'); } this._recompute(); },
  nextTap() { this._pot = (this._pot + 1) % 6; this._recompute(); },
  prevTap() { this._pot = (this._pot + 5) % 6; this._recompute(); },
  speakTap() { this._speak(POTS[this._pot][0] + '，' + this._timerState(this._pot) + '。'); },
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
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook (host
  // prefix before every Simulator action) and unknown codes are ignored.
  // Simulator swipe sends keyup only, real device sends down+up pairs;
  // L.keyOnce ledger dedupes, long-press release never re-executes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">火锅守候</text>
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
