<script def>
{
  "title": "庭園散策",
  "navigationBarTitleText": "庭園散策"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "resetTap", "speakTap", "backTap"];
const LABELS = ["数える", "リセット", "音声案内", "もどる"];

// JP42 nihon-tabi-hub - t07
const KEY = "nihonTabiHubV1";
const TID = "t07";
const ITEMNAME = "散策ポイント";
const TARGET = 5;
const UNIT = "か所";
const CSTATUS = "庭園散策：数えて目標まで";
const NOWTXT = "いま： ";
const GOALTXT = " · 目標達成";
const CNT1 = "、いま ";
const CNT2 = "、目標は ";
const CNT3 = "です。";
const GUIDE = "下で数える · 上でリセット · うなずきは数えると同じ";
const REC_KIND = "庭園散策";

export default {
  data: { status: '', big: '', r0: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._count = (st.counts && typeof st.counts[TID] === 'number') ? st.counts[TID] : 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't07', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = CSTATUS; d.r0 = ITEMNAME + ' 目標 ' + TARGET + UNIT; d.big = this._count + ' / ' + TARGET + ' ' + UNIT; d.detail = NOWTXT + ITEMNAME + (this._count >= TARGET ? GOALTXT : ''); d.guide = GUIDE; d.evt = 'EVT: ' + ITEMNAME + ' ' + this._count + '/' + TARGET; this.setData(d); },
  _persist() { var st = this._load(); if (!st.counts) st.counts = {}; st.counts[TID] = this._count; if (!st.tools) st.tools = {}; st.tools[TID] = { done: this._count, total: TARGET }; this._save(st); },
  primaryTap() { if (this._count >= TARGET) { this._recompute(); return; } this._count++; this._persist(); if (this._count >= TARGET) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, item: ITEMNAME, count: this._count, at: new Date().toISOString() }); this._save(st); this._speak(ITEMNAME + GOALTXT); } this._recompute(); },
  resetTap() { this._count = 0; this._persist(); this._recompute(); },
  nextTap() { this.primaryTap(); },
  prevTap() { this.resetTap(); },
  speakTap() { this._speak(ITEMNAME + CNT1 + this._count + CNT2 + TARGET + CNT3); },
  backTap() { this._back(); },

  _fresh() { return {"selected": 0, "tools": {}, "marks": {}, "counts": {}, "quiz": {}, "spoken": {}, "records": []}; },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return this._fresh(); },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = this._fresh(); st.lastError = { code: code, slug: 'nihon-tabi-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">庭園散策</text>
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
