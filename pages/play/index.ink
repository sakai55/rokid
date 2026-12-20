<script def>
{
  "title": "NZ Haka Game",
  "navigationBarTitleText": "NZ Haka Game"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["Perform", "Next", "Speak", "Back"];

const KEY = "nzHakaGameV1";
const SLUG = "nz-haka-game";
const MOVES = ["Pukana wide eyes", "Whetero tongue out", "Wiri trembling hands", "Waewae takahia foot stamp", "Kaea leader call", "Reo chant words", "Peruperu high jump", "Tutu ngarahu side jump"];
const SEQ = [3, 6, 1, 7, 0, 4, 2, 5, 3, 6];
const ZONES = ["Left", "Centre", "Right"];
const DEF = {"best": null, "records": []};
const STATUS = "Match the target element - turn to pick, nod to perform";
const GUIDE = "Left turn back one element, right turn next one, re-centre to change again; one turn changes one element, never spin";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._round = 0; this._hits = 0; this._miss = 0; this._zone = 1; this._sel = 0; this._armed = true; this._done = false; this._startSensor(); this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; this._zone = 1; } else if (this._armed && yaw < -0.35) { this._zone = 0; this._sel = (this._sel + 7) % 8; this._armed = false; } else if (this._armed && yaw > 0.35) { this._zone = 2; this._sel = (this._sel + 1) % 8; this._armed = false; } this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'play', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; d.r0 = this._done ? '10 rounds done' : ('Round ' + (this._round + 1) + ' / 10'); d.r1 = 'Target element: ' + MOVES[SEQ[Math.min(this._round, 9)]]; d.r2 = 'Your element: ' + MOVES[this._sel]; d.r3 = 'Head direction: ' + ZONES[this._zone] + ' (left back one / right next one / re-centre to change again)'; d.r4 = 'Hits: ' + this._hits + ' - Misses: ' + this._miss; d.r5 = 'Re-centre before changing again'; d.big = this._done ? ('Settled ' + this._hits + '/10') : MOVES[this._sel]; d.detail = this._done ? '10 rounds done, written to records.' : 'Match the target element, nod to perform'; d.guide = GUIDE; d.evt = 'EVT: ' + this._round + '/10 hits ' + this._hits; this.setData(d); },
  primaryTap() { if (this._done) { this._nav('/pages/record/index'); return; } var target = SEQ[this._round]; if (this._sel === target) { this._hits++; this._speak('Hit.'); } else { this._miss++; this._speak('Missed, next round.'); } this._round++; if (this._round >= 10) { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: 'Haka game 10 rounds', item: 'Hits ' + this._hits + '/10', at: new Date().toISOString() }); if (st.best === null || st.best === undefined || this._hits > st.best) st.best = this._hits; this._save(st); this._speak('10 rounds done, hits ' + this._hits + '.'); } this._recompute(); },
  nextTap() { this._sel = (this._sel + 1) % 8; this._recompute(); },
  prevTap() { this._sel = (this._sel + 7) % 8; this._recompute(); },
  speakTap() { this._speak('Target element is ' + MOVES[SEQ[Math.min(this._round, 9)]] + '.'); },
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
  // Swipe moves focus only; execution is Enter tap or nod. Simulator swipe sends
  // keyup only, real device sends down+up pairs; L.keyOnce ledger dedupes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">NZ Haka Game</text>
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
