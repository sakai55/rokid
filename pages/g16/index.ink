<script def>
{
  "title": "Parade Order",
  "navigationBarTitleText": "Parade Order"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "actionTap", "secondTap", "speakTap"];
const LABELS = ["Back", "Confirm step", "Change choic", "Speak"];


const KEY = "usThanksgivingGamesV1";
const DEF = {"selected": 0, "best": {}, "records": []};
const STEPS = ["Band float", "Turkey float", "Corn float", "Pie float", "Leaf float"];
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._step = 0; this._hits = 0; this._sel = 0; this._done = false; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'g16', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var best = (st.best && st.best['15']) ? st.best['15'] : 0; var d = {}; d.status = 'Parade floats in order - repeat the order - 5 steps'; for (var i = 0; i < 6; i++) d['r' + i] = ''; if (this._done) { d.big = 'Settled: ' + this._hits + ' / 5'; d.r0 = 'Sequence settled'; d.r1 = 'Hits: ' + this._hits + ' / 5'; d.r2 = 'Best: ' + best + ' / 5'; d.r3 = 'Back returns to the hub'; } else { d.big = 'Step ' + (this._step + 1) + ' / 5'; d.r0 = 'Full order: ' + STEPS.join(' - '); d.r1 = 'Now repeat step ' + (this._step + 1); var ci; for (ci = 0; ci < 3; ci++) { var opt = STEPS[(this._step + ci) % STEPS.length]; d['r' + (ci + 2)] = ((ci === this._sel ? '> ' : '- ') + opt); } d.r5 = 'Hits: ' + this._hits + ' - Best: ' + best + ' / 5'; } d.detail = this._done ? 'Game settled - record saved' : 'Change the choice, then nod to confirm the step'; d.guide = 'The full order stays on screen - Nod confirms the step - Back returns to the hub'; d.evt = 'EVT: step ' + (this._step + 1) + '/5 hits ' + this._hits; this.setData(d); },
  _settle() { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: 'Parade Order settled', item: this._hits + ' / 5 hits', at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.best['15'] || this._hits > st.best['15']) st.best['15'] = this._hits; this._save(st); this._speak('Sequence settled. ' + this._hits + ' hits out of 5.'); },
  actionTap() { if (this._done) { this._nav('/pages/index/index'); return; } var correct = STEPS[this._step]; var picked = STEPS[(this._step + this._sel) % STEPS.length]; if (picked === correct) { this._hits++; this._speak('Correct! ' + correct + '.'); } else { this._speak('Not quite. The step was ' + correct + '.'); } this._step++; this._sel = 0; if (this._step >= STEPS.length) { this._settle(); } this._recompute(); },
  secondTap() { if (this._done) { this._nav('/pages/index/index'); return; } this._sel = (this._sel + 1) % 3; this._recompute(); },
  primaryTap() { this.actionTap(); },
  nextTap() { this.secondTap(); },
  prevTap() { this._sel = (this._sel + 2) % 3; this._recompute(); },
  speakTap() { if (this._done) this._speak('Sequence settled. ' + this._hits + ' hits out of 5.'); else this._speak('Step ' + (this._step + 1) + '. The full order is ' + STEPS.join(', ') + '.'); },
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
    <text class="band">Parade Order</text>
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
