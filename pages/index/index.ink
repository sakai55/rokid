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
const SPOTS = ["第5窟", "第6窟", "第12窟", "第20窟", "第13窟", "云冈石窟博物馆"];
const ITEMS = ["第5窟·大佛正脸", "第5窟·侧壁千佛", "第6窟·塔柱浮雕", "第6窟·释迦生平", "第12窟·乐伎浮雕", "第12窟·天宫伎乐", "第20窟·露天大佛", "第20窟·窟前遗迹", "第13窟·交脚弥勒", "第13窟·窟顶藻井", "云冈石窟博物馆·北魏展厅", "云冈石窟博物馆·造像展品"];
const DEF = {"selected": 0, "checks": {}, "photo": null, "records": []};
export default {
  data: { status: '', big: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._evt = 'EVT: ready'; this._recompute(); },
  onReady() { this._draw(); },
  onShow() { this._recompute(); },
  _recompute() { var st = this._load(); this._checks = st.checks || {}; var done = 0; var i; for (i = 0; i < ITEMS.length; i++) if (this._checks[String(i)]) done++; this._done = done; this._evt = 'EVT: ' + SPOTS[this._idx || 0]; this.setData({ status: "看向一处石窟，点头拍照核对", big: SPOTS[this._idx || 0] + ' - ' + done + '/12 已点亮', detail: "6 处石窟 - 12 个拍照点 - " + done + '/12 已点亮', guide: "拍照只作本人核对，12 处全点亮才算走完", evt: this._evt }); this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % SPOTS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + SPOTS.length - 1) % SPOTS.length; this._recompute(); },
  primaryTap() { this.openTap(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav('/pages/photo/index'); },
  recordTap() { this._nav('/pages/record/index'); },
  speakTap() { this._speak(SPOTS[this._idx]); },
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
    var ctx = this._ctx('cliffCv'); if (!ctx) return;
    var idx = this._idx || 0, checks = this._checks || {}, done = this._done || 0, i, r, c;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
    // cliff facade slab
    ctx.fillStyle = '#03130a'; ctx.fillRect(6, 30, 468, 262);
    this._rock(ctx, 6, 30, 468, 262, 3);
    ctx.strokeStyle = 'rgba(64,255,94,0.35)'; ctx.lineWidth = 1.4; ctx.strokeRect(6, 30, 468, 262);
    // carved title + progress lamps along the cliff top
    this._txt(ctx, '云冈崖壁', 14, 22, 'bold 17px sans-serif', '#7dff9e');
    this._txt(ctx, '看向一窟 · 点头拍照核对', 104, 22, '11px sans-serif', 'rgba(64,255,94,0.72)');
    for (i = 0; i < 12; i++) this._lamp(ctx, 332 + i * 11.5, 16, 3.2, !!checks[String(i)], false);
    this._txt(ctx, done + '/12', 472, 22, 'bold 12px monospace', '#7dff9e', 'right');
    // niche geometry: 3 columns x 2 rows carved into the wall
    var cols = [84, 240, 396], rows = [44, 164], NW = 124, NH = 106;
    var tx = cols[idx % 3], ty = rows[Math.floor(idx / 3)];
    // sight beam from the viewpoint (bottom centre) to the target niche
    ctx.beginPath(); ctx.moveTo(240, 300); ctx.lineTo(tx - NW / 2 - 8, ty + NH); ctx.lineTo(tx - NW / 2, ty + 18);
    ctx.lineTo(tx + NW / 2, ty + 18); ctx.lineTo(tx + NW / 2 + 8, ty + NH); ctx.closePath();
    ctx.fillStyle = 'rgba(125,255,158,0.09)'; ctx.fill();
    this._line(ctx, 240, 300, tx, ty + NH / 2, 'rgba(125,255,158,0.55)', 1.4);
    for (i = 0; i < 6; i++) {
      c = cols[i % 3]; r = rows[Math.floor(i / 3)];
      var sel = i === idx, x = c - NW / 2, y = r;
      var lit0 = !!checks[String(i * 2)], lit1 = !!checks[String(i * 2 + 1)];
      // outer carved arch + inner arch
      this._arch(ctx, x, y, NW, NH, sel ? '#0a2a1a' : '#020d06', sel ? '#7dff9e' : 'rgba(64,255,94,0.50)', sel ? 3 : 1.5);
      this._arch(ctx, x + 9, y + 8, NW - 18, NH - 14, null, sel ? 'rgba(125,255,158,0.75)' : 'rgba(64,255,94,0.28)', 1.1);
      // halo behind the buddha
      ctx.strokeStyle = sel ? 'rgba(125,255,158,0.65)' : 'rgba(64,255,94,0.25)'; ctx.lineWidth = sel ? 2 : 1.2;
      ctx.beginPath(); ctx.arc(c, y + 42, 27, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(c, y + 42, 32, 0, Math.PI * 2); ctx.stroke();
      this._buddha(ctx, c, y + 52, 34, sel ? '#7dff9e' : (lit0 && lit1 ? '#35e065' : 'rgba(64,255,94,0.62)'), lit0 && lit1);
      // two small side niches = the cave's two photo points, lit when done
      this._arch(ctx, x + 12, y + NH - 34, 24, 30, lit0 ? 'rgba(125,255,158,0.30)' : '#010a04', lit0 ? '#7dff9e' : 'rgba(64,255,94,0.45)', lit0 ? 2 : 1.2);
      this._arch(ctx, x + NW - 36, y + NH - 34, 24, 30, lit1 ? 'rgba(125,255,158,0.30)' : '#010a04', lit1 ? '#7dff9e' : 'rgba(64,255,94,0.45)', lit1 ? 2 : 1.2);
      this._lamp(ctx, x + 24, y + NH - 18, 3.4, lit0, sel);
      this._lamp(ctx, x + NW - 24, y + NH - 18, 3.4, lit1, sel);
      this._txt(ctx, SPOTS[i], c, y + NH - 12, (sel ? 'bold 13px' : '12px') + ' sans-serif', sel ? '#7dff9e' : 'rgba(64,255,94,0.78)', 'center');
      if (sel) { // light rays off the target arch
        for (var k = -2; k <= 2; k++) this._line(ctx, c + k * 26, y - 3, c + k * 34, y - 13, 'rgba(125,255,158,0.7)', 1.6);
      }
    }
    // viewpoint eye at the cliff base + ground path
    ctx.strokeStyle = '#7dff9e'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(240, 296, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7dff9e'; ctx.beginPath(); ctx.arc(240, 296, 2.4, 0, Math.PI * 2); ctx.fill();
    
    this._txt(ctx, SPOTS[idx] + ' · 核对一处亮一盏', 14, 290, '11px sans-serif', 'rgba(125,255,158,0.88)');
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
    <canvas id="cliffCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="openTap">进入此窟</button><button class="btn" bindtap="nextTap">下一窟</button><button class="btn" bindtap="recordTap">看记录</button><button class="btn" bindtap="speakTap">播报</button>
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
