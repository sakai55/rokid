<script def>
{
  "title": "引越し記録",
  "navigationBarTitleText": "引越し記録"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "nextTap", "primaryTap", "speakTap", "backTap"];
const LABELS = ["前の記録", "次の記録", "集計を保存", "音声案内", "もどる"];

// JP37 hikkoshi-hub - 引越し記録
const KEY = "hikkoshiHubV1";
const SLUGID = "t20";
const DEF = {"selected": 0, "tools": {}, "records": [], "calc": null, "compare": null};
const STATUS = "引越し記録：手帳の記録と合計を確認します";
const GUIDE = "集計を保存で記録を追加 ・ 音声案内で合計を読み上げ ・ うなずきは集計を保存";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._off = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't20', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = STATUS; var tools = st.tools || {}; var doneTools = 0; var k; for (k in tools) { if (tools[k] && tools[k].done >= tools[k].total) doneTools++; } var recs = st.records || []; var i; for (i = 0; i < 5; i++) { var r = recs[recs.length - 1 - i - (this._off || 0)]; d['r' + i] = r ? (r.kind + ' ' + r.done + '/' + r.total) : '記録がありません。'; } d.big = '完了した道具 ' + doneTools + '/20'; d.detail = '記録は' + recs.length + '件です。' + (st.calc ? ' 費用合計は' + st.calc.total + '円です。' : ' 費用計算はまだ保存されていません。'); d.guide = GUIDE; d.evt = 'EVT: 記録 ' + recs.length + '件'; this.setData(d); },
  primaryTap() { var st = this._load(); var tools = st.tools || {}; var doneTools = 0; var k; for (k in tools) { if (tools[k] && tools[k].done >= tools[k].total) doneTools++; } if (!st.tools) st.tools = {}; st.tools[SLUGID] = { done: 1, total: 1 }; if (!st.records) st.records = []; st.records.push({ kind: "引越し記録・集計", done: doneTools, total: 20, at: new Date().toISOString() }); this._save(st); this._speak('集計を保存しました。'); this._recompute(); },
  nextTap() { var st = this._load(); var recs = st.records || []; if ((this._off || 0) + 5 < recs.length) this._off = (this._off || 0) + 1; this._recompute(); },
  prevTap() { if ((this._off || 0) > 0) this._off = (this._off || 0) - 1; this._recompute(); },
  speakTap() { var st = this._load(); var recs = st.records || []; this._speak('記録は' + recs.length + '件です。'); },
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
    <text class="band">引越し記録</text>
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
