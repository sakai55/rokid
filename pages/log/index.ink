<script def>
{
  "title": "Task Anchor Log",
  "navigationBarTitleText": "Task Anchor Log"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "nextTap", "prevTap", "backTap"];
const LABELS = ["播报", "下一条", "上一条", "返回"];

// CC13 task-anchor - log page.
// Completed-task logs and cumulative focus minutes, read from wx storage
// 'taskAnchorV1'. Latest five logs are listed; ArrowUp/ArrowDown move the
// selection, Enter (main action) speaks the selected log aloud.
const KEY = 'taskAnchorV1';

export default {
  data: { totalLine: '', l0: '', l1: '', l2: '', l3: '', l4: '', note: '记录只记任务名、分钟数与时间，不记评价；走神自报不扣分、不留斥责记录。', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._focus = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { current: null, logs: [], totalMinutes: 0, drifts: 0 }; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'log', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _recomputeRaw() {
    const st = this._load();
    const logs = (st.logs || []).slice(-5);
    const rows = [];
    for (let i = 0; i < 5; i++) {
      if (i < logs.length) rows.push((i === this._sel ? '▶ ' : '· ') + logs[i].task + ' · ' + logs[i].minutes + ' 分钟 · ' + logs[i].at);
      else rows.push('');
    }
    this.setData({
      totalLine: '累计专注 ' + (st.totalMinutes || 0) + ' 分钟 · 完成 ' + (st.logs || []).length + ' 个任务' + (logs.length === 0 ? ' · 还没有完成记录' : ''),
      l0: rows[0], l1: rows[1], l2: rows[2], l3: rows[3], l4: rows[4]
    });
  },
  speakTap() {
    const st = this._load();
    const logs = (st.logs || []).slice(-5);
    if (logs.length === 0) { this._speak('还没有完成记录。'); this.setData({ evt: 'EVT: no logs yet' }); this._draw(); return; }
    const item = logs[Math.min(this._sel, logs.length - 1)];
    this._speak(item.task + '，' + item.minutes + '分钟。');
    this.setData({ evt: 'EVT: spoke log - ' + item.task }); this._draw();
  },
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
    if (g === 'nod') this.speakTap();
  },
  nextTap() { this._sel = Math.min(4, this._sel + 1); this._recompute(); },
  prevTap() { this._sel = Math.max(0, this._sel - 1); this._recompute(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix and unknown codes are ignored outright; L.keyOnce ledger dedupes
  // down+up pairs so a long press never executes twice on release.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">完成记录</text>
    <text class="status">{{ totalLine }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ note }}</text>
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
