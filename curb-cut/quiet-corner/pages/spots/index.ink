<script def>
{
  "title": "安静地点记录",
  "navigationBarTitleText": "安静地点记录"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["addTap", "nextTap", "backTap"];
const LABELS = ["保存这个地点", "换地点", "返回"];

// CC14 quiet-corner - spots page.
// Saved quiet spots, persisted in wx storage 'quietCornerV1'. Glasses have
// no keyboard, so a new spot name is chosen from six common place names
// (countable constant) and saved together with the last marked quiet
// direction (or "未定" when none is marked yet). ArrowUp/ArrowDown cycle
// the place name, Enter (main action) saves it, nod does the same.
const KEY = 'quietCornerV1';
const SPOT_NAMES = ['超市出口', '车站西口', '公园长椅', '图书馆角落', '商场楼梯间', '医院走廊尽头'];

export default {
  data: { pick: '', s0: '', s1: '', s2: '', s3: '', s4: '', countLine: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { quiet: null, spots: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'spots', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const spots = (st.spots || []).slice(-5);
    const rows = [];
    for (let i = 0; i < 5; i++) {
      if (i < spots.length) rows.push((spots[i].name) + ' · 往' + spots[i].dir + '走 · ' + spots[i].at);
      else rows.push('');
    }
    this.setData({
      pick: '新增地点：' + SPOT_NAMES[this._sel] + '（换地点切换，点头或保存标签存下）',
      s0: rows[0], s1: rows[1], s2: rows[2], s3: rows[3], s4: rows[4],
      countLine: '已存安静地点 ' + (st.spots || []).length + ' 个' + (st.quiet ? ' · 最近标记方向：' + st.quiet.dir : ' · 还没有标记方向，保存时方向记为未定')
    });
  },
  addTap() {
    const st = this._load();
    st.spots = st.spots || [];
    const dir = st.quiet ? st.quiet.dir : '未定';
    st.spots.push({ name: SPOT_NAMES[this._sel], dir: dir, at: new Date().toISOString().slice(0, 16) });
    this._save(st);
    this._speak('记下了，' + SPOT_NAMES[this._sel] + '，往' + dir + '走。');
    this.setData({ evt: 'EVT: spot saved - ' + SPOT_NAMES[this._sel] + ' ' + dir });
    this._recompute();
  },
  nextTap() { this._sel = (this._sel + 1) % SPOT_NAMES.length; this._recompute(); },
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
    if (g === 'nod') this.addTap();
  },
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
    <text class="band">安静地点记录</text>
    <text class="status">{{ pick }}</text>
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
