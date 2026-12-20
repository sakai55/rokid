<script def>
{
  "title": "USA Liberty Photo",
  "navigationBarTitleText": "USA Liberty Photo"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["openTap", "nextTap", "recordTap", "speakTap"];
const LABELS = ["Open photo", "Next", "See records", "Speak"];

const KEY = "usaLibertyPhotoV1";
const SLUG = "usa-liberty-photo";
const SPOTS = ["Pedestal", "Crown", "Fort Wood", "Statue Museum", "Sculpture Garden", "Island Promenade"];
const ITEMS = ["Pedestal - Observation Deck", "Pedestal - Museum exhibits", "Crown - Spiral staircase", "Crown - Harbour view", "Fort Wood - Star walls", "Fort Wood - Ramparts view", "Statue Museum - Original torch", "Statue Museum - Rooftop deck", "Sculpture Garden - Bronze statues", "Sculpture Garden - Norwegian copper gift", "Island Promenade - Flagpole Plaza", "Island Promenade - Manhattan skyline view"];
const DEF = {"selected": 0, "checks": {}, "photo": null, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var checks = st.checks || {}; var done = 0; var i; for (i = 0; i < ITEMS.length; i++) if (checks[String(i)]) done++; var d = {}; d.status = "Look at one area, nod to photo-check it"; for (i = 0; i < SPOTS.length; i++) { var c0 = checks[String(i * 2)] ? '[x]' : '[ ]'; var c1 = checks[String(i * 2 + 1)] ? '[x]' : '[ ]'; d['r' + i] = ((i === this._idx ? '> ' : '- ') + SPOTS[i] + ' ' + c0 + ' ' + c1); } d.big = SPOTS[this._idx] + ' - ' + done + '/12 checked'; d.detail = "6 areas - 12 photo points - " + done + '/12 checked'; d.guide = "Photos are for your own checklist; all 12 checked to finish"; d.evt = 'EVT: ' + SPOTS[this._idx]; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % SPOTS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + SPOTS.length - 1) % SPOTS.length; this._recompute(); },
  primaryTap() { this.openTap(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav('/pages/photo/index'); },
  recordTap() { this._nav('/pages/record/index'); },
  speakTap() { this._speak(SPOTS[this._idx]); },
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
    <text class="band">USA Liberty Photo</text>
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
