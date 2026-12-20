<script def>
{
  "title": "真境漫游",
  "navigationBarTitleText": "真境漫游"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, clearSave, demoState, activeQuestOf } from '../../world.js';
import { ctxOf, flush, txt, drawWrap, horizon, sceneProp, npcFigure, door, HI, MD, DIM, BG, CW, CH } from '../../draw.js';

var ACTS = ['继续漫游', '拍照建房', '世界地图', '角色存档', 'DEMO世界', '清空重开'];

export default {
  data: {
    status: '字界在等你落笔', evt: 'EVT: 滑动选 · 单击/点头确认', ver: 'v' + VERSION,
    cls0: 'act hot', cls1: 'act', cls2: 'act', cls3: 'act', cls4: 'act', cls5: 'act'
  },
  onLoad() {
    this._focus = 0; this._confirmClear = false; this._tick = 0;
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 900);
    this._render();
  },
  onReady() { this._draw(); },
  onShow() { this._state = load() || this._state; this._render(); },
  onHide() { if (this._timer) clearInterval(this._timer); this._timer = null; },
  onUnload() { if (this._timer) clearInterval(this._timer); },
  onHeadGesture(event) {
    var d = (event && event.detail) || event || {};
    if ((d.gesture || d.type || '') === 'nod') this.doAct();
  },
  onKeyDown(event) { this._keyEvent(event, 'down'); },
  onKeyUp(event) { this._keyEvent(event, 'up'); },
  // Simulator 只送 keyup 不送 keydown、bindtap 不触发、Enter 通、无点头/朝向；
  // 真机 keydown+keyup 成对到达。双监听 + 去重：keydown 处理并记账，
  // 配对的 keyup 吞掉；无配对 keydown 的 keyup（模拟器）照常处理。
  _keyEvent(event, phase) {
    // 防宿主默认返回：keyup Backspace 的宿主 navigateBack 会与页面返回叠加退两层
    // （选门态应只取消选门）。必须在去重 return 之前调用，配对 keyup 被吞时也要防。
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    var _c = (event && event.code) || (event && event.key) || '';
    if (phase === 'down') { this._downSeen = this._downSeen || {}; this._downSeen[_c] = true; }
    else if (this._downSeen && this._downSeen[_c]) { delete this._downSeen[_c]; return; }
    var code = (event && event.code) || (event && event.key) || '';
    if (code === 'ArrowDown') this._move(1);
    else if (code === 'ArrowUp') this._move(-1);
    else if (code === 'Enter' || code === 'GlobalHook') this.doAct();
    else if (code === 'Backspace') this.setData({ evt: 'EVT: 双击返回（宿主处理退出）' });
  },
  _move(d) {
    this._focus = (this._focus + d + ACTS.length) % ACTS.length;
    this._confirmClear = false;
    this._render();
  },
  actTap(e) {
    var idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN;
    if (!isNaN(idx)) this._focus = idx;
    this.doAct();
  },
  _nav(url) {
    try { wx.navigateTo({ url: url }); }
    catch (e) { fail(ERR.NAV, e); this.setData({ evt: 'EVT: ' + ERR.NAV + ' 页面切换失败' }); }
  },
  doAct() {
    var s = this._state;
    var hasWorld = s && s.order && s.order.length > 0;
    if (this._focus === 0) {
      if (hasWorld) this._nav('/pages/room/index');
      else this.setData({ status: '还没有房间——先拍照建第一间房，或进 DEMO 世界', evt: 'EVT: 无存档世界' });
    } else if (this._focus === 1) this._nav('/pages/create/index');
    else if (this._focus === 2) {
      if (hasWorld) this._nav('/pages/map/index');
      else this.setData({ status: '地图还是空的——先建一间房', evt: 'EVT: 无房间' });
    } else if (this._focus === 3) this._nav('/pages/hero/index');
    else if (this._focus === 4) {
      if (!hasWorld || s.demo) {
        this._state = demoState();
        save(this._state);
        this.setData({ status: 'DEMO 世界已生成（模板房间，非真实拍照）', evt: 'EVT: DEMO seed saved' });
        this._render();
        this._nav('/pages/room/index');
      } else {
        this.setData({ status: '已有真实世界，不覆盖——清空重开后才能进 DEMO', evt: 'EVT: DEMO refused, real save exists' });
      }
    } else if (this._focus === 5) {
      if (!this._confirmClear) {
        this._confirmClear = true;
        this.setData({ status: '再点一次「清空重开」将删掉本地世界（不可恢复）', evt: 'EVT: clear armed' });
      } else {
        clearSave();
        this._state = null; this._confirmClear = false;
        this.setData({ status: '世界已清空，字界重新空白', evt: 'EVT: save cleared' });
        this._render();
      }
    }
  },
  _render() {
    var s = this._state;
    var patch = { evt: 'EVT: 焦点「' + ACTS[this._focus] + '」· 滑动选 · 单击/点头确认' };
    for (var i = 0; i < ACTS.length; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    if (s && s.order.length) {
      var room = s.rooms[s.current];
      patch.status = (s.demo ? 'DEMO · ' : '') + '读界人 ' + s.player.level + ' 级 · ' +
        s.order.length + ' 间房 · 现于「' + (room ? room.name : '—') + '」';
    } else patch.status = '还没有世界——拍下第一间房，或先逛 DEMO';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state, blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    txt(ctx, '真境漫游', 18, 34, 'bold 34px sans-serif', HI);
    txt(ctx, 'RealMUD · 字界', 20, 62, '12px monospace', DIM);
    txt(ctx, '看 · 走 · 摆 · 动 · 说', 20, 84, 'bold 15px sans-serif', MD);
    drawWrap(ctx, '拍下眼前的真实场景，它就成为一间房；物久成灵，字褪生影，你来补字。',
      20, 108, '12px sans-serif', DIM, 250, 3, 17);
    horizon(ctx, 196);
    sceneProp(ctx, 'park', 338, 196, 64);
    npcFigure(ctx, 418, 196, 56, MD, blink);
    door(ctx, 272, 196, 62, '东', '', this._focus === 0, blink);
    if (s && s.order.length) {
      var room = s.rooms[s.current];
      var q = room ? activeQuestOf(s, room) : null;
      txt(ctx, '房间 ' + s.order.length + ' · 界尘 ' + s.player.dust + ' · 气血 ' +
        s.player.hp + '/' + s.player.hpMax, 20, 168, '12px monospace', MD);
      if (q) txt(ctx, '补字任务：' + q.title, 20, 188, '12px sans-serif', HI);
      else if (s.log && s.log[0]) txt(ctx, s.log[0], 20, 188, '11px sans-serif', DIM);
    } else {
      txt(ctx, '无存档 · 本地存档跨会话留存', 20, 172, '11px monospace', DIM);
    }
    txt(ctx, '单机先行 · 多人后置 · 未真机验证', 20, 228, '10px monospace', DIM);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">真境漫游 RealMUD</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">继续漫游</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">拍照建房</button>
      <button class="{{cls2}}" bindtap="actTap" data-idx="2">世界地图</button>
    </view>
    <view class="actions">
      <button class="{{cls3}}" bindtap="actTap" data-idx="3">角色存档</button>
      <button class="{{cls4}}" bindtap="actTap" data-idx="4">DEMO世界</button>
      <button class="{{cls5}}" bindtap="actTap" data-idx="5">清空重开</button>
    </view>
    <view class="foot-row">
      <text class="foot">{{evt}}</text>
      <text class="ver">{{ver}}</text>
    </view>
  </view>
</page>

<style>
.page { display: flex; flex-direction: column; height: 100vh; padding: 6px 14px; background-color: #000000; }
.head { display: flex; flex-direction: row; align-items: center; }
.title { color: #7dff9e; font-size: 17px; font-weight: 700; line-height: 21px; margin-right: 10px; }
.status { color: rgba(125,255,158,0.72); font-family: monospace; font-size: 10px; line-height: 13px; }
.cv { width: 452px; height: 252px; }
.actions { display: flex; flex-direction: row; gap: 7px; margin-top: 4px; }
.act { flex-grow: 1; color: rgba(125,255,158,0.78); border: 1px solid rgba(125,255,158,0.42); border-radius: 4px; padding: 3px; font-size: 12px; font-weight: 600; line-height: 16px; text-align: center; }
.hot { color: #000000; background-color: #7dff9e; border-color: #7dff9e; }
.foot-row { display: flex; flex-direction: row; justify-content: space-between; margin-top: 3px; }
.foot { color: rgba(125,255,158,0.6); font-family: monospace; font-size: 9px; line-height: 12px; }
.ver { color: rgba(125,255,158,0.45); font-family: monospace; font-size: 9px; line-height: 12px; }
</style>
