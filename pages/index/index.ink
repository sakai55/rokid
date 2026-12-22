<script def>
{
  "title": "Trace Plating",
  "navigationBarTitleText": "摆盘描红 · 今日"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const LABELS = ["继续练", "构图集", "结算", "我的进度"];

import { loadKey, saveKey, speak } from '../../judge.js';
import { PLATINGS } from '../../platings.js';

// TR07 今日页：没摆完的构图优先续练 + 今日推荐 + 总进度。
const PROG = 'trace.trace-plating.v1';
const TMP = 'trace.plating.tmp';
const MENU = ['继续练', '构图集', '结算', '我的进度'];

export default {
  data: {
    status: '摆盘描红：一步一摆，一摆一对，过与不过你自定',
    contLine: '',
    todayLine: '',
    sumLine: '',
    focusLine: '',
    evt: 'EVT: ready',
    ver: 'v1.1.0'
  },
  onLoad() { this._focus = 0; this._render(); },
  onShow() { this._render(); },
  _prog() { return loadKey(PROG, { done: {}, today: '', lastItem: '' }); },
  _plating(id) { return PLATINGS.filter(function (w) { return w.id === id; })[0] || PLATINGS[0]; },
  _todayPlating() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const doy = Math.floor((now - start) / 86400000);
    return PLATINGS[doy % PLATINGS.length];
  },
  _current() {
    const p = this._prog();
    if (p.lastItem) {
      const w = this._plating(p.lastItem);
      const rec = (p.done || {})[w.id] || { step: 0, count: 0 };
      if ((rec.step || 0) > 0 && (rec.step || 0) < w.steps.length) return w;
    }
    return this._todayPlating();
  },
  onReady() { this._ready = true; this._draw(); },
  _render() { this._renderRaw.apply(this, arguments); this._draw(); },
  _draw() { try { L.draw(this, 'index', LABELS); } catch (e) {} },
  _renderRaw() {
    const p = this._prog();
    const cur = this._current();
    const rec = (p.done || {})[cur.id] || { step: 0, count: 0 };
    const tw = this._todayPlating();
    let kinds = 0, total = 0;
    Object.keys(p.done || {}).forEach(function (k) { const r = p.done[k]; if (r && r.count > 0) kinds++; total += (r.count || 0); });
    saveKey(TMP, { plating: cur.id });
    this.setData({
      contLine: (rec.step > 0 && rec.step < cur.steps.length)
        ? '续练：' + cur.name + ' 摆到第 ' + (rec.step + 1) + ' 步 / 共 ' + cur.steps.length + ' 步'
        : '新开：' + cur.name + '（' + cur.level + ' · ' + cur.steps.length + ' 步 · ' + cur.dish + '）',
      todayLine: '今日推荐：' + tw.name + '（' + tw.steps.length + ' 步）',
      sumLine: '构图集：已完成 ' + kinds + ' / ' + PLATINGS.length + ' 套 · 累计完成 ' + total + ' 次',
      focusLine: '焦点：' + MENU[this._focus] + '（上下切换，Enter 执行，点头=执行）'
    });
  },
  _go(url) { try { wx.navigateTo({ url: url }); } catch (e) { this.setData({ evt: 'EVT: nav FAIL E8001' }); } },
  doAct() {
    if (this._focus === 0) this._go('/pages/practice/index');
    else if (this._focus === 1) this._go('/pages/gallery/index');
    else if (this._focus === 2) this._go('/pages/finish/index');
    else this._go('/pages/progress/index');
  },
  actTap(e) { const idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN; if (!isNaN(idx)) this._focus = idx; this.doAct(); },
  moveTap(d) { this._focus = (this._focus + d + MENU.length) % MENU.length; this.setData({ evt: 'EVT: focus ' + MENU[this._focus] }); this._render(); },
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
    <text class="band">摆盘描红 · 今日</text>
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
