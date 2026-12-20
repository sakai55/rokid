<script def>
{
  "title": "峨眉集合点",
  "navigationBarTitleText": "峨眉集合点"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// DI118 china-emei-meet - index 选集合点（山脊剖面：六座小庙沿之字山路爬到金顶）
const KEY = "chinaEmeiMeetV1";
const SLUG = "china-emei-meet";
const POINTS = ["报国寺", "伏虎寺", "清音阁", "万年寺", "洗象池", "金顶"];
const CARD = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
const DEF = {"selected": 0, "point": null, "records": []};
// 六处在山脊剖面上的位置（山脚左下 -> 金顶右上）
const SPOT = [[52, 188], [124, 166], [192, 146], [260, 122], [328, 96], [400, 64]];
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._err = null; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._err = null; var d = {}; d.status = "选一处集合点，先登记再测位置"; d.info = "选中「" + POINTS[this._idx] + "」· 集合点 6 处 · 先登记再测位置，不编造位置"; d.evt = 'EVT: ' + POINTS[this._idx] + ' v1.1.0'; this.setData(d); },
  _draw() {
    var ctx = L.canvas(this, 'ridgeCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var i;
    // 远山两重（淡）
    L.poly(ctx, [[0, 120], [70, 78], [150, 108], [235, 62], [320, 96], [452, 44]], 1.4, L.C_FAINT);
    L.poly(ctx, [[0, 152], [90, 112], [185, 140], [285, 92], [380, 122], [452, 88]], 1.4, 'rgba(64,255,94,0.28)');
    // 主山脊剖面：脊线 + 坡面填充
    ctx.beginPath();
    ctx.moveTo(0, 224); ctx.lineTo(0, 208);
    for (i = 0; i < 6; i++) ctx.lineTo(SPOT[i][0], SPOT[i][1] + 4);
    ctx.lineTo(452, 34); ctx.lineTo(452, 224); ctx.closePath();
    ctx.fillStyle = L.C_SLOPE; ctx.fill();
    var ridge = [[0, 208]];
    for (i = 0; i < 6; i++) ridge.push([SPOT[i][0], SPOT[i][1] + 4]);
    ridge.push([452, 34]);
    L.poly(ctx, ridge, 2.4, L.C_MD);
    // 之字山路盘上山坡（在脊线下方折行，逐站经过小庙）
    L.switchback(ctx, 26, 220, 400, 76, 7, 'rgba(64,255,94,0.55)', 2);
    // 云海横在半山
    L.cloudSea(ctx, 158, 0, 240, 'rgba(64,255,94,0.35)', 2);
    L.cloudSea(ctx, 170, 30, 300, 'rgba(64,255,94,0.22)', 1.6);
    L.cloudSea(ctx, 104, 250, 452, 'rgba(64,255,94,0.30)', 2);
    // 松树点缀坡面
    L.pine(ctx, 84, 196, 20, 'rgba(64,255,94,0.5)');
    L.pine(ctx, 222, 152, 17, 'rgba(64,255,94,0.45)');
    L.pine(ctx, 360, 104, 15, 'rgba(64,255,94,0.4)');
    // 选中光柱（先画，在庙后）
    var sx = SPOT[this._idx][0], sy = SPOT[this._idx][1];
    ctx.beginPath();
    ctx.moveTo(sx - 13, sy); ctx.lineTo(sx - 4, 6); ctx.lineTo(sx + 4, 6); ctx.lineTo(sx + 13, sy); ctx.closePath();
    ctx.fillStyle = 'rgba(125,255,158,0.13)'; ctx.fill();
    L.line(ctx, sx, sy - 22, sx, 8, 2, 'rgba(125,255,158,0.65)');
    // 六座小庙 + 名
    for (i = 0; i < 6; i++) {
      var hot = i === this._idx;
      L.temple(ctx, SPOT[i][0], SPOT[i][1], hot ? 17 : 12, hot, !hot);
      var nx = SPOT[i][0] + 4, ny = SPOT[i][1] - 40;
      if (i === 0) { nx = SPOT[i][0] + 16; }
      if (i === 5) { nx = SPOT[i][0] - 14; ny = SPOT[i][1] - 44; }
      L.textC(ctx, POINTS[i], nx, ny, (hot ? 'bold 17px' : '12px') + ' sans-serif', hot ? L.C_HI : L.C_DIM);
      if (hot) L.line(ctx, nx - L.textW(POINTS[i], 17) / 2, ny + 5, nx + L.textW(POINTS[i], 17) / 2, ny + 5, 2.2, L.C_HI);
    }
    // 山脚扶栏的人
    L.hiker(ctx, 18, 222, 13, L.C_MD);
    L.text(ctx, '山脚', 4, 176, '11px sans-serif', L.C_DIM);
    L.text(ctx, '金顶光点', 300, 20, '11px sans-serif', L.C_DIM);
    L.errStamp(ctx, this._err);
    if (ctx.flush) ctx.flush();
  },
  nextTap() { this._idx = (this._idx + 1) % POINTS.length; this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + POINTS.length - 1) % POINTS.length; this._recompute(); this._draw(); },
  primaryTap() { this.openTap(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav('/pages/guide/index'); },
  recordTap() { this._nav('/pages/record/index'); },
  speakTap() { this._speak(POINTS[this._idx]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { this._err = code; try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._ready && this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<page>
  <view class="page">
    <text class="band">峨眉集合点 · 山脊选点</text>
    <text class="status">{{ status }}</text>
    <canvas id="ridgeCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="openTap">打开指引</button>
      <button class="btn" bindtap="nextTap">下一个</button>
      <button class="btn" bindtap="recordTap">看记录</button>
      <button class="btn" bindtap="speakTap">播报</button>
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
