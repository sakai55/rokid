<script def>
{
  "title": "找回来的路",
  "navigationBarTitleText": "找回来的路"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC12 index: breadcrumb-tape overview. The horizontal tape shows the
// anchors dropped so far in walking order; the two subpages below it are
// the selection list (ArrowUp/ArrowDown cycles, Enter opens the selected
// subpage, marked with ▶). No map and no location API are used anywhere.
const KEY = 'retraceStepsV1';
const SUBS = [
  { name: '锚点记录', url: '/pages/anchors/index' },
  { name: '逆序引导', url: '/pages/guide/index' }
];

export default {
  data: { tape: '', status: '', s0: '', s1: '', detail: '', evt: '记录: 准备完成' },

  onReady() { this._draw(); },
  onLoad() { this._focus = 0;
    this._idx = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onShow() {
    this._idx = 0;
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { anchors: [], guides: [] }; },
  _recompute() {
    const st = this._load();
    const anchors = st.anchors || [];
    let tape = '起点';
    anchors.forEach(function (a) { tape += ' ●→'; });
    tape += anchors.length ? ' 现在' : '（还没有锚点）';
    const rows = SUBS.map(function (s, i) { return (i === this._idx ? '▶ ' : '　') + s.name; }.bind(this));
    const guides = st.guides || [];
    this.setData({
      tape: tape,
      status: '当前锚点 ' + anchors.length + ' 个 · 已完成逆序引导 ' + guides.length + ' 次',
      s0: rows[0], s1: rows[1],
      detail: anchors.length ? ('最近锚点: 锚点' + anchors.length + (anchors[anchors.length - 1].yawDeg !== null && anchors[anchors.length - 1].yawDeg !== undefined ? ' · 朝向约' + anchors[anchors.length - 1].yawDeg + '°' : ' · 朝向未记录') + ' ' + anchors[anchors.length - 1].at) : '先去“锚点记录”页：每个转弯/地标处点头落一个点。',
      evt: '记录: 锚点' + anchors.length + '个'
    }); this._draw();
  },
  openTap() { try { wx.navigateTo({ url: SUBS[this._idx].url }); } catch (e) {} },
  anchorsTap() { try { wx.navigateTo({ url: '/pages/anchors/index' }); } catch (e) {} },
  guideTap() { try { wx.navigateTo({ url: '/pages/guide/index' }); } catch (e) {} },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  nextTap() { this._idx = (this._idx + 1) % SUBS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + SUBS.length - 1) % SUBS.length; this._recompute(); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'index', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.openTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.openTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="anchorsTap">去落点</view><view class="btn" bindtap="guideTap">开始返回</view></view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#020d05;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#020d05;}
.btnrow{position:absolute;left:14px;top:312px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
