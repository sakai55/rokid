<script def>
{
  "title": "Tsugaku Mimamori",
  "navigationBarTitleText": "Tsugaku Mimamori"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["checkTap", "speakTap", "recordTap"];
const LABELS = ["チェック", "読み上げる", "記録"];

const KEY = 'tsugakuMimamoriV1';
const POINTS = [
  { name: '集合場所', short: '集合' },
  { name: '横断歩道', short: '横断' },
  { name: '公園前', short: '公園' },
  { name: '踏切', short: '踏切' },
  { name: 'コンビニ前', short: 'コンビニ' },
  { name: '神社前', short: '神社' },
  { name: '学校門', short: '学校門' },
  { name: '下校集合場所', short: '下校' }
];

export default {
  data: { status: '', toLine: '', fromLine: '', m0: '', m1: '', evt: 'EVT: ready',
    d0: '', d1: '', d2: '', d3: '', d4: '', d5: '', d6: '', d7: '' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { days: {} }; },
  _today() {
    const st = this._load();
    const date = new Date().toISOString().slice(0, 10);
    if (!st.days[date]) st.days[date] = { to: [null, null, null, null, null, null, null, null], from: [null, null, null, null, null, null, null, null] };
    return { st: st, date: date, day: st.days[date] };
  },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const t = this._today();
    const toDone = t.day.to.filter(Boolean).length;
    const fromDone = t.day.from.filter(Boolean).length;
    const patch = {
      status: '通学路みまもり：今日 ' + t.date,
      toLine: '登校 ' + toDone + ' / 8 地点',
      fromLine: '下校 ' + fromDone + ' / 8 地点',
      m0: (this._sel === 0 ? '▶ ' : '· ') + 'チェックする（うなずいて到着記録）',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '記録を見る（今日の到着・未到達）'
    };
    for (let i = 0; i < 8; i++) patch['d' + i] = (t.day.to[i] ? '● ' : '○ ') + (i + 1) + ' ' + POINTS[i].short;
    this.setData(patch);
  },
  checkTap() { try { wx.navigateTo({ url: '/pages/check/index' }); } catch (e) {} },
  recordTap() { try { wx.navigateTo({ url: '/pages/record/index' }); } catch (e) {} },
  openSel() { if (this._sel === 0) this.checkTap(); else this.recordTap(); },
  speakTap() {
    const t = this._today();
    const toDone = t.day.to.filter(Boolean).length;
    this._speak('通学路みまもりです。今日の登校は' + toDone + '地点まで進んでいます。');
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
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is
  // the host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">通学路みまもり</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ toLine }}</text>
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
