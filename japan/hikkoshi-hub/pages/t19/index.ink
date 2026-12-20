<script def>
{
  "title": "費用計算",
  "navigationBarTitleText": "費用計算"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["upTap", "downTap", "fieldTap", "backTap", "primaryTap", "speakTap"];
const LABELS = ["+5000円", "-5000円", "項目切替", "もどる", "確定して保存", "音声案内"];

// JP37 hikkoshi-hub - 費用計算
const KEY = "hikkoshiHubV1";
const SLUGID = "t19";
const DEF = {"selected": 0, "tools": {}, "records": [], "calc": null, "compare": null};
const FIELDS = ["業者費", "その他費用"];
const STATUS = "費用計算：業者費とその他費用を5000円ずつ調整します";
const GUIDE = "増やす・減らすで5000円ずつ調整 ・ 項目切替で費用を変える ・ 確定で保存 ・ うなずきは確定";
export default {
  data: { status: '', big: '', r0: '', r1: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._field = 0; this._amounts = (st.calc && st.calc.amounts) ? st.calc.amounts.slice() : [80000, 10000]; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't19', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _total() { return this._amounts[0] + this._amounts[1]; },
  _recomputeRaw() { var d = {}; d.status = STATUS; d.r0 = ((this._field === 0 ? '▶ ' : '· ') + FIELDS[0] + ' ' + this._amounts[0] + '円'); d.r1 = ((this._field === 1 ? '▶ ' : '· ') + FIELDS[1] + ' ' + this._amounts[1] + '円'); d.big = '合計 ' + this._total() + '円'; d.detail = FIELDS[this._field] + 'を調整中です。'; d.guide = GUIDE; d.evt = 'EVT: 合計 ' + this._total() + '円'; this.setData(d); },
  upTap() { this._amounts[this._field] += 5000; this._recompute(); },
  downTap() { if (this._amounts[this._field] >= 5000) this._amounts[this._field] -= 5000; this._recompute(); },
  fieldTap() { this._field = (this._field + 1) % FIELDS.length; this._recompute(); },
  primaryTap() { var st = this._load(); if (!st.tools) st.tools = {}; st.tools[SLUGID] = { done: 1, total: 1 }; st.calc = { amounts: this._amounts.slice(), total: this._total() }; if (!st.records) st.records = []; st.records.push({ kind: "費用計算", done: 1, total: 1, at: new Date().toISOString() }); this._save(st); this._speak('合計' + this._total() + '円で保存しました。'); this._recompute(); },
  speakTap() { this._speak('合計' + this._total() + '円です。'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'hikkoshi-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook and
  // unknown codes are ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">費用計算</text>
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
