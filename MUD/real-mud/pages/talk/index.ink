<script def>
{
  "title": "与物灵对话",
  "navigationBarTitleText": "与物灵对话"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, errLine, VERSION } from '../../err.js';
import { load, save, completeQuest, trainStat } from '../../world.js';
import { npcReply, speak } from '../../judge.js';
import { ctxOf, flush, txt, drawWrap, horizon, npcFigure, sceneProp,
  HI, MD, DIM, BG, CW, CH } from '../../draw.js';

var PRESETS = ['你好，你在这里多久了？', '你的心事是什么？', '这间房以前是什么样子？', '我来帮你补字。'];

export default {
  data: {
    status: '与物灵对话', evt: 'EVT: 语音说，或滑动选预置台词', ver: 'v' + VERSION,
    a0: '语音说', a1: PRESETS[0], a2: '返回',
    cls0: 'act hot', cls1: 'act', cls2: 'act'
  },
  onLoad() {
    this._focus = 0; this._preset = 0; this._tick = 0;
    this._you = ''; this._reply = ''; this._busy = false; this._errCode = null;
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load();
    var room = this._room();
    if (room && room.npc) {
      this._reply = room.npc.met > 0
        ? '你又来了。' + (room.npc.memory.length ? '我还记得：' + room.npc.memory[room.npc.memory.length - 1] : '')
        : '……有人读到我了。我是' + room.npc.name + '。';
    }
    var self = this;
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 900);
    this._render();
  },
  onReady() { this._draw(); },
  onHide() { this._cleanup(); },
  onUnload() { this._cleanup(); },
  _cleanup() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (this._rec) { try { this._rec.abort(); } catch (e) {} this._rec = null; }
  },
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
    if (this._focus === 1) {
      this._preset = (this._preset + d + PRESETS.length) % PRESETS.length;
    } else {
      this._focus = (this._focus + d + 3) % 3;
    }
    this._render();
  },
  actTap(e) {
    var idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN;
    if (!isNaN(idx)) {
      if (idx === 1 && this._focus === 1) {
        this._preset = (this._preset + 1) % PRESETS.length;
        this._render('EVT: 预置台词已轮换，再点发送');
        return;
      }
      this._focus = idx;
    }
    this.doAct();
  },
  _back() { try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); } },
  doAct() {
    if (this._focus === 2) { this._back(); return; }
    if (this._busy) return;
    if (this._focus === 0) this._voice();
    else this._say(PRESETS[this._preset]);
  },
  _voice() {
    var self = this;
    if (typeof SpeechRecognition === 'undefined') {
      fail(ERR.ASR_NA, 'SpeechRecognition undefined');
      this._errCode = ERR.ASR_NA;
      this._render('EVT: ' + ERR.ASR_NA + ' 语音识别不可用——用预置台词');
      return;
    }
    try {
      var rec = new SpeechRecognition();
      rec.lang = 'zh-CN';
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      this._rec = rec;
      rec.onresult = function (event) {
        var text = '';
        try {
          var r = event.results[event.resultIndex || 0];
          text = (r && r[0] && r[0].transcript) || '';
        } catch (e) {}
        if (text) self._say(text);
        else {
          fail(ERR.ASR_ERR, 'empty transcript');
          self._errCode = ERR.ASR_ERR;
          self._render('EVT: ' + ERR.ASR_ERR + ' 没听清——用预置台词');
        }
      };
      rec.onerror = function (event) {
        fail(ERR.ASR_ERR, 'asr error ' + ((event && event.error) || ''));
        self._errCode = ERR.ASR_ERR;
        self._render('EVT: ' + ERR.ASR_ERR + ' 识别出错——用预置台词');
      };
      rec.onend = function () { self._rec = null; };
      rec.start();
      this._render('EVT: 聆听中…对物灵说话');
    } catch (e) {
      fail(ERR.ASR_START, e);
      this._errCode = ERR.ASR_START;
      this._render('EVT: ' + ERR.ASR_START + ' 识别没启动——用预置台词');
    }
  },
  async _say(text) {
    var s = this._state, room = this._room();
    if (!s || !room || !room.npc) { this._back(); return; }
    this._you = text;
    this._busy = true;
    this._reply = '……';
    this._render('EVT: 你说「' + text.slice(0, 18) + '」');
    trainStat(s, 'affinity');
    room.npc.met += 1;
    room.npc.affinity = Math.min(5, room.npc.affinity + 0.2);
    room.npc.memory.push('读界人说：' + text.slice(0, 40));
    if (room.npc.memory.length > 12) room.npc.memory = room.npc.memory.slice(-12);
    var questDone = completeQuest(s, 'talk', room.id);
    try {
      var self = this;
      var reply = await npcReply(room.npc, room.name, text, function (partial) {
        self._reply = partial.slice(0, 300);
        self._draw();
      });
      this._reply = reply + (questDone ? '（' + questDone + '）' : '');
      this._errCode = null;
      speak(reply);
      this._render('EVT: 物灵已答 · 亲和熟练+2');
    } catch (e) {
      var code = (e && e.code) || ERR.UNKNOWN;
      fail(code, e);
      this._errCode = code;
      // 离线兜底台词如实标注，不装作 LLM 回答
      this._reply = '（' + code + ' 大模型不可用，离线兜底）' + room.npc.name +
        '静静看着你。心事：' + (room.npc.heart || '—') + (questDone ? '（' + questDone + '）' : '');
      this._render('EVT: ' + code + ' · 离线兜底台词');
    } finally {
      this._busy = false;
      save(s);
      this._draw();
    }
  },
  _render(evt) {
    var room = this._room();
    var patch = {
      evt: evt || 'EVT: 语音说，或滑动选预置台词',
      a1: PRESETS[this._preset]
    };
    for (var i = 0; i < 3; i++) patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    patch.status = room && room.npc
      ? room.npc.name + ' · 好感 ' + room.npc.affinity.toFixed(1) + '/5 · 见过 ' + room.npc.met + ' 次'
      : '此房无物灵';
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var room = this._room(), blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    horizon(ctx, 190);
    if (!room || !room.npc) {
      txt(ctx, '此房无物灵', CW / 2, 100, 'bold 20px sans-serif', HI, 'center');
      flush(ctx);
      return;
    }
    sceneProp(ctx, room.scene, 76, 190, 56);
    npcFigure(ctx, 150, 194, 92, MD, blink);
    txt(ctx, room.npc.name, 150, 212, 'bold 13px sans-serif', HI, 'center');
    txt(ctx, room.npc.persona.slice(0, 14), 150, 230, '10px sans-serif', DIM, 'center');
    // 对话气泡（绘制的言语轨迹，非条目行）
    ctx.strokeStyle = 'rgba(46,230,107,0.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(196, 66);
    ctx.quadraticCurveTo(186, 84, 172, 96);
    ctx.stroke();
    if (this._you) {
      txt(ctx, '你：', 210, 34, '11px sans-serif', DIM);
      drawWrap(ctx, this._you, 240, 34, '13px sans-serif', MD, 198, 2, 17);
    }
    txt(ctx, room.npc.name + '：', 210, 84, '11px sans-serif', DIM);
    drawWrap(ctx, this._reply || '……', 210, 106, '14px sans-serif', HI, 228, 6, 19);
    if (this._errCode) txt(ctx, errLine(this._errCode), 262, 240, '10px monospace', MD);
    txt(ctx, '话能通灵 · 它会记住你说过的话', 14, 24, '10px monospace', DIM);
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">与物灵对话</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">{{a0}}</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">{{a1}}</button>
      <button class="{{cls2}}" bindtap="actTap" data-idx="2">{{a2}}</button>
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
