<script def>
{
  "title": "삼겹살 정밀 굽기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    var st = L.load(this);
    this._meat = L.meatById(st.selMeat || 'samgyeop');
    var pf = st.prefs[this._meat.id];
    this._thick = pf ? pf.thick : 1;
    this._done = pf ? pf.done : 1;
    this._phase = 0;
    L.attachYaw(this);
    this._recompute();
    this._draw();
  },
  onReady() { this._draw(); },
  _yawStep(dir) { this._cycle(dir); },
  _cycle(dir) {
    if (this._phase === 0) this._thick = (this._thick + dir + 3) % 3;
    else this._done = (this._done + dir + 3) % 3;
    this._recompute(); this._draw();
  },
  _formula() {
    var ss = L.sideSeconds(this._meat, this._thick, this._done);
    var rs = L.restSeconds(this._meat, this._thick);
    return '면당 ' + this._meat.side + '초 × 두께 ' + L.THICKS[this._thick].f + ' × 익힘 ' + L.DONES[this._done].f +
      ' = ' + ss + '초 · ' + this._meat.sides + '면 · 레싱 ' + rs + '초';
  },
  _recompute() {
    var st = L.load(this);
    var pf = st.prefs[this._meat.id];
    var d = {};
    d.status = this._phase === 0 ? '1단계 두께 고르기 - 머리를 돌려 바꾸고 끄덕여 확정' : '2단계 익힘 정도 고르기 - 머리를 돌려 바꾸고 끄덕여 굽기 시작';
    d.info = this._meat.name + ' - ' + this._formula() + (pf ? ' - 지난번 ' + pf.uses + '번 굽기' : '');
    d.evt = 'EVT: setup ' + this._meat.id + ' phase ' + this._phase;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('setupCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      var W = 452, H = 200;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1; ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
      var centers = [80, 226, 372];
      var baseY = 158;
      // 도마 받침선
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(24, baseY); ctx.lineTo(428, baseY); ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(24, baseY + 7); ctx.lineTo(428, baseY + 7); ctx.stroke();
      var i, cx, sel;
      if (this._phase === 0) {
        var hs = [26, 48, 74];
        for (i = 0; i < 3; i++) {
          cx = centers[i]; sel = (i === this._thick);
          var h = hs[i], w = 108;
          // 고기 단면: 층층이 쌓인 판
          L.rr(ctx, cx - w / 2, baseY - h, w, h, 5);
          ctx.fillStyle = sel ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.14)'; ctx.fill();
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = sel ? 2.4 : 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(125,255,158,0.8)'; ctx.lineWidth = 2.4;
          var layers = i + 2;
          for (var ly = 1; ly < layers; ly++) {
            var yy = baseY - h + (h / layers) * ly;
            ctx.beginPath(); ctx.moveTo(cx - w / 2 + 6, yy); ctx.lineTo(cx + w / 2 - 6, yy); ctx.stroke();
          }
          if (sel) {
            // 높이 게이지 화살표
            ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cx + w / 2 + 14, baseY); ctx.lineTo(cx + w / 2 + 14, baseY - h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + w / 2 + 9, baseY - h + 7); ctx.lineTo(cx + w / 2 + 14, baseY - h); ctx.lineTo(cx + w / 2 + 19, baseY - h + 7); ctx.stroke();
          }
          L.textC(ctx, L.THICKS[i].name, cx, baseY + 24, 'bold 14px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '×' + L.THICKS[i].f, cx, baseY + 40, '11px sans-serif', L.C_DIM);
        }
        L.textC(ctx, '두께', 40, 26, 'bold 13px sans-serif', L.C_HI);
      } else {
        for (i = 0; i < 3; i++) {
          cx = centers[i]; sel = (i === this._done);
          // 익힘 단면: 타원 단면에 자국 밀도가 달라진다
          ctx.beginPath(); ctx.ellipse(cx, 96, 56, 40, 0, 0, Math.PI * 2);
          ctx.fillStyle = sel ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.13)'; ctx.fill();
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = sel ? 2.4 : 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(125,255,158,0.85)';
          if (i === 0) {
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx - 26, 96); ctx.lineTo(cx + 26, 96); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, 96, 14, 0, Math.PI * 2); ctx.stroke();
          } else if (i === 1) {
            ctx.lineWidth = 1.8;
            for (var a1 = 0; a1 < 5; a1++) {
              ctx.beginPath(); ctx.moveTo(cx - 34 + a1 * 16, 112); ctx.lineTo(cx - 22 + a1 * 16, 82); ctx.stroke();
            }
            ctx.beginPath(); ctx.ellipse(cx, 96, 56, 40, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 3; ctx.stroke();
          } else {
            ctx.lineWidth = 2;
            for (var a2 = 0; a2 < 7; a2++) {
              ctx.beginPath(); ctx.moveTo(cx - 42 + a2 * 14, 116); ctx.lineTo(cx - 30 + a2 * 14, 78); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(cx - 30 + a2 * 14, 116); ctx.lineTo(cx - 42 + a2 * 14, 78); ctx.stroke();
            }
            // 가장자리 탄 자국
            ctx.fillStyle = L.C_HI;
            for (var t = 0; t < 10; t++) {
              var ang = t * Math.PI / 5 + 0.2;
              ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 56, 96 + Math.sin(ang) * 40, 2.2, 0, Math.PI * 2); ctx.fill();
            }
          }
          if (sel) { ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2.4; L.rr(ctx, cx - 66, 44, 132, 106, 8); ctx.stroke(); }
          L.textC(ctx, L.DONES[i].name, cx, baseY + 24, 'bold 14px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '×' + L.DONES[i].f, cx, baseY + 40, '11px sans-serif', L.C_DIM);
        }
        L.textC(ctx, '익힘', 40, 26, 'bold 13px sans-serif', L.C_HI);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    if (this._phase === 0) { this._phase = 1; this._recompute(); this._draw(); return; }
    var st = L.load(this);
    var pf = st.prefs[this._meat.id] || { uses: 0 };
    pf.thick = this._thick; pf.done = this._done; pf.uses = (pf.uses || 0) + 1;
    st.prefs[this._meat.id] = pf;
    if (st.pieces.length >= 6) {
      L.save(this, st);
      L.speak(this, '불판이 가득 찼습니다.');
      this.setData({ info: '불판이 가득 찼습니다(6점). 먼저 굽던 점을 빼세요.' });
      return;
    }
    var p = L.addPiece(st, this._meat.id, this._thick, this._done);
    L.save(this, st);
    L.speak(this, this._meat.name + ' 올렸습니다. 면당 ' + p.sideSec + '초입니다.');
    L.nav(this, '/pages/grill/index');
  },
  prevOptTap() { this._cycle(-1); },
  nextOptTap() { this._cycle(1); },
  prevPhaseTap() {
    if (this._phase === 1) { this._phase = 0; this._recompute(); this._draw(); }
    else L.back(this);
  },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) {
    var key = event.key;
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'ArrowDown') { event.preventDefault(); this._cycle(1); return; }
    if (key === 'ArrowUp') { event.preventDefault(); this._cycle(-1); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">설정 - 두께와 익힘</div>
    <div class="status">{{ status }}</div>
    <canvas id="setupCv" width="452" height="200" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn" bindtap="prevOptTap">항목 이전</button><button class="btn main" bindtap="primaryTap">확정</button><button class="btn" bindtap="nextOptTap">항목 다음</button><button class="btn" bindtap="prevPhaseTap">이전 단계</button><button class="btn" bindtap="backTap">돌아가기</button>
    </div>
    <div class="foot">{{ evt }}</div>
  </div>
</template>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:10px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:19px;font-weight:bold;padding:6px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:200px;margin-top:4px;background-color:#04140a;border:1px solid rgba(64,255,94,0.4);}
.info{color:#40ff5e;font-size:12px;margin-top:4px;white-space:nowrap;overflow:hidden;}
.btnrow{position:absolute;left:14px;top:296px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid #40ff5e;border-radius:8px;font-size:13px;padding:7px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
