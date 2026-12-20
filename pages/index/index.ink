<script def>
{
  "title": "Shiyakusho Tetsuzuki",
  "navigationBarTitleText": "Shiyakusho Tetsuzuki"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["openTap", "procTap"];
const LABELS = ["ひらく", "つぎの手続き"];

// JP27 index: ticket-strip list of six city-office procedures.
// Each procedure carries its own countable document list (3-5 items).
// The selection list below the strip is the two subpages, in app.json
// pages order: sel 0 opens docs (pages[1]), sel 1 opens number (pages[2]).
// onShow always resets sel to 0, so coming back from a subpage always
// lands on the first subpage. The target procedure is shown in the detail
// line and changed with the procedure button; it is stored so the docs
// and number pages open on it.
const KEY = 'shiyakushoV1';
const PROCEDURES = [
  { name: '転入届', docs: ['本人確認書類', '転出証明書', 'マイナンバーカード', '印鑑'] },
  { name: '転出届', docs: ['本人確認書類', 'マイナンバーカード', '国民健康保険証', '印鑑'] },
  { name: 'マイナンバーカード', docs: ['通知カード', '本人確認書類', '顔写真', '暗証番号メモ', '印鑑'] },
  { name: '国民健康保険', docs: ['本人確認書類', 'マイナンバーカード', '印鑑'] },
  { name: '印鑑登録', docs: ['登録する印鑑', '本人確認書類', '手数料'] },
  { name: '児童手当', docs: ['請求書', '通帳', '本人確認書類', 'マイナンバーカード', '健康保険証'] }
];
const DESTS = [
  { name: '書類チェック', url: '/pages/docs/index' },
  { name: '番号待ち', url: '/pages/number/index' }
];

export default {
  data: { status: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', d0: '', d1: '', detail: '', evt: '記録: 準備完了' },

  onLoad() {
    this._idx = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    const st = this._load();
    this._proc = (typeof st.selected === 'number' && st.selected >= 0 && st.selected < PROCEDURES.length) ? st.selected : 0;
    this._recompute();
  },
  onShow() {
    this._idx = 0;
    if (typeof this._proc === 'undefined') { const st = this._load(); this._proc = (typeof st.selected === 'number') ? st.selected : 0; }
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { selected: 0, checked: {}, records: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _checkedCount(i) {
    const st = this._load();
    const arr = (st.checked && st.checked[String(i)]) || [];
    return arr.filter(Boolean).length;
  },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const self = this;
    const rows = PROCEDURES.map(function (p, i) {
      const done = self._checkedCount(i);
      const mark = done >= p.docs.length ? ' 済' : '';
      return '0' + (i + 1) + ' ┆ ' + p.name + ' …… 書類' + p.docs.length + '点' + (done ? ' (' + done + '点確認済)' : '') + mark;
    });
    const dests = DESTS.map(function (d, i) { return (i === self._idx ? '▶ ' : '　') + d.name; });
    const st = this._load();
    const proc = PROCEDURES[this._proc];
    this.setData({
      status: '市役所の手続き 6件 ・ 書類は合計24点',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3], r4: rows[4], r5: rows[5],
      d0: dests[0], d1: dests[1],
      detail: '対象の手続き: ' + proc.name + ' ・ 書類' + proc.docs.length + '点 ・ 完了した記録は' + (st.records ? st.records.length : 0) + '件あります。',
      evt: '記録: 選択 ' + DESTS[this._idx].name + ' / 手続き ' + proc.name
    });
  },
  _saveSelected() { const st = this._load(); st.selected = this._proc; this._save(st); },
  openTap() { this._saveSelected(); try { wx.navigateTo({ url: DESTS[this._idx].url }); } catch (e) {} },
  dest0Tap() { this._idx = 0; this.openTap(); },
  dest1Tap() { this._idx = 1; this.openTap(); },
  procTap() { this._proc = (this._proc + 1) % PROCEDURES.length; this._saveSelected(); this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % DESTS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + DESTS.length - 1) % DESTS.length; this._recompute(); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.openTap();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">市役所の手続き</text>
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
