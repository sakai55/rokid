<script def>
{
  "title": "健康診断準備",
  "navigationBarTitleText": "健康診断準備"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["sub0Tap", "modeTap", "nextTap", "sub1Tap", "speakTap", "backTap"];
const LABELS = ["チェック", "検査項目", "次へ", "記録", "音声案内", "もどる"];


// JP35 kenkou-shindan - index
const KEY = "kenkouShindanV1";
const FLOW = ["受付で受診券を出す", "問診票を提出する", "身長と体重をはかる", "血圧をはかる", "血液検査をうける", "医師の診察をうける"];
const EXAMS = ["身長と体重", "血圧", "血液検査", "尿検査", "胸部エックス線", "心電図", "視力", "聴力"];
const BELONGINGS = ["健康保険証", "受診券", "問診票", "眼鏡", "お薬手帳"];
const DEF = {"selected": 0, "checked": [], "records": [], "memo": ""};
const STATUS = "健診の流れと検査項目を確認します";
const GUIDE = "検査項目ボタンで切替 ・ 次へで項目を変える ・ うなずきは主確認";
function DETAILFN(st) { return '流れは6つ、検査項目は8つ、持ち物は5つです。記録は' + (st.records ? st.records.length : 0) + '件です。'; }

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', r6: '', r7: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._mode = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  _list() { return (this._mode === 0) ? FLOW : EXAMS; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var list = this._list(); var d = {}; d.status = (this._mode === 0) ? '当日の流れ 6つ' : '検査項目 8つ'; var i; for (i = 0; i < 8; i++) { d['r' + i] = (i < list.length) ? ((i === this._idx ? '▶ ' : '· ') + list[i]) : ''; } d.big = list[this._idx]; d.detail = DETAILFN(st) + ' 持ち物は' + BELONGINGS.join('、') + 'です。'; d.guide = GUIDE; d.evt = 'EVT: ' + list[this._idx]; this.setData(d); },
  nextTap() { var list = this._list(); this._idx = (this._idx + 1) % list.length; this._recompute(); },
  prevTap() { var list = this._list(); this._idx = (this._idx + list.length - 1) % list.length; this._recompute(); },
  modeTap() { this._mode = (this._mode === 0) ? 1 : 0; this._idx = 0; this._recompute(); },
  sub0Tap() { this._nav('/pages/check/index'); },
  sub1Tap() { this._nav('/pages/record/index'); },
  primaryTap() { this.sub0Tap(); },
  speakTap() { this._speak(this._list()[this._idx] + 'です。'); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'kenkou-shindan', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">健康診断準備</text>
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
