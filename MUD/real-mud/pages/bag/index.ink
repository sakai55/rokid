<script def>
{
  "title": "背包与布置",
  "navigationBarTitleText": "背包与布置"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, completeQuest, trainStat } from '../../world.js';
import { ctxOf, flush, txt, drawWrap, horizon, sceneProp,
  HI, MD, DIM, BG, CW, CH } from '../../draw.js';

// 摆 = 把物品布置进当前房间（重访可见），或把摆着的拾回来；消耗品可直接用。
export default {
  data: {
    status: '背包与布置', evt: 'EVT: 滑动选物 · 单击摆下/拾起/食用', ver: 'v' + VERSION,
    a0: '摆下选中物', a1: '返回',
    cls0: 'act hot', cls1: 'act'
  },
  onLoad() {
    this._focus = 0; this._sel = 0; this._tick = 0; this._msg = '';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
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
  // key-probe Studio 原文（2026-12-20）：每手势前宿主先送 GlobalHook 对——
  // 滑动=GlobalHook 对+Arrow 对，单击=GlobalHook 对+Enter 对，双击=GlobalHook 对+Backspace 对。
  // GlobalHook 是宿主前缀不是确认，显式忽略（不记账）；未知 code 一律忽略，执行只认 Enter/点头。
  // 真机 keydown+keyup 成对到达。双监听 + 去重：keydown 处理并记账，
  // 配对的 keyup 吞掉；无配对 keydown 的 keyup（模拟器）照常处理。
  _keyEvent(event, phase) {
    // 防宿主默认返回：keyup Backspace 的宿主 navigateBack 会与页面返回叠加退两层
    // （选门态应只取消选门）。必须在去重 return 之前调用，配对 keyup 被吞时也要防。
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    var _c = (event && event.code) || (event && event.key) || '';
    if (_c === 'GlobalHook') return;
    if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(_c) < 0) return;
    if (phase === 'down') { this._downSeen = this._downSeen || {}; this._downSeen[_c] = true; }
    else if (this._downSeen && this._downSeen[_c]) { delete this._downSeen[_c]; return; }
    var code = (event && event.code) || (event && event.key) || '';
    if (code === 'ArrowDown') this._move(1);
    else if (code === 'ArrowUp') this._move(-1);
    else if (code === 'Enter') this.doAct();
    else if (code === 'Backspace') this._back();
  },
  _room() {
    var s = this._state;
    return (s && s.current) ? s.rooms[s.current] : null;
  },
  // 可选物 = 背包（count>0）+ 房里摆着的
  _items() {
    var s = this._state, room = this._room(), out = [];
    if (!s) return out;
    s.player.bag.forEach(function (it) {
      if (it.count > 0) out.push({ from: 'bag', item: it });
    });
    if (room) room.placed.forEach(function (it) { out.push({ from: 'room', item: it }); });
    return out;
  },
  _move(d) {
    var n = this._items().length;
    if (n) this._sel = (this._sel + d + n) % n;
    this._render();
  },
  _back() { try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); } },
  doAct() {
    if (this._focus === 1) { this._back(); return; }
    var s = this._state, room = this._room();
    var items = this._items();
    if (!s || !room || !items.length) {
      this._msg = '没有可摆的物品。建房与任务会带来小物。';
      this._render('EVT: 无物品');
      return;
    }
    var sel = items[Math.min(this._sel, items.length - 1)];
    trainStat(s, 'craft');
    if (sel.from === 'room') {
      room.placed = room.placed.filter(function (p) { return p !== sel.item; });
      var found = null;
      s.player.bag.forEach(function (it) { if (it.name === sel.item.name) found = it; });
      if (found) found.count += 1;
      else s.player.bag.push({ id: sel.item.id, name: sel.item.name, kind: sel.item.kind || 'material', desc: sel.item.desc || '', count: 1 });
      this._msg = '拾起「' + sel.item.name + '」，收回背包。';
    } else if (sel.item.kind === 'consumable') {
      sel.item.count -= 1;
      s.player.hp = Math.min(s.player.hpMax, s.player.hp + 10);
      this._msg = '吃下「' + sel.item.name + '」，气血回了 10 点（' + s.player.hp + '/' + s.player.hpMax + '）。';
    } else {
      sel.item.count -= 1;
      room.placed.push({ id: sel.item.id, name: sel.item.name, kind: sel.item.kind, desc: sel.item.desc });
      var questDone = completeQuest(s, 'place', room.id);
      this._msg = '把「' + sel.item.name + '」摆进「' + room.name + '」——重访时它还在这里。' +
        (questDone ? questDone : '');
    }
    save(s);
    this._render('EVT: 摆 · 巧手熟练+2');
  },
  _render(evt) {
    var s = this._state, room = this._room();
    var items = this._items();
    var sel = items.length ? items[Math.min(this._sel, items.length - 1)] : null;
    var patch = { evt: evt || 'EVT: 滑动选物 · 单击摆下/拾起/食用' };
    patch.cls0 = this._focus === 0 ? 'act hot' : 'act';
    patch.cls1 = this._focus === 1 ? 'act hot' : 'act';
    patch.a0 = !sel ? '摆下选中物'
      : sel.from === 'room' ? '拾起「' + sel.item.name + '」'
      : sel.item.kind === 'consumable' ? '吃「' + sel.item.name + '」'
      : '摆下「' + sel.item.name + '」';
    patch.status = room
      ? '在「' + room.name + '」· 界尘 ' + s.player.dust + ' · 气血 ' + s.player.hp + '/' + s.player.hpMax
      : '还没有房间';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state, room = this._room(), blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    horizon(ctx, 188);
    var items = this._items();
    txt(ctx, '摆', 20, 36, 'bold 28px sans-serif', HI);
    txt(ctx, '把物摆进房间，字就有了落点', 58, 36, '12px sans-serif', MD);
    if (!items.length) {
      txt(ctx, '背包空空', CW / 2, 110, 'bold 18px sans-serif', MD, 'center');
    }
    var self = this;
    items.slice(0, 6).forEach(function (entry, i) {
      var x = 52 + i * 70, y = 188;
      var on = i === Math.min(self._sel, items.length - 1);
      // 物品画在地面上：菱形记号 + 名字，选中者光圈
      if (on) {
        ctx.strokeStyle = blink ? HI : MD; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = on ? HI : DIM; ctx.lineWidth = on ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y - 44); ctx.lineTo(x + 16, y - 22); ctx.lineTo(x, y); ctx.lineTo(x - 16, y - 22);
      ctx.closePath(); ctx.stroke();
      txt(ctx, entry.item.name.slice(0, 1), x, y - 22, 'bold 15px sans-serif', on ? HI : MD, 'center');
      txt(ctx, entry.item.name, x, y + 16, '11px sans-serif', on ? HI : DIM, 'center');
      txt(ctx, entry.from === 'room' ? '房中' : '×' + entry.item.count, x, y + 32,
        '9px monospace', DIM, 'center');
    });
    var sel = items.length ? items[Math.min(this._sel, items.length - 1)] : null;
    if (sel) {
      drawWrap(ctx, '「' + sel.item.name + '」' + (sel.item.desc || '') +
        (sel.from === 'room' ? '（摆在此房，单击拾起）' : ''),
        20, 76, '13px sans-serif', MD, 330, 2, 18);
    }
    drawWrap(ctx, this._msg || '摆下的物会留在房间里，物灵都看得见。',
      20, 116, '12px sans-serif', DIM, 330, 2, 17);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">背包与布置</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <view class="{{cls0}}" data-idx="0">{{a0}}</view>
      <view class="{{cls1}}" data-idx="1">{{a1}}</view>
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
