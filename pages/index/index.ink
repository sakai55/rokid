<script def>
{
  "title": "看向代说",
  "navigationBarTitleText": "看向代说"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC16 say-by-looking - index 选场景（视线扇区：六个场景各一片扇区，焦点环末尾加「看记录」扇区）
// 焦点环共 7 项：0-5 场景，6 = 看记录（v1.2.2：记录页不再只能靠屏上按钮进入，
// 滑动可达、Enter/点头进入；场景选中持久化只存 0-5，焦点停在记录项不覆盖上次场景）。
var SCENES = ['买药', '问路', '点餐', '买票', '找厕所', '求助'];
var ROWY = [18, 46, 74, 102, 130, 158, 186];
var HALF = 13;
var REC = 6;

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = L.load(); this._idx = (typeof st.selected === 'number' && SCENES[st.selected]) ? st.selected : 0; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recompute() {
    var st = L.load();
    var n = st.records ? st.records.length : 0;
    if (this._idx === REC) {
      this.setData({
        status: '看向记录 — 点头进入翻看，滑动回场景',
        info: '选中「看记录」· 已代说 ' + n + ' 条 · 保存在本机',
        evt: 'EVT: record-entry v' + L.VERSION
      });
      return;
    }
    this.setData({
      status: '看向场景 — 滑动换扇区，点头进入',
      info: '选中「' + SCENES[this._idx] + '」· 4句候选 · 已代说 ' + n + ' 条',
      evt: 'EVT: scene ' + SCENES[this._idx] + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'sectorCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var i;
    for (i = 0; i < 7; i++) L.wedge(ctx, ROWY[i] - HALF, ROWY[i] + HALF, i === this._idx, false);
    L.sectorFrame(ctx, ROWY[0] - HALF, ROWY[6] + HALF);
    for (i = 0; i < 6; i++) {
      var hot = i === this._idx;
      L.dot(ctx, L.TX - 18, ROWY[i], hot);
      L.sceneGlyph(ctx, i, L.TX + 24, ROWY[i], 13, hot);
      L.text(ctx, SCENES[i], L.TX + 54, ROWY[i] + (hot ? 7 : 6), (hot ? 'bold 20px' : '16px') + ' sans-serif', hot ? L.C_HI : L.C_DIM);
      L.text(ctx, '候选4句', L.TX + 132, ROWY[i] + 5, '11px sans-serif', hot ? L.C_MD : L.C_DIM);
      if (hot) L.line(ctx, L.TX + 54, ROWY[i] + 12, L.TX + 54 + SCENES[i].length * 20 + 8, ROWY[i] + 12, 2.4, L.C_HI);
    }
    // 焦点环末项「看记录」：声波小图（已说出的话）区别于场景线描，选中高亮同场景扇区
    var rHot = this._idx === REC;
    var recs = L.load().records;
    var rn = recs ? recs.length : 0;
    L.dot(ctx, L.TX - 18, ROWY[REC], rHot);
    L.waves(ctx, L.TX + 16, ROWY[REC], false, !rHot);
    L.text(ctx, '看记录', L.TX + 54, ROWY[REC] + (rHot ? 7 : 6), (rHot ? 'bold 20px' : '16px') + ' sans-serif', rHot ? L.C_HI : L.C_DIM);
    L.text(ctx, '已代说 ' + rn + ' 条', L.TX + 132, ROWY[REC] + 5, '11px sans-serif', rHot ? L.C_MD : L.C_DIM);
    if (rHot) L.line(ctx, L.TX + 54, ROWY[REC] + 12, L.TX + 54 + 3 * 20 + 8, ROWY[REC] + 12, 2.4, L.C_HI);
    L.eye(ctx, false);
    L.textC(ctx, '我看着对方', L.EYE.x, 28, '11px sans-serif', L.C_DIM);
    if (ctx.flush) ctx.flush();
  },
  nextTap() { this._idx = (this._idx + 1) % 7; this._saveSel(); this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + 6) % 7; this._saveSel(); this._recompute(); this._draw(); },
  // 只持久化场景选中（0-5）；焦点在「看记录」时不覆盖上次场景，重进仍恢复该场景
  _saveSel() { if (this._idx > 5) return; var st = L.load(); st.selected = this._idx; L.save(this, st); },
  sub0Tap() { this._saveSel(); L.nav(this, '/pages/phrases/index'); },
  sub1Tap() { this._saveSel(); L.nav(this, '/pages/record/index'); },
  // 主确认（Enter/点头）按焦点分发：场景→选句代说（原语义不变），看记录→记录页
  primaryTap() { if (this._idx === REC) this.sub1Tap(); else this.sub0Tap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Simulator 滑动只送 keyup；真机 down+up 成对。双监听 + lib.keyOnce 去重（见 lib.js）。
  // v1.2.4：屏上标签为非交互 view（无可聚焦按钮），滑动只移扇区/句子，执行只认 Enter 单击/点头；
  // onKeyUp 首行 preventDefault 拦宿主默认导航/激活（对齐 exit-radar）。
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this.primaryTap(); return; } if (key === 'ArrowUp') { this.prevTap(); return; } if (key === 'ArrowDown') { this.nextTap(); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">看向代说 · 选场景</text>
    <text class="status">{{ status }}</text>
    <canvas id="sectorCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <view class="btn main">选句代说</view>
      <view class="btn">看记录</view>
      <view class="btn">下一个</view>
      <view class="btn">上一个</view>
    </view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:224px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:12px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.btnrow{display:flex;flex-direction:row;margin-top:4px;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid #40ff5e;border-radius:8px;font-size:13px;padding:5px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
