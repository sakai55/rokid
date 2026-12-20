<script def>
{
  "title": "峨眉集合点",
  "navigationBarTitleText": "峨眉集合点"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// DI118 china-emei-meet - guide 指引（之字山路近景 + 山顶灯塔 + 视线光束）
const KEY = "chinaEmeiMeetV1";
const SLUG = "china-emei-meet";
const POINTS = ["报国寺", "伏虎寺", "清音阁", "万年寺", "洗象池", "金顶"];
const CARD = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
const DEF = {"selected": 0, "point": null, "records": []};
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._bearing = null; this._dist = null; this._err = null; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._err = null; var st = this._load(); this._st = st; var d = {}; d.status = "凭八方位与距离走回集合点"; var sel = (typeof st.selected === 'number') ? st.selected : 0; if (!st.point) { d.info = "当前集合点：" + POINTS[sel] + " · 点登记集合点存下此刻位置 · 未登记不给方位指引"; } else if (this._bearing === null) { d.info = "集合点：" + st.point.name + " · 点测位置显示方位与距离 · GPS 弱区如实显示测不到"; } else { d.info = "集合点方向：" + CARD[this._bearing] + " · 距离约 " + this._dist + " 米（估算，10 米取整）· 朝这个方向走"; } d.evt = 'EVT: guide v1.1.0'; this.setData(d); },
  _draw() {
    var ctx = L.canvas(this, 'beamCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var st = this._st || DEF;
    var sel = (typeof st.selected === 'number') ? st.selected : 0;
    // 背景山体：右侧大坡面 + 云海
    ctx.beginPath();
    ctx.moveTo(120, 224); ctx.lineTo(300, 66); ctx.lineTo(452, 30); ctx.lineTo(452, 224); ctx.closePath();
    ctx.fillStyle = L.C_SLOPE; ctx.fill();
    L.poly(ctx, [[120, 224], [300, 66], [452, 30]], 2.2, 'rgba(64,255,94,0.6)');
    L.cloudSea(ctx, 196, 0, 452, 'rgba(64,255,94,0.35)', 2.2);
    L.cloudSea(ctx, 210, 40, 452, 'rgba(64,255,94,0.22)', 1.8);
    L.pine(ctx, 330, 150, 22, 'rgba(64,255,94,0.45)');
    L.pine(ctx, 404, 112, 18, 'rgba(64,255,94,0.4)');
    // 之字山路近景：从左下盘到山顶
    L.switchback(ctx, 66, 214, 368, 62, 5, 'rgba(64,255,94,0.7)', 2.6);
    // 佩戴者（左下，扶栏）
    L.hiker(ctx, 52, 216, 26, L.C_HI);
    L.textC(ctx, '我', 30, 182, '12px sans-serif', L.C_MD);
    if (!st.point) {
      // 未登记：山顶小庙未亮，虚线圈标出待登记处，不给光束
      L.temple(ctx, 368, 56, 24, false, true);
      ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.6;
      for (var a = 0; a < 12; a++) {
        if (a % 2 === 1) continue;
        ctx.beginPath();
        ctx.arc(368, 40, 42, a * Math.PI / 6, (a + 1) * Math.PI / 6);
        ctx.stroke();
      }
      L.text(ctx, '尚未登记', 18, 44, 'bold 30px sans-serif', L.C_HI);
      L.text(ctx, POINTS[sel] + ' · 先在这里登记', 18, 70, '14px sans-serif', L.C_MD);
      L.text(ctx, '未登记时不给方位指引', 18, 92, '12px sans-serif', L.C_DIM);
      L.textC(ctx, '待登记', 368, 104, '12px sans-serif', L.C_DIM);
    } else if (this._bearing === null) {
      // 已登记待测：灯塔亮起，光束未发
      L.temple(ctx, 368, 62, 26, true, false);
      L.line(ctx, 368, 30, 368, 6, 2, 'rgba(125,255,158,0.6)');
      L.text(ctx, '待测位置', 18, 44, 'bold 30px sans-serif', L.C_HI);
      L.text(ctx, '集合点：' + st.point.name, 18, 70, '15px sans-serif', L.C_MD);
      L.text(ctx, '点测位置，光束指向它', 18, 92, '12px sans-serif', L.C_DIM);
      L.textC(ctx, st.point.name, 368, 88, 'bold 15px sans-serif', L.C_HI);
    } else {
      // 已测：光束按真实八方位从佩戴者射出，庙在束端（示意方向，非地图）
      var ang = (this._bearing * 45 - 90) * Math.PI / 180;
      var ex = 52 + Math.cos(ang) * 300, ey = 190 + Math.sin(ang) * 150;
      ex = Math.max(70, Math.min(410, ex)); ey = Math.max(48, Math.min(200, ey));
      ctx.beginPath();
      ctx.moveTo(52, 182); ctx.lineTo(ex, ey - 16); ctx.lineTo(ex, ey + 16); ctx.closePath();
      ctx.fillStyle = 'rgba(125,255,158,0.14)'; ctx.fill();
      L.line(ctx, 52, 182, ex, ey, 3, L.C_HI);
      L.temple(ctx, ex, ey + 14, 22, true, false);
      L.text(ctx, CARD[this._bearing] + ' · 约' + this._dist + '米', 18, 44, 'bold 28px sans-serif', L.C_HI);
      L.text(ctx, '集合点：' + st.point.name + '，朝光束方向走', 18, 70, '13px sans-serif', L.C_MD);
      L.textC(ctx, st.point.name, ex, ey + 36, 'bold 14px sans-serif', L.C_HI);
    }
    L.errStamp(ctx, this._err);
    if (ctx.flush) ctx.flush();
  },
  _calc(lat1, lon1, lat2, lon2) { var toRad = function (x) { return x * Math.PI / 180; }; var dLat = toRad(lat2 - lat1); var dLon = toRad(lon2 - lon1); var a1 = toRad(lat1), a2 = toRad(lat2); var y = Math.sin(dLon) * Math.cos(a2); var x = Math.cos(a1) * Math.sin(a2) - Math.sin(a1) * Math.cos(a2) * Math.cos(dLon); var br = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; var R = 6371000; var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a1) * Math.cos(a2) * Math.sin(dLon / 2) * Math.sin(dLon / 2); var dist = 2 * R * Math.asin(Math.sqrt(h)); return { card: Math.round(br / 45) % 8, dist: Math.round(dist / 10) * 10 }; },
  primaryTap() { var self = this; var st = this._load(); if (!st.point) { this._recompute(); this._draw(); return; } if (typeof navigator === 'undefined' || !navigator.geolocation || !navigator.geolocation.getCurrentPosition) { this._fail('E7002', 'geolocation n/a'); return; } try { navigator.geolocation.getCurrentPosition(function (p) { var r = self._calc(p.coords.latitude, p.coords.longitude, st.point.lat, st.point.lon); self._bearing = r.card; self._dist = r.dist; self._speak("集合点在" + CARD[r.card] + "方向，约" + r.dist + "米。"); self._recompute(); self._draw(); }, function (err) { if (err && err.code === 1) self._fail('E7003', 'geolocation denied'); else self._fail('E7002', 'geolocation error'); }, { enableHighAccuracy: false, timeout: 10000 }); } catch (e) { this._fail('E7002', 'geolocation'); } },
  saveTap() { var self = this; var st = this._load(); var sel = (typeof st.selected === 'number') ? st.selected : 0; if (typeof navigator === 'undefined' || !navigator.geolocation || !navigator.geolocation.getCurrentPosition) { this._fail('E7002', 'geolocation n/a'); return; } try { navigator.geolocation.getCurrentPosition(function (p) { var s2 = self._load(); s2.point = { name: POINTS[sel], lat: p.coords.latitude, lon: p.coords.longitude, at: new Date().toISOString() }; s2.selected = sel; self._save(s2); self._speak(POINTS[sel] + "已登记为集合点。"); self._recompute(); self._draw(); }, function (err) { if (err && err.code === 1) self._fail('E7003', 'geolocation denied'); else self._fail('E7002', 'geolocation error'); }, { enableHighAccuracy: false, timeout: 10000 }); } catch (e) { this._fail('E7002', 'geolocation'); } },
  arriveTap() { var st = this._load(); if (!st.point) { this._speak("请先登记集合点。"); this._recompute(); this._draw(); return; } if (!st.records) st.records = []; st.records.push({ kind: "回到集合点", item: st.point.name, at: new Date().toISOString() }); this._save(st); this._speak("已记录回到集合点。"); this._recompute(); this._draw(); },
  nextTap() { this.primaryTap(); },
  prevTap() { this._recompute(); this._draw(); },
  speakTap() { if (this._bearing === null) this._speak("尚未测到位置。"); else this._speak("集合点在" + CARD[this._bearing] + "方向，约" + this._dist + "米。"); },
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
    <text class="band">峨眉集合点 · 光束指引</text>
    <text class="status">{{ status }}</text>
    <canvas id="beamCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="primaryTap">测位置</button>
      <button class="btn" bindtap="saveTap">登记集合点</button>
      <button class="btn" bindtap="arriveTap">到达记录</button>
      <button class="btn" bindtap="backTap">返回</button>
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
