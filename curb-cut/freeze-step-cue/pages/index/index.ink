<script def>
{
  "title": "Freeze Step Cue",
  "navigationBarTitleText": "Freeze Step Cue"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "goTap", "nextTap", "recordTap", "speakTap"];
const LABELS = ["上一组", "开始", "下一组", "记录", "播报"];

// CC10 freeze-step-cue v2 - rhythm home page.
// Four rhythm sets (content set); pick one and go to the cue page.
// Session history persists in wx storage 'freezeStepCueV2'.
// Life aid only - no medical judgement (see AGENTS.md).
const KEY = 'freezeStepCueV2';
const RHYTHMS = [
  { name: '慢稳', bpm: 50, target: 16, note: '刚起步、家里门口' },
  { name: '日常', bpm: 60, target: 20, note: '平时过门厅、进电梯' },
  { name: '门口短程', bpm: 72, target: 12, note: '只差几步到门口' },
  { name: '长廊', bpm: 56, target: 24, note: '走廊一段、步数多' }
];

export default {
  data: { status: '', r0: '', r1: '', r2: '', r3: '', summary: '', evt: 'EVT: ready' },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { this._sel = 0; try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { sessions: [], totalSteps: 0, rhythm: 1 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _recomputeRaw() {
    const rows = RHYTHMS.map(function (r, i) {
      return (i === this._sel ? '▶ ' : '· ') + r.name + ' · ' + r.bpm + ' 拍/分 · 目标 ' + r.target + ' 步 · ' + r.note;
    }.bind(this));
    const st = this._load();
    const walked = (st.sessions || []).filter(function (s) { return s.result === '走起来了'; }).length;
    this.setData({
      status: '步态冻结节律提示 v2：先选一组节律，再开始一步一拍',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3],
      summary: '已记录 ' + (st.sessions || []).length + ' 次 · 走起来 ' + walked + ' 次 · 累计 ' + (st.totalSteps || 0) + ' 步'
    });
  },
  nextTap() { this._sel = (this._sel + 1) % RHYTHMS.length; this._recompute(); },
  prevTap() { this._sel = (this._sel + RHYTHMS.length - 1) % RHYTHMS.length; this._recompute(); },
  goTap() {
    const st = this._load(); st.rhythm = this._sel; this._save(st);
    try { wx.navigateTo({ url: '/pages/cue/index' }); } catch (e) {}
  },
  recordTap() { try { wx.navigateTo({ url: '/pages/record/index' }); } catch (e) {} },
  speakTap() { const r = RHYTHMS[this._sel]; this._speak('当前节律是' + r.name + '，每分钟' + r.bpm + '拍，目标' + r.target + '步。'); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.goTap();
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
    <text class="band">步态冻结节律</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ summary }}</text>
    <text class="foot">{{ evt }} v2.1.0</text>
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
