<script def>
{
  "title": "Tsugaku Check",
  "navigationBarTitleText": "Tsugaku Check"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["markTap", "modeTap", "prevTap", "nextTap", "backTap"];
const LABELS = ["到着チェック", "登校／下校", "前の地点", "次の地点", "戻る"];

const KEY = 'tsugakuMimamoriV1';
const POINTS = [
  { name: '集合場所', feat: 'みんなが集まる広場のベンチ前' },
  { name: '横断歩道', feat: '信号を見て手を挙げて渡る場所' },
  { name: '公園前', feat: 'すべり台が見える公園の入口' },
  { name: '踏切', feat: '音が鳴ったら止まって待つ場所' },
  { name: 'コンビニ前', feat: '明るい店の前を通る場所' },
  { name: '神社前', feat: '石の鳥居がある静かな坂道' },
  { name: '学校門', feat: '先生が立っている正門' },
  { name: '下校集合場所', feat: '帰りに集まって点呼する場所' }
];

export default {
  data: { status: '', mode: '', big: '', feat: '', state: '', dots: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._mode = 'to'; this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { days: {} }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _today() {
    const st = this._load();
    const date = new Date().toISOString().slice(0, 10);
    if (!st.days[date]) st.days[date] = { to: [null, null, null, null, null, null, null, null], from: [null, null, null, null, null, null, null, null] };
    return { st: st, date: date, day: st.days[date] };
  },
  _time() { const d = new Date(); const p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); },
  _list() { return this._mode === 'to' ? this._today().day.to : this._today().day.from; },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'check', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const t = this._today();
    const list = this._mode === 'to' ? t.day.to : t.day.from;
    const done = list.filter(Boolean).length;
    let dots = '';
    for (let i = 0; i < 8; i++) dots += (i === this._idx ? '◉' : (list[i] ? '●' : '○')) + ' ';
    const at = list[this._idx];
    this.setData({
      status: '通学チェック：今日 ' + t.date,
      mode: (this._mode === 'to' ? '登校' : '下校') + ' ' + done + ' / 8 地点',
      big: (this._idx + 1) + ' ' + POINTS[this._idx].name,
      feat: POINTS[this._idx].feat,
      state: at ? ('到着チェック済み ' + at) : 'まだチェックしていません',
      dots: dots
    });
  },
  markTap() {
    const t = this._today();
    const list = this._mode === 'to' ? t.day.to : t.day.from;
    if (list[this._idx]) {
      this.setData({ evt: 'EVT: already checked ' + POINTS[this._idx].name + ' ' + list[this._idx] });
      this._speak(POINTS[this._idx].name + 'はもうチェック済みです。');
      this._draw();
      return;
    }
    list[this._idx] = this._time();
    this._save(t.st);
    this.setData({ evt: 'EVT: checked ' + POINTS[this._idx].name + ' ' + list[this._idx] });
    if (list.filter(Boolean).length >= 8) {
      this._speak(this._mode === 'to' ? '登校完了です。8地点すべてチェックできました。' : '下校完了です。8地点すべてチェックできました。');
    } else {
      this._speak(POINTS[this._idx].name + '、到着しました。');
    }
    this._recompute();
  },
  modeTap() { this._mode = this._mode === 'to' ? 'from' : 'to'; this._recompute(); },
  prevTap() { this._idx = (this._idx + 7) % 8; this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % 8; this._recompute(); },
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
    if (g === 'nod') this.markTap();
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
    <text class="band">通学チェック</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ feat }}</text>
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
