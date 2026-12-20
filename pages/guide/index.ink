<script def>
{
  "title": "Hawker Guide",
  "navigationBarTitleText": "Hawker Guide"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "confirmTap", "groupTap", "speakTap"];
const LABELS = ["Back", "Confirm step", "Next group", "Speak"];

const KEY = "singaporeHawkerGuideV1";
const STALLS = [{"name": "Chicken Rice", "steps": ["Join the chicken rice queue", "Order chicken rice", "Collect the chicken rice plate", "Return the tray"]}, {"name": "Laksa", "steps": ["Join the laksa queue", "Order laksa", "Collect the laksa bowl", "Return the tray"]}, {"name": "Char Kway Teow", "steps": ["Join the char kway teow queue", "Order char kway teow", "Collect the char kway teow plate", "Return the tray"]}, {"name": "Hainanese Curry", "steps": ["Join the curry queue", "Order Hainanese curry", "Collect the curry plate", "Return the tray"]}, {"name": "Satay", "steps": ["Join the satay queue", "Order satay", "Collect the satay sticks", "Return the tray"]}, {"name": "Sugar Cane Juice", "steps": ["Join the juice queue", "Order sugar cane juice", "Collect the sugar cane juice", "Return the tray"]}];
const DEF = {"selected": 0, "group": 0, "checks": {}, "records": []};
const STATUS = "Head direction picks the stall, nod confirms each step - 4 steps per stall";
const GUIDE = "Stalls are in two groups of three - Look left, centre or right to pick a stall in the group - Next group switches groups - This agent claims no live queue time or price";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._group = (typeof st.group === 'number') ? st.group : 0; this._zone = 1; this._sensorOk = false; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._zone = (yaw < -0.35) ? 0 : ((yaw > 0.35) ? 2 : 1); self._recompute(); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _stallIdx() { return this._group * 3 + this._zone; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'guide', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var checks = st.checks || {}; var si = this._stallIdx(); var done = checks[String(si)] || 0; var stall = STALLS[si]; var d = {}; d.status = STATUS + (this._sensorOk ? ' - head direction connected' : ' - head sensor off, buttons pick the stall'); var i; for (i = 0; i < 3; i++) { var gi = this._group * 3 + i; d['r' + i] = ((i === this._zone ? '> ' : '- ') + STALLS[gi].name); } d.r3 = 'Group ' + (this._group + 1) + ' of 2 - Stall: ' + stall.name; d.r4 = 'Steps done: ' + done + ' / 4'; d.r5 = (done < 4) ? ('Next step: ' + stall.steps[done]) : 'All 4 steps done for this stall'; d.big = stall.name + ' - ' + done + '/4'; d.detail = 'Stall information is a built-in example. Check the stall sign on site.'; d.guide = GUIDE; d.evt = 'EVT: ' + stall.name + ' ' + done + '/4'; this.setData(d); },
  confirmTap() { var st = this._load(); if (!st.checks) st.checks = {}; var si = this._stallIdx(); var done = st.checks[String(si)] || 0; if (done >= 4) { this._speak('All 4 steps are done for ' + STALLS[si].name + '.'); this._recompute(); return; } done++; st.checks[String(si)] = done; if (done >= 4) { if (!st.records) st.records = []; st.records.push({ kind: 'Hawker visit done', item: STALLS[si].name, at: new Date().toISOString() }); this._speak(STALLS[si].name + ' is done. All 4 steps confirmed. Visit recorded.'); } else { this._speak(STALLS[si].steps[done - 1] + ' confirmed. Next: ' + STALLS[si].steps[done] + '.'); } st.group = this._group; this._save(st); this._recompute(); },
  groupTap() { this._group = (this._group + 1) % 2; var st = this._load(); st.group = this._group; this._save(st); this._zone = 1; this._speak('Group ' + (this._group + 1) + '.'); this._recompute(); },
  primaryTap() { this.confirmTap(); },
  nextTap() { this._zone = (this._zone + 1) % 3; this._recompute(); },
  prevTap() { this._zone = (this._zone + 2) % 3; this._recompute(); },
  speakTap() { var si = this._stallIdx(); var st = this._load(); var done = (st.checks || {})[String(si)] || 0; this._speak(STALLS[si].name + '. ' + done + ' of 4 steps done.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'singapore-hawker-guide', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">Hawker Guide</text>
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
