<script def>
{
  "title": "Corn Maze Direction",
  "navigationBarTitleText": "Corn Maze Direction"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "actionTap", "secondTap", "speakTap"];
const LABELS = ["Back", "Confirm dire", "Change direc", "Speak"];


const KEY = "usThanksgivingGamesV1";
const DEF = {"selected": 0, "best": {}, "records": []};
const DIRS = ["Left", "Centre", "Right"];
const TARGETS = [2, 0, 1, 0, 2, 1];
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._round = 0; this._hits = 0; this._sel = 1; this._centred = true; this._done = false; this._sensorOk = false; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); if (Math.abs(yaw) < 0.35) { self._centred = true; } else if (self._centred && yaw < -0.35) { self._sel = 0; self._centred = false; } else if (self._centred && yaw > 0.35) { self._sel = 2; self._centred = false; } self._recompute(); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'g12', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var best = (st.best && st.best['11']) ? st.best['11'] : 0; var d = {}; d.status = 'Turn your head to pick a direction, nod to confirm - 6 rounds'; for (var i = 0; i < 6; i++) d['r' + i] = ''; if (this._done) { d.big = 'Settled: ' + this._hits + ' / 6'; d.r0 = 'Game settled after 6 rounds'; d.r1 = 'Hits: ' + this._hits + ' / 6'; d.r2 = 'Best: ' + best + ' / 6'; d.r3 = 'Back returns to the hub'; } else { d.big = DIRS[TARGETS[this._round]]; d.r0 = 'Round ' + (this._round + 1) + ' / 6'; d.r1 = 'Target direction: ' + DIRS[TARGETS[this._round]]; d.r2 = 'Your direction: ' + DIRS[this._sel]; d.r3 = 'Hits: ' + this._hits; d.r4 = 'Best: ' + best + ' / 6'; d.r5 = this._sensorOk ? 'Head direction connected' : 'Head sensor off - buttons change direction'; } d.detail = this._done ? 'Game settled - record saved' : 'Confirm the target direction with a nod'; d.guide = 'Turn past the centre to change direction - Return to centre before changing again - Buttons also change direction'; d.evt = 'EVT: round ' + (this._round + 1) + '/6 hits ' + this._hits; this.setData(d); },
  _settle() { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: 'Corn Maze Direction settled', item: this._hits + ' / 6 hits', at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.best['11'] || this._hits > st.best['11']) st.best['11'] = this._hits; this._save(st); this._speak('Game settled. ' + this._hits + ' hits out of 6.'); },
  actionTap() { if (this._done) { this._nav('/pages/index/index'); return; } var target = TARGETS[this._round]; if (this._sel === target) { this._hits++; this._speak('Hit! ' + DIRS[target] + '.'); } else { this._speak('Missed. The direction was ' + DIRS[target] + '.'); } this._round++; if (this._round >= TARGETS.length) { this._settle(); } this._recompute(); },
  secondTap() { if (this._done) { this._nav('/pages/index/index'); return; } this._sel = (this._sel + 1) % 3; this._centred = false; this._recompute(); },
  primaryTap() { this.actionTap(); },
  nextTap() { this.secondTap(); },
  prevTap() { this._sel = (this._sel + 2) % 3; this._centred = false; this._recompute(); },
  speakTap() { if (this._done) this._speak('Game settled. ' + this._hits + ' hits out of 6.'); else this._speak('Round ' + (this._round + 1) + '. Target direction: ' + DIRS[TARGETS[this._round]] + '.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'us-thanksgiving-games', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};
</script>

<page>
  <view class="page">
    <text class="band">Corn Maze Direction</text>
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
