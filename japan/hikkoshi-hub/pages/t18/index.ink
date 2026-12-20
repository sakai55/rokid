<script def>
{
  "title": "当日タイムライン",
  "navigationBarTitleText": "当日タイムライン"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "primaryTap", "saveTap", "backTap", "nextTap", "speakTap"];
const LABELS = ["前へ", "次へ・完了", "保存", "もどる", "次へ", "音声案内"];

// JP37 hikkoshi-hub - 当日タイムライン
const KEY = "hikkoshiHubV1";
const SLUGID = "t18";
const DEF = {"selected": 0, "tools": {}, "records": [], "calc": null, "compare": null};
const ITEMS = ["7:00 起床と最終確認", "8:00 業者の到着", "9:00 荷物の搬出開始", "11:00 旧居の掃除", "12:00 昼食と休憩", "13:00 新居へ移動", "14:00 荷物の搬入", "16:00 搬入完了の確認"];
const STATUS = "当日タイムライン：8つの時間帯を順番に進めます";
const GUIDE = "次へで次の時間帯へ ・ 最後で完了 ・ 保存で手帳に記録 ・ うなずきは次へ";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', r6: '', r7: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); var t = st.tools ? st.tools[SLUGID] : null; this._slot = (t && t.step) ? t.step : 0; if (this._slot >= ITEMS.length) this._slot = ITEMS.length - 1; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't18', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; var i; for (i = 0; i < ITEMS.length; i++) { d['r' + i] = ((i === this._slot ? '▶ ' : (i < this._slot ? '済 ' : '未 ')) + ITEMS[i]); } d.big = ITEMS[this._slot]; d.detail = '時間帯 ' + (this._slot + 1) + '/8番目です。'; d.guide = GUIDE; d.evt = 'EVT: ' + ITEMS[this._slot]; this.setData(d); },
  primaryTap() { if (this._slot < ITEMS.length - 1) { this._slot++; this._saveProgress(); } else { this._saveProgress(); this._speak('当日の流れが完了しました。'); } this._recompute(); },
  _saveProgress() { var st = this._load(); if (!st.tools) st.tools = {}; var done = (this._slot === ITEMS.length - 1) ? ITEMS.length : this._slot + 1; st.tools[SLUGID] = { done: done, total: ITEMS.length, step: this._slot }; this._save(st); },
  saveTap() { this._saveProgress(); var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "当日タイムライン", done: st.tools[SLUGID].done, total: ITEMS.length, at: new Date().toISOString() }); this._save(st); this._speak('保存しました。'); this._recompute(); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._slot > 0) { this._slot--; this._saveProgress(); } this._recompute(); },
  speakTap() { this._speak(ITEMS[this._slot] + 'です。'); },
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
    <text class="band">当日タイムライン</text>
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
