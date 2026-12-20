<script def>
{
  "title": "Singapore Hawker Guide",
  "navigationBarTitleText": "Singapore Hawker Guide"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["guideTap", "recordTap", "nextTap", "backTap"];
const LABELS = ["Guide", "Record", "Next", "Back"];

const KEY = "singaporeHawkerGuideV1";
const STALLS = [{"name": "Chicken Rice", "steps": ["Join the chicken rice queue", "Order chicken rice", "Collect the chicken rice plate", "Return the tray"]}, {"name": "Laksa", "steps": ["Join the laksa queue", "Order laksa", "Collect the laksa bowl", "Return the tray"]}, {"name": "Char Kway Teow", "steps": ["Join the char kway teow queue", "Order char kway teow", "Collect the char kway teow plate", "Return the tray"]}, {"name": "Hainanese Curry", "steps": ["Join the curry queue", "Order Hainanese curry", "Collect the curry plate", "Return the tray"]}, {"name": "Satay", "steps": ["Join the satay queue", "Order satay", "Collect the satay sticks", "Return the tray"]}, {"name": "Sugar Cane Juice", "steps": ["Join the juice queue", "Order sugar cane juice", "Collect the sugar cane juice", "Return the tray"]}];
const DEF = {"selected": 0, "group": 0, "checks": {}, "records": []};
const STATUS = "Hawker centre lunch with both hands on the tray - look, nod, eat";
const GUIDE = "Pick a stall here - On the guide page look left, centre or right to pick a stall in the group - Nod confirms each step";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var checks = st.checks || {}; var d = {}; d.status = STATUS; var i; for (i = 0; i < 6; i++) { var done = checks[String(i)] || 0; d['r' + i] = ((i === this._idx ? '> ' : '- ') + STALLS[i].name + ' - ' + done + '/4 steps'); } d.big = STALLS[this._idx].name; d.detail = 'Stall information is a built-in example. Check the stall sign on site for the real queue and price.'; d.guide = GUIDE; d.evt = 'EVT: ' + STALLS[this._idx].name; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % STALLS.length; this._saveSel(); this._recompute(); },
  prevTap() { this._idx = (this._idx + STALLS.length - 1) % STALLS.length; this._saveSel(); this._recompute(); },
  _saveSel() { var st = this._load(); st.selected = this._idx; this._save(st); },
  guideTap() { this._saveSel(); this._nav('/pages/guide/index'); },
  recordTap() { this._saveSel(); this._nav('/pages/record/index'); },
  primaryTap() { this.guideTap(); },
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
    <text class="band">Singapore Hawker Guide</text>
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
