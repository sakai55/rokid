<script def>
{
  "title": "Tsugaku Record",
  "navigationBarTitleText": "Tsugaku Record"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "backTap"];
const LABELS = ["未到達", "戻る"];

const KEY = 'tsugakuMimamoriV1';
const POINTS = ['集合場所', '横断歩道', '公園前', '踏切', 'コンビニ前', '神社前', '学校門', '下校集合場所'];

export default {
  data: { status: '', r0: '', r1: '', missTo: '', missFrom: '', days: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { days: {} }; },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const date = new Date().toISOString().slice(0, 10);
    const day = st.days[date] || { to: [null, null, null, null, null, null, null, null], from: [null, null, null, null, null, null, null, null] };
    const toDone = day.to.filter(Boolean).length;
    const fromDone = day.from.filter(Boolean).length;
    const missToList = [];
    const missFromList = [];
    for (let i = 0; i < 8; i++) {
      if (!day.to[i]) missToList.push(POINTS[i]);
      if (!day.from[i]) missFromList.push(POINTS[i]);
    }
    this.setData({
      status: '通学記録：今日 ' + date,
      r0: (this._sel === 0 ? '▶ ' : '· ') + '登校 ' + toDone + ' / 8 地点',
      r1: (this._sel === 1 ? '▶ ' : '· ') + '下校 ' + fromDone + ' / 8 地点',
      missTo: '登校の未到達：' + (missToList.length ? missToList.join('・') : 'なし（全部そろいました）'),
      missFrom: '下校の未到達：' + (missFromList.length ? missFromList.join('・') : 'なし（全部そろいました）'),
      days: '記録のある日数：' + Object.keys(st.days || {}).length + '日（記録は端末に保存されます）'
    });
  },
  speakTap() {
    const st = this._load();
    const date = new Date().toISOString().slice(0, 10);
    const day = st.days[date] || { to: [null, null, null, null, null, null, null, null], from: [null, null, null, null, null, null, null, null] };
    const list = this._sel === 0 ? day.to : day.from;
    const miss = [];
    for (let i = 0; i < 8; i++) if (!list[i]) miss.push(POINTS[i]);
    const dir = this._sel === 0 ? '登校' : '下校';
    if (!miss.length) this._speak(dir + 'は全部そろっています。');
    else this._speak(dir + 'でまだの地点は、' + miss.join('、') + 'です。');
    this.setData({ evt: 'EVT: speaking unreached ' + dir }); this._draw();
  },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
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
    <text class="band">通学記録</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ days }}</text>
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
