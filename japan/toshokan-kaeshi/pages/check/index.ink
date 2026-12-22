<script def>
{
  "title": "返却・延長チェック",
  "navigationBarTitleText": "返却・延長チェック"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "checkTap", "methodTap", "nextTap", "speakTap"];
const LABELS = ["もどる", "確認する", "返却方法", "次へ", "音声案内"];


// JP36 toshokan-kaeshi - check
const KEY = "toshokanKaeshiV1";
const DEF = {"selected": 0, "done": {}, "records": []};
const BOOKS = ["坊っちゃん ・ 返却期限11月2日", "吾輩は猫である ・ 返却期限11月2日", "銀河鉄道の夜 ・ 返却期限11月5日", "人間失格 ・ 返却期限11月5日", "こころ ・ 返却期限11月9日", "雪国 ・ 返却期限11月9日", "羅生門 ・ 返却期限11月12日", "蜘蛛の糸 ・ 返却期限11月12日"];
const METHODS = ["カウンター", "返却ポスト", "延長"];
const GUIDE = "返却方法ボタンで方法を変える ・ 確認するで記録 ・ うなずきは主確認";
const REC_KIND = "返却チェック完了";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', r6: '', r7: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._sel = (typeof st.selected === 'number') ? st.selected : 0; this._idx = this._sel; var done = st.done || {}; var self = this; this._marks = BOOKS.map(function (_, i) { return !!done[String(i)]; }); this._method = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'check', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var done = 0; var i; for (i = 0; i < this._marks.length; i++) if (this._marks[i]) done++; var d = {}; d.status = '返却・延長チェック: ' + done + ' / 8 冊確認済み ・ 方法: ' + METHODS[this._method]; for (i = 0; i < BOOKS.length; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + (this._marks[i] ? '☑ ' : '☐ ') + BOOKS[i]); } d.big = BOOKS[this._idx]; d.detail = 'いま: ' + BOOKS[this._idx] + ' ・ 方法は' + METHODS[this._method] + 'です。返却方法は3つです。'; d.guide = GUIDE; d.evt = 'EVT: ' + done + '/8 ' + METHODS[this._method]; this.setData(d); },
  _persist() { var st = this._load(); var done = {}; var i; for (i = 0; i < this._marks.length; i++) done[String(i)] = !!this._marks[i]; st.done = done; st.selected = this._idx; this._save(st); },
  methodTap() { this._method = (this._method + 1) % METHODS.length; this._recompute(); },
  checkTap() { this._marks[this._idx] = !this._marks[this._idx]; this._persist(); if (this._marks[this._idx]) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, book: BOOKS[this._idx], method: METHODS[this._method], at: new Date().toISOString() }); this._save(st); this._speak(BOOKS[this._idx] + 'を' + METHODS[this._method] + 'で確認しました。'); } else { this._speak(BOOKS[this._idx] + 'のチェックをはずしました。'); } this._recompute(); },
  primaryTap() { this.checkTap(); },
  nextTap() { this._idx = (this._idx + 1) % BOOKS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + BOOKS.length - 1) % BOOKS.length; this._recompute(); },
  speakTap() { this._speak(BOOKS[this._idx] + '、方法は' + METHODS[this._method] + 'です。'); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'toshokan-kaeshi', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">返却・延長チェック</text>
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
