<script def>
{
  "title": "Trace Knots",
  "navigationBarTitleText": "绳结描红 · 练习"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const LABELS = ["去验形", "念要点", "回看上一步", "换一个结", "BACK"];

import { loadKey, speak } from '../../judge.js';
import { KNOTS } from '../../knots.js';

// TR05 练习主页（描红主页）：中央范本区是本步绳结线条示意图的文字
// 描述（绳走向与交叉点）；右侧步骤栏给步名、本步要点、粗查清单与
// 前后步。步进由进度键的 step 决定：只有验形页放行才 +1，本页的
// 「回看上一步」只是看，不改进度。TTS 同步念本步要点。
const PROG = 'trace.trace-knots.v1';
const TMP = 'trace.knots.tmp';
const ACTS = ['打好了，去验形', '念要点', '回看上一步', '换一个结', 'BACK'];

export default {
  data: {
    status: '照着范本打这一步，打完举到眼前验形',
    headLine: '',
    stepLine: '',
    tipLine: '',
    diagramLine: '',
    checksLine: '',
    railLine: '',
    focusLine: '',
    evt: 'EVT: ready',
    ver: 'v1.1.0'
  },
  onLoad() {
    this._focus = 0; this._peek = -1;
    const t = loadKey(TMP, { knot: KNOTS[0].id });
    this._knot = KNOTS.filter(function (w) { return w.id === t.knot; })[0] || KNOTS[0];
    this._render(true);
  },
  onShow() { this._peek = -1; this._render(false); },
  _step() {
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    const rec = (p.done || {})[this._knot.id] || { step: 0 };
    return Math.min(rec.step || 0, this._knot.steps.length);
  },
  _viewStep() { return this._peek >= 0 ? this._peek : this._step(); },
  onReady() { this._ready = true; this._draw(); },
  _render() { this._renderRaw.apply(this, arguments); this._draw(); },
  _draw() { try { L.draw(this, 'practice', LABELS); } catch (e) {} },
  _renderRaw(speakTip) {
    const w = this._knot;
    const cur = this._step();
    const vs = this._viewStep();
    if (cur >= w.steps.length) {
      this.setData({
        headLine: w.name + ' · 全部 ' + w.steps.length + ' 步已验完',
        stepLine: '去结算页收尾',
        tipLine: '每一步都过了验形，去结算这个结',
        diagramLine: '',
        checksLine: '',
        railLine: '', focusLine: '焦点：' + ACTS[this._focus] + '（上下切换，Enter 执行）'
      });
      return;
    }
    const s = w.steps[vs];
    const prev = vs > 0 ? w.steps[vs - 1].t : '（起步）';
    const next = vs < w.steps.length - 1 ? w.steps[vs + 1].t : '（最后一步）';
    this.setData({
      headLine: w.name + '（' + w.use + ' · ' + w.rope + '）',
      stepLine: '第 ' + (vs + 1) + ' 步 / 共 ' + w.steps.length + ' 步 · ' + s.t + (this._peek >= 0 ? '（回看中，不是当前步）' : ''),
      tipLine: s.tip,
      diagramLine: '范本：' + s.diagram,
      checksLine: '本步粗查：' + s.checks.join('；'),
      railLine: '上一步：' + prev + ' → 下一步：' + next,
      focusLine: '焦点：' + ACTS[this._focus] + '（上下切换，Enter 执行，点头=去验形）'
    });
    if (speakTip && this._peek < 0) speak(s.t + '。' + s.tip);
  },
  checkTap() {
    if (this._peek >= 0) { this._peek = -1; this._render(false); return; }
    if (this._step() >= this._knot.steps.length) { try { wx.navigateTo({ url: '/pages/finish/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } return; }
    try { wx.navigateTo({ url: '/pages/check/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); }
  },
  speakTap() { const vs = this._viewStep(); const s = this._knot.steps[Math.min(vs, this._knot.steps.length - 1)]; if (s) speak(s.t + '。' + s.tip); this.setData({ evt: 'EVT: speak tip' }); },
  peekTap() {
    if (this._peek >= 0) { this._peek = -1; this.setData({ evt: 'EVT: peek off' }); }
    else {
      const cur = this._step();
      if (cur <= 0) { this.setData({ status: '还没有上一步可回看', evt: 'EVT: peek none' }); return; }
      this._peek = cur - 1; this.setData({ evt: 'EVT: peek step ' + cur });
    }
    this._render(false);
  },
  galleryTap() { try { wx.navigateTo({ url: '/pages/gallery/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  actTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._focus = idx; this.doAct(); },
  doAct() {
    if (this._focus === 0) this.checkTap();
    else if (this._focus === 1) this.speakTap();
    else if (this._focus === 2) this.peekTap();
    else if (this._focus === 3) this.galleryTap();
    else this.backTap();
  },
  moveTap(d) { this._focus = (this._focus + d + ACTS.length) % ACTS.length; this.setData({ evt: 'EVT: focus ' + ACTS[this._focus] }); this._render(false); },
  onHeadGesture(event) { const d = (event && event.detail) || event || {}; const g = d.gesture || d.type || ''; if (g === 'nod') this.checkTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up
  // pairs so a long press never executes twice and Backspace backs one layer.
  _key(event, phase) {
    var key = event.code || event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Backspace'].indexOf(key) < 0) return;
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    if (!L.keyOnce(key, phase)) return;
    if (key === 'Enter') { this.doAct(); return; }
    if (key === 'ArrowUp') { this.moveTap(-1); return; }
    if (key === 'ArrowDown') { this.moveTap(1); return; }
    if (key === 'ArrowLeft' && this.pageFlip) { this.pageFlip(-1); return; }
    if (key === 'ArrowRight' && this.pageFlip) { this.pageFlip(1); return; }
    if (key === 'Backspace') {
      if (this.backTap) { this.backTap(); return; }
      try { wx.navigateBack({}); } catch (e) {}
    }
  }

};
</script>

<page>
  <view class="page">
    <text class="band">绳结描红 · 练习</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ railLine }}</text>
    <text class="foot">{{ evt }} · {{ ver }} · TR05</text>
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
