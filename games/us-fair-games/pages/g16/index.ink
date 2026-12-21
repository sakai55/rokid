<script def>
{
  "title": "Photo Booth Poses",
  "navigationBarTitleText": "Photo Booth Poses"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["Pick", "Move", "Speak", "Back"];

const KEY = "usFairGamesV1";
const DEF = {"selected": 0, "records": []};
const ROUNDS = [{"prompt": "Pose like a cowboy", "opts": ["Tip the hat", "Wave hello", "Jump up"], "best": 0}, {"prompt": "Pose like a star", "opts": ["Hands on hips", "Arms wide like a star", "Crouch low"], "best": 1}, {"prompt": "Pose like a scarecrow", "opts": ["Dance a jig", "Sit down", "Arms out stiff"], "best": 2}];
const STATUS = "County fair game: pick the right pose";
const GUIDE = "Move to change game or choice - nod confirms - head back to center between steps";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._round = 0; this._score = 0; this._sel = 0; this._optN = 3; this._wasCenter = true; this._done = false; this._lastWhy = ''; this._startSensor(); this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'g16', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; if (this._done) { d.big = 'Done! ' + this._score + '/' + ROUNDS.length; d.detail = 'Game over. Score ' + this._score + ' of ' + ROUNDS.length + '.'; for (var i = 0; i < 3; i++) d['r' + i] = '· ' + ROUNDS[0].opts[i]; } else { var r = ROUNDS[this._round]; var i; for (i = 0; i < 3; i++) { d['r' + i] = ((i === this._sel ? '▶ ' : '· ') + r.opts[i]); } d.big = 'Round ' + (this._round + 1) + ' of ' + ROUNDS.length; d.detail = r.prompt + ' - turn head one step at a time, recenter between steps, nod to pick.'; } d.guide = GUIDE; d.evt = 'EVT: ' + this._round + '/' + ROUNDS.length + ' score ' + this._score; this.setData(d); },
  primaryTap() { if (this._done) { this._back(); return; } var r = ROUNDS[this._round]; if (this._sel === r.best) { this._score++; this._speak('Correct!'); } else { this._speak('Not that one. The answer was ' + r.opts[r.best] + '.'); } this._round++; this._sel = 0; this._wasCenter = true; if (this._round >= ROUNDS.length) { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: 'Game record', item: "Photo Booth Poses", score: this._score, at: new Date().toISOString() }); this._save(st); this._speak('Game over. Score ' + this._score + ' of ' + ROUNDS.length + '.'); } this._recompute(); },
  nextTap() { if (this._done) return; this._sel = (this._sel + 1) % 3; this._recompute(); },
  prevTap() { if (this._done) return; this._sel = (this._sel + 2) % 3; this._recompute(); },
  speakTap() { if (this._done) this._speak('Game over.'); else this._speak(ROUNDS[this._round].prompt + ' ' + ROUNDS[this._round].opts[this._sel] + '.'); },
  backTap() { this._back(); },

  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); var z = (yaw < -0.35) ? 0 : ((yaw > 0.35) ? 2 : 1); if (z === 1) { self._wasCenter = true; } else if (self._wasCenter) { self._wasCenter = false; self._stepSel(z === 0 ? -1 : 1); } self._recompute(); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _stepSel(d) { this._sel = (this._sel + d + this._optN) % this._optN; },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'us-fair-games', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
  // prefix and unknown codes are ignored; L.keyOnce ledger dedupes pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};
</script>

<page>
  <view class="page">
    <text class="band">Photo Booth Poses</text>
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
