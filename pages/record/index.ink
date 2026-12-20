<script def>
{
  "title": "Freeze Record",
  "navigationBarTitleText": "Freeze Record"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "clearTap", "backTap"];
const LABELS = ["播报", "清空", "返回"];

// CC10 v2 record page: session history from wx storage 'freezeStepCueV2'.
const KEY = 'freezeStepCueV2';

export default {
  data: { status: '', s0: '', s1: '', s2: '', s3: '', s4: '', best: '', evt: 'EVT: ready' },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { sessions: [], totalSteps: 0, rhythm: 1 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _recomputeRaw() {
    const st = this._load();
    const ss = (st.sessions || []).slice(-5).reverse();
    const row = function (s) { return s ? (s.date + ' · ' + s.rhythm + ' · ' + s.steps + ' 步 · ' + s.result) : '—'; };
    let best = 0;
    (st.sessions || []).forEach(function (s) { if (s.steps > best) best = s.steps; });
    this.setData({
      status: '会话记录：共 ' + (st.sessions || []).length + ' 次 · 累计 ' + (st.totalSteps || 0) + ' 步',
      s0: row(ss[0]), s1: row(ss[1]), s2: row(ss[2]), s3: row(ss[3]), s4: row(ss[4]),
      best: '单次最多 ' + best + ' 步（只记本人走出的步数，不做医疗评估）'
    });
  },
  clearTap() { const st = this._load(); st.sessions = []; st.totalSteps = 0; this._save(st); this.setData({ evt: 'EVT: records cleared' }); this._recompute(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  speakTap() { const st = this._load(); this._speak('共记录' + (st.sessions || []).length + '次，累计' + (st.totalSteps || 0) + '步。'); },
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
    <text class="band">会话记录</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ best }}</text>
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
