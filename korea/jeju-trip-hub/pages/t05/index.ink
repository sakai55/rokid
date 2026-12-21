<script def>
{
  "title": "해변 산책",
  "navigationBarTitleText": "해변 산책"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap", "prevTap", "speakTap"];
const LABELS = ["돌아가기", "세기", "빼기", "음성 안내"];

const KEY = "jejuTripHubV1";
const DEF = {"selected": 0, "checked": {}, "tools": {}, "records": [], "completed": {}, "spoken": {}, "counts": {}, "quiz": {}};
const GUIDE = "위로 아래로 고르기 · 열기로 쓰기 · 고개 끄덕임은 주 확인";
const RECALL = "이 도구의 확인이 모두 끝났습니다.";

const TOOL = "t05";
const TOOLNAME = "해변 산책";
const ITEMNAME = "해변 산책 지점";
const TARGET = 5;
const UNIT = "곳";

export default {
  data: { status: '', big: '', r0: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._count = (st.counts && typeof st.counts[TOOL] === 'number') ? st.counts[TOOL] : 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't05', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = '세기: ' + ITEMNAME + ' 목표 ' + TARGET + UNIT; d.r0 = '· ' + ITEMNAME + ' 목표 ' + TARGET + UNIT; d.big = this._count + ' / ' + TARGET + ' ' + UNIT; d.detail = '지금: ' + ITEMNAME + ((this._count >= TARGET) ? ' · 목표 달성' : ''); d.guide = GUIDE; d.evt = 'EVT: ' + ITEMNAME + ' ' + this._count + '/' + TARGET; this.setData(d); },
  _persist() { var st = this._load(); if (!st.counts) st.counts = {}; st.counts[TOOL] = this._count; if (!st.tools) st.tools = {}; st.tools[TOOL] = { done: Math.min(this._count, TARGET), total: TARGET }; if (this._count >= TARGET) { if (!st.completed) st.completed = {}; if (!st.completed[TOOL]) { st.completed[TOOL] = true; if (!st.records) st.records = []; st.records.push({ kind: TOOLNAME + ' 목표 달성', count: this._count, at: new Date().toISOString() }); } } else { if (st.completed) st.completed[TOOL] = false; } this._save(st); },
  primaryTap() { if (this._count >= TARGET) { this._count = 0; var st0 = this._load(); if (st0.completed) st0.completed[TOOL] = false; this._save(st0); this._persist(); this._recompute(); return; } this._count++; this._persist(); if (this._count >= TARGET) { this._speak(ITEMNAME + ' · 목표 달성.'); } this._recompute(); },
  nextTap() { this._count++; this._persist(); this._recompute(); },
  prevTap() { if (this._count > 0) this._count--; this._persist(); this._recompute(); },
  speakTap() { this._speak(ITEMNAME + ', 지금 ' + this._count + ', 목표는 ' + TARGET + '입니다.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return JSON.parse(JSON.stringify(DEF)); },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || JSON.parse(JSON.stringify(DEF)); st.lastError = { code: code, slug: 'jeju-trip-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">해변 산책</text>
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
