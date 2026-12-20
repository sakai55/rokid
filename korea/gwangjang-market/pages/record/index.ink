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

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recompute() { var st = L.load(this); var recs = st.records || []; this.setData({ evt: 'EVT: ' + recs.length + ' records' }); },
  _draw() {
    var ctx = L.canvas(this, 'bagCv'); if (!ctx) return;
    try {
      var st = L.load(this);
      var recs = st.records || [];
      var last = recs.slice(-6).reverse();
      var i;
      L.bg(ctx);
      // 시장 출구: 오른쪽 아치 문으로 빛이 새어 나온다.
      ctx.strokeStyle = 'rgba(64,255,94,0.3)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(330, 300);
      ctx.quadraticCurveTo(330, 60, 404, 52);
      ctx.quadraticCurveTo(472, 60, 472, 300);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(64,255,94,0.14)'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(344, 300);
      ctx.quadraticCurveTo(344, 76, 404, 68);
      ctx.quadraticCurveTo(458, 76, 458, 300);
      ctx.stroke();
      L.lantern(ctx, 442, 66, 10, recs.length > 0);
      L.textC(ctx, '출구', 442, 98, 'bold 12px sans-serif', L.C_MD);
      // 천장 아치 겹
      ctx.strokeStyle = 'rgba(64,255,94,0.18)'; ctx.lineWidth = 1.4;
      for (i = 0; i < 3; i++) {
        var rx = 232 - i * 52, ry = 292 - i * 58;
        ctx.beginPath();
        ctx.moveTo(240 - rx, 316);
        ctx.quadraticCurveTo(240 - rx, 316 - ry, 240, 316 - ry);
        ctx.quadraticCurveTo(240 + rx, 316 - ry, 240 + rx, 316);
        ctx.stroke();
      }
      L.drawFloor(ctx, 300, 262);
      // 머리말
      L.textL(ctx, '장바구니', 16, 34, 'bold 24px sans-serif', L.C_HI);
      L.textL(ctx, recs.length > 0 ? ('구매 기록 ' + recs.length + '건 · 최근 6건') : '아직 구매 기록이 없습니다', 16, 58, '12px sans-serif', L.C_MD);
      // 봉지 위로 삐져나온 음식들: 최근 기록이 봉지를 채운다.
      var bagCx = 138, bagTop = 150, bagBot = 292;
      var peek = Math.min(last.length, 3);
      for (i = 0; i < peek; i++) {
        var pIdx = L.STALLS.indexOf(last[i].item);
        if (pIdx < 0) pIdx = 0;
        L.drawFood(ctx, pIdx, bagCx - (peek - 1) * 27 + i * 54, bagTop - 16 - (peek > 1 && i === 1 ? 14 : 0), 30, true);
      }
      if (peek > 0) L.steam(ctx, bagCx, bagTop - 52, 30, 'rgba(125,255,158,0.7)');
      // 봉지 몸통
      ctx.beginPath();
      ctx.moveTo(bagCx - 86, bagTop);
      ctx.lineTo(bagCx + 86, bagTop);
      ctx.lineTo(bagCx + 74, bagBot);
      ctx.lineTo(bagCx - 74, bagBot);
      ctx.closePath();
      ctx.fillStyle = recs.length > 0 ? 'rgba(16,64,30,0.94)' : 'rgba(6,26,12,0.85)';
      ctx.fill();
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(125,255,158,0.5)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(bagCx - 86, bagTop + 16); ctx.lineTo(bagCx + 86, bagTop + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bagCx - 58, bagTop + 16); ctx.lineTo(bagCx - 50, bagBot); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bagCx + 58, bagTop + 16); ctx.lineTo(bagCx + 50, bagBot); ctx.stroke();
      // 손잡이
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(bagCx - 38, bagTop + 2, 20, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(bagCx + 38, bagTop + 2, 20, Math.PI, Math.PI * 2); ctx.stroke();
      // 봉지 도장
      ctx.beginPath(); ctx.arc(bagCx, 222, 40, 0, Math.PI * 2);
      ctx.strokeStyle = recs.length > 0 ? L.C_HI : L.C_DIM; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(bagCx, 222, 33, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1; ctx.stroke();
      if (recs.length > 0) {
        L.textC(ctx, String(recs.length), bagCx, 232, 'bold 30px sans-serif', L.C_HI);
        L.textC(ctx, '건 샀어요', bagCx, 252, '11px sans-serif', L.C_MD);
      } else {
        L.textC(ctx, '빈 봉지', bagCx, 228, 'bold 16px sans-serif', L.C_DIM);
        L.textC(ctx, '확인부터 해요', bagCx, 250, '11px sans-serif', L.C_DIM);
      }
      // 영수증: 최근 기록이 도장 여섯 개로 찍힌다.
      var rx0 = 252, ry0 = 84, rw = 150, rh = 208;
      ctx.beginPath();
      ctx.moveTo(rx0, ry0);
      ctx.lineTo(rx0 + rw, ry0);
      ctx.lineTo(rx0 + rw, ry0 + rh - 10);
      for (i = 6; i >= 0; i--) {
        ctx.lineTo(rx0 + (rw / 6) * i + rw / 12, ry0 + rh);
        ctx.lineTo(rx0 + (rw / 6) * i, ry0 + rh - 10);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(8,34,16,0.94)'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.6; ctx.stroke();
      L.textC(ctx, '광장시장 영수증', rx0 + rw / 2, ry0 + 24, 'bold 13px sans-serif', L.C_HI);
      ctx.strokeStyle = 'rgba(64,255,94,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(rx0 + 12, ry0 + 34); ctx.lineTo(rx0 + rw - 12, ry0 + 34); ctx.stroke();
      for (i = 0; i < 6; i++) {
        var col = i % 2, row = Math.floor(i / 2);
        var sx = rx0 + 40 + col * 70;
        var sy = ry0 + 66 + row * 52;
        if (i < last.length) {
          var fIdx = L.STALLS.indexOf(last[i].item);
          if (fIdx < 0) fIdx = 0;
          ctx.beginPath(); ctx.arc(sx, sy - 6, 21, 0, Math.PI * 2);
          ctx.strokeStyle = i === 0 ? L.C_HI : L.C_DIM; ctx.lineWidth = i === 0 ? 2 : 1.2; ctx.stroke();
          L.drawFood(ctx, fIdx, sx, sy - 6, 15, i === 0);
          L.textC(ctx, last[i].item, sx, sy + 26, '11px sans-serif', i === 0 ? L.C_HI : L.C_MD);
        } else {
          ctx.strokeStyle = 'rgba(64,255,94,0.28)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(sx, sy - 6, 21, 0.3, Math.PI * 1.8); ctx.stroke();
          L.textC(ctx, '아직 없음', sx, sy + 26, '10px sans-serif', 'rgba(64,255,94,0.4)');
        }
      }
      // 출구로 이어지는 발자국
      L.footprints(ctx, 216, 298, 438, 296, 5);
      L.textL(ctx, '구매 기록은 네 가지 확인을 마쳤을 때 남습니다', 16, 80, '10px sans-serif', L.C_DIM);
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  primaryTap() { this.indexTap(); },
  indexTap() { L.nav(this, '/pages/index/index'); },
  speakTap() { var st = L.load(this); var recs = st.records || []; L.speak(this, (recs.length > 0) ? ('구매 기록이 ' + recs.length + '건 있습니다.') : '아직 구매 기록이 없습니다.'); },
  nextTap() { this._recompute(); this._draw(); },
  prevTap() { this._recompute(); this._draw(); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }

};
</script>

<page>
  <view class="page">
    <canvas id="bagCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="backTap">돌아가기</button><button class="btn" bindtap="indexTap">처음으로</button><button class="btn" bindtap="speakTap">음성</button><button class="btn" bindtap="nextTap">새로고침</button>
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
