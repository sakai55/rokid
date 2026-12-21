<script def>
{
  "title": "日本旅行手帳",
  "navigationBarTitleText": "日本旅行手帳"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "nextTap", "speakTap"];
const LABELS = ["開く", "次へ", "音声案内"];

// JP42 nihon-tabi-hub - index
const KEY = "nihonTabiHubV1";
const TID = "index";
const TOOLS = [{"name": "新幹線乗換", "url": "/pages/t01/index"}, {"name": "在来線乗換", "url": "/pages/t02/index"}, {"name": "バス路線", "url": "/pages/t03/index"}, {"name": "宿泊チェック", "url": "/pages/t04/index"}, {"name": "お土産リスト", "url": "/pages/t05/index"}, {"name": "お城見学", "url": "/pages/t06/index"}, {"name": "庭園散策", "url": "/pages/t07/index"}, {"name": "博物館", "url": "/pages/t08/index"}, {"name": "水族館", "url": "/pages/t09/index"}, {"name": "市場食べ歩き", "url": "/pages/t10/index"}, {"name": "カフェ注文", "url": "/pages/t11/index"}, {"name": "両替計算", "url": "/pages/t12/index"}, {"name": "天気服装", "url": "/pages/t13/index"}, {"name": "写真スポット", "url": "/pages/t14/index"}, {"name": "忘れ物チェック", "url": "/pages/t15/index"}, {"name": "緊急電話", "url": "/pages/t16/index"}, {"name": "駅弁選び", "url": "/pages/t17/index"}, {"name": "乗換時間", "url": "/pages/t18/index"}, {"name": "荷物預かり", "url": "/pages/t19/index"}, {"name": "旅行記録", "url": "/pages/t20/index"}];
const TOTALS = [5, 5, 4, 5, 6, 4, 5, 4, 3, 4, 4, 3, 3, 4, 6, 4, 3, 4, 4, 6];
const STATUS = "日本を旅する人が、旅行道具20種を一冊の手帳で回します";
const GUIDE = "上下で道具を選ぶ · 決定で開く · うなずきは決定と同じ";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected : 0; this._recompute(); },
  onShow() { var st = this._load(); this._idx = (typeof st.selected === 'number') ? st.selected : 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var tools = st.tools || {}; var recs = st.records || []; var doneSum = 0; var i; for (i = 0; i < 19; i++) { var tid0 = ('t' + ('0' + (i + 1)).slice(-2)); if (tools[tid0]) doneSum += tools[tid0].done; } var d = {}; d.status = STATUS; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; var tid = ('t' + ('0' + (ti + 1)).slice(-2)); var ent = tools[tid]; var dn = ent ? ent.done : 0; d['r' + i] = ((ti === this._idx ? '▶ ' : '· ') + TOOLS[ti].name + ' ' + dn + '/' + TOTALS[ti]); } d.big = TOOLS[this._idx].name; d.detail = '進み具合 ' + doneSum + '/80 · 記録 ' + recs.length + '件です。'; d.guide = GUIDE; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  primaryTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  speakTap() { this._speak(TOOLS[this._idx].name + 'です。'); },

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
    <text class="band">日本旅行手帳</text>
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
