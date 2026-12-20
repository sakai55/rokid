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

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._spot = (typeof st.selected === 'number') ? st.selected : 0; var saved = st.checks || {}; this._marks = ITEMS.map(function (_, i) { return !!saved[String(i)]; }); this._sub = 0; this._photo = !!(st.photo); this._photoBytes = st.photo ? st.photo.bytes : 0; this._notice = ''; this._armed = true; this._evt = 'EVT: ready'; this._startSensor(); this._recompute(); },
  onReady() { this._draw(); },
  onShow() { this._recompute(); },

  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._spot = (this._spot + SPOTS.length - 1) % SPOTS.length; this._sub = 0; this._armed = false; } else if (this._armed && yaw > 0.35) { this._spot = (this._spot + 1) % SPOTS.length; this._sub = 0; this._armed = false; } this._recompute(); },

  _recompute() { if (!this._marks) return; var done = 0; var i; for (i = 0; i < this._marks.length; i++) if (this._marks[i]) done++; this._done = done; this._evt = 'EVT: ' + done + '/12 photo ' + (this._photo ? 'yes' : 'no'); this.setData({ status: "先拍照，再逐个点亮，12 处全亮才算走完", big: this._photo ? ('已拍照 - ' + done + '/12 已点亮') : ('尚未拍照 - ' + done + '/12 已点亮'), detail: this._notice || ("石窟：" + SPOTS[this._spot] + (this._photo ? (' - 照片 ' + this._photoBytes + ' 字节') : '')), guide: "拍照只作本人核对，不识别他人正脸；没拍照不能确认完成", evt: this._evt }); this._draw(); },
  _persist() { var st = this._load(); var c = {}; var i; for (i = 0; i < this._marks.length; i++) c[String(i)] = !!this._marks[i]; st.checks = c; st.selected = this._spot; this._save(st); },
  tickTap() { var i = this._spot * 2 + this._sub; this._marks[i] = !this._marks[i]; this._notice = ''; this._sub = 1 - this._sub; this._persist(); this._speak(ITEMS[i] + (this._marks[i] ? ' 已点亮。' : ' 已熄灭。')); this._recompute(); },
  _blobToDataUrl(blob) { var self = this; return blob.arrayBuffer().then(function (buf) { var bytes = new Uint8Array(buf); var bin = ''; var CH = 0x8000; var i; for (i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH)); return 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin); }); },
  photoTap() { var self = this; var stream = null; if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof ImageCapture === 'undefined') { this._fail('E8004', 'camera n/a'); return; } return navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) { stream = s; var track = stream.getVideoTracks()[0]; if (!track) throw new Error('no video track'); var cap = new ImageCapture(track); return cap.takePhoto({ mode: 'wide' }); }).then(function (blob) { return self._blobToDataUrl(blob).then(function (url) { self._photoUrl = url; self._photo = true; self._photoBytes = blob.size; var st = self._load(); st.photo = { at: new Date().toISOString(), bytes: blob.size }; self._save(st); self._notice = ''; self._speak('照片已保存，仅供本人核对。'); self._recompute(); }, function (e) { self._fail('E2013', 'encode'); }); }).catch(function (e) { if (String((e && e.message) || e).indexOf('E2013') < 0) self._fail('E2001', 'takePhoto'); }).then(function () { if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) {} } }); },
  primaryTap() { this.photoTap(); },
  confirmTap() { if (!this._photo) { this._notice = '请先拍照，完成需要先拍照。'; this._speak('请先拍照。'); this._recompute(); return; } var missing = 0; var i; for (i = 0; i < this._marks.length; i++) if (!this._marks[i]) missing++; if (missing > 0) { this._notice = missing + ' 处未点亮，请先核对。'; this._speak(missing + ' 处未点亮。'); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "云冈拍照走完", item: SPOTS[this._spot] + ' - 12/12', at: new Date().toISOString() }); this._save(st); this._notice = ''; this._speak('12 处都完成了。'); this._recompute(); },
  nextTap() { this._spot = (this._spot + 1) % SPOTS.length; this._sub = 0; this._recompute(); },
  prevTap() { this._spot = (this._spot + SPOTS.length - 1) % SPOTS.length; this._sub = 0; this._recompute(); },
  speakTap() { this._speak(ITEMS[this._spot * 2 + this._sub]); },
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

  _short(i) { var s = ITEMS[i]; var p = s.indexOf('·'); return p >= 0 ? s.slice(p + 1) : s; },
  _draw() {
    var ctx = this._ctx('archCv'); if (!ctx || !this._marks) return;
    var spot = this._spot || 0, sub = this._sub || 0, done = this._done || 0, i;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 480, 352);
    ctx.fillStyle = '#03130a'; ctx.fillRect(0, 0, 348, 352);
    this._rock(ctx, 0, 0, 348, 300, 7);
    // the one big arch, filling the frame
    var ax = 44, ay = 26, aw = 260, ah = 266;
    this._arch(ctx, ax, ay, aw, ah, '#0a2a1a', '#7dff9e', 3);
    this._arch(ctx, ax + 14, ay + 12, aw - 28, ah - 20, '#04170d', 'rgba(125,255,158,0.55)', 1.4);
    this._arch(ctx, ax + 28, ay + 24, aw - 56, ah - 38, null, 'rgba(64,255,94,0.30)', 1.1);
    // halo rings + great buddha
    var cx = ax + aw / 2;
    for (i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(125,255,158,' + (0.55 - i * 0.16).toFixed(2) + ')'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, 128, 52 + i * 13, 0, Math.PI * 2); ctx.stroke(); }
    this._buddha(ctx, cx, 152, 74, '#7dff9e', this._marks[spot * 2] && this._marks[spot * 2 + 1]);
    // thousand-buddha side walls: rows of tiny niches
    var r, c2;
    for (r = 0; r < 5; r++) for (c2 = 0; c2 < 2; c2++) {
      this._arch(ctx, ax + 34 + c2 * 22, 66 + r * 34, 16, 24, 'rgba(64,255,94,0.08)', 'rgba(64,255,94,0.38)', 1);
      this._arch(ctx, ax + aw - 50 - c2 * 22, 66 + r * 34, 16, 24, 'rgba(64,255,94,0.08)', 'rgba(64,255,94,0.38)', 1);
    }
    // viewfinder corner brackets aligned with the arch outline
    var bx = 26, by = 12, bw = 296, bh = 288, L = 34;
    ctx.strokeStyle = '#7dff9e'; ctx.lineWidth = 3;
    var corners = [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]];
    for (i = 0; i < 4; i++) { var q = corners[i];
      this._line(ctx, q[0], q[1], q[0] + q[2] * L, q[1], '#7dff9e', 3);
      this._line(ctx, q[0], q[1], q[0], q[1] + q[3] * L, '#7dff9e', 3); }
    // crosshair on the buddha face = sight axis
    this._line(ctx, cx - 20, 112, cx - 7, 112, 'rgba(125,255,158,0.85)', 1.6);
    this._line(ctx, cx + 7, 112, cx + 20, 112, 'rgba(125,255,158,0.85)', 1.6);
    this._line(ctx, cx, 92, cx, 105, 'rgba(125,255,158,0.85)', 1.6);
    this._line(ctx, cx, 119, cx, 132, 'rgba(125,255,158,0.85)', 1.6);
    // two photo-point niches at the arch feet; target lit by sight beam
    var feet = [cx - 78, cx + 78];
    for (i = 0; i < 2; i++) {
      var gi = spot * 2 + i, lit = !!this._marks[gi], tgt = i === sub, fx = feet[i];
      if (tgt) { ctx.beginPath(); ctx.moveTo(414, 300); ctx.lineTo(fx - 34, 292); ctx.lineTo(fx, 226); ctx.lineTo(fx + 34, 292); ctx.closePath();
        ctx.fillStyle = 'rgba(125,255,158,0.10)'; ctx.fill();
        this._line(ctx, 414, 300, fx, 252, 'rgba(125,255,158,0.55)', 1.4); }
      this._arch(ctx, fx - 32, 228, 64, 64, lit ? 'rgba(125,255,158,0.28)' : '#010a04', tgt ? '#7dff9e' : (lit ? '#35e065' : 'rgba(64,255,94,0.50)'), tgt ? 3 : 1.6);
      this._buddha(ctx, fx, 262, 17, lit ? '#7dff9e' : 'rgba(64,255,94,0.65)', lit);
      this._lamp(ctx, fx + 24, 240, 3.6, lit, tgt);
      this._txt(ctx, this._short(gi), fx, 288, (tgt ? 'bold 12px' : '11px') + ' sans-serif', tgt ? '#7dff9e' : 'rgba(64,255,94,0.80)', 'center');
    }
    // right stone tablet: cave name carved vertically
    ctx.fillStyle = '#020d06'; ctx.fillRect(356, 10, 114, 286);
    ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.4; ctx.strokeRect(356, 10, 114, 286);
    this._rock(ctx, 356, 10, 114, 286, 11);
    var name = SPOTS[spot];
    for (i = 0; i < name.length; i++) this._txt(ctx, name.charAt(i), 448, 42 + i * 24, 'bold 19px sans-serif', '#7dff9e', 'center');
    this._line(ctx, 424, 30, 424, 30 + name.length * 24, 'rgba(64,255,94,0.45)', 1.2);
    // camera iris: open+bright once a photo exists, dashed while not
    var ix = 392, iy = 66;
    if (this._photo) {
      ctx.fillStyle = 'rgba(125,255,158,0.30)'; ctx.beginPath(); ctx.arc(ix, iy, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7dff9e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(ix, iy, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#7dff9e'; ctx.beginPath(); ctx.arc(ix, iy, 7, 0, Math.PI * 2); ctx.fill();
      for (i = 0; i < 8; i++) { var a = i * Math.PI / 4;
        this._line(ctx, ix + Math.cos(a) * 25, iy + Math.sin(a) * 25, ix + Math.cos(a) * 31, iy + Math.sin(a) * 31, 'rgba(125,255,158,0.8)', 1.8); }
    } else {
      ctx.strokeStyle = 'rgba(64,255,94,0.70)'; ctx.lineWidth = 1.8;
      if (ctx.setLineDash) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.arc(ix, iy, 21, 0, Math.PI * 2); ctx.stroke();
      if (ctx.setLineDash) ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(64,255,94,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(ix, iy, 8, 0, Math.PI * 2); ctx.stroke();
    }
    this._txt(ctx, this._photo ? '已拍照' : '尚未拍照', ix, iy + 42, 'bold 12px sans-serif', this._photo ? '#7dff9e' : 'rgba(64,255,94,0.75)', 'center');
    if (this._photo) this._txt(ctx, this._photoBytes + ' 字节', ix, iy + 58, '10px monospace', 'rgba(64,255,94,0.70)', 'center');
    // 12 lamps in two columns on the tablet
    for (i = 0; i < 12; i++) this._lamp(ctx, 378 + (i % 2) * 28, 150 + Math.floor(i / 2) * 17, 4, !!this._marks[i], i === spot * 2 + sub);
    this._txt(ctx, done + '/12 点亮', ix, 262, 'bold 13px sans-serif', '#7dff9e', 'center');
    // notice / honest camera state, wrapped by hand
    var note = this._notice || (this._evt && this._evt.indexOf('E') === 0 ? this._evt.split(' ')[0] + ' 预览无此硬件' : '');
    if (note) { for (i = 0; i < note.length && i < 24; i += 8) this._txt(ctx, note.slice(i, i + 8), 364, 276 + (i / 8) * 12, '10px sans-serif', '#7dff9e'); }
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
    <canvas id="archCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn" bindtap="backTap">返回崖壁</button><button class="btn main" bindtap="photoTap">拍照</button><button class="btn" bindtap="tickTap">点亮小龛</button><button class="btn" bindtap="confirmTap">确认走完</button>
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
