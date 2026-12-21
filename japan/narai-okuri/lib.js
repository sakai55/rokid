import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: keydown records, paired keyup always swallowed however long held,
// orphan keyup executes; auto-repeat keydown does not re-execute; ledger is
// module-level so it is shared across pages. GlobalHook is the host prefix
// sent before every Temple Controls action: ignored outright, never recorded.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false;
  var k = key;
  var now = Date.now();
  if (phase === 'down') {
    var prev = _keyDownAt[k];
    _keyDownAt[k] = now;
    if (prev && now - prev < 5000) return false;
    return true;
  }
  if (_keyDownAt[k]) { delete _keyDownAt[k]; return false; }
  return true;
}
export function canvas(page, id) {
  try { var ctx = wx.createCanvasContext(id); return ctx || null; } catch (e) { return null; }
}
export function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
export function poly(ctx, pts, w, color, close) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
  ctx.stroke();
}
export function fillPoly(ctx, pts, color) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
export function text(ctx, s, x, y, font, color) { ctx.font = font; ctx.fillStyle = color; ctx.fillText(String(s), x, y); }
export function textW(s, size) {
  s = String(s); var w = 0;
  for (var i = 0; i < s.length; i++) w += (s.charCodeAt(i) > 0x1100) ? size : size * 0.55;
  return w;
}
export function textC(ctx, s, cx, y, font, color) {
  var size = parseInt(font.replace(/[^0-9]/g, ''), 10) || 12;
  text(ctx, s, cx - textW(s, size) / 2, y, font, color);
}
export function disc(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
export function ring(ctx, x, y, r, w, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(); }
export function arc(ctx, x, y, r, a0, a1, w, color) { ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
}
export function wave(ctx, y, x0, x1, color, w, amp) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); var x = x0, up = true; ctx.moveTo(x, y);
  while (x < x1) { var nx = Math.min(x + 30, x1); ctx.quadraticCurveTo(x + 15, y + (up ? -amp : amp), nx, y); x = nx; up = !up; }
  ctx.stroke();
}
export function steam(ctx, x, y, h, color, w) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x - 7, y - h * 0.33, x + 7, y - h * 0.66, x, y - h);
  ctx.stroke();
}
export function beam(ctx, x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
  var nx = -dy / len * 9, ny = dx / len * 9;
  fillPoly(ctx, [[x1 + nx, y1 + ny], [x2, y2], [x1 - nx, y1 - ny]], 'rgba(125,255,158,0.13)');
  line(ctx, x1, y1, x2, y2, 2, 'rgba(125,255,158,0.7)');
}
export function person(ctx, x, y, s, color) {
  ring(ctx, x, y - s * 1.55, s * 0.34, 2.4, color);
  line(ctx, x, y - s * 1.2, x, y - s * 0.45, 2.6, color);
  line(ctx, x, y - s * 0.45, x - s * 0.45, y, 2.4, color);
  line(ctx, x, y - s * 0.45, x + s * 0.45, y, 2.4, color);
  line(ctx, x - s * 0.6, y - s * 0.85, x + s * 0.6, y - s * 0.85, 2.2, color);
}
export function labels(ctx, page, list) {
  line(ctx, 0, 228, 452, 228, 1.2, C_FAINT);
  var n = list.length, w = 452 / n;
  for (var i = 0; i < n; i++) {
    var hot = (page._focus || 0) === i, cx = w * i + w / 2;
    if (hot) { rr(ctx, w * i + 4, 232, w - 8, 18, 6); ctx.fillStyle = C_FILL2; ctx.fill(); ctx.strokeStyle = C_HI; ctx.lineWidth = 1.6; ctx.stroke(); }
    var size = textW(list[i], 12) > w - 14 ? 10 : 12;
    textC(ctx, list[i], cx, 245, (hot ? 'bold ' : '') + size + 'px sans-serif', hot ? C_HI : C_DIM);
  }
}
export function errStamp(ctx, page) {
  var evt = (page.data && page.data.evt) || '';
  var m = String(evt).match(/^E\d{4}/);
  if (!m) return;
  text(ctx, m[0], 452 - textW(m[0], 15) - 8, 22, 'bold 15px monospace', C_HI);
  line(ctx, 452 - textW(m[0], 15) - 10, 27, 444, 27, 1.6, C_MD);
}
export function recordsOf(page) {
  try { var st = page._load(); return (st && st.records) || []; } catch (e) { return []; }
}

var NAR_NAMES=['ピアノ','水泳','英語','サッカー','書道','そろばん'];
var NAR_TIME=['16:30','17:00','16:00','17:30','15:30','16:00'];
var NAR_X=[46,118,190,262,334,406];
function narSpot(ctx,i,x,base,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s);
 ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fillRect(-29,-78,58,78);
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.strokeRect(-29,-78,58,78);
 if(i===3){ poly(ctx,[[-33,-78],[0,-94],[33,-78]],w,c); }
 else if(i===4){ poly(ctx,[[-34,-78],[-16,-90],[16,-90],[34,-78]],w,c);
   line(ctx,-16,-90,16,-90,2.4,c); }
 else { poly(ctx,[[-33,-78],[0,-92],[33,-78]],w,c);
   line(ctx,-24,-78,24,-78,1.8,C_DIM); }
 poly(ctx,[[-8,0],[-8,-24],[8,-24],[8,0]],2,C_MD,true);
 disc(ctx,4,-12,2,C_HI);
 if(i===0){ ctx.fillStyle=C_FILL2; ctx.fillRect(-23,-66,46,26);
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; ctx.strokeRect(-23,-66,46,26);
   for(k=0;k<7;k++)line(ctx,-17+k*6,-66,-17+k*6,-40,1.7,C_MD);
   for(k=0;k<6;k++){ ctx.fillStyle=C_MD;
     ctx.fillRect(-19+k*6,-66,4,15); }
   disc(ctx,16,-34,4,C_HI); line(ctx,20,-34,20,-48,2.4,C_HI);
   poly(ctx,[[20,-48],[27,-44],[20,-40]],2,C_HI,true); }
 else if(i===1){ wave(ctx,-58,-23,23,C_HI,2.6,4);
   wave(ctx,-48,-23,23,C_MD,2.2,4); wave(ctx,-38,-23,23,C_DIM,2,3);
   ring(ctx,13,-62,9,3,C_HI); ring(ctx,13,-62,4.4,2,C_MD);
   for(k=0;k<4;k++){ var a=k*Math.PI/2+0.4;
     line(ctx,13+Math.cos(a)*5,-62+Math.sin(a)*5,
       13+Math.cos(a)*9,-62+Math.sin(a)*9,2.4,C_MD); }
   line(ctx,-22,-70,-22,-34,2.2,c); line(ctx,-14,-70,-14,-34,2.2,c);
   for(k=0;k<3;k++)line(ctx,-22,-62+k*10,-14,-62+k*10,2,C_MD); }
 else if(i===2){ ctx.fillStyle=C_FILL2; rr(ctx,-24,-68,48,30,5); ctx.fill();
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.4; rr(ctx,-24,-68,48,30,5); ctx.stroke();
   poly(ctx,[[-6,-38],[4,-38],[-4,-29]],2.2,C_HI,true);
   textC(ctx,'ABC',0,-47,'bold 17px sans-serif',C_HI);
   disc(ctx,-17,-60,2.2,C_MD); disc(ctx,17,-60,2.2,C_MD); }
 else if(i===3){ poly(ctx,[[-23,-34],[-23,-66],[23,-66],[23,-34]],2.6,C_HI);
   for(k=0;k<4;k++){ line(ctx,-23+k*12,-66,-23+k*12,-34,1.3,C_DIM);
     line(ctx,-23,-58+k*8,23,-58+k*8,1.3,C_DIM); }
   ring(ctx,10,-42,11,2.4,C_HI); disc(ctx,10,-42,10,C_FILL2);
   poly(ctx,[[10,-47],[15,-43],[13,-37],[7,-37],[5,-43]],1.9,C_MD,true);
   for(k=0;k<5;k++){ var a2=-Math.PI/2+k*Math.PI*2/5;
     line(ctx,10+Math.cos(a2)*5,-42+Math.sin(a2)*5,
       10+Math.cos(a2)*10,-42+Math.sin(a2)*10,1.7,C_MD); } }
 else if(i===4){ ctx.fillStyle=C_FILL2; ctx.fillRect(-24,-70,34,42);
   ctx.strokeStyle=C_MD; ctx.lineWidth=2; ctx.strokeRect(-24,-70,34,42);
   textC(ctx,'書',-7,-40,'bold 27px sans-serif',C_HI);
   line(ctx,22,-70,12,-40,4.4,C_MD);
   poly(ctx,[[12,-40],[6,-28],[16,-31]],2.4,C_HI,true);
   disc(ctx,18,-34,3,C_MD); disc(ctx,23,-72,3.4,C_HI); }
 else { ctx.fillStyle=C_FILL2; ctx.fillRect(-24,-68,48,36);
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.4; ctx.strokeRect(-24,-68,48,36);
   line(ctx,-24,-52,24,-52,2.6,C_HI);
   for(k=0;k<5;k++){ var rx=-17+k*8.5;
     line(ctx,rx,-68,rx,-32,1.6,C_DIM);
     disc(ctx,rx,-60+(k%2)*4,3.6,C_MD);
     disc(ctx,rx,-44+((k+1)%2)*5,3.6,C_HI);
     disc(ctx,rx,-37+(k%3)*2,3.2,C_MD); } }
 ctx.restore(); }
function narClock(ctx,x,y,r,sel){ var k,t=NAR_TIME[sel].split(':');
 var hh=parseInt(t[0],10)%12,mm=parseInt(t[1],10);
 var ha=(hh+mm/60)*Math.PI/6-Math.PI/2,ma=mm*Math.PI/30-Math.PI/2;
 ring(ctx,x,y,r,2.8,C_MD); ring(ctx,x,y,r-5,1.4,C_DIM); disc(ctx,x,y,r-6,C_FILL);
 for(k=0;k<12;k++){ var a=k*Math.PI/6;
   line(ctx,x+Math.cos(a)*(r-9),y+Math.sin(a)*(r-9),
     x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5),k%3?1.4:2.4,C_MD); }
 line(ctx,x,y,x+Math.cos(ha)*(r-13),y+Math.sin(ha)*(r-13),3.6,C_HI);
 line(ctx,x,y,x+Math.cos(ma)*(r-8),y+Math.sin(ma)*(r-8),2.6,C_HI);
 disc(ctx,x,y,3.2,C_HI); }
function narStreet(ctx,sel){ var k;
 disc(ctx,36,44,13,C_MD); disc(ctx,43,40,11,'#000000');
 ring(ctx,36,44,13,1.6,C_DIM);
 var sx=[86,128,330,382,416,64],sy=[30,52,34,56,28,66];
 for(k=0;k<6;k++){ disc(ctx,sx[k],sy[k],1.9,C_HI);
   line(ctx,sx[k]-5,sy[k],sx[k]+5,sy[k],1.2,C_DIM);
   line(ctx,sx[k],sy[k]-5,sx[k],sy[k]+5,1.2,C_DIM); }
 fillPoly(ctx,[[0,116],[70,92],[150,110],[250,90],[340,108],[452,94],[452,116]],C_FILL);
 poly(ctx,[[0,116],[70,92],[150,110],[250,90],[340,108],[452,94]],1.6,C_FAINT);
 poly(ctx,[[206,104],[206,58],[246,58],[246,104]],2.2,C_DIM,true);
 fillPoly(ctx,[[208,102],[208,60],[244,60],[244,102]],C_FILL);
 poly(ctx,[[200,58],[226,40],[252,58]],2.6,C_MD,true);
 disc(ctx,226,36,3,C_HI);
 narClock(ctx,226,80,21,sel);
 line(ctx,0,198,452,198,3,C_MD);
 for(k=0;k<8;k++)line(ctx,18+k*56,210,44+k*56,210,2.6,C_FAINT);
 var lx=[82,154,298,370];
 for(k=0;k<4;k++){ line(ctx,lx[k],198,lx[k],140,2.4,C_DIM);
   ring(ctx,lx[k],134,6,2,C_MD); disc(ctx,lx[k],134,2.8,C_HI);
   ring(ctx,lx[k],134,11,1.2,'rgba(125,255,158,0.3)'); } }
function narWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='check'){ narStreet(ctx,sel);
   ctx.fillStyle='rgba(0,0,0,0.7)'; ctx.fillRect(34,26,196,196);
   ring(ctx,132,122,84,1.8,'rgba(125,255,158,0.55)'); ring(ctx,132,122,72,1.2,C_FAINT);
   narSpot(ctx,sel,132,204,1.8,C_HI,true);
   textC(ctx,NAR_NAMES[sel]+' '+NAR_TIME[sel],132,220,'bold 13px sans-serif',C_HI);
   narClock(ctx,398,58,27,sel); beam(ctx,378,76,224,110); disc(ctx,224,110,4,C_HI);
   person(ctx,398,196,15,C_HI); line(ctx,362,198,436,198,2.4,C_MD);
   var bl=narWrap(big,9),dl=narWrap(detail,12);
   for(i=0;i<bl.length;i++){ var bw=textW(bl[i],19)+18;
     ctx.fillStyle='#000000'; ctx.fillRect(338-bw/2,100+i*27,bw,29);
     textC(ctx,bl[i],338,122+i*27,'bold 19px sans-serif',C_HI); }
   for(i=0;i<dl.length;i++){ var dw=textW(dl[i],13)+16;
     ctx.fillStyle='#000000'; ctx.fillRect(338-dw/2,110+bl.length*27+i*21,dw,22);
     textC(ctx,dl[i],338,126+bl.length*27+i*21,'13px sans-serif',C_MD); }
 } else { narStreet(ctx,sel);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ beam(ctx,226,96,NAR_X[sel],118); disc(ctx,NAR_X[sel],118,4,C_HI);
     ring(ctx,NAR_X[sel],156,44,2,'rgba(125,255,158,0.6)'); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,NAR_X[i],156,41,1.8,'rgba(125,255,158,0.55)');
     narSpot(ctx,i,NAR_X[i],198,hot?1.0:0.94,hot?C_HI:C_DIM,hot);
     var tw=textW(NAR_TIME[i],10)+10; ctx.fillStyle='#000000';
     ctx.fillRect(NAR_X[i]-tw/2,100,tw,15);
     textC(ctx,NAR_TIME[i],NAR_X[i],112,(hot?'bold 10px':'10px')+' sans-serif',
       hot?C_HI:C_MD);
     if(kind==='record')disc(ctx,NAR_X[i],206,3.4,i<n?C_HI:C_FAINT);
     var nw=textW(NAR_NAMES[i],12)+13; ctx.fillStyle='#000000';
     ctx.fillRect(NAR_X[i]-nw/2,209,nw,17);
     textC(ctx,NAR_NAMES[i],NAR_X[i],222,(hot?'bold 12px':'11px')+' sans-serif',
       hot?C_HI:C_MD); }
   if(big){ var bs=big.length>15?14:17,bw2=Math.min(440,textW(big,bs)+26);
     ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,3,bw2,28);
     textC(ctx,big,226,24,'bold '+bs+'px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw2=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,66,dw2,20);
     textC(ctx,detail,226,80,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
