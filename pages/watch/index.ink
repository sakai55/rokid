<script def>
{
  "title": "India Curry Watch",
  "navigationBarTitleText": "India Curry Watch"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "backTap", "speakTap"];
const LABELS = ["Start timer", "Next", "Back", "Speak"];

const KEY = "indiaCurryWatchV1";
const SLUG = "india-curry-watch";
const ITEMS = [["Butter Chicken", 1500], ["Palak Paneer", 1200], ["Chana Masala", 1800], ["Rogan Josh", 2100], ["Dal Tadka", 900], ["Biryani", 2400]];
const DEF = {"timers": {}, "records": [], "total": 0};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; var _sel = this._load(); if (typeof _sel.selected === 'number') this._idx = _sel.selected; this._armed = true; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'watch', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._idx = (this._idx + ITEMS.length - 1) % ITEMS.length; this._armed = false; } else if (this._armed && yaw > 0.35) { this._idx = (this._idx + 1) % ITEMS.length; this._armed = false; } this._recompute(); },

  _timerState(i) { var st = this._load(); var t = (st.timers || {})[String(i)]; if (!t) return "Not started"; var el = Math.floor((Date.now() - t.startAt) / 1000); if (el >= t.secs) return "Ready"; return "Left: " + (t.secs - el) + " sec"; },
  _recomputeRaw() { var st = this._load(); var timers = st.timers || {}; var now = Date.now(); var k; for (k in timers) { var t = timers[k]; if (!t.reminded && now - t.startAt >= t.secs * 1000) { t.reminded = true; this._speak(ITEMS[Number(k)][0] + "Ready to check."); } } this._save(st); var d = {}; d.status = "Look at a pot, nod to start its timer, get told when it is ready"; var i; for (i = 0; i < 6; i++) { d['r' + i] = ((i === this._idx ? '> ' : '- ') + ITEMS[i][0] + ' - ' + this._timerState(i)); } d.big = ITEMS[this._idx][0] + ' - ' + this._timerState(this._idx); d.detail = "Suggested cooking seconds are shown per curry"; d.guide = "Turn left for the previous curry, right for the next, back to centre to change again; tapping before time only tells the time left"; d.evt = 'EVT: watch ' + this._idx; this.setData(d); },
  primaryTap() { var st = this._load(); if (!st.timers) st.timers = {}; var t = st.timers[String(this._idx)]; if (!t) { st.timers[String(this._idx)] = { item: ITEMS[this._idx][0], secs: ITEMS[this._idx][1], startAt: Date.now(), reminded: false }; this._save(st); this._speak(ITEMS[this._idx][0] + "Timer started, " + ITEMS[this._idx][1] + " seconds."); } else if (Date.now() - t.startAt >= t.secs * 1000) { if (!st.records) st.records = []; st.records.push({ kind: "Off the fire", item: ITEMS[this._idx][0], at: new Date().toISOString() }); delete st.timers[String(this._idx)]; this._save(st); this._speak(ITEMS[this._idx][0] + "Off the fire, recorded."); } else { var left = t.secs - Math.floor((Date.now() - t.startAt) / 1000); this._speak(ITEMS[this._idx][0] + "Still " + left + " seconds left, not recorded."); } this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % ITEMS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + ITEMS.length - 1) % ITEMS.length; this._recompute(); },
  speakTap() { this._speak(ITEMS[this._idx][0] + ' ' + this._timerState(this._idx)); },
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
  // host prefix sent before every action key: ignored, never executes.
  // L.keyOnce ledger: keydown records, paired keyup swallowed (long press
  // does not re-execute), orphan keyup executes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">India Curry Watch</text>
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
