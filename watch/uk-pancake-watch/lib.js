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

var UKP_NAMES=['Classic','Lemon','Banana','Blueberry','Choc Chip','Buttermilk'];
var UKP_FULL=['Classic Pancake','Lemon & Sugar','Banana','Blueberry','Chocolate Chip','Buttermilk'];
var UKP_X=[44,118,192,266,340,414];
var UKP_Y=[128,112,122,122,112,128];
function ukpCake(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===5){ poly(ctx,[[-13,-14],[13,-14],[17,16],[10,22],[-10,22],[-17,16]],w,c,true);
   fillPoly(ctx,[[-12,-13],[12,-13],[16,15],[9,21],[-9,21],[-16,15]],C_FILL2);
   poly(ctx,[[-13,-14],[-24,-22],[-12,-24]],w,c,true);
   arc(ctx,19,2,11,-1.25,1.25,2.6,c);
   wave(ctx,-6,-12,12,C_HI,2.2,3); wave(ctx,4,-13,13,C_MD,1.8,3);
   disc(ctx,-5,13,2,C_HI); disc(ctx,6,15,2,C_HI);
   ctx.beginPath(); ctx.ellipse(0,26,20,5,0,0,Math.PI*2);
   ctx.strokeStyle=C_DIM; ctx.lineWidth=1.8; ctx.stroke(); }
 else { var layers=i===0?3:2;
   for(k=layers-1;k>=0;k--){ ctx.beginPath();
     ctx.ellipse(0,14-k*8,25-k*2,10,0,0,Math.PI*2);
     ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
   var ty=14-(layers-1)*8;
   if(i===0){ disc(ctx,0,ty-4,4.4,C_HI); ring(ctx,0,ty-4,7,1.6,C_MD);
     line(ctx,-16,ty+2,-6,ty+5,1.8,C_MD); line(ctx,16,ty+2,7,ty+5,1.8,C_MD); }
   else if(i===1){ ctx.beginPath(); ctx.ellipse(2,ty-3,13,8,0,Math.PI,Math.PI*2);
     ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; ctx.stroke();
     line(ctx,-11,ty-3,15,ty-3,2.2,C_HI);
     line(ctx,2,ty-3,-6,ty-9,1.6,C_MD); line(ctx,2,ty-3,2,ty-11,1.6,C_MD);
     line(ctx,2,ty-3,10,ty-9,1.6,C_MD);
     for(k=0;k<7;k++)disc(ctx,-18+k*6,ty+6+(k%2)*3,1.5,C_HI); }
   else if(i===2){ var bx=[-13,1,14],by=[ty-2,ty-7,ty-1];
     for(k=0;k<3;k++){ disc(ctx,bx[k],by[k],7,C_FILL); ring(ctx,bx[k],by[k],7,2.2,c);
       ring(ctx,bx[k],by[k],3.6,1.5,C_MD); disc(ctx,bx[k],by[k],1.5,C_HI); } }
   else if(i===3){ var px=[-15,-5,6,15,0],py=[ty+1,ty-6,ty-7,ty,ty+3];
     for(k=0;k<5;k++){ disc(ctx,px[k],py[k],5.4,C_MD); ring(ctx,px[k],py[k],5.4,1.8,c);
       disc(ctx,px[k]-1.6,py[k]-1.6,1.7,C_HI); } }
   else { for(k=0;k<8;k++){ var cx=-17+(k%4)*11,cy=ty-5+Math.floor(k/4)*9;
       poly(ctx,[[cx-3,cy+3],[cx,cy-4],[cx+3,cy+3]],1.8,C_HI,true); } } }
 ctx.restore(); }
function ukpPan(ctx){ var k;
 line(ctx,392,158,446,192,9,C_DIM); line(ctx,392,158,446,192,4,C_MD);
 disc(ctx,442,189,4,'#000000'); ring(ctx,442,189,4,1.6,C_MD);
 ctx.beginPath(); ctx.ellipse(226,126,208,54,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=3.4; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,122,190,45,0,0,Math.PI*2);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(226,122,168,36,0,0,Math.PI*2);
 ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.4; ctx.stroke();
 for(k=0;k<10;k++)disc(ctx,86+k*31,104+(k%3)*26,1.7,C_FAINT);
 arc(ctx,226,178,120,0.15,Math.PI-0.15,2.4,C_DIM);
 arc(ctx,226,184,84,0.15,Math.PI-0.15,2,C_FAINT);
 for(k=0;k<7;k++){ var fx=140+k*29;
   poly(ctx,[[fx-7,204],[fx-2,192],[fx+3,199],[fx+7,188],[fx+9,204]],1.7,C_MD); } }
function ukpFlip(ctx,x,y,s,c){ var k;
 for(k=0;k<5;k++){ var a=Math.PI*0.95-k*0.32;
   disc(ctx,x+Math.cos(a)*46*s,y+Math.sin(a)*30*s,2.2,C_DIM); }
 ctx.save(); ctx.translate(x,y); ctx.rotate(-0.5); ctx.scale(s,s);
 ctx.beginPath(); ctx.ellipse(0,0,27,11,0,0,Math.PI*2);
 ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=2.6; ctx.stroke();
 ctx.beginPath(); ctx.ellipse(0,-2,19,7,0,0,Math.PI*2);
 ctx.strokeStyle=C_MD; ctx.lineWidth=1.7; ctx.stroke();
 disc(ctx,-8,-3,2,C_HI); disc(ctx,7,0,2,C_HI); ctx.restore();
 line(ctx,x-6,y+22*s,x-44*s,y+44*s,4,C_MD);
 poly(ctx,[[x-16*s,y+16*s],[x+8*s,y+12*s],[x+4*s,y+24*s],[x-14*s,y+27*s]],2,C_MD,true); }
function ukpWrap(s,n){ var out=[],cur='',words=String(s||'').split(' '),k;
 for(k=0;k<words.length;k++){ if((cur+' '+words[k]).length>n&&cur){ out.push(cur); cur=words[k]; }
  else cur=cur?cur+' '+words[k]:words[k]; } if(cur)out.push(cur); return out.slice(0,3); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='watch'){ ukpFlip(ctx,128,86,1.05,C_HI);
   poly(ctx,[[34,158],[272,158],[252,196],[54,196]],3,C_MD,true);
   fillPoly(ctx,[[40,164],[266,164],[250,192],[56,192]],C_FILL2);
   wave(ctx,166,48,258,C_HI,2.6,4);
   line(ctx,268,166,330,146,8,C_DIM); line(ctx,268,166,330,146,3.6,C_MD);
   for(i=0;i<9;i++){ var bx=66+i*23,br=3+((i*7)%5);
     ring(ctx,bx,178-((i*11)%12),br,1.8,i%2?C_MD:C_HI); }
   steam(ctx,86,150,30,C_MD,2.2); steam(ctx,222,148,34,C_MD,2.2);
   for(i=0;i<6;i++){ var fx=74+i*32;
     poly(ctx,[[fx-8,216],[fx-2,202],[fx+3,210],[fx+8,198],[fx+10,216]],1.8,C_MD); }
   ring(ctx,378,130,56,2,'rgba(125,255,158,0.55)');
   ring(ctx,378,130,64,1.2,C_FAINT);
   ukpCake(ctx,sel,378,126,1.45,C_HI,true);
   textC(ctx,UKP_FULL[sel],378,216,'bold 12px sans-serif',C_HI);
   var bl=ukpWrap(big,26),dl=ukpWrap(detail,34);
   for(i=0;i<bl.length;i++)textC(ctx,bl[i],190,26+i*22,'bold 18px sans-serif',C_HI);
   for(i=0;i<dl.length;i++)textC(ctx,dl[i],190,34+bl.length*22+i*17,'12px sans-serif',C_MD);
 } else { ukpPan(ctx); ukpFlip(ctx,58,52,0.72,C_MD);
   steam(ctx,150,84,26,C_DIM,2); steam(ctx,310,82,28,C_DIM,2);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ ring(ctx,UKP_X[sel],UKP_Y[sel],36,2,'rgba(125,255,158,0.6)');
     beam(ctx,226,42,UKP_X[sel],UKP_Y[sel]-38); disc(ctx,UKP_X[sel],UKP_Y[sel]-38,4,C_HI); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,UKP_X[i],UKP_Y[i],33,1.8,'rgba(125,255,158,0.55)');
     ukpCake(ctx,i,UKP_X[i],UKP_Y[i],hot?0.98:0.84,hot?C_HI:C_DIM,hot);
     if(kind==='record')disc(ctx,UKP_X[i],196,3.4,i<n?C_HI:C_FAINT);
     textC(ctx,UKP_NAMES[i],UKP_X[i],220,(hot?'bold 11px':'10px')+' sans-serif',hot?C_HI:C_MD); }
   if(big){ var bw=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,6,bw,28);
     textC(ctx,big,226,27,'bold 17px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,38,dw,20);
     textC(ctx,detail,226,52,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
