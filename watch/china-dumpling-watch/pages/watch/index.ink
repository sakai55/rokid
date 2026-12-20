<script def>
{
  "title": "多锅守候",
  "navigationBarTitleText": "多锅守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["startTap", "finishTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["登记计时", "关火出锅", "切换槽位", "报时", "返回"];

const KEY = "chinaDumplingWatchV1";
const POTS = [{"name": "大蒸锅·猪肉白菜饺", "heat": "大火蒸", "mins": 20}, {"name": "中蒸锅·韭菜鸡蛋饺", "heat": "大火蒸", "mins": 15}, {"name": "小蒸锅·虾仁饺", "heat": "中火蒸", "mins": 12}, {"name": "电蒸箱·玉米饺", "heat": "自动档", "mins": 18}, {"name": "竹蒸笼·素三鲜饺", "heat": "大火蒸", "mins": 15}, {"name": "平底锅·煎饺", "heat": "中小火煎", "mins": 10}];
const DEF = {"selected": 0, "timers": [null, null, null], "records": []};
const GUIDE = "看向切换槽位（左/中/右），按键也可切换 · 点头登记或出锅 · 计时是出锅提醒必经步";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._sel = (typeof st.selected === 'number') ? st.selected : 0; this._slot = 1; this._sensorOk = false; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._slot = (yaw < -0.35) ? 0 : ((yaw > 0.35) ? 2 : 1); self._recompute(); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _remain(t) { if (!t) return null; var left = t.mins * 60000 - (Date.now() - t.startedAt); return Math.max(0, Math.ceil(left / 60000)); },
  _slotText(t, i) { if (!t) return '槽' + (i + 1) + ': 空'; var r = this._remain(t); return '槽' + (i + 1) + ': ' + t.name + ' · ' + (r <= 0 ? '到时了' : ('还剩 ' + r + '分钟')); },
  onReady() { this._ready = true; this._draw(); },
  _recompute(a) { this._recomputeRaw(a); this._draw(); },
  _draw() { L.draw(this, 'watch', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var timers = st.timers || [null, null, null]; var t = timers[this._slot]; var d = {}; d.status = '守候 · 当前槽' + (this._slot + 1) + (this._sensorOk ? ' · 头向已接' : ' · 头向未接，按键切换'); var i; for (i = 0; i < 3; i++) { d['r' + i] = ((i === this._slot ? '▶ ' : '· ') + this._slotText(timers[i], i)); } d.big = t ? ((this._remain(t) <= 0) ? (t.name + ' 到时了') : (t.name + ' · 还剩 ' + this._remain(t) + '分钟')) : ('待登记: ' + POTS[this._sel].name); d.detail = '选中锅: ' + POTS[this._sel].name + ' · ' + POTS[this._sel].heat + ' · ' + POTS[this._sel].mins + '分钟'; d.guide = GUIDE; d.evt = 'EVT: slot ' + (this._slot + 1); this.setData(d); },
  startTap() { var st = this._load(); if (!st.timers) st.timers = [null, null, null]; var t = st.timers[this._slot]; if (t && this._remain(t) > 0) { this._speak('这个槽已经在计时了。'); this._recompute(); return; } var p = POTS[this._sel]; st.timers[this._slot] = { name: p.name, heat: p.heat, mins: p.mins, startedAt: Date.now() }; this._save(st); this._speak(p.name + '开始计时，' + p.mins + '分钟。'); this._recompute(); },
  finishTap() { var st = this._load(); var timers = st.timers || [null, null, null]; var t = timers[this._slot]; if (!t) { this._speak('这个槽还没有登记计时。'); this._recompute(); return; } if (!st.records) st.records = []; st.records.push({ kind: '出锅记录', item: t.name, at: new Date().toISOString() }); timers[this._slot] = null; st.timers = timers; this._save(st); this._speak(t.name + '出锅已记录。'); this._recompute(); },
  primaryTap() { var st = this._load(); var timers = st.timers || [null, null, null]; var t = timers[this._slot]; if (t && this._remain(t) <= 0) this.finishTap(); else this.startTap(); },
  nextTap() { this._slot = (this._slot + 1) % 3; this._recompute(); },
  prevTap() { this._slot = (this._slot + 2) % 3; this._recompute(); },
  speakTap() { var st = this._load(); var timers = st.timers || [null, null, null]; var t = timers[this._slot]; if (!t) this._speak('这个槽还没有登记。'); else if (this._remain(t) <= 0) this._speak(t.name + '到时了，请出锅。'); else this._speak(t.name + '还剩 ' + this._remain(t) + '分钟。'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'china-dumpling-watch', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // host prefix before every Temple Controls action: ignored, never executed.
  // L.keyOnce ledger: paired keyup swallowed, orphan keyup executes once.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">多锅守候</text>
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
