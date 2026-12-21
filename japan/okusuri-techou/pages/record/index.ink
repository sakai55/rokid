<script def>
{
  "title": "残量・受診記録",
  "navigationBarTitleText": "残量・受診記録"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["refillTap", "visitTap", "nextTap", "backTap"];
const LABELS = ["補充する", "受診記録", "次へ", "戻る"];

// JP23 okusuri-techou - stock & visit ledger.
// Six medicines with persisted remaining counts (default = one pack).
// ArrowUp/ArrowDown selects a medicine, Enter or nod refills it to the
// default count (補充). The visit button records today as the last visit
// date; the next visit is shown as last visit + 30 days. All in wx storage
// 'okusuriTechouV1'.
const KEY = 'okusuriTechouV1';
const MEDS = [
  { name: '朝の血圧薬', time: '7:00', use: '朝食前・1錠', stock: 28 },
  { name: '昼の胃薬', time: '12:30', use: '昼食後・1錠', stock: 28 },
  { name: '夜の睡眠薬', time: '21:30', use: '就寝前・1錠', stock: 28 },
  { name: '食後のビタミン', time: '8:30', use: '朝食後・1錠', stock: 30 },
  { name: '週1回の骨薬', time: '日曜 9:00', use: '週1回・1錠', stock: 4 },
  { name: '頓服の痛み止め', time: '必要時', use: '痛いとき・1錠', stock: 10 }
];

export default {
  data: { status: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', visit: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { date: '', checks: [false, false, false, false, false, false], stock: MEDS.map(function (m) { return m.stock; }), visit: '' }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _today() { return new Date().toISOString().slice(0, 10); },
  _nextVisit(visit) {
    if (!visit) return '未記録';
    try {
      const d = new Date(visit); d.setDate(d.getDate() + 30);
      return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
    } catch (e) { return '未記録'; }
  },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { if (this._inDraw) return; this._inDraw = true; try { L.draw(this, 'record', LABELS); } finally { this._inDraw = false; } },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const stock = st.stock || MEDS.map(function (m) { return m.stock; });
    const rows = MEDS.map(function (m, i) {
      const warn = stock[i] <= 7 ? ' ⚠' : '';
      return (i === this._idx ? '▶ ' : '· ') + m.name + ' …… 残り ' + stock[i] + warn;
    }.bind(this));
    this.setData({
      status: '残量・受診記録： 補充で既定数に戻します',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3], r4: rows[4], r5: rows[5],
      visit: '前回受診： ' + (st.visit || '未記録') + ' ／ 次回予定： ' + this._nextVisit(st.visit)
    });
  },
  refillTap() {
    const st = this._load();
    const stock = st.stock || MEDS.map(function (m) { return m.stock; });
    stock[this._idx] = MEDS[this._idx].stock;
    st.stock = stock;
    this._save(st);
    this._speak(MEDS[this._idx].name + 'を補充しました。残りは' + stock[this._idx] + 'です。');
    this.setData({ evt: 'EVT: refilled - ' + MEDS[this._idx].name + ' stock ' + stock[this._idx] });
    this._recompute();
  },
  visitTap() {
    const st = this._load();
    st.visit = this._today();
    this._save(st);
    this._speak('今日を受診日として記録しました。次回は30日後です。');
    this.setData({ evt: 'EVT: visit recorded - ' + st.visit });
    this._recompute();
  },
  nextTap() { this._idx = (this._idx + 1) % MEDS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + MEDS.length - 1) % MEDS.length; this._recompute(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.refillTap();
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
    <text class="band">残量・受診記録</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ visit }}</text>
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
