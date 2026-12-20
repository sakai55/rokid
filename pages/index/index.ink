<script def>
{
  "title": "Task Anchor",
  "navigationBarTitleText": "Task Anchor"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["focusTap", "logTap"];
const LABELS = ["开始专注", "查看记录"];

// CC13 task-anchor - task overview (home page).
// ADHD / time-blindness design: declare ONE task before starting, so the
// task name can stay resident while working. Eight task templates are a
// countable constant; today's task state and logs live in wx storage
// 'taskAnchorV1'. Home key contract: ArrowUp/ArrowDown cycle the two
// destination rows (marked with ▶), Enter opens the selected sub-page.
const KEY = 'taskAnchorV1';
const TEMPLATES = ['写作业', '写报告', '做家务', '做饭', '复习', '整理房间', '回邮件', '运动'];

export default {
  data: { status: '', dialTask: '', dialTime: '', todayLine: '', m0: '', m1: '', t0: '', t1: '', t2: '', t3: '', t4: '', t5: '', t6: '', t7: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._focus = 0; this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { current: null, logs: [], totalMinutes: 0, drifts: 0 }; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._sel = this._focus; this._recomputeRaw(); this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _recomputeRaw() {
    const st = this._load();
    const cur = st.current;
    const rows = ['开始专注', '查看记录'];
    this.setData({
      status: '任务锚：一次只做一件事，名字一直在视线里',
      dialTask: cur ? cur.task : '还没有今日任务',
      dialTime: cur ? ('已专注 ' + Math.floor((cur.elapsed || 0) / 60) + ' 分钟' + (cur.done ? ' · 已完成' : '')) : '先选一个任务，再开始',
      todayLine: '今日累计专注 ' + (st.totalMinutes || 0) + ' 分钟 · 完成 ' + (st.logs || []).length + ' 个任务 · 走神自报 ' + (st.drifts || 0) + ' 次',
      m0: (this._sel === 0 ? '▶ ' : '· ') + rows[0],
      m1: (this._sel === 1 ? '▶ ' : '· ') + rows[1],
      t0: TEMPLATES[0], t1: TEMPLATES[1], t2: TEMPLATES[2], t3: TEMPLATES[3],
      t4: TEMPLATES[4], t5: TEMPLATES[5], t6: TEMPLATES[6], t7: TEMPLATES[7]
    });
  },
  focusTap() { try { wx.navigateTo({ url: '/pages/focus/index' }); } catch (e) {} },
  logTap() { try { wx.navigateTo({ url: '/pages/log/index' }); } catch (e) {} },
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
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix and unknown codes are ignored outright; L.keyOnce ledger dedupes
  // down+up pairs so a long press never executes twice on release.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">任务锚</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ todayLine }}</text>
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
