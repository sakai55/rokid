<script def>
{
  "title": "김장 기록",
  "navigationBarTitleText": "김장 기록"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

export default {
  data: { evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._draw(); },
  onReady() { this._draw(); },
  onShow() { this._draw(); },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('cv');
      if (!ctx) return;
      var st = L.load(this);
      var recs = st.records || [];
      var last = recs.slice(-6).reverse();
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 21px sans-serif';
      ctx.fillText('김장 기록', 18, 32);
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif';
      ctx.fillText('완성한 통은 항아리로 선반에 남습니다', 18, 50);
      // 항아리 선반 두 줄: 최근 여섯 통
      for (var row = 0; row < 2; row++) {
        var shelfY = 172 + row * 96;
        ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(28, shelfY); ctx.lineTo(452, shelfY); ctx.stroke();
        ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(52, shelfY); ctx.lineTo(40, shelfY + 16); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(428, shelfY); ctx.lineTo(440, shelfY + 16); ctx.stroke();
        for (var col = 0; col < 3; col++) {
          var i = row * 3 + col;
          var jx = 104 + col * 136, jy = shelfY - 38;
          var has = i < last.length;
          L.drawJar(ctx, jx, jy, 80, 76, has ? L.C_HI : L.C_FAINT, has ? 2.4 : 1.4, has);
          if (has) {
            // 항아리 속 배추 단면 한 조각
            L.drawCabbage(ctx, jx, jy + 8, 21, 23, false);
            var at = String(last[i].at || '');
            L.textC(ctx, at.slice(5, 10) + ' · ' + (last[i].item || ''), jx, shelfY + 19, 'bold 11px sans-serif', L.C_MD);
          } else {
            L.textC(ctx, '빈 자리', jx, jy + 4, '11px sans-serif', L.C_FAINT);
          }
        }
      }
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 15px sans-serif';
      var big = recs.length > 0 ? ('완성한 통 ' + (st.doneCount || 0) + '통 · 전체 ' + recs.length + '건') : '아직 완성한 통이 없습니다';
      ctx.fillText(big, 288, 32);
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif';
      ctx.fillText('24단계를 마치면 한 통이 기록됩니다', 288, 50);
      if (this._err) { ctx.fillStyle = L.C_HI; ctx.font = 'bold 12px monospace'; ctx.fillText(this._err, 400, 344); }
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  primaryTap() { this.indexTap(); },
  indexTap() { L.nav(this, '/pages/index/index'); },
  stepsTap() { L.nav(this, '/pages/steps/index'); },
  speakTap() { var st = L.load(this); L.speak(this, (st.records && st.records.length > 0) ? ('완성한 통이 ' + (st.doneCount || 0) + '통 있습니다.') : '아직 완성한 통이 없습니다.'); },
  nextTap() { this._draw(); },
  prevTap() { this._draw(); },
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
      <button class="btn main" bindtap="indexTap">처음으로</button>
      <button class="btn" bindtap="stepsTap">단계로</button>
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
