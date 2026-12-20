<script def>
{
  "title": "峨眉集合点",
  "navigationBarTitleText": "峨眉集合点"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// DI118 china-emei-meet - record 到达记录（云海石阶：每次到达留一枚脚印）
const KEY = "chinaEmeiMeetV1";
const SLUG = "china-emei-meet";
const DEF = {"records": []};
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._err = null; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._err = null; var st = this._load(); this._st = st; var recs = st.records || []; var d = {}; d.status = "到达记录"; d.info = "记录：" + recs.length + " · 每次到达记一条 · 只有已登记集合点的到达才记"; d.evt = 'EVT: record ' + recs.length + ' v1.1.0'; this.setData(d); },
  _draw() {
    var ctx = L.canvas(this, 'stepsCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var st = this._st || DEF;
    var recs = st.records || [];
    // 云海背景两层
    L.cloudSea(ctx, 26, 0, 452, 'rgba(64,255,94,0.28)', 2);
    L.cloudSea(ctx, 206, 0, 452, 'rgba(64,255,94,0.35)', 2.4);
    L.cloudSea(ctx, 220, 60, 452, 'rgba(64,255,94,0.2)', 1.8);
    // 山顶小庙剪影（左上，记录的终点）
    L.temple(ctx, 56, 44, 20, recs.length > 0, recs.length === 0);
    L.text(ctx, '到达记录', 96, 40, 'bold 26px sans-serif', L.C_HI);
    L.text(ctx, '共 ' + recs.length + ' 次回到集合点', 96, 62, '13px sans-serif', L.C_MD);
    // 石阶：自左上向右下六级，最近的记录在最上一级
    var i;
    for (i = 0; i < 6; i++) {
      var x = 52 + i * 62, y = 92 + i * 19;
      var r = recs[recs.length - 1 - i];
      // 阶面
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + 86, y); ctx.lineTo(x + 74, y + 14); ctx.lineTo(x - 12, y + 14); ctx.closePath();
      ctx.fillStyle = r ? 'rgba(64,255,94,0.20)' : L.C_SLOPE; ctx.fill();
      L.line(ctx, x, y, x + 86, y, r ? 2.6 : 1.8, r ? L.C_HI : 'rgba(64,255,94,0.5)');
      L.line(ctx, x - 12, y + 14, x + 74, y + 14, 1.4, 'rgba(64,255,94,0.35)');
      if (r) {
        L.footprint(ctx, x + 18, y - 6, 9, i === 0 ? L.C_HI : L.C_MD, i % 2 === 1);
        L.text(ctx, r.item, x + 34, y - 2, (i === 0 ? 'bold 15px' : '13px') + ' sans-serif', i === 0 ? L.C_HI : L.C_MD);
      }
    }
    if (recs.length === 0) {
      L.text(ctx, '尚无到达记录 · 登记集合点、走回去、点到达记录', 52, 84, '12px sans-serif', L.C_DIM);
      L.hiker(ctx, 408, 96, 20, 'rgba(64,255,94,0.55)');
    }
    L.errStamp(ctx, this._err);
    if (ctx.flush) ctx.flush();
  },
  primaryTap() { this._recompute(); this._draw(); },
  nextTap() { this._recompute(); this._draw(); },
  prevTap() { this._recompute(); this._draw(); },
  speakTap() { var st = this._load(); this._speak("记录共 " + (st.records ? st.records.length : 0)); },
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
    <text class="band">峨眉集合点 · 云海石阶</text>
    <text class="status">{{ status }}</text>
    <canvas id="stepsCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="backTap">返回</button>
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
