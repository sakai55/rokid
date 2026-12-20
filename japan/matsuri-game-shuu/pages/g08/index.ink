<script def>
{
  "title": "すいか割り方向",
  "navigationBarTitleText": "すいか割り方向"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap", "nextTap", "speakTap"];
const LABELS = ["もどる", "決める", "次へ", "音声案内"];

const KEY = "matsuriGameShuuV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const ITEMS = [{"name": "すいか1", "opts": ["左", "右"]}, {"name": "すいか2", "opts": ["左", "右"]}, {"name": "すいか3", "opts": ["左", "右"]}];
const DSTATUS = "屋台の方向ゲーム";
const REC_KIND = "ゲーム記録";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._oi = 0; this._yaw = null; this._yaw0 = null; this._zone = 'C'; this._sensorOk = false; this._sensor = null; this._startSensor(); this._recompute(); },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var x = q[0], y = q[1], z = q[2], w = q[3]; self._yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)); self._zoneTick(); }); s.addEventListener('error', function () { self._sensorOk = false; }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _angDiff(x, y) { var d = x - y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; },
  _zoneTick() { if (this._yaw === null) { return; } if (this._yaw0 === null) { this._yaw0 = this._yaw; return; } var dy = this._angDiff(this._yaw, this._yaw0); var z = 'C'; if (dy <= -0.35) z = 'L'; else if (dy >= 0.35) z = 'R'; if (z !== 'C' && this._zone === 'C') { this._oi = (z === 'L') ? 0 : 1; this._recompute(); } this._zone = z; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'g08', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var it = ITEMS[this._idx]; var d = {}; d.status = DSTATUS; d.big = it.name; d.r0 = (this._oi === 0 ? '▶ ' : '· ') + it.opts[0]; d.r1 = (this._oi === 1 ? '▶ ' : '· ') + it.opts[1]; d.r2 = ''; d.detail = '頭を左右に振ると、選ぶ方向が動きます。'; d.guide = 'センサー: ' + (this._sensorOk ? '頭センサー使用中' : 'センサーなし（キーで選べます）'); d.evt = 'EVT: ' + it.name; this.setData(d); },
  primaryTap() { var it = ITEMS[this._idx]; this._speak(it.name + '、' + it.opts[this._oi] + 'です。'); var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, item: it.name, pick: it.opts[this._oi], at: new Date().toISOString() }); this._save(st); this._idx = (this._idx + 1) % ITEMS.length; this._oi = 0; this._yaw0 = this._yaw; this._recompute(); },
  nextTap() { this._oi = (this._oi + 1) % 2; this._recompute(); },
  prevTap() { this._oi = (this._oi + 1) % 2; this._recompute(); },
  speakTap() { var it = ITEMS[this._idx]; this._speak(it.name + '。' + it.opts.join('、')); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'matsuri-game-shuu', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is
  // the host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">すいか割り方向</text>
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
