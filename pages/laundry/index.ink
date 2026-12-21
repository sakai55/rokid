<script def>
{
  "title": "Nichijo Laundry",
  "navigationBarTitleText": "Nichijo Laundry"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["startTap", "timeTap", "nextTap", "stopTap", "backTap"];
const LABELS = ["開始", "時間", "次へ", "停止", "戻る"];

// JP22 laundry mode: countdown watch for 3 machines.
// End times are stored as timestamps in wx storage 'nichijoSetV1', so the
// watch survives leaving the page or the app; a 5-second tick refreshes the
// remaining time and announces the end once (TTS + on-screen state).
const KEY = 'nichijoSetV1';
const MACHINES = ['洗濯機 A', '洗濯機 B', '乾燥機'];
const PRESETS = [30, 45, 60];

export default {
  data: { status: '', m0: '', m1: '', m2: '', detail: '', evt: 'EVT: ready' },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'laundry', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  onLoad() {
    this._sel = 0; this._preset = 0; this._timer = null;
    const st = this._load();
    if (!st.laundry || st.laundry.length !== 3) { st.laundry = MACHINES.map(function (n) { return { name: n, endAt: 0, notified: false }; }); this._save(st); }
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
    const self = this;
    this._timer = setInterval(function () { self._tick(); }, 5000);
  },
  onHide() { if (this._timer) { try { clearInterval(this._timer); } catch (e) {} this._timer = null; } },
  onUnload() { if (this._timer) { try { clearInterval(this._timer); } catch (e) {} this._timer = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { proof: null, laundry: [], origami: { done: [], work: 0, step: 0 } }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _tick() {
    const st = this._load();
    let changed = false;
    (st.laundry || []).forEach(function (m) {
      if (m.endAt && m.endAt <= Date.now() && !m.notified) { m.notified = true; changed = true; this._speak(m.name + 'が終わりました。取り出してください。'); }
    }.bind(this));
    if (changed) this._save(st);
    this._recompute();
  },
  _fmtRemain(m) {
    if (!m.endAt) return '未開始';
    const r = Math.round((m.endAt - Date.now()) / 60000);
    if (r <= 0) return '終了';
    return 'あと ' + r + ' 分';
  },
  _recomputeRaw() {
    const st = this._load();
    const ms = st.laundry || [];
    const row = function (m, i) { return (i === this._sel ? '▶ ' : '· ') + m.name + ' …… ' + this._fmtRemain(m); }.bind(this);
    this.setData({
      status: '終了時刻は保存され、離れても数え続けます',
      m0: ms[0] ? row(ms[0], 0) : '', m1: ms[1] ? row(ms[1], 1) : '', m2: ms[2] ? row(ms[2], 2) : '',
      detail: '選択中: ' + MACHINES[this._sel] + ' ・ 時間設定 ' + PRESETS[this._preset] + ' 分'
    });
  },
  nextTap() { this._sel = (this._sel + 1) % MACHINES.length; this._recompute(); },
  timeTap() { this._preset = (this._preset + 1) % PRESETS.length; this._recompute(); },
  startTap() {
    const st = this._load();
    st.laundry[this._sel] = { name: MACHINES[this._sel], endAt: Date.now() + PRESETS[this._preset] * 60000, notified: false };
    this._save(st);
    this._speak(MACHINES[this._sel] + 'を始めました。' + PRESETS[this._preset] + '分後に知らせします。');
    this.setData({ evt: 'EVT: started - ' + MACHINES[this._sel] });
    this._recompute();
  },
  stopTap() {
    const st = this._load();
    st.laundry[this._sel] = { name: MACHINES[this._sel], endAt: 0, notified: false };
    this._save(st);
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
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix is ignored; L.keyOnce ledger dedupes down/up pairs and long press.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">ランドリー守候</text>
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
