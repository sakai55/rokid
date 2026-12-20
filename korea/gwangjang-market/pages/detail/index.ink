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

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._n = 0; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _stallIdx() { var st = L.load(this); return (typeof st.selected === 'number') ? st.selected : 0; },
  _stall() { return L.STALLS[this._stallIdx()]; },
  _recompute() { this.setData({ evt: 'EVT: check ' + this._n }); },
  _draw() {
    var ctx = L.canvas(this, 'stallCv'); if (!ctx) return;
    try {
      var idx = this._stallIdx();
      var i;
      L.bg(ctx);
      // 가게 정면: 아치 한 겹이 무대 틀, 전구 줄이 천장에 걸린다.
      ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 318);
      ctx.quadraticCurveTo(8, 18, 240, 14);
      ctx.quadraticCurveTo(472, 18, 472, 318);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(20, 44); ctx.quadraticCurveTo(240, 78, 460, 44); ctx.stroke();
      for (i = 0; i < 11; i++) {
        var t = i / 10;
        var bx = 20 + t * 440;
        var by = 44 + Math.sin(t * Math.PI) * 24;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 6); ctx.stroke();
        ctx.beginPath(); ctx.arc(bx, by + 10, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(125,255,158,0.85)'; ctx.fill();
      }
      // 간판과 차양
      L.rr(ctx, 240 - 92, 30, 184, 42, 9);
      ctx.fillStyle = 'rgba(29,107,51,0.95)'; ctx.fill();
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2.2; ctx.stroke();
      L.textC(ctx, L.STALLS[idx], 240, 60, 'bold 30px sans-serif', L.C_HI);
      L.textL(ctx, '광장시장', 16, 28, 'bold 14px sans-serif', L.C_MD);
      L.textR(ctx, this._n + ' / 4', 464, 32, 'bold 22px sans-serif', L.C_HI);
      L.awning(ctx, 34, 76, 412, 34, true);
      // 기둥
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(48, 108); ctx.lineTo(48, 288); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(432, 108); ctx.lineTo(432, 288); ctx.stroke();
      // 확인 등불 네 개: 끄덕일 때마다 하나씩 켜진다.
      ctx.strokeStyle = 'rgba(64,255,94,0.4)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(60, 118); ctx.quadraticCurveTo(240, 140, 420, 118); ctx.stroke();
      for (i = 0; i < 4; i++) {
        var lx = 92 + i * 99;
        var ly = 148 + Math.sin((i / 3) * Math.PI) * 8;
        ctx.beginPath(); ctx.moveTo(lx, ly - 34); ctx.lineTo(lx, ly - 22); ctx.stroke();
        if (i === this._n && this._n < 4) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(lx, ly, 30, 0, Math.PI * 2); ctx.stroke();
          for (var r = 0; r < 8; r++) {
            var a = r * Math.PI / 4 + 0.4;
            ctx.beginPath();
            ctx.moveTo(lx + Math.cos(a) * 34, ly + Math.sin(a) * 34);
            ctx.lineTo(lx + Math.cos(a) * 41, ly + Math.sin(a) * 41);
            ctx.stroke();
          }
        }
        L.lantern(ctx, lx, ly, 17, i < this._n);
        L.textC(ctx, L.CONFIRMS[i], lx, ly + 44, (i === this._n ? 'bold ' : '') + '12px sans-serif', i < this._n ? L.C_HI : (i === this._n ? L.C_HI : L.C_DIM));
        if (i < this._n) {
          ctx.strokeStyle = 'rgba(4,32,12,0.8)'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(lx - 7, ly + 1); ctx.lineTo(lx - 2, ly + 7); ctx.lineTo(lx + 8, ly - 7); ctx.stroke();
        }
      }
      // 상인과 큰 음식, 김
      ctx.beginPath(); ctx.arc(112, 216, 17, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(64,255,94,0.32)'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(84, 262); ctx.quadraticCurveTo(112, 226, 140, 262); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(128, 244); ctx.quadraticCurveTo(168, 232, 196, 240); ctx.stroke();
      L.drawFood(ctx, idx, 262, 228, 46, true);
      L.steam(ctx, 252, 192, 26, 'rgba(125,255,158,0.8)');
      L.lantern(ctx, 392, 216, 15, this._n >= 4);
      // 카운터
      ctx.beginPath();
      ctx.moveTo(38, 262); ctx.lineTo(442, 262); ctx.lineTo(430, 292); ctx.lineTo(50, 292);
      ctx.closePath();
      ctx.fillStyle = 'rgba(16,64,30,0.94)'; ctx.fill();
      ctx.strokeStyle = L.C_HI; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = 'rgba(125,255,158,0.45)'; ctx.lineWidth = 1;
      for (i = 1; i < 8; i++) {
        var px = 50 + i * 48;
        ctx.beginPath(); ctx.moveTo(px, 264); ctx.lineTo(px - 2, 290); ctx.stroke();
      }
      var msg = (this._n >= 4) ? '네 가지 모두 확인했습니다 · 구매 기록을 남기세요' : ('끄덕이면 다음 확인: ' + L.CONFIRMS[this._n]);
      L.textC(ctx, msg, 240, 280, 'bold 13px sans-serif', L.C_HI);
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  primaryTap() { if (this._n < 4) { L.speak(this, L.CONFIRMS[this._n]); this._n++; } else { L.speak(this, '4가지 모두 확인했습니다.'); } this._recompute(); this._draw(); },
  finishTap() { if (this._n < 4) { L.speak(this, '아직 확인하지 않은 것이 있습니다.'); this._recompute(); this._draw(); return; } var st = L.load(this); if (!st.records) st.records = []; st.records.push({ kind: '광장시장 구매', item: this._stall(), at: new Date().toISOString() }); if (!st.checks) st.checks = {}; st.checks[String((typeof st.selected === 'number') ? st.selected : 0)] = 4; L.save(this, st); L.speak(this, this._stall() + ' 구매를 기록했습니다.'); L.nav(this, '/pages/record/index'); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._n > 0) this._n--; this._recompute(); this._draw(); },
  speakTap() { L.speak(this, this._stall() + ', ' + this._n + ' / 4'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }

};
</script>

<page>
  <view class="page">
    <canvas id="stallCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="primaryTap">확인하기</button><button class="btn" bindtap="finishTap">구매 기록</button><button class="btn" bindtap="backTap">돌아가기</button><button class="btn" bindtap="speakTap">음성</button>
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
