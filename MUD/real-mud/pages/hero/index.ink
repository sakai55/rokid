<script def>
{
  "title": "角色与存档",
  "navigationBarTitleText": "角色与存档"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, STATS } from '../../world.js';
import { ctxOf, flush, txt, drawWrap, bar, HI, MD, DIM, FAINT, BG, CW, CH } from '../../draw.js';

var ACTS = ['立即存档', '回房休整', '返回'];
var LEVELS = [0, 30, 80, 160, 280, 450];

export default {
  data: {
    status: '角色与存档', evt: 'EVT: 滑动选 · 单击/点头执行', ver: 'v' + VERSION,
    cls0: 'act hot', cls1: 'act', cls2: 'act'
  },
  onLoad() {
    this._focus = 0; this._tick = 0; this._msg = '';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 1000);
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
  doAct() {
    var s = this._state;
    if (this._focus === 2) { this._back(); return; }
    if (!s) {
      this._msg = '还没有存档——先建一间房或进 DEMO 世界。';
      this._render('EVT: 无存档');
      return;
    }
    if (this._focus === 0) {
      var ok = save(s);
      this._msg = ok ? '已存档（本地，跨会话留存）。关掉重开，原样继续。'
        : ERR.SAVE + ' 存档失败，进度仍在内存里。';
      this._render(ok ? 'EVT: 存档完成' : 'EVT: ' + ERR.SAVE);
    } else if (this._focus === 1) {
      if (s.home && s.current === s.home) {
        s.player.hp = s.player.hpMax;
        save(s);
        this._msg = '在家房休整，气血回满。';
      } else if (s.home) {
        this._msg = '休整要回家房——沿出口走回去，地图页能看方位。';
      } else this._msg = '还没有家房。';
      this._render('EVT: 休整');
    }
  },
  _render(evt) {
    var s = this._state;
    var patch = { evt: evt || 'EVT: 滑动选 · 单击/点头执行' };
    for (var i = 0; i < 3; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    patch.status = s
      ? (s.demo ? 'DEMO · ' : '') + '读界人 ' + s.player.level + ' 级 · ' + s.order.length + ' 间房'
      : '还没有存档';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    if (!s) {
      txt(ctx, '还没有存档', CW / 2, 100, 'bold 20px sans-serif', HI, 'center');
      txt(ctx, '建一间房，读界人的故事就开始了', CW / 2, 130, '12px sans-serif', MD, 'center');
      flush(ctx);
      return;
    }
    var p = s.player;
    txt(ctx, '读界人', 18, 32, 'bold 24px sans-serif', HI);
    txt(ctx, p.level + ' 级 · 经验 ' + p.xp +
      (p.level < LEVELS.length ? ' / ' + LEVELS[p.level] : '（满级）') +
      ' · 界尘 ' + p.dust, 18, 58, '12px monospace', MD);
    txt(ctx, '气血 ' + p.hp + '/' + p.hpMax, 18, 80, '11px monospace', DIM);
    bar(ctx, 92, 76, 120, p.hp / p.hpMax, MD);
    var done = 0, active = 0;
    for (var qid in s.quests) {
      if (s.quests[qid].state === 'done') done++;
      else active++;
    }
    txt(ctx, '房间 ' + s.order.length + ' · 补字完成 ' + done + ' · 进行中 ' + active,
      18, 104, '12px sans-serif', MD);
    txt(ctx, '存档：本地 wx 存储 + localStorage 镜像', 18, 126, '10px monospace', DIM);
    txt(ctx, '上次保存 ' + (s.updatedAt ? s.updatedAt.slice(0, 16).replace('T', ' ') : '—'),
      18, 142, '10px monospace', DIM);
    var lastErr = '';
    try {
      var le = wx.getStorageSync('lastError');
      if (le && le.code) lastErr = 'lastError ' + le.code + ' · ' + (le.slug || '') + ' v' + (le.version || '');
    } catch (e) {}
    if (lastErr) txt(ctx, lastErr, 18, 158, '10px monospace', DIM);
    drawWrap(ctx, this._msg || (s.log && s.log[0]) || '五维与五动词同构：玩什么，涨什么。',
      18, 186, '12px sans-serif', MD, 240, 3, 17);
    // 五维雷达（绘制）
    var cx = 338, cy = 118, R = 66;
    function pt(i, frac) {
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      return [cx + Math.cos(a) * R * frac, cy + Math.sin(a) * R * frac];
    }
    [0.33, 0.66, 1].forEach(function (f) {
      ctx.strokeStyle = 'rgba(46,230,107,0.25)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (var i = 0; i < 5; i++) {
        var q = pt(i, f);
        if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      ctx.closePath(); ctx.stroke();
    });
    ctx.strokeStyle = HI; ctx.lineWidth = 2.2;
    ctx.fillStyle = 'rgba(125,255,158,0.16)';
    ctx.beginPath();
    STATS.forEach(function (st, i) {
      var lv = p.stats[st.key].lv;
      var q = pt(i, Math.max(0.12, lv / 10));
      if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
    });
    ctx.closePath(); ctx.fill(); ctx.stroke();
    STATS.forEach(function (st, i) {
      var q = pt(i, 1.18);
      txt(ctx, st.zh + ' ' + p.stats[st.key].lv, q[0], q[1], 'bold 11px sans-serif', HI, 'center');
    });
    txt(ctx, '五维工作名（P3 待拍板）', cx, 222, '9px monospace', DIM, 'center');
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">角色与存档</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">立即存档</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">回房休整</button>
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
