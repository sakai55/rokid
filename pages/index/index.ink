<script def>
{
  "title": "광장시장 장보기",
  "navigationBarTitleText": "광장시장 장보기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

export default {
  data: { evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var _s = L.load(this); this._idx = (typeof _s.selected === 'number') ? _s.selected : 0; this._armed = true; this._startSensor(); this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },

  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._recompute(); self._draw(); L.fail(self, 'E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; L.fail(this, 'E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._idx = (this._idx + L.STALLS.length - 1) % L.STALLS.length; this._armed = false; } else if (this._armed && yaw > 0.35) { this._idx = (this._idx + 1) % L.STALLS.length; this._armed = false; } this._recompute(); this._draw(); },

  _recompute() { this.setData({ evt: 'EVT: ' + L.STALLS[this._idx] }); },
  _draw() {
    var ctx = L.canvas(this, 'alleyCv'); if (!ctx) return;
    try {
      var st = L.load(this);
      var checks = st.checks || {};
      var done = 0, i;
      for (i = 0; i < 6; i++) { if (checks[String(i)] === 4) done++; }
      L.bg(ctx);
      L.drawArch(ctx, 240, 168, true);
      L.drawFloor(ctx, 240, 238);
      var farIdx = (this._idx + 3) % 6;
      L.rr(ctx, 240 - 32, 62, 64, 19, 5);
      ctx.fillStyle = 'rgba(6,26,12,0.92)'; ctx.fill();
      ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.1; ctx.stroke();
      L.textC(ctx, L.STALLS[farIdx], 240, 76, 'bold 11px sans-serif', L.C_MD);
      L.lantern(ctx, 198, 72, 5, false);
      L.lantern(ctx, 282, 72, 5, false);
      var slots = [
        { off: -2, cx: 38, baseY: 240, w: 66 },
        { off: 2, cx: 442, baseY: 240, w: 66 },
        { off: -1, cx: 110, baseY: 258, w: 96 },
        { off: 1, cx: 370, baseY: 258, w: 96 }
      ];
      for (i = 0; i < slots.length; i++) {
        var si = (this._idx + slots[i].off + 6) % 6;
        L.drawStall(ctx, si, slots[i].cx, slots[i].baseY, slots[i].w, false, checks[String(si)] || 0);
      }
      L.drawStall(ctx, this._idx, 240, 272, 158, true, checks[String(this._idx)] || 0);
      L.footprints(ctx, 240, 300, 240, 280, 3);
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(36, 128); ctx.lineTo(20, 140); ctx.lineTo(36, 152); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(444, 128); ctx.lineTo(460, 140); ctx.lineTo(444, 152); ctx.stroke();
      L.textC(ctx, '앞 가게', 32, 120, '10px sans-serif', L.C_DIM);
      L.textC(ctx, '다음 가게', 448, 120, '10px sans-serif', L.C_DIM);
      L.textL(ctx, '광장시장 장보기', 14, 30, 'bold 21px sans-serif', L.C_HI);
      L.textL(ctx, '두 손에 봉지를 들고, 고개를 돌려 가게를 고르세요', 14, 50, '11px sans-serif', L.C_MD);
      ctx.beginPath(); ctx.arc(452, 24, 5, 0, Math.PI * 2);
      if (this._sensorOk) { ctx.fillStyle = L.C_HI; ctx.fill(); }
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 1.3; ctx.stroke();
      L.textR(ctx, this._sensorOk ? '센서 연결됨' : '센서 없음 · 버튼으로', 442, 28, '10px sans-serif', L.C_DIM);
      L.textL(ctx, '확인 완료 ' + done + ' / 6곳', 14, 296, '11px sans-serif', L.C_MD);
      L.textR(ctx, '가격은 현장 매대 표시가 정답입니다', 466, 296, '10px sans-serif', L.C_DIM);
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  nextTap() { this._idx = (this._idx + 1) % L.STALLS.length; this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + L.STALLS.length - 1) % L.STALLS.length; this._recompute(); this._draw(); },
  primaryTap() { this.openTap(); },
  openTap() { var st = L.load(this); st.selected = this._idx; L.save(this, st); L.nav(this, '/pages/detail/index'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  speakTap() { L.speak(this, L.STALLS[this._idx]); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }

};
</script>

<page>
  <view class="page">
    <canvas id="alleyCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="openTap">확인하러 가기</button><button class="btn" bindtap="nextTap">다음 가게</button><button class="btn" bindtap="recordTap">기록</button><button class="btn" bindtap="speakTap">음성</button>
    </view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;box-sizing:border-box;position:relative;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#020d05;}
.btnrow{position:absolute;left:14px;top:304px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(10,42,18,0.92);color:#7dff9e;border:1px dashed #40ff5e;border-radius:17px;font-size:13px;padding:8px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;border:2px solid #7dff9e;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
