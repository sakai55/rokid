<script def>
{
  "title": "选句代说",
  "navigationBarTitleText": "选句代说"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC16 say-by-looking - phrases 选句代说（四句各一片扇区；点头后扇区收束+声波=已代说）
var SCENES = [
  { name: '买药', phrases: ['我要买感冒药。', '请问这个药怎么吃？', '我对青霉素过敏。', '请帮我拿一盒。'] },
  { name: '问路', phrases: ['请问地铁站在哪里？', '请问这条路怎么走？', '请帮我指一下方向。', '谢谢，我知道了。'] },
  { name: '点餐', phrases: ['我要一碗牛肉面。', '不要辣，谢谢。', '请帮我打包。', '请问多少钱？'] },
  { name: '买票', phrases: ['我要一张去市中心的票。', '请问下一班车几点？', '我要靠窗的位置。', '谢谢。'] },
  { name: '找厕所', phrases: ['请问厕所在哪里？', '请问最近的厕所在哪里？', '谢谢。', '我先去一下厕所。'] },
  { name: '求助', phrases: ['请帮帮我。', '我说话不太方便。', '请帮我叫一下工作人员。', '谢谢你的帮助。'] }
];
var ROWY = [42, 90, 138, 186];
var HALF = 22;

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    var st = L.load();
    this._sel = (typeof st.selected === 'number' && SCENES[st.selected]) ? st.selected : 0;
    this._phrases = SCENES[this._sel].phrases;
    this._idx = 0; this._spoken = '';
    this._recompute(); this._draw();
  },
  onReady() { this._draw(); },
  _recompute() {
    this.setData({
      status: this._spoken ? '已代说 — 声音朝向对方' : '选一句，让眼镜替你说出来',
      info: this._spoken ? ('已说：「' + this._spoken + '」' + (this._repeat ? '· 再说一遍，不重复记' : '· 已记一条')) : ('场景「' + SCENES[this._sel].name + '」· 滑动选句 · 点头代说'),
      evt: 'EVT: ' + SCENES[this._sel].name + (this._spoken ? ' spoken' : '') + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'sectorCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var i, spoken = !!this._spoken;
    for (i = 0; i < 4; i++) {
      if (spoken && i !== this._idx) continue; // 收束：只剩选中的一束
      L.wedge(ctx, ROWY[i] - (spoken ? 13 : HALF), ROWY[i] + (spoken ? 13 : HALF), i === this._idx, spoken);
    }
    if (!spoken) L.sectorFrame(ctx, ROWY[0] - HALF, ROWY[3] + HALF);
    // 场景小图 + 名（扇区上方）
    L.sceneGlyph(ctx, this._sel, L.TX + 2, 16, 11, true);
    L.text(ctx, '场景 · ' + SCENES[this._sel].name, L.TX + 24, 21, 'bold 13px sans-serif', L.C_MD);
    for (i = 0; i < 4; i++) {
      var hot = i === this._idx;
      var dimmed = spoken && !hot;
      L.dot(ctx, L.TX - 18, ROWY[i], hot);
      L.text(ctx, this._phrases[i], L.TX, ROWY[i] + (hot ? 6 : 5),
        (hot ? 'bold 17px' : '14px') + ' sans-serif',
        hot ? L.C_HI : (dimmed ? L.C_FAINT : L.C_DIM));
      if (hot) L.line(ctx, L.TX, ROWY[i] + 13, L.TX + this._phrases[i].length * 17, ROWY[i] + 13, 2.4, L.C_HI);
    }
    if (spoken) L.waves(ctx, Math.min(414, L.TX + this._phrases[this._idx].length * 17 + 26), ROWY[this._idx], true);
    L.eye(ctx, spoken);
    L.textC(ctx, spoken ? '说出去了' : '我看着对方', L.EYE.x, 28, '11px sans-serif', spoken ? L.C_HI : L.C_DIM);
    if (ctx.flush) ctx.flush();
  },
  primaryTap() {
    var ph = this._phrases[this._idx];
    var repeat = this._spoken === ph;
    // 先出声、成功才记：播报失败不冒充已代说（E3005 由 lib 写入 lastError）
    if (!L.speak(this, ph)) {
      this.setData({ status: '播报失败 E3005 — 这句没有说出去', info: '换个姿势再点头，或单击确认重试' });
      return;
    }
    if (!repeat) {
      var st = L.load();
      if (!st.records) st.records = [];
      st.records.push({ kind: '代说记录', scene: SCENES[this._sel].name, item: ph, at: new Date().toISOString() });
      if (st.records.length > 100) st.records = st.records.slice(st.records.length - 100);
      L.save(this, st);
    }
    this._spoken = ph;
    this._repeat = repeat;
    this._recompute(); this._draw();
  },
  nextTap() { this._idx = (this._idx + 1) % 4; this._spoken = ''; this._repeat = false; this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + 3) % 4; this._spoken = ''; this._repeat = false; this._recompute(); this._draw(); },
  backTap() { L.back(this); },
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
    <text class="band">选句代说</text>
    <text class="status">{{ status }}</text>
    <canvas id="sectorCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <view class="btn">返回</view>
      <view class="btn main">替我说这句</view>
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
