<script def>
{
  "title": "Karuta Record",
  "navigationBarTitleText": "Karuta Record"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "resetTap", "backTap"];
const LABELS = ["読み上げる", "リセット", "戻る"];

// JP25 karuta-tori - 記録.
// Reads wx storage 'karutaToriV1': best score, total cards taken, play
// count and the last game's score / cards. ArrowUp/ArrowDown cycles the ▶
// selection among the three stat rows; Enter speaks the summary (the main
// action). RESET clears the record; the record is never invented - an
// empty record reads 0.
const KEY = 'karutaToriV1';

export default {
  data: { status: '', r0: '', r1: '', r2: '', last: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { best: 0, takenTotal: 0, plays: 0, lastScore: 0, lastCorrect: 0, lastTaken: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  onReady() { this._ready = true; this._draw(); },
  _recompute(a) { this._recomputeRaw(a); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _recomputeRaw() {
    const st = this._load();
    this.setData({
      status: 'かるた記録：対戦の結果は端末に保存されます',
      r0: (this._sel === 0 ? '▶ ' : '· ') + 'ベストスコア：' + (st.best || 0) + '点',
      r1: (this._sel === 1 ? '▶ ' : '· ') + '取札総数：' + (st.takenTotal || 0) + '枚',
      r2: (this._sel === 2 ? '▶ ' : '· ') + 'プレイ回数：' + (st.plays || 0) + '回',
      last: '前回の成績：' + (st.lastScore || 0) + '点・' + (st.lastCorrect || 0) + '枚（20首中）'
    });
  },
  speakTap() {
    const st = this._load();
    this._speak('かるた取りの記録です。ベストは' + (st.best || 0) + '点、取った札は合計' + (st.takenTotal || 0) + '枚、' + (st.plays || 0) + '回遊びました。');
  },
  resetTap() {
    this._save({ best: 0, takenTotal: 0, plays: 0, lastScore: 0, lastCorrect: 0, lastTaken: [] });
    this.setData({ evt: 'EVT: record cleared' });
    this._recompute();
  },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.speakTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every Temple Controls action: ignored, never executed.
  // L.keyOnce ledger: paired keyup swallowed, orphan keyup executes once.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">かるた記録</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ last }}</text>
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
