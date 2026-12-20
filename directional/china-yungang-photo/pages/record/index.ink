<script def>
{
  "title": "云冈拍照核对",
  "navigationBarTitleText": "云冈拍照核对"
}
</script>

<script setup>
import wx from 'wx';

// v1.1.0 anti-cliche redraw: the cliff facade is a wall of niches;
// a sight beam lights the target cave, the viewfinder frame aligns
// with the arch, finished niches light up one by one. Mechanism,
// content, APIs, storage, error codes and permissions unchanged.
const KEY = "chinaYungangPhotoV1";
const SLUG = "china-yungang-photo";
const DEF = {"records": []};
export default {
  data: { status: '', big: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._evt = 'EVT: ready'; this._recompute(); },
  onReady() { this._draw(); },
  onShow() { this._recompute(); },
  _recompute() { var st = this._load(); this._recs = st.records || []; this._evt = 'EVT: record ' + this._recs.length; this.setData({ status: "走完记录", big: "记录：" + this._recs.length, detail: "每处石窟走完记一条", guide: "只有 12 处全点亮且已拍照才记", evt: this._evt }); this._draw(); },
  primaryTap() { this._recompute(); },
  nextTap() { this._recompute(); },
  prevTap() { this._recompute(); },
  speakTap() { var st = this._load(); this._speak("记录共 " + (st.records ? st.records.length : 0)); },
  backTap() { this._back(); },

  _txt(ctx,s,x,y,font,color,align){ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align||'left';ctx.fillText(s,x,y);ctx.textAlign='left';},
  _line(ctx,x1,y1,x2,y2,color,lw){ctx.strokeStyle=color;ctx.lineWidth=lw||1;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();},
  _archPath(ctx,x,y,w,h){var spring=y+h*0.34;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,spring);ctx.quadraticCurveTo(x,y+h*0.04,x+w/2,y);ctx.quadraticCurveTo(x+w,y+h*0.04,x+w,spring);ctx.lineTo(x+w,y+h);ctx.closePath();},
  _arch(ctx,x,y,w,h,fill,stroke,lw){this._archPath(ctx,x,y,w,h);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.4;ctx.stroke();}},
  _buddha(ctx,cx,cy,s,color,filled){
    ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.2,s*0.05);
    ctx.beginPath();ctx.arc(cx,cy-s*0.52,s*0.30,0,Math.PI*2);if(filled){ctx.fillStyle='rgba(125,255,158,0.38)';ctx.fill();}ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy-s*0.86,s*0.13,Math.PI,0);ctx.stroke();
    this._line(ctx,cx-s*0.34,cy-s*0.62,cx-s*0.36,cy-s*0.30,color,Math.max(1,s*0.045));
    this._line(ctx,cx+s*0.34,cy-s*0.62,cx+s*0.36,cy-s*0.30,color,Math.max(1,s*0.045));
    ctx.beginPath();ctx.moveTo(cx-s*0.62,cy+s*0.78);ctx.quadraticCurveTo(cx-s*0.58,cy-s*0.05,cx-s*0.20,cy-s*0.16);
    ctx.lineTo(cx+s*0.20,cy-s*0.16);ctx.quadraticCurveTo(cx+s*0.58,cy-s*0.05,cx+s*0.62,cy+s*0.78);ctx.closePath();
    if(filled){ctx.fillStyle='rgba(64,255,94,0.20)';ctx.fill();}ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-s*0.20,cy-s*0.14);ctx.quadraticCurveTo(cx,cy+s*0.30,cx+s*0.24,cy+s*0.72);ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy+s*0.52,s*0.20,0.15*Math.PI,0.85*Math.PI);ctx.stroke();
  },
  _rock(ctx,x,y,w,h,seed){
    var i,j,yy;
    for(i=0;i<7;i++){yy=y+10+i*(h-16)/6;ctx.strokeStyle='rgba(64,255,94,'+(0.05+0.012*(i%3)).toFixed(3)+')';ctx.lineWidth=1;ctx.beginPath();
      for(j=0;j<=12;j++){var px=x+j*w/12;var py=yy+Math.sin(seed+i*1.7+j*0.9)*2.4;if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.stroke();}
    for(i=0;i<70;i++){var hx=x+((i*73+seed*31)%Math.max(10,w-8))+4;var hy=y+((i*47+seed*17)%Math.max(10,h-8))+4;
      this._line(ctx,hx,hy,hx+5+(i%4)*2,hy+1.5,'rgba(64,255,94,0.10)',1);}
  },
  _lamp(ctx,x,y,r,lit,target){
    if(lit){ctx.fillStyle='#7dff9e';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(125,255,158,0.45)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,r+4,0,Math.PI*2);ctx.stroke();}
    else{ctx.strokeStyle=target?'#7dff9e':'rgba(64,255,94,0.42)';ctx.lineWidth=target?2:1.2;
      if(ctx.setLineDash)ctx.setLineDash(target?[3,3]:[]);
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();if(ctx.setLineDash)ctx.setLineDash([]);}
  },
  _ctx(id){try{return wx.createCanvasContext(id);}catch(e){return null;}},

  _draw() {
    var ctx = this._ctx('pathCv'); if (!ctx) return;
    var recs = this._recs || [], n = recs.length, i;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
    // dusk cliff panorama: three strata terraces stepping up
    var terraces = [[0, 196, 480, 104, '#03130a'], [0, 122, 400, 82, '#041a0e'], [0, 52, 300, 78, '#052211']];
    for (i = 0; i < 3; i++) { var t = terraces[i]; ctx.fillStyle = t[4]; ctx.fillRect(t[0], t[1], t[2], t[3]);
      this._rock(ctx, t[0], t[1], t[2], t[3], 5 + i * 4);
      this._line(ctx, t[0], t[1], t[0] + t[2], t[1], 'rgba(64,255,94,0.40)', 1.4); }
    for (i = 0; i < 4; i++) this._arch(ctx, 316 + i * 40, 96, 26, 34, 'rgba(64,255,94,0.05)', 'rgba(64,255,94,0.30)', 1);
    ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(446, 34, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.arc(452, 30, 11, 0, Math.PI * 2); ctx.fill();
    this._txt(ctx, '崖壁小径', 14, 30, 'bold 19px sans-serif', '#7dff9e');
    this._txt(ctx, '走完一趟，崖上亮一龛', 116, 30, '11px sans-serif', 'rgba(64,255,94,0.72)');
    // winding path up the cliff
    ctx.strokeStyle = 'rgba(125,255,158,0.55)'; ctx.lineWidth = 2;
    if (ctx.setLineDash) ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(36, 292);
    ctx.quadraticCurveTo(150, 252, 128, 214); ctx.quadraticCurveTo(108, 178, 218, 158);
    ctx.quadraticCurveTo(322, 140, 300, 104); ctx.quadraticCurveTo(282, 72, 392, 58);
    ctx.stroke(); if (ctx.setLineDash) ctx.setLineDash([]);
    // stations along the path: lit arch per record, dark arch waiting
    var pts = [[52, 262], [128, 222], [206, 168], [292, 122], [378, 70], [428, 150], [356, 218], [238, 256]];
    var show = Math.max(n, 5);
    for (i = 0; i < Math.min(show, 8); i++) {
      var p = pts[i], lit = i < n, rec = lit ? recs[n - 1 - i] : null;
      var w = lit ? 54 : 44, h = lit ? 62 : 50;
      if (lit) { ctx.beginPath(); ctx.arc(p[0], p[1] - 8, 40, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(125,255,158,0.10)'; ctx.fill(); }
      this._arch(ctx, p[0] - w / 2, p[1] - h / 2, w, h, lit ? 'rgba(125,255,158,0.26)' : '#010a04',
        lit ? '#7dff9e' : 'rgba(64,255,94,0.42)', lit ? 2.4 : 1.3);
      this._buddha(ctx, p[0], p[1] + 2, lit ? 19 : 15, lit ? '#7dff9e' : 'rgba(64,255,94,0.50)', lit);
      this._lamp(ctx, p[0] + w / 2 - 4, p[1] - h / 2 + 6, 3.4, lit, false);
      if (rec) this._txt(ctx, String(rec.item || '').slice(0, 9), p[0], p[1] + h / 2 + 14, '10px sans-serif', 'rgba(125,255,158,0.90)', 'center');
    }
    // carved count stone at the path's end
    this._arch(ctx, 404, 196, 62, 84, '#020d06', 'rgba(125,255,158,0.70)', 1.8);
    this._txt(ctx, String(n), 435, 244, 'bold 34px monospace', '#7dff9e', 'center');
    this._txt(ctx, '趟走完', 435, 266, '11px sans-serif', 'rgba(64,255,94,0.78)', 'center');
    if (n === 0) this._txt(ctx, '崖壁尚未点亮 · 12 处全亮且已拍照才记一趟', 14, 296, '11px sans-serif', 'rgba(125,255,158,0.88)');
    else this._txt(ctx, '最近一趟：' + String(recs[n - 1].kind || '') + ' ' + String(recs[n - 1].item || ''), 14, 296, '11px sans-serif', 'rgba(125,255,158,0.88)');
    if (ctx.flush) ctx.flush();
  },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._evt = code + ' ' + String(orig).slice(0, 40); this.setData({ evt: this._evt }); this._draw(); },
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
    <canvas id="pathCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="backTap">返回崖壁</button><button class="btn" bindtap="speakTap">播报记录</button>
    </view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;position:relative;overflow:hidden;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;}
.btnrow{position:absolute;left:12px;top:302px;width:456px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:7px;background-color:rgba(3,19,10,0.94);color:#7dff9e;border:1px solid rgba(64,255,94,0.75);border-radius:15px 15px 4px 4px;font-size:13px;padding:7px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;border-color:#7dff9e;}
.foot{position:absolute;left:14px;top:338px;width:452px;color:rgba(64,255,94,0.55);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
