<script def>
{
  "title": "Nichijo Origami",
  "navigationBarTitleText": "Nichijo Origami"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["nextTap", "prevTap", "workTap", "backTap"];
const LABELS = ["次へ", "前へ", "作品", "戻る"];

// JP22 origami mode: hands-busy step guide.
// Three works with real step lists (8/6/7 steps). A nod (or NEXT) advances
// one step; progress is persisted after every step, finishing a work records
// it and moves to the next work.
const KEY = 'nichijoSetV1';
const WORKS = [
  { name: 'つる', steps: ['紙を三角に折る', 'もう一度三角に折る', '開いて四角の跡をつける', '角を中心に合わせる', '裏返して同じように折る', '首と尾を引き出す', 'くちばしを折る', '羽を広げて完成'] },
  { name: 'かぶと', steps: ['三角に折る', '両角を下に折る', '下の辺を上に折る', '裏返して同じように折る', '角を内側にしまう', '広げて完成'] },
  { name: 'ふうせん', steps: ['四角に折って跡をつける', '四隅を中心に合わせる', '裏返して同じように折る', '吹き口を残して折る', 'そっと息を入れる', '角を整える', '膨らませて完成'] }
];

export default {
  data: { status: '', work: '', stepBig: '', stepText: '', bar: '', evt: 'EVT: ready' },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'origami', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  onLoad() {
    const st = this._load();
    const og = st.origami || { done: [], work: 0, step: 0 };
    this._work = og.work || 0; this._step = og.step || 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { proof: null, laundry: [], origami: { done: [], work: 0, step: 0 } }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _persist() {
    const st = this._load();
    st.origami = st.origami || { done: [], work: 0, step: 0 };
    st.origami.work = this._work; st.origami.step = this._step;
    this._save(st);
  },

  _recomputeRaw() {
    const w = WORKS[this._work];
    let bar = '';
    for (let i = 0; i < w.steps.length; i++) bar += (i < this._step ? '●' : (i === this._step ? '◉' : '○'));
    this.setData({
      status: '両手がふさがっていても、うなずきで進めます',
      work: '作品 ' + (this._work + 1) + ' / 3 ・ ' + w.name,
      stepBig: '手順 ' + (this._step + 1) + ' / ' + w.steps.length,
      stepText: w.steps[this._step],
      bar: bar
    });
  },
  nextTap() {
    const w = WORKS[this._work];
    if (this._step + 1 >= w.steps.length) {
      const st = this._load();
      st.origami = st.origami || { done: [], work: 0, step: 0 };
      st.origami.done = st.origami.done || [];
      if (st.origami.done.indexOf(w.name) < 0) st.origami.done.push(w.name);
      this._work = (this._work + 1) % WORKS.length; this._step = 0;
      st.origami.work = this._work; st.origami.step = 0;
      this._save(st);
      this._speak(w.name + 'が完成しました。記録しました。');
      this.setData({ evt: 'EVT: work finished - ' + w.name });
      this._recompute();
      return;
    }
    this._step++;
    this._persist();
    this._speak(WORKS[this._work].steps[this._step]);
    this._recompute();
  },
  prevTap() { if (this._step > 0) { this._step--; this._persist(); } this._recompute(); },
  workTap() { this._work = (this._work + 1) % WORKS.length; this._step = 0; this._persist(); this._recompute(); },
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
    <text class="band">おりがみ手順</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ work }}</text>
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
