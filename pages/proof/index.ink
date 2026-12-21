<script def>
{
  "title": "Nichijo Proof",
  "navigationBarTitleText": "Nichijo Proof"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["photoTap", "manualTap", "nextTap", "replayTap", "prevTap", "backTap"];
const LABELS = ["写真", "手動", "次へ", "再生", "前へ", "戻る"];

// JP22 proof mode: leave-home evidence checklist.
// Five points (gas, front-door lock, window lock, water, air conditioner).
// Each point is proven either by a real camera photo (ImageCapture.takePhoto,
// CAMERA permission declared) or by an explicit manual check - the mode is
// recorded honestly ('写真' vs '手動', with the time). When all five are
// proven, the record is stored and can be replayed after leaving home.
const KEY = 'nichijoSetV1';
const POINTS = ['ガスコンロ', '玄関の鍵', '窓の鍵', '水道', 'エアコン'];

export default {
  data: { status: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', evt: 'EVT: ready' },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'proof', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  onLoad() {
    this._idx = 0; this._marks = POINTS.map(function () { return null; });
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { proof: null, laundry: [], origami: { done: [], work: 0, step: 0 } }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _time() { const d = new Date(); const p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); },

  _recomputeRaw() {
    const rows = POINTS.map(function (name, i) {
      const m = this._marks[i];
      return (i === this._idx ? '▶ ' : '· ') + name + (m ? (' …… ' + m.mode + ' ' + m.at) : ' …… 未');
    }.bind(this));
    const done = this._marks.filter(Boolean).length;
    this.setData({
      status: '出発前チェック: ' + done + ' / 5 済み',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3], r4: rows[4],
      detail: done >= 5 ? '全部そろいました。出発できます（記録は今日の分として保存済み）。' : ('今の項目: ' + POINTS[this._idx] + ' ・ 写真で残すか、手動で確認してください。')
    });
  },
  _mark(mode) {
    this._marks[this._idx] = { mode: mode, at: this._time() };
    if (this._marks.filter(Boolean).length >= 5) {
      const st = this._load();
      st.proof = { date: new Date().toISOString().slice(0, 10), at: this._time(), points: this._marks.map(function (m, i) { return { name: POINTS[i], mode: m.mode, at: m.at }; }) };
      this._save(st);
      this._speak('全部のチェックが終わりました。記録を保存しました。');
    }
    this._recompute();
  },
  async photoTap() {
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('camera n/a');
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      const track = stream.getVideoTracks()[0];
      if (typeof ImageCapture === 'undefined') throw new Error('ImageCapture n/a');
      const cap = new ImageCapture(track);
      await cap.takePhoto({ mode: 'default' });
      try { track.stop(); } catch (e) {}
      this.setData({ evt: 'EVT: photo taken - ' + POINTS[this._idx] });
      this._mark('写真');
    } catch (e) {
      this.setData({ evt: 'EVT: photo failed (' + String(e).slice(0, 60) + ') - 手動確認できます' }); this._draw();
    }
  },
  manualTap() { this._mark('手動'); this.setData({ evt: 'EVT: manual check - ' + POINTS[this._idx] }); },
  nextTap() { this._idx = (this._idx + 1) % POINTS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + POINTS.length - 1) % POINTS.length; this._recompute(); },
  replayTap() {
    const st = this._load();
    if (st.proof && st.proof.points) {
      const first = st.proof.points[0];
      this._speak('今日の記録です。' + first.name + 'は' + first.at + 'に' + first.mode + 'で確認しました。全五か所そろっています。');
      this.setData({ evt: 'EVT: replay - ' + st.proof.date + ' ' + st.proof.at }); this._draw();
    } else {
      this._speak('今日の記録はまだありません。');
      this.setData({ evt: 'EVT: no record yet' }); this._draw();
    }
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
    if (g === 'nod') this.nextTap();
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
    <text class="band">でかける前チェック</text>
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
