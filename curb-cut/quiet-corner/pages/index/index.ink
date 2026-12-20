<script def>
{
  "title": "安静角",
  "navigationBarTitleText": "安静角"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["scanTap", "spotsTap"];
const LABELS = ["扫描安静方向", "安静地点记录"];

// CC14 quiet-corner - overload overview (home page).
// Sensory-overload design: when voices and lights arrive together, the
// only question is "which way is quietest". This page shows that one
// answer (or that none is marked yet) and today's saved-spot count, and
// nothing else. State lives in wx storage 'quietCornerV1'.
// Home key contract: ArrowUp/ArrowDown cycle the two destination rows
// (marked with ▶), Enter opens the selected sub-page.
const KEY = 'quietCornerV1';
const DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];

export default {
  data: { status: '', center: '', ring: '', countLine: '', m0: '', m1: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._sel = 0; this._focus = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { quiet: null, spots: [] }; },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._sel = this._focus; this._recomputeRaw(); this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const q = st.quiet;
    const ring = DIRS.map(function (d) { return (q && q.dir === d) ? '▶' + d : d; }).join(' · ');
    this.setData({
      status: '过载时，只问一件事：往哪边走最安静',
      center: q ? q.dir : '？',
      ring: ring,
      countLine: q ? ('已标记最安静方向：往' + q.dir + '走 · ' + q.at) : '还没有标记：去扫描页慢慢转一圈，感觉到最安静时点头',
      m0: (this._sel === 0 ? '▶ ' : '· ') + '扫描安静方向',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '安静地点记录（今日 ' + (st.spots || []).length + ' 个）'
    });
  },
  scanTap() { try { wx.navigateTo({ url: '/pages/scan/index' }); } catch (e) {} },
  spotsTap() { try { wx.navigateTo({ url: '/pages/spots/index' }); } catch (e) {} },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every action and is ignored, never executed.
  _key(event, phase) { var key = event.code || event.key; if (key === 'GlobalHook') return; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } },
};
</script>

<page>
  <view class="page">
    <text class="band">安静角</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ countLine }}</text>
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
