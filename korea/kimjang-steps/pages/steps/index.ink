<script def>
{
  "title": "김장 단계 안내",
  "navigationBarTitleText": "김장 단계 안내"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const GUIDE = '고개를 끄덕이면 다음 단계로 넘어갑니다';

export default {
  data: { evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._draw(); },
  onReady() { this._draw(); },
  onShow() { this._draw(); },
  _cur() { var st = L.load(this); var pos = st.pos || 0; if (pos >= 24) pos = 0; return { stage: Math.floor(pos / 4), step: pos % 4, pos: pos }; },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('cv');
      if (!ctx) return;
      var st = L.load(this);
      var c = this._cur();
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 19px sans-serif';
      ctx.fillText('김장 단계 안내', 18, 30);
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif';
      ctx.fillText('단계 ' + (c.stage + 1) + '/6 · ' + L.STAGES[c.stage], 18, 48);
      // 배추 단면이 진행 그 자체다: 잎층이 펼쳐지고 재료가 층 사이로 든다
      L.drawCabbage(ctx, 140, 194, 82, c.pos, true);
      // 오른쪽: 지금 걸음 크게, 다음 걸음 작게
      ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
      ctx.fillText('지금 할 일', 288, 84);
      var lines = L.wrap(L.STEPS[c.stage][c.step], 8);
      ctx.fillStyle = L.C_HI; ctx.font = 'bold 24px sans-serif';
      for (var n = 0; n < lines.length; n++) ctx.fillText(lines[n], 286, 116 + n * 30);
      var nextY = 116 + lines.length * 30 + 14;
      ctx.fillStyle = L.C_DIM; ctx.font = '12px sans-serif';
      var nextText = (c.pos + 1 < 24) ? ('다음: ' + L.STEPS[Math.floor((c.pos + 1) / 4)][(c.pos + 1) % 4]) : '마지막 단계입니다';
      var nLines = L.wrap(nextText, 15);
      for (var m = 0; m < nLines.length; m++) ctx.fillText(nLines[m], 288, nextY + m * 17);
      // 이 단계의 네 걸음을 잎맥 점으로
      for (var s = 0; s < 4; s++) {
        var px = 296 + s * 34, py = 252;
        ctx.beginPath(); ctx.arc(px, py, s === c.step ? 11 : 8, 0, Math.PI * 2);
        ctx.fillStyle = s < c.step ? L.C_FILL2 : '#04140a'; ctx.fill();
        ctx.strokeStyle = s === c.step ? L.C_HI : (s < c.step ? L.C_MD : L.C_FAINT);
        ctx.lineWidth = s === c.step ? 2.4 : 1.4; ctx.stroke();
        if (s < c.step) L.textC(ctx, '✓', px, py + 4, 'bold 11px sans-serif', L.C_HI);
        else L.textC(ctx, String(s + 1), px, py + 4, '11px sans-serif', s === c.step ? L.C_HI : L.C_DIM);
        if (s < 3) {
          ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(px + 12, py); ctx.lineTo(px + 22, py); ctx.stroke();
        }
      }
      ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
      ctx.fillText('전체 ' + (c.pos + 1) + '/24단계 · 완성한 통 ' + (st.doneCount || 0) + '통', 288, 286);
      ctx.fillStyle = L.C_DIM; ctx.font = '11px sans-serif'; ctx.fillText(GUIDE, 252, 48);
      if (this._err) { ctx.fillStyle = L.C_HI; ctx.font = 'bold 12px monospace'; ctx.fillText(this._err, 400, 30); }
      if (ctx.flush) ctx.flush();
    } catch (e) {}
  },
  nextTap() {
    var c = this._cur(); var st = L.load(this); var pos = c.pos + 1;
    if (pos >= 24) {
      if (!st.records) st.records = [];
      st.records.push({ kind: '김장 한 통 완성', item: '24단계 완료', at: new Date().toISOString() });
      st.doneCount = (st.doneCount || 0) + 1; st.pos = 0; L.save(this, st);
      L.speak(this, '한 통을 다 담갔습니다. 완성한 통이 ' + st.doneCount + '통이 되었습니다.');
    } else {
      st.pos = pos; L.save(this, st);
      L.speak(this, L.STEPS[Math.floor(pos / 4)][pos % 4] + '입니다.');
    }
    this._draw();
  },
  primaryTap() { this.nextTap(); },
  prevTap() { this._draw(); },
  speakTap() { var c = this._cur(); L.speak(this, L.STEPS[c.stage][c.step] + '입니다.'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  indexTap() { L.nav(this, '/pages/index/index'); },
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
      <button class="btn main" bindtap="nextTap">다음 단계</button>
      <button class="btn" bindtap="speakTap">음성 안내</button>
      <button class="btn" bindtap="recordTap">기록</button>
      <button class="btn" bindtap="indexTap">처음으로</button>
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
