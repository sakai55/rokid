<script def>
{
  "title": "ホームの並び",
  "navigationBarTitleText": "ホームの並び"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["queueTap", "arrivalTap", "speakTap"];
const LABELS = ["並び確認", "到着守候", "音声案内"];


// JP24 home-narabi - station board (home page).
// Horizontal platform strip: six Yamanote stations, each with a platform
// side and a door car (6 x 2 content set). The board shows the station
// carried over from the last queue check (default 新宿); changing the
// station happens at the head of the queue page. ArrowUp/ArrowDown cycles
// the two subpages (▶ marker), Enter opens the selected one. State in wx
// storage 'homeNarabiV1'.
const KEY = 'homeNarabiV1';
const STATIONS = [
  { name: '新宿', side: '左側', door: '3号車・前寄り' },
  { name: '渋谷', side: '右側', door: '5号車・中央' },
  { name: '池袋', side: '左側', door: '2号車・後寄り' },
  { name: '東京', side: '右側', door: '7号車・中央' },
  { name: '品川', side: '左側', door: '4号車・前寄り' },
  { name: '上野', side: '右側', door: '6号車・後寄り' }
];

export default {
  data: { status: '', strip: '', detail: '', m0: '', m1: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { station: 0, queue: null, boards: [] }; },
  _station(st) { const i = (st.station || 0); return STATIONS[i] || STATIONS[0]; },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const cur = this._station(st);
    let strip = '';
    STATIONS.forEach(function (s, i) { strip += (s.name === cur.name ? '●' : '○') + s.name + (i < STATIONS.length - 1 ? '─' : ''); });
    const boards = st.boards || [];
    this.setData({
      status: 'ホームの並び： 並ぶ列とドア位置を頭で確認',
      strip: strip,
      detail: 'いまの駅： ' + cur.name + ' ／ ホーム側 ' + cur.side + ' ／ ドア ' + cur.door + ' ／ 乗車記録 ' + boards.length + ' 件',
      m0: (this._sel === 0 ? '▶ ' : '· ') + '並び確認（駅は入ってから選べます）',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '到着守候'
    });
  },
  // Selection contract: sel 0 -> pages[1] (first subpage), sel 1 -> pages[2]
  // (second subpage); onShow resets sel to 0, so returning from a subpage
  // via Backspace always lands on the first subpage.
  _open() { try { wx.navigateTo({ url: this._sel === 0 ? '/pages/queue/index' : '/pages/arrival/index' }); } catch (e) {} },
  queueTap() { this._sel = 0; this._open(); },
  arrivalTap() { this._sel = 1; this._open(); },
  speakTap() {
    const cur = this._station(this._load());
    this._speak('ホームの並びです。いまの駅は' + cur.name + '、ホーム側は' + cur.side + '、ドアは' + cur.door + 'です。');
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
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};
</script>

<page>
  <view class="page">
    <text class="band">ホームの並び</text>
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
