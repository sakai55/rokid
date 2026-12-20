<script def>
{
  "title": "新居採寸メモ",
  "navigationBarTitleText": "新居採寸メモ"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "nextTap", "primaryTap", "backTap", "speakTap"];
const LABELS = ["前へ", "次へ", "メモを確認", "もどる", "音声案内"];

// JP37 hikkoshi-hub - 新居採寸メモ
const KEY = "hikkoshiHubV1";
const SLUGID = "t15";
const DEF = {"selected": 0, "tools": {}, "records": [], "calc": null, "compare": null};
const ITEMS = ["玄関 幅90cm・ドアの開きを確認", "リビング 幅360cm・家具の配置を確認", "キッチン 幅240cm・冷蔵庫の置き場を確認", "寝室 幅300cm・ベッドの向きを確認", "洗面所 幅150cm・洗濯機の置き場を確認", "ベランダ 幅180cm・物干しの位置を確認"];
const ROOMS = ["玄関", "リビング", "キッチン", "寝室", "洗面所", "ベランダ"];
const STATUS = "新居採寸メモ：部屋ごとにメモを確認して記録します";
const GUIDE = "上下で部屋を選ぶ ・ 確認でメモを記録 ・ うなずきは確認";
function countDone(a) { var c = 0; var i; for (i = 0; i < a.length; i++) { if (a[i]) c++; } return c; }
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; var st = this._load(); var t = st.tools ? st.tools[SLUGID] : null; this._done = (t && t.checked) ? t.checked.slice() : []; while (this._done.length < ITEMS.length) { this._done.push(false); } this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't15', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; var i; for (i = 0; i < ITEMS.length; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + (this._done[i] ? '済 ' : '未 ') + ROOMS[i]); } d.big = ITEMS[this._idx]; d.detail = '記録済み ' + countDone(this._done) + '/' + ITEMS.length + '部屋です。'; d.guide = GUIDE; d.evt = 'EVT: ' + ROOMS[this._idx]; this.setData(d); },
  primaryTap() { this._done[this._idx] = true; var st = this._load(); if (!st.tools) st.tools = {}; st.tools[SLUGID] = { done: countDone(this._done), total: ITEMS.length, checked: this._done.slice() }; if (!st.records) st.records = []; st.records.push({ kind: "新居採寸メモ", done: countDone(this._done), total: ITEMS.length, at: new Date().toISOString() }); this._save(st); this._speak('メモを記録しました。'); this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % ITEMS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + ITEMS.length - 1) % ITEMS.length; this._recompute(); },
  speakTap() { this._speak(ITEMS[this._idx] + 'です。'); },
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
    <text class="band">新居採寸メモ</text>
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
