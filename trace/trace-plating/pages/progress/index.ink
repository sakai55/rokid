<script def>
{
  "title": "Trace Plating",
  "navigationBarTitleText": "摆盘描红 · 进度"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const LABELS = ["继续上次", "构图集", "翻下一页", "返回今日页"];

import { loadKey, saveKey } from '../../judge.js';
import { PLATINGS } from '../../platings.js';

// TR07 进度页：8 套构图逐个列完成次数、当前摆到第几步、改判与跳过
// 次数；汇总完成套数、累计次数。续练入口回到上次构图的断点。
const PROG = 'trace.trace-plating.v1';
const TMP = 'trace.plating.tmp';
const ACTS = ['继续上次构图', '构图集', '翻下一页', '返回今日页'];
const PER = 4;

export default {
  data: {
    status: '我的进度：摆过哪些、摆到哪了',
    rows: ['', '', '', ''],
    sumLine: '',
    focusLine: '',
    evt: 'EVT: ready',
    ver: 'v1.1.0'
  },
  onLoad() { this._focus = 0; this._page = 0; this._render(); },
  onShow() { this._render(); },
  onReady() { this._ready = true; this._draw(); },
  _render() { this._renderRaw.apply(this, arguments); this._draw(); },
  _draw() { try { L.draw(this, 'progress', LABELS); } catch (e) {} },
  _renderRaw() {
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    const base = this._page * PER;
    const rows = ['', '', '', ''];
    for (let i = 0; i < PER; i++) {
      const w = PLATINGS[base + i];
      if (!w) break;
      const rec = (p.done || {})[w.id] || { count: 0, step: 0, overrides: 0 };
      let state = '未开摆';
      if ((rec.step || 0) > 0 && (rec.step || 0) < w.steps.length) state = '摆到第 ' + (rec.step + 1) + ' 步';
      else if ((rec.step || 0) >= w.steps.length) state = '待结算';
      else if ((rec.count || 0) > 0) state = '可重摆';
      rows[i] = w.name + '：完成 ' + (rec.count || 0) + ' 次 · ' + state + ' · 改判 ' + (rec.overrides || 0) + ' 次 · 跳过 ' + (rec.skips || 0) + ' 次';
    }
    let kinds = 0, total = 0, overs = 0, skips = 0;
    Object.keys(p.done || {}).forEach(function (k) { const r = p.done[k]; if (r && r.count > 0) kinds++; total += (r.count || 0); overs += (r.overrides || 0); skips += (r.skips || 0); });
    this.setData({
      rows: rows,
      sumLine: '汇总：完成过 ' + kinds + ' / ' + PLATINGS.length + ' 套 · 累计 ' + total + ' 次 · 累计改判 ' + overs + ' 次 · 累计跳过 ' + skips + ' 次（共 2 页，焦点选「翻下一页」看全 8 套）',
      focusLine: '焦点：' + ACTS[this._focus] + '（上下切换，Enter 执行）'
    });
  },
  contTap() {
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    if (p.lastItem) saveKey(TMP, { plating: p.lastItem });
    try { wx.navigateTo({ url: '/pages/practice/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); }
  },
  galleryTap() { try { wx.navigateTo({ url: '/pages/gallery/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } },
  homeTap() { try { wx.navigateBack({ delta: 10 }); } catch (e) { try { wx.navigateTo({ url: '/pages/index/index' }); } catch (e2) {} } },
  pageFlip(d) {
    const pages = Math.ceil(PLATINGS.length / PER);
    this._page = (this._page + d + pages) % pages;
    this.setData({ evt: 'EVT: progress page ' + (this._page + 1) });
    this._render();
  },
  actTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._focus = idx; this.doAct(); },
  doAct() {
    if (this._focus === 0) this.contTap();
    else if (this._focus === 1) this.galleryTap();
    else if (this._focus === 2) this.pageFlip(1);
    else this.homeTap();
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
    <text class="band">摆盘描红 · 进度</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ sumLine }}</text>
    <text class="foot">{{ evt }} · {{ ver }} · TR07</text>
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
