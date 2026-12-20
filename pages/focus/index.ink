<script def>
{
  "title": "Task Anchor Focus",
  "navigationBarTitleText": "Task Anchor Focus"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["driftTap", "doneTap", "nextTap", "prevTap", "backTap"];
const LABELS = ["自报/开始", "完成", "下一任务", "上一任务", "返回"];

// CC13 task-anchor - focus page (hourglass timer dial).
// One task name stays resident at the top. A 25-minute focus segment runs
// on setInterval (1 s tick); every 5 minutes a gentle TTS check-in says
// only "还在 XX 上吗" plus the elapsed time - it only shows, never scolds.
// Enter / nod while running = drift self-report: it speaks the elapsed
// time and the next smallest action, then keeps the timer running.
// Enter / nod while idle = start. DONE finishes the segment and persists
// the log and the cumulative minutes in wx storage 'taskAnchorV1'.
const KEY = 'taskAnchorV1';
const SEG_SEC = 1500;
const TEMPLATES = ['写作业', '写报告', '做家务', '做饭', '复习', '整理房间', '回邮件', '运动'];
const NEXT = ['先写第一题', '先写第一段', '先收拾桌面一件', '先洗一样菜', '先看第一页', '先收一个抽屉', '先回最短的一封', '先热身一分钟'];

export default {
  data: { task: '', big: '', seg: '', hint: '', driftLine: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._sel = 0; this._running = false; this._elapsed = 0; this._timer = null; this._lastMark = 0;
    const st = this._load();
    if (st.current && st.current.task) { this._sel = TEMPLATES.indexOf(st.current.task); if (this._sel < 0) this._sel = 0; this._elapsed = st.current.elapsed || 0; }
    this._recompute();
  },
  onHide() { this._stopTimer(); this._persist(); },
  onUnload() { this._stopTimer(); this._persist(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { current: null, logs: [], totalMinutes: 0, drifts: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _persist() {
    const st = this._load();
    st.current = { task: TEMPLATES[this._sel], elapsed: this._elapsed, done: false };
    this._save(st);
  },
  _fmt(s) { const m = Math.floor(s / 60); const r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; },
  _stopTimer() { if (this._timer) { try { clearInterval(this._timer); } catch (e) {} this._timer = null; } },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'focus', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _recomputeRaw() {
    const task = TEMPLATES[this._sel];
    this.setData({
      task: '正在做：' + task,
      big: this._fmt(this._elapsed),
      seg: '25 分钟专注段 · 剩余 ' + this._fmt(Math.max(0, SEG_SEC - this._elapsed)) + (this._running ? ' · 进行中' : ' · 已暂停'),
      hint: '下一步最小动作：' + NEXT[this._sel],
      driftLine: this._running ? '走神了？按 Enter 自报，只报时间和下一步，不斥责' : '按 Enter 开始；上下键换任务模板'
    });
  },
  _tick() {
    this._elapsed++;
    if (this._elapsed >= SEG_SEC) { this.doneTap(); return; }
    if (this._elapsed % 300 === 0 && this._elapsed !== this._lastMark) {
      this._lastMark = this._elapsed;
      this._speak('还在' + TEMPLATES[this._sel] + '上吗？已经' + Math.floor(this._elapsed / 60) + '分钟了。');
    }
    this._recompute();
  },
  startTap() {
    if (this._running) { this._running = false; this._stopTimer(); this._persist(); this.setData({ evt: 'EVT: paused at ' + this._fmt(this._elapsed) }); this._recompute(); return; }
    this._running = true;
    const self = this;
    this._timer = setInterval(function () { self._tick(); }, 1000);
    this._speak('开始做' + TEMPLATES[this._sel] + '，一次只做这一件。');
    this.setData({ evt: 'EVT: started ' + TEMPLATES[this._sel] });
    this._recompute();
  },
  driftTap() {
    if (!this._running) { this.startTap(); return; }
    const st = this._load();
    st.drifts = (st.drifts || 0) + 1;
    st.current = { task: TEMPLATES[this._sel], elapsed: this._elapsed, done: false };
    this._save(st);
    const msg = '已经' + Math.floor(this._elapsed / 60) + '分钟了，下一步是' + NEXT[this._sel] + '。';
    this._speak(msg);
    this.setData({ evt: 'EVT: drift report - ' + this._fmt(this._elapsed) + ' -> ' + NEXT[this._sel] });
    this._recompute();
  },
  doneTap() {
    this._running = false; this._stopTimer();
    const mins = Math.max(1, Math.round(this._elapsed / 60));
    const st = this._load();
    st.logs = st.logs || [];
    st.logs.push({ task: TEMPLATES[this._sel], minutes: mins, at: new Date().toISOString().slice(0, 16) });
    st.totalMinutes = (st.totalMinutes || 0) + mins;
    st.current = { task: TEMPLATES[this._sel], elapsed: 0, done: true };
    this._save(st);
    this._speak(TEMPLATES[this._sel] + '完成了，一共' + mins + '分钟。');
    this.setData({ evt: 'EVT: done ' + TEMPLATES[this._sel] + ' ' + mins + ' min' });
    this._elapsed = 0;
    this._recompute();
  },
  backTap() { this._stopTimer(); this._persist(); try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.driftTap();
  },
  nextTap() { this._sel = (this._sel + 1) % TEMPLATES.length; this._recompute(); },
  prevTap() { this._sel = (this._sel + TEMPLATES.length - 1) % TEMPLATES.length; this._recompute(); },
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
    <text class="band">专注计时</text>
    <text class="status">{{ task }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ hint }}</text>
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
