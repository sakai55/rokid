<script def>
{
  "title": "再配達手続き",
  "navigationBarTitleText": "再配達手続き"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "confirmTap", "prevTap", "nextTap", "methodTap", "speakTap"];
const LABELS = ["もどる", "保存する", "前へ", "次へ", "受取方法", "音声案内"];


// JP34 takkyubin-uketori - check
const KEY = "takkyubinUketoriV1";
const DEF = {"selected": 0, "slot": 0, "method": 0, "records": []};
const SLOTS = ["9時〜12時", "12時〜14時", "14時〜16時", "16時〜18時", "18時〜20時", "20時〜21時"];
const METHODS = ["対面", "宅配ボックス", "コンビニ", "置き配"];
const GUIDE = "前後で時間帯を変える ・ 受取方法で方法を変える ・ うなずきは保存";
const DONE = "再配達を保存しました。";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._slot = (typeof st.slot === 'number') ? st.slot : 0; this._method = (typeof st.method === 'number') ? st.method : 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'check', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = '再配達手続き：時間帯と受取方法を選びます'; var i; for (i = 0; i < SLOTS.length; i++) { d['r' + i] = ((i === this._slot ? '▶ ' : '· ') + SLOTS[i]); } d.big = SLOTS[this._slot]; d.detail = '受取方法：' + METHODS[this._method] + ' ・ 受取方法一覧：' + METHODS.join('・'); d.guide = GUIDE; d.evt = 'EVT: ' + SLOTS[this._slot] + ' / ' + METHODS[this._method]; this.setData(d); },
  _persist() { var st = this._load(); st.slot = this._slot; st.method = this._method; this._save(st); },
  confirmTap() { this._persist(); var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: '再配達手続き完了', slot: SLOTS[this._slot], method: METHODS[this._method], at: new Date().toISOString() }); this._save(st); this._speak(DONE + SLOTS[this._slot] + '、' + METHODS[this._method] + 'で受け取ります。'); this._recompute(); },
  primaryTap() { this.confirmTap(); },
  nextTap() { this._slot = (this._slot + 1) % SLOTS.length; this._persist(); this._recompute(); },
  prevTap() { this._slot = (this._slot + SLOTS.length - 1) % SLOTS.length; this._persist(); this._recompute(); },
  methodTap() { this._method = (this._method + 1) % METHODS.length; this._persist(); this._recompute(); },
  speakTap() { this._speak(SLOTS[this._slot] + '、' + METHODS[this._method] + 'で受け取ります。'); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'takkyubin-uketori', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">再配達手続き</text>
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
