<script def>
{
  "title": "김장 단계",
  "navigationBarTitleText": "김장 단계"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const GUIDE = '위아래로 고르고 끄덕이면 시작합니다';

export default {
  data: { evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._draw(); },
  onReady() { this._draw(); },
  onShow() { this._idx = 0; this._draw(); },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('cv');
      if (!ctx) return;
      var st = L.load(this);
      var idx = this._idx || 0;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 21px sans-serif';
      ctx.fillText('김장 단계', 18, 32);
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif';
      ctx.fillText('양념 묻은 손 대신 고개 끄덕임으로', 18, 50);
      L.drawCabbage(ctx, 138, 192, 84, idx * 4, true);
      for (var i = 0; i < 6; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 3;
        var lx = 138 + Math.cos(a) * 114, ly = 192 + Math.sin(a) * 102;
        var sel = i === idx;
        ctx.beginPath(); ctx.arc(lx, ly, sel ? 13 : 9, 0, Math.PI * 2);
        ctx.fillStyle = sel ? L.C_FILL2 : '#04140a'; ctx.fill();
        ctx.strokeStyle = sel ? L.C_HI : L.C_FAINT; ctx.lineWidth = sel ? 2.4 : 1.2; ctx.stroke();
        L.textC(ctx, String(i + 1), lx, ly + 4, (sel ? 'bold ' : '') + '11px sans-serif', sel ? L.C_HI : L.C_DIM);
      }
      ctx.fillStyle = L.C_DIM; ctx.font = '12px sans-serif';
      ctx.fillText('단계 ' + (idx + 1) + ' / 6', 292, 88);
      var nameLines = L.wrap(L.STAGES[idx], 7);
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 27px sans-serif';
      for (var n = 0; n < nameLines.length; n++) ctx.fillText(nameLines[n], 290, 122 + n * 32);
      ctx.font = '12px sans-serif';
      for (var s = 0; s < 4; s++) {
        var sy = 192 + s * 21;
        ctx.beginPath(); ctx.arc(298, sy - 4, 3, 0, Math.PI * 2);
        ctx.fillStyle = L.C_MD; ctx.fill();
        ctx.fillStyle = L.C_DIM;
        var t = L.STEPS[idx][s];
        ctx.fillText(t.length > 15 ? t.slice(0, 15) : t, 308, sy);
      }
      ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
      ctx.fillText('완성한 통 ' + (st.doneCount || 0) + '통', 292, 272);
      var jars = Math.min(6, st.doneCount || 0);
      for (var j = 0; j < 6; j++) {
        L.drawJar(ctx, 306 + j * 27, 290, 20, 20, j < jars ? L.C_HI : L.C_FAINT, 1.4, j < jars);
      }
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif'; ctx.fillText(GUIDE, 252, 50);
      if (this._err) { ctx.fillStyle = L.C_HI; ctx.font = 'bold 12px monospace'; ctx.fillText(this._err, 400, 32); }
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  nextTap() { this._idx = ((this._idx || 0) + 1) % L.STAGES.length; this._draw(); },
  prevTap() { this._idx = ((this._idx || 0) + L.STAGES.length - 1) % L.STAGES.length; this._draw(); },
  startTap() { var st = L.load(this); st.pos = (this._idx || 0) * 4; L.save(this, st); L.nav(this, '/pages/steps/index'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  primaryTap() { this.startTap(); },
  speakTap() { L.speak(this, L.STAGES[this._idx || 0] + '입니다.'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="startTap">단계 시작</button>
      <button class="btn" bindtap="recordTap">기록</button>
      <button class="btn" bindtap="nextTap">다음 단계</button>
      <button class="btn" bindtap="speakTap">음성 안내</button>
      <button class="btn" bindtap="backTap">뒤로</button>
    </view>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#000000;}
.btnrow{position:absolute;left:14px;top:308px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
</style>
