<script def>
{
  "title": "房间",
  "navigationBarTitleText": "房间"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, VERSION } from '../../err.js';
import { load, save, DIRS, DIR_ZH, cardinal4, cardinal8Zh, activeQuestOf,
  completeQuest, moveTo, maybeSpawnShadow, trainStat, gainXp, addLog } from '../../world.js';
import { speak } from '../../judge.js';
import { startHeading } from '../../sense.js';
import { ctxOf, flush, txt, drawWrap, compassStrip, horizon, door, npcFigure,
  shadowFigure, sceneProp, verbRing, bar, HI, MD, DIM, BG, CW, CH } from '../../draw.js';

var VERBS = ['看', '走', '摆', '动', '说', '拍', '图', '我'];
var VERB_HINT = {
  '看': '看：查看房间与物灵', '走': '走：朝 cardinal 出口移动', '摆': '摆：布置/拾取物品',
  '动': '动：与物灵互动 / 驱散蚀影', '说': '说：语音与物灵对话',
  '拍': '拍：拍照建一间新房', '图': '图：世界地图', '我': '我：角色与存档'
};

export default {
  data: {
    status: '房间', evt: 'EVT: 滑动选动词 · 单击/点头执行', ver: 'v' + VERSION,
    cls0: 'act hot', cls1: 'act', cls2: 'act', cls3: 'act',
    cls4: 'act', cls5: 'act', cls6: 'act', cls7: 'act'
  },
  onLoad() {
    this._focus = 0; this._walkMode = false; this._walkIdx = 0;
    this._heading = null; this._headingErr = null; this._tick = 0;
    this._lookPage = 0; this._msg = '';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var self = this;
    this._stopHeading = startHeading(
      function (deg) { self._heading = deg; self._headingErr = null; },
      function (code) { self._headingErr = code; }
    );
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 800);
    this._render();
  },
  onReady() { this._draw(); },
  onShow() {
    var s = load();
    if (s) this._state = s;
    this._walkMode = false;
    this._render();
  },
  onHide() { this._cleanup(); },
  onUnload() { this._cleanup(); },
  _cleanup() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (this._stopHeading) { this._stopHeading(); this._stopHeading = null; }
    if (this._state) save(this._state);
  },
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
    else if (code === 'Backspace') {
      // 双击返回是一次手势、宿主送两记 Backspace：选门态第一记只取消选门并记时刻，
      // 900ms 内第二记吞掉（只退一层，停房间层，不走门不退首页）；超时后正常返回。
      if (this._walkMode) {
        this._walkMode = false;
        this._backSwallowUntil = Date.now() + 900;
        this._render();
      } else if (this._backSwallowUntil && Date.now() < this._backSwallowUntil) {
        this._backSwallowUntil = 0;
      } else { try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); } }
    }
  },
  _room() {
    var s = this._state;
    return (s && s.current) ? s.rooms[s.current] : null;
  },
  _exits() {
    var room = this._room();
    if (!room) return [];
    return DIRS.filter(function (d) { return !!room.exits[d]; });
  },
  _move(d) {
    if (this._walkMode) {
      var ex = this._exits();
      if (ex.length) this._walkIdx = (this._walkIdx + d + ex.length) % ex.length;
    } else {
      this._focus = (this._focus + d + VERBS.length) % VERBS.length;
    }
    this._render();
  },
  _nav(url) {
    try { wx.navigateTo({ url: url }); }
    catch (e) { fail(ERR.NAV, e); this.setData({ evt: 'EVT: ' + ERR.NAV + ' 页面切换失败' }); }
  },
  doAct() {
    var s = this._state, room = this._room();
    if (!s || !room) {
      this.setData({ status: '还没有房间——先去拍照建房', evt: 'EVT: no room' });
      this._nav('/pages/create/index');
      return;
    }
    if (this._walkMode) { this._doWalk(); return; }
    var verb = VERBS[this._focus];
    if (verb === '看') {
      trainStat(s, 'insight');
      this._lookPage = (this._lookPage + 1) % 2;
      this._msg = this._lookPage === 0 ? room.desc
        : ('认出：' + (room.recognized.join('、') || '—') +
           (room.npc ? '。物灵「' + room.npc.name + '」：' + room.npc.persona : '。此房无物灵') +
           (room.placed.length ? '。摆着：' + room.placed.map(function (p) { return p.name; }).join('、') : ''));
      save(s);
      speak(room.name + '。' + room.desc);
      this._render('EVT: 看 · 洞察熟练+2');
    } else if (verb === '走') {
      var ex = this._exits();
      if (!ex.length) {
        this._msg = '此房还没有出口——用「拍」朝一个方向建新房，出口随之连上。';
        this._render('EVT: 走 · 无出口');
        return;
      }
      this._walkMode = true;
      var facing = cardinal4(this._heading);
      var fi = facing ? ex.indexOf(facing) : -1;
      this._walkIdx = fi >= 0 ? fi : 0;
      this._msg = '转头对准门洞，或滑动选门，单击/点头走过去。站定再操作。';
      this._render('EVT: 走 · 选门中' + (facing ? ' · 面朝' + DIR_ZH[facing] : ''));
    } else if (verb === '摆') this._nav('/pages/bag/index');
    else if (verb === '动') {
      if (room.shadow) this._nav('/pages/battle/index');
      else if (room.npc) {
        trainStat(s, 'body');
        room.npc.met += 1;
        room.npc.affinity = Math.min(5, room.npc.affinity + 0.2);
        var q = completeQuest(s, 'talk', room.id);
        this._msg = room.npc.name + '朝你点点头。心事：' + (room.npc.heart || '—') +
          (q ? '。' + q : '');
        save(s);
        this._render('EVT: 动 · 与物灵互动');
      } else {
        this._msg = '房里很安静，没有物灵，也没有蚀影。';
        this._render('EVT: 动 · 无目标');
      }
    } else if (verb === '说') {
      if (room.npc) this._nav('/pages/talk/index');
      else { this._msg = '此房无物灵，无人应答。'; this._render('EVT: 说 · 无物灵'); }
    } else if (verb === '拍') this._nav('/pages/create/index');
    else if (verb === '图') this._nav('/pages/map/index');
    else if (verb === '我') this._nav('/pages/hero/index');
  },
  _doWalk() {
    var s = this._state, room = this._room();
    var ex = this._exits();
    var dir = ex[this._walkIdx];
    if (!dir) { this._walkMode = false; this._render(); return; }
    var targetId = room.exits[dir];
    var questDone = completeQuest(s, 'walk', room.id);
    var target = moveTo(s, targetId);
    this._walkMode = false;
    this._lookPage = 0;
    var spawned = maybeSpawnShadow(s, target);
    this._msg = '向' + DIR_ZH[dir] + '走到「' + target.name + '」。' +
      (questDone ? questDone + '。' : '') +
      (spawned ? '这里的字有点淡…' + spawned.name + '在角落里。' : target.desc);
    save(s);
    speak('向' + DIR_ZH[dir] + '，' + target.name);
    this._render('EVT: 走 · ' + dir + ' → ' + target.name);
  },
  _render(evt) {
    var s = this._state, room = this._room();
    var patch = {};
    for (var i = 0; i < VERBS.length; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    if (room) {
      var q = activeQuestOf(s, room);
      patch.status = (s.demo ? 'DEMO · ' : '') + room.name + ' · ' + s.player.level + '级 · 界尘' +
        s.player.dust + (q ? ' · 任务：' + q.title : '');
    } else patch.status = '还没有房间';
    patch.evt = evt || ('EVT: ' + (this._walkMode ? '选门中 · 滑动换门 · 单击走' : VERB_HINT[VERBS[this._focus]]));
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var s = this._state, room = this._room(), blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    if (!room) {
      txt(ctx, '字界空白', CW / 2, 90, 'bold 26px sans-serif', HI, 'center');
      txt(ctx, '拍下第一间房，世界从这里开始', CW / 2, 126, '13px sans-serif', MD, 'center');
      verbRing(ctx, VERBS, this._focus, 222);
      flush(ctx);
      return;
    }
    compassStrip(ctx, this._heading, room.exits, 18);
    if (this._heading === null) {
      txt(ctx, 'DEMO/无传感器时以滑动选门', 12, 18, '9px monospace', DIM);
    }
    horizon(ctx, 178);
    // 出口门洞：四向位置固定（北中远、东西侧、南近）
    var ex = this._exits();
    var doorPos = { N: [226, 178, 62], E: [398, 186, 52], W: [54, 186, 52], S: [226, 196, 40] };
    var self = this;
    DIRS.forEach(function (d) {
      if (!room.exits[d]) return;
      var p = doorPos[d];
      var target = s.rooms[room.exits[d]];
      var hl = self._walkMode && ex[self._walkIdx] === d;
      door(ctx, p[0], p[1], p[2], DIR_ZH[d], target ? target.name.slice(0, 6) : '', hl, blink);
    });
    sceneProp(ctx, room.scene, 152, 178, 52);
    if (room.npc) {
      npcFigure(ctx, 302, 182, 62, MD, blink);
      txt(ctx, room.npc.name, 302, 196, '11px sans-serif', HI, 'center');
    }
    if (room.shadow) {
      shadowFigure(ctx, 388, 184, 56, blink);
      txt(ctx, room.shadow.name, 388, 198, '10px sans-serif', MD, 'center');
    }
    room.placed.slice(0, 4).forEach(function (p, i) {
      txt(ctx, '◇' + p.name, 210 + i * 62, 204, '10px sans-serif', MD, 'center');
    });
    txt(ctx, room.name, 14, 52, 'bold 19px sans-serif', HI);
    var src = room.source === 'ai' ? 'AI判定' + (room.confidence !== null ? ' 把握' + Math.round(room.confidence * 100) + '%' : '')
      : room.source === 'demo' ? 'DEMO模板' : '离线模板·非AI判定';
    txt(ctx, src + (room.anchor ? ' · 已锚定GPS' : ' · 无定位锚点'), 14, 72, '10px monospace', DIM);
    drawWrap(ctx, this._msg || room.desc, 14, 90, '12px sans-serif', MD, 238, 3, 15);
    // 状态条：气血条 + 任务
    txt(ctx, '气血 ' + s.player.hp + '/' + s.player.hpMax, 14, 204, '10px monospace', DIM);
    bar(ctx, 84, 200, 80, s.player.hp / s.player.hpMax, MD);
    var q = activeQuestOf(s, room);
    if (q) txt(ctx, '补字：' + q.title, 300, 52, '11px sans-serif', HI, 'center');
    verbRing(ctx, VERBS, this._focus, 230);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">房间</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <view class="{{cls0}}" data-idx="0">看</view>
      <view class="{{cls1}}" data-idx="1">走</view>
      <view class="{{cls2}}" data-idx="2">摆</view>
      <view class="{{cls3}}" data-idx="3">动</view>
      <view class="{{cls4}}" data-idx="4">说</view>
      <view class="{{cls5}}" data-idx="5">拍</view>
      <view class="{{cls6}}" data-idx="6">图</view>
      <view class="{{cls7}}" data-idx="7">我</view>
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
.act { flex-grow: 1; color: rgba(125,255,158,0.78); border: 1px solid rgba(125,255,158,0.42); border-radius: 4px; padding: 3px; font-size: 13px; font-weight: 600; line-height: 16px; text-align: center; }
.hot { color: #000000; background-color: #7dff9e; border-color: #7dff9e; }
.foot-row { display: flex; flex-direction: row; justify-content: space-between; margin-top: 3px; }
.foot { color: rgba(125,255,158,0.6); font-family: monospace; font-size: 9px; line-height: 12px; }
.ver { color: rgba(125,255,158,0.45); font-family: monospace; font-size: 9px; line-height: 12px; }
</style>
