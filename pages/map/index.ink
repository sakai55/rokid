<script def>
{
  "title": "世界地图",
  "navigationBarTitleText": "世界地图"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, DIRS, DIR_ZH, geoDistBearing, moveTo, activeQuestOf } from '../../world.js';
import { geoOnce } from '../../sense.js';
import { ctxOf, flush, txt, drawWrap, HI, MD, DIM, FAINT, BG, CW, CH } from '../../draw.js';

var ACTS = ['前往选中房', '回当前房', '返回'];
var STEP = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

export default {
  data: {
    status: '世界地图', evt: 'EVT: 滑动选房 · 单击前往（相邻才可达）', ver: 'v' + VERSION,
    cls0: 'act hot', cls1: 'act', cls2: 'act'
  },
  onLoad() {
    this._focus = 0; this._sel = 0; this._tick = 0; this._here = null; this._msg = '';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
    geoOnce(function (anchor) { self._here = anchor; self._draw(); });
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 900);
    this._render();
  },
  onReady() { this._draw(); },
  onShow() { var s = load(); if (s) this._state = s; this._render(); },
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
    else if (code === 'Backspace') this._back();
  },
  // BFS 按 cardinal 出口给每间房定格子坐标（北上东右，与真实罗盘一致）
  _layout() {
    var s = this._state, pos = {};
    if (!s || !s.order.length) return pos;
    var start = s.home || s.order[0];
    pos[start] = [0, 0];
    var queue = [start];
    while (queue.length) {
      var id = queue.shift(), room = s.rooms[id];
      if (!room) continue;
      DIRS.forEach(function (d) {
        var nid = room.exits[d];
        if (nid && !pos[nid]) {
          pos[nid] = [pos[id][0] + STEP[d][0], pos[id][1] + STEP[d][1]];
          queue.push(nid);
        }
      });
    }
    var orphanX = 3;
    s.order.forEach(function (id) {
      if (!pos[id]) { pos[id] = [orphanX, 2]; orphanX += 1; }
    });
    return pos;
  },
  _move(d) {
    var n = this._state ? this._state.order.length : 0;
    if (n) this._sel = (this._sel + d + n) % n;
    this._render();
  },
  actTap(e) {
    var idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN;
    if (!isNaN(idx)) this._focus = idx;
    this.doAct();
  },
  _back() { try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); } },
  doAct() {
    var s = this._state;
    if (this._focus === 2) { this._back(); return; }
    if (!s || !s.order.length) { this._back(); return; }
    if (this._focus === 1) {
      try { wx.navigateTo({ url: '/pages/room/index' }); }
      catch (e) { fail(ERR.NAV, e); }
      return;
    }
    var targetId = s.order[this._sel];
    var cur = s.rooms[s.current];
    if (targetId === s.current) {
      this._msg = '你就在这间房里。';
      this._render('EVT: 已在选中房');
      return;
    }
    var dir = null;
    DIRS.forEach(function (d) { if (cur && cur.exits[d] === targetId) dir = d; });
    if (!dir) {
      var t = s.rooms[targetId];
      var g = (this._here && t.anchor) ? geoDistBearing(this._here, t.anchor) : null;
      this._msg = '「' + t.name + '」与当前房不相邻，不能隔空跳过去——沿出口一间间走' +
        (g ? '。它在你' + g.cardinal + '方约 ' + g.distM + ' 米' : '') + '。';
      this._render('EVT: 非相邻 · 需沿出口走');
      return;
    }
    moveTo(s, targetId);
    save(s);
    this._msg = '向' + DIR_ZH[dir] + '走到「' + s.rooms[targetId].name + '」。';
    this._render('EVT: 前往 ' + s.rooms[targetId].name);
    try { wx.navigateTo({ url: '/pages/room/index' }); }
    catch (e) { fail(ERR.NAV, e); }
  },
  _render(evt) {
    var s = this._state;
    var patch = { evt: evt || 'EVT: 滑动选房 · 单击前往（相邻才可达）' };
    for (var i = 0; i < 3; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    patch.status = s && s.order.length
      ? (s.demo ? 'DEMO · ' : '') + s.order.length + ' 间房 · 北上东右 · 虚线=出口'
      : '地图还是空的';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state, blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    txt(ctx, '北', CW - 40, 18, 'bold 14px sans-serif', HI, 'center');
    ctx.fillStyle = HI; ctx.beginPath(); ctx.moveTo(CW - 45, 30); ctx.lineTo(CW - 35, 30); ctx.lineTo(CW - 40, 22); ctx.closePath(); ctx.fill();
    if (!s || !s.order.length) {
      txt(ctx, '还没有房间', CW / 2, 100, 'bold 20px sans-serif', HI, 'center');
      txt(ctx, '拍下第一间房，地图从那里长出来', CW / 2, 130, '12px sans-serif', MD, 'center');
      flush(ctx);
      return;
    }
    var pos = this._layout();
    var xs = [], ys = [];
    s.order.forEach(function (id) { xs.push(pos[id][0]); ys.push(pos[id][1]); });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var cell = Math.min(86, 330 / Math.max(1, maxX - minX + 1), 150 / Math.max(1, maxY - minY + 1));
    var ox = 226 - (minX + maxX) / 2 * cell;
    var oy = 108 - (minY + maxY) / 2 * cell;
    function px(id) { return [ox + pos[id][0] * cell, oy + pos[id][1] * cell]; }
    // 出口连线
    ctx.strokeStyle = 'rgba(46,230,107,0.55)'; ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    s.order.forEach(function (id) {
      var room = s.rooms[id], a = px(id);
      DIRS.forEach(function (d) {
        var nid = room.exits[d];
        if (!nid || !pos[nid]) return;
        var b = px(nid);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        txt(ctx, DIR_ZH[d], (a[0] + b[0]) / 2 + 7, (a[1] + b[1]) / 2 - 7,
          '9px sans-serif', DIM, 'center');
      });
    });
    ctx.setLineDash([]);
    var self = this;
    s.order.forEach(function (id, idx) {
      var room = s.rooms[id], p = px(id);
      var isCur = id === s.current, isSel = idx === self._sel;
      var r = Math.min(30, cell * 0.36);
      ctx.strokeStyle = isSel ? (blink ? HI : MD) : isCur ? HI : DIM;
      ctx.lineWidth = isSel || isCur ? 2.4 : 1.4;
      if (isCur) { ctx.fillStyle = 'rgba(125,255,158,0.16)'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); }
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.stroke();
      txt(ctx, room.name.slice(0, 4), p[0], p[1] - 4, 'bold 10px sans-serif', isCur ? HI : MD, 'center');
      txt(ctx, (id === s.home ? '家·' : '') + (room.npc ? '灵' : '') + (room.shadow ? '影' : '') +
        (activeQuestOf(s, room) ? '·任务' : ''), p[0], p[1] + 10, '8px sans-serif', DIM, 'center');
      if (isCur) txt(ctx, '你在这里', p[0], p[1] + r + 10, '10px sans-serif', HI, 'center');
    });
    var sel = s.rooms[s.order[this._sel]];
    if (sel) {
      var g = (this._here && sel.anchor) ? geoDistBearing(this._here, sel.anchor) : null;
      txt(ctx, '选中「' + sel.name + '」' +
        (sel.anchor ? ' · 锚点 ' + sel.anchor.lat.toFixed(4) + ',' + sel.anchor.lng.toFixed(4) : ' · 无定位锚点') +
        (g ? ' · 在你' + g.cardinal + '方 ' + g.distM + 'm（' + g.bearing + '°）' : ''),
        14, 216, '11px monospace', MD);
    }
    drawWrap(ctx, this._msg || '出口按拍照时的 cardinal 方向连接；真实走过的方向就是地图的方向。',
      14, 236, '11px sans-serif', DIM, 424, 1, 14);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">世界地图</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">前往选中房</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">回当前房</button>
      <button class="{{cls2}}" bindtap="actTap" data-idx="2">返回</button>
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
