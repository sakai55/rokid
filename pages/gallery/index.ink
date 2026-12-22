<script def>
{
  "title": "Trace Plating",
  "navigationBarTitleText": "摆盘描红 · 构图集"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const LABELS = [];

import { loadKey, saveKey } from '../../judge.js';
import { PLATINGS } from '../../platings.js';

// TR07 构图集：8 套构图分页陈列（每套标步数、难度、完成次数、摆到第几步），
// 选中写入 TMP 并进练习页；摆到一半的构图从断点续练，不重头。
const PROG = 'trace.trace-plating.v1';
const TMP = 'trace.plating.tmp';
const PER = 4;

export default {
  data: {
    status: '构图集：选一套开摆，半成品会续上',
    rows: ['', '', '', ''],
    pageLine: '',
    focusLine: '',
    evt: 'EVT: ready',
    ver: 'v1.1.0'
  },
  onLoad() { this._page = 0; this._focus = 0; this._render(); },
  onShow() { this._render(); },
  _items() { const base = this._page * PER; return PLATINGS.slice(base, base + PER); },
  _ctrls() { return this._items().map(function (w) { return '摆 ' + w.name; }).concat(['上一页', '下一页', 'BACK']); },
  onReady() { this._ready = true; this._draw(); },
  _render() { this._renderRaw.apply(this, arguments); this._draw(); },
  _draw() { try { L.draw(this, 'gallery', this._ctrls()); } catch (e) {} },
  _renderRaw() {
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    const items = this._items();
    const rows = ['', '', '', ''];
    for (let i = 0; i < items.length; i++) {
      const w = items[i];
      const rec = (p.done || {})[w.id] || { step: 0, count: 0 };
      let state = '没摆过';
      if ((rec.step || 0) > 0 && (rec.step || 0) < w.steps.length) state = '摆到第 ' + (rec.step + 1) + ' 步';
      else if ((rec.step || 0) >= w.steps.length) state = '待结算';
      rows[i] = w.name + ' · ' + w.level + ' · ' + w.steps.length + ' 步 · 完成 ' + (rec.count || 0) + ' 次 · ' + state;
    }
    const ctrls = this._ctrls();
    if (this._focus >= ctrls.length) this._focus = 0;
    this.setData({
      rows: rows,
      pageLine: '第 ' + (this._page + 1) + ' 页 / 共 ' + Math.ceil(PLATINGS.length / PER) + ' 页（' + PLATINGS.length + ' 套构图）',
      focusLine: '焦点：' + ctrls[this._focus] + '（上下切换，Enter 执行）'
    });
  },
  _pick(i) {
    const items = this._items();
    if (i < 0 || i >= items.length) return;
    saveKey(TMP, { plating: items[i].id });
    const p = loadKey(PROG, { done: {}, today: '', lastItem: '' });
    p.lastItem = items[i].id;
    saveKey(PROG, p);
    try { wx.navigateTo({ url: '/pages/practice/index' }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); }
  },
  doAct() {
    const n = this._items().length;
    if (this._focus < n) this._pick(this._focus);
    else if (this._focus === n) { if (this._page > 0) { this._page--; this._focus = 0; this._render(); } }
    else if (this._focus === n + 1) { if (this._page < Math.ceil(PLATINGS.length / PER) - 1) { this._page++; this._focus = 0; this._render(); } }
    else { try { wx.navigateBack({}); } catch (e) {} }
  },
  rowTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._pick(idx); },
  actTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._focus = idx; this.doAct(); },
  moveTap(d) { const ctrls = this._ctrls(); this._focus = (this._focus + d + ctrls.length) % ctrls.length; this.setData({ evt: 'EVT: focus ' + ctrls[this._focus] }); this._render(); },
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
    <text class="band">摆盘描红 · 构图集</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ pageLine }}</text>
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
