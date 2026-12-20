<script def>
{
  "title": "拍照建房",
  "navigationBarTitleText": "拍照建房"
}
</script>

<script setup>
import wx from 'wx';
import { ERR, fail, errLine, VERSION } from '../../err.js';
import { load, save, emptyState, DIRS, DIR_ZH, cardinal4, cardinal8Zh,
  addRoom, templateDraft, templateCount } from '../../world.js';
import { takePhotoDataUrl, judgeRoomPhoto, speak } from '../../judge.js';
import { startHeading, geoOnce } from '../../sense.js';
import { ctxOf, flush, txt, drawWrap, compassStrip, horizon, door, npcFigure,
  sceneProp, HI, MD, DIM, BG, CW, CH } from '../../draw.js';

// 状态机：ready（待拍）→ busy（拍照/判定中）→ confirm（确认落房）/ error（裸码+模板兜底）
export default {
  data: {
    status: '站定，面朝要建房的方向', evt: 'EVT: 滑动选 · 单击/点头执行', ver: 'v' + VERSION,
    a0: '拍照建房', a1: 'DEMO建房', a2: '离线模板', a3: '方向：东', a4: '返回',
    cls0: 'act hot', cls1: 'act', cls2: 'act', cls3: 'act', cls4: 'act'
  },
  onLoad() {
    this._focus = 0; this._phase = 'ready'; this._draft = null;
    this._dir = 'E'; this._dirManual = false;
    this._heading = null; this._anchor = null; this._geoErr = null;
    this._streamChars = 0; this._errCode = null; this._appeal = false;
    this._tick = 0; this._msg = '';
    try { this.enableWorldAwareness(); } catch (e) { fail(ERR.WORLD_AWARE, e); }
    this._state = load() || emptyState();
    var self = this;
    this._stopHeading = startHeading(
      function (deg) {
        self._heading = deg;
        if (!self._dirManual && self._phase === 'ready') {
          var c = cardinal4(deg);
          if (c) self._dir = c;
        }
      },
      function () {}
    );
    geoOnce(function (anchor, code) {
      self._anchor = anchor; self._geoErr = code;
      self._render();
    });
    this._timer = setInterval(function () { self._tick++; self._draw(); }, 800);
    this._render();
  },
  onReady() { this._draw(); },
  onHide() { this._cleanup(); },
  onUnload() { this._cleanup(); },
  _cleanup() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (this._stopHeading) { this._stopHeading(); this._stopHeading = null; }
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
  _acts() {
    if (this._phase === 'confirm') {
      return [this._appeal ? '申诉确认落房' : '确认落房', '重拍', '改用模板', '方向：' + DIR_ZH[this._dir], '返回'];
    }
    if (this._phase === 'error') return ['离线模板', '重试拍照', 'DEMO建房', '方向：' + DIR_ZH[this._dir], '返回'];
    if (this._phase === 'busy') return ['判定中…', '判定中…', '判定中…', '方向：' + DIR_ZH[this._dir], '返回'];
    return ['拍照建房', 'DEMO建房', '离线模板', '方向：' + DIR_ZH[this._dir], '返回'];
  },
  _move(d) {
    this._focus = (this._focus + d + 5) % 5;
    this._render();
  },
  actTap(e) {
    var idx = e && e.currentTarget && e.currentTarget.dataset ? Number(e.currentTarget.dataset.idx) : NaN;
    if (!isNaN(idx)) this._focus = idx;
    this.doAct();
  },
  _back() {
    try { wx.navigateBack({}); } catch (e) { fail(ERR.NAV, e); }
  },
  doAct() {
    if (this._focus === 4) { this._back(); return; }
    if (this._focus === 3) {
      var i = DIRS.indexOf(this._dir);
      this._dir = DIRS[(i + 1) % 4];
      this._dirManual = true;
      this._render('EVT: 出口方向 → ' + DIR_ZH[this._dir] + '（手动指定）');
      return;
    }
    if (this._phase === 'busy') return;
    if (this._phase === 'confirm') {
      if (this._focus === 0) this._confirmRoom();
      else if (this._focus === 1) { this._phase = 'ready'; this._draft = null; this._focus = 0; this._render(); }
      else if (this._focus === 2) this._useTemplate(false);
      return;
    }
    if (this._phase === 'error') {
      if (this._focus === 0) this._useTemplate(false);
      else if (this._focus === 1) this._photoFlow();
      else if (this._focus === 2) this._useTemplate(true);
      return;
    }
    // ready
    if (this._focus === 0) this._photoFlow();
    else if (this._focus === 1) this._useTemplate(true);
    else if (this._focus === 2) this._useTemplate(false);
  },
  _useTemplate(isDemo) {
    var seed = (this._state.order.length + (isDemo ? 1 : 2)) % templateCount();
    this._draft = templateDraft(seed);
    if (isDemo) this._draft.source = 'demo';
    this._appeal = false;
    this._phase = 'confirm';
    this._focus = 0;
    this._msg = isDemo ? 'DEMO 模板房间（非真实拍照）' : '离线模板房间（非 AI 判定）';
    this._render('EVT: ' + this._msg);
  },
  async _photoFlow() {
    this._phase = 'busy'; this._errCode = null; this._streamChars = 0;
    this._msg = '拍照中…站定别动';
    this._render('EVT: 拍照中');
    try {
      var photo = await takePhotoDataUrl('default');
      this._msg = '判定中…LLM 正在写这间房（' + photo.note + '）';
      this._render('EVT: 照片 ' + photo.bytes + 'B · 判定流式接收中');
      var self = this;
      var draft = await judgeRoomPhoto(photo.url, function (text) {
        self._streamChars = text.length;
        self._draw();
      });
      this._draft = draft;
      this._appeal = false;
      this._phase = 'confirm';
      this._focus = 0;
      if (draft.privateOrDanger) {
        this._msg = '判定疑似私人/禁入/危险场所，默认拒建。若这是你自己的公开活动空间，可申诉确认一次。';
      } else if (draft.confidence !== null && draft.confidence < 0.45) {
        this._msg = '没太看准（把握 ' + Math.round(draft.confidence * 100) + '%），建议重拍或改用模板。';
      } else if (draft.confidence !== null && draft.confidence < 0.75) {
        this._msg = '把握 ' + Math.round(draft.confidence * 100) + '%，请核对后再落房。' +
          (draft.uncertain.length ? '不确定：' + draft.uncertain.join('、') : '');
      } else {
        this._msg = '判定完成，确认后落房并连上' + DIR_ZH[this._dir] + '出口。';
      }
      this._render('EVT: 判定完成 · ' + draft.name);
    } catch (e) {
      var code = (e && e.code) || ERR.UNKNOWN;
      fail(code, e);
      this._errCode = code;
      this._phase = 'error';
      this._focus = 0;
      this._msg = errLine(code) + '。可改用离线模板建房（非 AI 判定，如实标注）。';
      this._render('EVT: ' + code + ' · 可用模板兜底');
    }
  },
  _confirmRoom() {
    var draft = this._draft;
    if (!draft) return;
    if (draft.privateOrDanger && !this._appeal) {
      this._appeal = true;
      this._msg = '申诉确认：这是我自己的公开活动空间。再点一次确认落房（此房永不进入共享）。';
      this._render('EVT: 申诉确认待二次点击');
      return;
    }
    var s = this._state;
    var from = s.current ? s.rooms[s.current] : null;
    var dir = from ? this._dir : null;
    var anchor = draft.source === 'demo'
      ? { lat: 35.6812, lng: 139.7681, acc: 15 } : this._anchor;
    var res = addRoom(s, draft, dir, anchor, this._heading,
      draft.source === 'demo' ? 'demo' : (this._dirManual ? 'manual' : 'sensor'));
    save(s);
    speak('新房间，' + res.room.name);
    this.setData({
      status: '已落房「' + res.room.name + '」' +
        (res.replaced ? '（替换了' + DIR_ZH[dir] + '出口，旧房仍在地图）' : ''),
      evt: 'EVT: 建房完成 +10经验 +10界尘'
    });
    try { wx.navigateTo({ url: '/pages/room/index' }); }
    catch (e) { fail(ERR.NAV, e); this._back(); }
  },
  _render(evt) {
    var acts = this._acts();
    var patch = { evt: evt || 'EVT: 滑动选 · 单击/点头执行' };
    for (var i = 0; i < 5; i++) {
      patch['a' + i] = acts[i];
      patch['cls' + i] = i === this._focus ? 'act hot' : 'act';
    }
    var from = this._state.current ? this._state.rooms[this._state.current] : null;
    patch.status = this._phase === 'confirm' && this._draft
      ? '确认落房：「' + this._draft.name + '」'
      : (from ? '从「' + from.name + '」向' + DIR_ZH[this._dir] + '建新房' : '建第一间房（家房）');
    this.setData(patch);
    this._draw();
  },
  _draw() {
    var ctx = ctxOf('cv');
    if (!ctx) return;
    var blink = this._tick % 2 === 0;
    ctx.fillStyle = BG; ctx.fillRect(0, 0, CW, CH);
    compassStrip(ctx, this._heading, null, 18);
    horizon(ctx, 182);
    // 取景框（拍照建房的机制图形）
    ctx.strokeStyle = this._phase === 'busy' ? (blink ? HI : MD) : DIM;
    ctx.lineWidth = 2;
    var fx = 146, fy = 44, fw = 160, fh = 104, c = 22;
    [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]]
      .forEach(function (p) {
        ctx.beginPath();
        ctx.moveTo(p[0] + p[2] * c, p[1]); ctx.lineTo(p[0], p[1]); ctx.lineTo(p[0], p[1] + p[3] * c);
        ctx.stroke();
      });
    if (this._draft && this._phase === 'confirm') {
      sceneProp(ctx, this._draft.scene, 196, 148, 52);
      if (this._draft.npc) npcFigure(ctx, 268, 148, 54, MD, blink);
      txt(ctx, this._draft.name, CW / 2, 164, 'bold 16px sans-serif', HI, 'center');
    } else if (this._phase === 'busy') {
      txt(ctx, '判定流式接收中', CW / 2, 88, 'bold 15px sans-serif', HI, 'center');
      txt(ctx, '已收到 ' + this._streamChars + ' 字', CW / 2, 112, '12px monospace', MD, 'center');
    } else if (this._phase === 'error' && this._errCode) {
      txt(ctx, this._errCode, CW / 2, 92, 'bold 30px monospace', HI, 'center');
      txt(ctx, errLine(this._errCode).slice(6), CW / 2, 122, '12px sans-serif', MD, 'center');
    } else {
      txt(ctx, '拍', CW / 2, 96, 'bold 34px sans-serif', blink ? HI : MD, 'center');
      txt(ctx, '面朝' + DIR_ZH[this._dir] + ' · 出口开在' + DIR_ZH[this._dir] + '边',
        CW / 2, 130, '12px sans-serif', DIM, 'center');
    }
    door(ctx, 392, 186, 62, DIR_ZH[this._dir], '新出口', true, blink);
    var headLine = this._heading === null
      ? '朝向 — ' + ERR.SENSOR_NA + '（手动）'
      : '朝向 ' + cardinal8Zh(this._heading) + ' ' + Math.round(this._heading) + '°';
    var geoLine = this._anchor
      ? 'GPS ' + this._anchor.lat.toFixed(4) + ',' + this._anchor.lng.toFixed(4) +
        ' ±' + (this._anchor.acc === null ? '—' : this._anchor.acc + 'm')
      : 'GPS — ' + (this._geoErr || '定位中') + '（无锚点也能建房）';
    txt(ctx, headLine, 14, 52, '11px monospace', MD);
    txt(ctx, geoLine, 14, 70, '11px monospace', DIM);
    txt(ctx, '预览无相机/传感器：', 14, 96, '10px sans-serif', DIM);
    txt(ctx, '用 DEMO建房 走通闭环', 14, 112, '10px sans-serif', DIM);
    if (this._draft && this._phase === 'confirm') {
      drawWrap(ctx, this._draft.desc, 14, 204, '12px sans-serif', MD, 424, 2, 16);
      txt(ctx, this._msg, 14, 240, '10px sans-serif', DIM);
    } else {
      drawWrap(ctx, this._msg || '站定再操作。照片只用于判定，永不存档；只落文字与结构。',
        14, 206, '12px sans-serif', MD, 424, 3, 16);
    }
    flush(ctx);
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">拍照建房</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="actions">
      <button class="{{cls0}}" bindtap="actTap" data-idx="0">{{a0}}</button>
      <button class="{{cls1}}" bindtap="actTap" data-idx="1">{{a1}}</button>
      <button class="{{cls2}}" bindtap="actTap" data-idx="2">{{a2}}</button>
    </view>
    <view class="actions">
      <button class="{{cls3}}" bindtap="actTap" data-idx="3">{{a3}}</button>
      <button class="{{cls4}}" bindtap="actTap" data-idx="4">{{a4}}</button>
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
