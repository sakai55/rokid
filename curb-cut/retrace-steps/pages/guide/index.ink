<script def>
{
  "title": "逆序引导",
  "navigationBarTitleText": "逆序引导"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC12 guide: walk the anchors back in reverse, one segment at a time.
// Only the current segment is shown in large type. Nod or Enter confirms
// arrival at that anchor and moves to the next segment; when the last
// segment is confirmed, the completed guide is announced and persisted.
// Direction reference is the recorded yaw of the target anchor, or pure
// order when the anchor was stored without a yaw. No map is involved.
const KEY = 'retraceStepsV1';

export default {
  data: { big: '', progress: '', detail: '', evt: '记录: 准备完成' },

  onReady() { this._draw(); },
  onLoad() { this._focus = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._step = 0;
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { anchors: [], guides: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _time() { const d = new Date(); const p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); },
  _reversed() { const st = this._load(); return (st.anchors || []).slice().reverse(); },
  _recompute() {
    const rev = this._reversed();
    if (!rev.length) {
      this.setData({
        big: '还没有锚点',
        progress: '0 / 0 段',
        detail: '先去“锚点记录”页：每个转弯/地标处点头落一个点，再回来。',
        evt: '记录: 无锚点'
      });
      return;
    }
    if (this._step >= rev.length) this._step = rev.length - 1;
    const a = rev[this._step];
    const yawTxt = (a.yawDeg !== null && a.yawDeg !== undefined) ? ('，落点时朝向约' + a.yawDeg + '°') : '（该点无朝向记录，按顺序走）';
    let dots = '';
    for (let i = 0; i < rev.length; i++) dots += (i < this._step ? '● ' : (i === this._step ? '◉ ' : '○ '));
    this.setData({
      big: '第' + (this._step + 1) + '段：回到锚点' + a.n + yawTxt,
      progress: '逆序第 ' + (this._step + 1) + ' / ' + rev.length + ' 段 · ' + dots,
      detail: '走到这个锚点，到了就点头或按确定键，再给下一段。',
      evt: '记录: 引导第' + (this._step + 1) + '/' + rev.length + '段'
    }); this._draw();
  },
  confirmTap() {
    const rev = this._reversed();
    if (!rev.length) { this.setData({ evt: 'EVT: 还没有锚点，先去落点' }); return; }
    if (this._step >= rev.length - 1) {
      const st = this._load();
      if (!st.guides) st.guides = [];
      st.guides.push({ anchors: rev.length, at: this._time(), date: new Date().toISOString().slice(0, 10) });
      this._save(st);
      this._speak('已经回到起点，引导完成。');
      this.setData({ evt: '记录: 引导完成 ' + rev.length + '段' });
      this._step = 0;
    } else {
      this._step++;
      this._speak('下一段。');
    }
    this._recompute();
  },
  nextTap() { const rev = this._reversed(); if (!rev.length) return; this._step = Math.min(rev.length - 1, this._step + 1); this._recompute(); },
  prevTap() { if (this._step > 0) this._step--; this._recompute(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'guide', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.confirmTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.confirmTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="confirmTap">到了，下一段</view><view class="btn" bindtap="backTap">返回</view></view>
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
