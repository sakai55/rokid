<script def>
{
  "title": "驱散蚀影",
  "navigationBarTitleText": "驱散蚀影"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, completeQuest, trainStat, gainXp, addLog } from '../../world.js';
import { speak } from '../../judge.js';
import { ctxOf, flush, txt, drawWrap, horizon, npcFigure, shadowFigure, bar,
  HI, MD, DIM, BG, CW, CH } from '../../draw.js';

var ACTS = ['补字攻击', '守势', '吃墨糕', '逃跑'];
var TYPE_HINT = ['空白蚀影：无相性', '错字蚀影：怕洞察', '重影蚀影：怕身法'];

export default {
  data: {
    status: '驱散蚀影', evt: 'EVT: 滑动选行动 · 单击/点头执行', ver: 'v' + VERSION,
    cls0: 'act hot', cls1: 'act', cls2: 'act', cls3: 'act'
  },
  onLoad() {
    this._focus = 0; this._tick = 0; this._over = false; this._defending = false;
    this._log = '蚀影盘踞在褪字的角落。补上字，它就会散。';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 800);
    this._render();
  },
  onReady() { this._draw(); },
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
  _room() {
    var s = this._state;
    return (s && s.current) ? s.rooms[s.current] : null;
  },
  _move(d) {
    this._focus = (this._focus + d + ACTS.length) % ACTS.length;
    this._render();
  },
  actTap(e) {
    var idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN;
    if (!isNaN(idx)) this._focus = idx;
    this.doAct();
  },
  _back() { try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); } },
  _rand(n) { return Math.floor(Math.random() * (n + 1)); },
  doAct() {
    var s = this._state, room = this._room();
    if (this._over || !s || !room || !room.shadow) { this._back(); return; }
    var p = s.player, sh = room.shadow;
    var act = ACTS[this._focus];
    trainStat(s, 'body');
    if (act === '逃跑') {
      this._log = '你退出了褪字的角落。蚀影还在，下次再来补字。';
      this._over = true;
      save(s);
      this._render('EVT: 逃跑 · 再点任意键返回');
      return;
    }
    if (act === '补字攻击') {
      var bonus = sh.type === 1 ? p.stats.insight.lv : sh.type === 2 ? p.stats.body.lv : 2;
      var dmg = 5 + bonus + this._rand(3);
      sh.hp -= dmg;
      this._log = '你写下一字，正落在褪处——蚀影散了 ' + dmg + ' 分。';
    } else if (act === '守势') {
      this._defending = true;
      this._log = '你稳住笔势，护住已写的字。';
    } else if (act === '吃墨糕') {
      var cake = null;
      p.bag.forEach(function (it) { if (it.name === '墨糕' && it.count > 0) cake = it; });
      if (!cake) {
        this._log = '背包里没有墨糕了。';
        this._render('EVT: 无墨糕');
        return;
      }
      cake.count -= 1;
      p.hp = Math.min(p.hpMax, p.hp + 10);
      this._log = '墨糕下肚，气血回了 10 点。';
    }
    if (sh.hp <= 0) {
      var dust = 8 + this._rand(7);
      var leveled = gainXp(s, 12);
      p.dust += dust;
      room.shadow = null;
      var questDone = completeQuest(s, 'battle', room.id);
      this._log = '蚀影散尽，角落的字重新亮起来。+12经验 +' + dust + '界尘' +
        (leveled ? ' · 升到 ' + leveled + ' 级' : '') + (questDone ? '。' + questDone : '');
      addLog(s, '驱散蚀影于「' + room.name + '」');
      this._over = true;
      save(s);
      speak('蚀影散尽');
      this._render('EVT: 胜利 · 再点任意键返回');
      return;
    }
    // 蚀影回合（数值归核心层）
    var edmg = 3 + this._rand(3);
    if (this._defending) { edmg = Math.max(1, Math.floor(edmg / 2)); this._defending = false; }
    p.hp -= edmg;
    this._log += ' 蚀影抹去你 ' + edmg + ' 点气血。';
    if (p.hp <= 0) {
      var lost = Math.floor(p.dust * 0.1);
      p.dust -= lost;
      p.hp = Math.ceil(p.hpMax / 2);
      if (s.home) s.current = s.home;
      this._log = '字迹散乱……你在家房醒来，界尘散了 ' + lost + '。任务物与经验无损。';
      this._over = true;
      save(s);
      speak('字迹散乱，回到家房');
      this._render('EVT: 战败回房 · 再点任意键返回');
      return;
    }
    save(s);
    this._render('EVT: ' + act + ' · 身法熟练+2');
  },
  _render(evt) {
    var s = this._state, room = this._room();
    var patch = { evt: evt || 'EVT: 滑动选行动 · 单击/点头执行' };
    for (var i = 0; i < 4; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    patch.status = room && room.shadow
      ? room.shadow.name + ' · ' + TYPE_HINT[room.shadow.type || 0]
      : '蚀影已散';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state, room = this._room(), blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    horizon(ctx, 196);
    npcFigure(ctx, 120, 200, 84, MD, blink);
    txt(ctx, '读界人 ' + (s ? s.player.level : 1) + '级', 120, 218, 'bold 12px sans-serif', HI, 'center');
    if (s) {
      bar(ctx, 70, 228, 100, s.player.hp / s.player.hpMax, MD);
      txt(ctx, '气血 ' + s.player.hp + '/' + s.player.hpMax, 120, 244, '10px monospace', DIM, 'center');
    }
    if (room && room.shadow) {
      shadowFigure(ctx, 332, 200, 96, blink);
      txt(ctx, room.shadow.name, 332, 218, 'bold 12px sans-serif', HI, 'center');
      bar(ctx, 282, 228, 100, room.shadow.hp / room.shadow.hpMax, HI);
      txt(ctx, '影 ' + Math.max(0, room.shadow.hp) + '/' + room.shadow.hpMax, 332, 244, '10px monospace', DIM, 'center');
      // 交锋的笔意
      ctx.strokeStyle = blink ? HI : DIM; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(176, 140);
      ctx.quadraticCurveTo(226, 108, 276, 138);
      ctx.stroke();
      txt(ctx, '字', 226, 104, 'bold 22px sans-serif', blink ? HI : MD, 'center');
    } else {
      txt(ctx, '角落的字重新亮了', 332, 150, 'bold 15px sans-serif', HI, 'center');
    }
    drawWrap(ctx, this._log, 14, 30, '13px sans-serif', MD, 424, 3, 18);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">驱散蚀影</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">补字攻击</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">守势</button>
      <button class="{{cls2}}" bindtap="actTap" data-idx="2">吃墨糕</button>
      <button class="{{cls3}}" bindtap="actTap" data-idx="3">逃跑</button>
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
