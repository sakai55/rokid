<script def>
{
  "title": "Eki Dekake Record",
  "navigationBarTitleText": "Eki Dekake Record"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "clearTap", "backTap"];
const LABELS = ["読み上げ", "消去", "戻る"];

// JP20 eki-dekake - 記録: trip history + frequent station, from wx storage.
const KEY = 'ekiDekakeV1';

export default {
  data: { status: '', freq: '', t0: '', t1: '', t2: '', t3: '', t4: '', evt: 'EVT: ready' },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { lastStation: 0, kasa: null, trips: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _recomputeRaw() {
    const st = this._load();
    const trips = (st.trips || []).slice(-5).reverse();
    const counts = {};
    (st.trips || []).forEach(function (t) { counts[t.station] = (counts[t.station] || 0) + 1; });
    let best = 'まだ記録がありません', bestN = 0;
    Object.keys(counts).forEach(function (k) { if (counts[k] > bestN) { bestN = counts[k]; best = k + '（' + bestN + ' 回）'; } });
    const row = function (t) { return t ? (t.date + ' ' + t.at + ' ・ ' + t.station + ' ・ ' + t.phase) : '—'; };
    this.setData({
      status: '記録：出行 ' + (st.trips || []).length + ' 件を保存しています',
      freq: 'よく使う駅: ' + best,
      t0: row(trips[0]), t1: row(trips[1]), t2: row(trips[2]), t3: row(trips[3]), t4: row(trips[4])
    });
  },
  clearTap() {
    const st = this._load(); st.trips = []; this._save(st);
    this.setData({ evt: 'EVT: trips cleared' });
    this._recompute();
  },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  speakTap() {
    const st = this._load();
    this._speak('これまでの出行記録は' + (st.trips || []).length + '件です。');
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
    <text class="band">お出かけ記録</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ freq }}</text>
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
