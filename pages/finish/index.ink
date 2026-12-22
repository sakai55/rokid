<script def>
{
  "title": "Trace Knots",
  "navigationBarTitleText": "绳结描红 · 结算"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const LABELS = ["结算这个结", "本人算完成", "换一个结", "看进度"];

import { loadKey, saveKey, speak } from '../../judge.js';
import { KNOTS } from '../../knots.js';

// TR05 结算页：一个结的收尾——已验步数、本轮本人改判次数、完成
// 记录。全部步验完可直接结算；没验完也可由本人改判结算（记
// partial 与一次 overrides），结算后本结步数清零、下次可重打。
const PROG = 'trace.trace-knots.v1';
const TMP = 'trace.knots.tmp';
const ACTS = ['结算这个结', '本人算完成（改判结算）', '换一个（结集）', '看进度'];

export default {
  data: {
    status: '结算：打完一个结，记上一笔',
    workLine: '',
    stepsLine: '',
    overLine: '',
    lastLine: '',
    focusLine: '',
    evt: 'EVT: ready',
    ver: 'v1.1.0'
  },
  onLoad() {
    this._focus = 0;
    const t = loadKey(TMP, { knot: KNOTS[0].id });
    this._knot = KNOTS.filter(function (w) { return w.id === t.knot; })[0] || KNOTS[0];
    this._render();
  },
  onShow() { this._render(); },
  onReady() { this._ready = true; this._draw(); },
  _render() { this._renderRaw.apply(this, arguments); this._draw(); },
  _draw() { try { L.draw(this, 'finish', LABELS); } catch (e) {} },
  _renderRaw() {
    const w = this._knot;
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    const rec = (p.done || {})[w.id] || { count: 0, step: 0, overrides: 0 };
    this.setData({
      workLine: w.name + '（' + w.level + ' · ' + w.steps.length + ' 步）已完成 ' + (rec.count || 0) + ' 次',
      stepsLine: '本轮已验 ' + Math.min(rec.step || 0, w.steps.length) + ' / ' + w.steps.length + ' 步' + ((rec.step || 0) >= w.steps.length ? '——全部验完，可直接结算' : '——还没验完，结算是本人改判'),
      overLine: '本轮本人改判 ' + (rec.runOverrides || 0) + ' 次 · 累计改判 ' + (rec.overrides || 0) + ' 次',
      lastLine: rec.lastAt ? ('上次完成：' + String(rec.lastAt).slice(0, 10)) : '这个结还没完成过',
      focusLine: '焦点：' + ACTS[this._focus] + '（上下切换，Enter 执行）'
    });
  },
  _settle(partial) {
    const w = this._knot;
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    p.done = p.done || {};
    const rec = p.done[w.id] || { count: 0, step: 0, overrides: 0 };
    if (!partial && (rec.step || 0) < w.steps.length) {
      this.setData({ status: '还没验完：要么回去打完，要么用「本人算完成」改判结算', evt: 'EVT: settle refused - steps remain' });
      return;
    }
    if ((rec.step || 0) === 0 && !rec.lastAt) {
      this.setData({ status: '这个结还没开打，先去打几步再来结算', evt: 'EVT: settle refused - not started' });
      return;
    }
    rec.count = (rec.count || 0) + 1;
    if (partial) { rec.overrides = (rec.overrides || 0) + 1; rec.partial = (rec.partial || 0) + 1; }
    rec.step = 0;
    rec.runOverrides = 0;
    rec.lastAt = new Date().toISOString();
    p.done[w.id] = rec;
    p.lastItem = w.id;
    p.today = new Date().toISOString().slice(0, 10);
    if (!saveKey(PROG, p)) { this.setData({ status: '保存失败：E5001（结算没落盘）', evt: 'EVT: settle save FAIL E5001' }); return; }
    this.setData({ status: '已记：' + w.name + '完成第 ' + rec.count + ' 次' + (partial ? '（本人改判结算）' : ''), evt: 'EVT: settled ' + w.id + ' count=' + rec.count });
    speak(w.name + '，已记完成');
    this._render();
  },
  settleTap() { this._settle(false); },
  overrideTap() { this._settle(true); },
  galleryTap() { try { wx.navigateTo({ url: '/pages/gallery/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } },
  progressTap() { try { wx.navigateTo({ url: '/pages/progress/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } },
  actTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._focus = idx; this.doAct(); },
  doAct() {
    if (this._focus === 0) this.settleTap();
    else if (this._focus === 1) this.overrideTap();
    else if (this._focus === 2) this.galleryTap();
    else this.progressTap();
  },
  moveTap(d) { this._focus = (this._focus + d + ACTS.length) % ACTS.length; this.setData({ evt: 'EVT: focus ' + ACTS[this._focus] }); this._render(); },
  onHeadGesture(event) { const d = (event && event.detail) || event || {}; const g = d.gesture || d.type || ''; if (g === 'nod') this.doAct(); },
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
    <text class="band">绳结描红 · 结算</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ overLine }}</text>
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
