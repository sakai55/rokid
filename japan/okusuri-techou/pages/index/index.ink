<script def>
{
  "title": "お薬手帳",
  "navigationBarTitleText": "お薬手帳"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["medicineTap", "recordTap", "speakTap"];
const LABELS = ["服薬チェック", "残量・受診", "音声案内"];

// JP23 okusuri-techou - medicine notebook (cover page).
// Home page: today's dose progress, low-stock warnings, next visit date,
// and a two-item menu (medicine check / stock & visit record) cycled with
// ArrowUp/ArrowDown, opened with Enter. State in wx storage 'okusuriTechouV1'.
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
  data: { status: '', prog: '', warn: '', visit: '', m0: '', m1: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { date: '', checks: [false, false, false, false, false, false], stock: MEDS.map(function (m) { return m.stock; }), visit: '' }; },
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
  _draw() { if (this._inDraw) return; this._inDraw = true; try { L.draw(this, 'index', LABELS); } finally { this._inDraw = false; } },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const today = this._today();
    const checks = (st.date === today && st.checks) ? st.checks : [false, false, false, false, false, false];
    const done = checks.filter(Boolean).length;
    const stock = st.stock || MEDS.map(function (m) { return m.stock; });
    const low = [];
    MEDS.forEach(function (m, i) { if (stock[i] <= 7) low.push(m.name + ' 残り' + stock[i]); });
    this.setData({
      status: 'お薬手帳：今日の服薬を逃さず、残量と受診を一括管理',
      prog: '今日の服薬： ' + done + ' / 6 済み',
      warn: low.length ? '残量注意： ' + low.join(' ・ ') : '残量： すべて十分です',
      visit: '次回受診予定： ' + this._nextVisit(st.visit) + (st.visit ? '（前回 ' + st.visit + '）' : ''),
      m0: (this._sel === 0 ? '▶ ' : '· ') + '今日の服薬チェック',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '残量・受診記録'
    });
  },
  // Selection contract: sel 0 -> pages[1] (first subpage), sel 1 -> pages[2]
  // (second subpage); onShow resets sel to 0, so returning from a subpage
  // via Backspace always lands on the first subpage.
  _open() { try { wx.navigateTo({ url: this._sel === 0 ? '/pages/medicine/index' : '/pages/record/index' }); } catch (e) {} },
  medicineTap() { this._sel = 0; this._open(); },
  recordTap() { this._sel = 1; this._open(); },
  speakTap() {
    const st = this._load();
    const today = this._today();
    const checks = (st.date === today && st.checks) ? st.checks : [false, false, false, false, false, false];
    const done = checks.filter(Boolean).length;
    this._speak('お薬手帳です。今日の服薬は6種類のうち' + done + '種類が済んでいます。');
  },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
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
    <text class="band">お薬手帳</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ prog }}</text>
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
