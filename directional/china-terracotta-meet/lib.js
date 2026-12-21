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

var TCMN=['一号坑','二号坑','三号坑','秦始皇陵','铜车马展厅','丽山园'];
var TCMX=[42,116,190,264,338,412];
function tcmWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function tcmWarrior(ctx,x,y,s,c){ disc(ctx,x,y-16*s,4.6*s,c);
 disc(ctx,x+4*s,y-20*s,2.2*s,c);
 poly(ctx,[[x-6*s,y-11*s],[x+6*s,y-11*s],[x+7*s,y+6*s],[x-7*s,y+6*s]],2*s,c,true);
 line(ctx,x-6*s,y-4*s,x+6*s,y-4*s,1.5*s,c);
 line(ctx,x-3*s,y+6*s,x-4*s,y+16*s,2.4*s,c);
 line(ctx,x+3*s,y+6*s,x+4*s,y+16*s,2.4*s,c);
 line(ctx,x-6*s,y-9*s,x-10*s,y+3*s,2*s,c);
 line(ctx,x+6*s,y-9*s,x+10*s,y+3*s,2*s,c); }
function tcmScene(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0||i===1||i===2){
  poly(ctx,[[x-30,base-58],[x+30,base-58],[x+30,base-40],[x-30,base-40]],w,c,true);
  textC(ctx,TCMN[i],x,base-44,'bold 13px sans-serif',c);
  line(ctx,x-24,base-40,x-24,base-34,2.2,c); line(ctx,x+24,base-40,x+24,base-34,2.2,c); }
 if(i===0){ for(k=-1;k<=1;k++) line(ctx,x+k*24,base-34,x+k*24,base+10,2.6,c);
  for(var r2=0;r2<2;r2++) for(k=0;k<4;k++)
   tcmWarrior(ctx,x-27+k*18,base-16+r2*24,0.62-r2*0.08,c);
  line(ctx,x-36,base+12,x+36,base+12,w,c); }
 else if(i===1){ arc(ctx,x+8,base-16,24,Math.PI*0.72,Math.PI*1.55,w,c);
  line(ctx,x-8,base-36,x+2,base+6,1.8,c);
  line(ctx,x-16,base-14,x+18,base-24,2.4,c);
  poly(ctx,[[x+18,base-28],[x+28,base-25],[x+19,base-19]],2.2,c,true);
  disc(ctx,x-16,base-24,5,c); disc(ctx,x-11,base-29,2.4,c);
  poly(ctx,[[x-22,base-19],[x-9,base-19],[x-7,base-2],[x-20,base-2]],2.4,c,true);
  poly(ctx,[[x-20,base-2],[x-4,base-2],[x-2,base+9],[x-22,base+9]],2.4,c,true);
  line(ctx,x-14,base-16,x+2,base-20,2.6,c);
  line(ctx,x-24,base+12,x+30,base+12,w,c);
  tcmWarrior(ctx,x+26,base-2,0.55,c); }
 else if(i===2){ line(ctx,x-26,base+12,x-26,base-34,w,c);
  poly(ctx,[[x-26,base-34],[x-2,base-29],[x-26,base-22]],2.4,c,true);
  textC(ctx,'秦',x-17,base-24,'bold 10px sans-serif',c);
  tcmWarrior(ctx,x+6,base-8,1.05,c);
  line(ctx,x+17,base+12,x+17,base-30,2.6,c);
  poly(ctx,[[x+17,base-34],[x+22,base-24],[x+12,base-24]],2.2,c,true);
  ring(ctx,x+29,base+4,9,2.4,c);
  for(k=0;k<4;k++){ var a2=k*Math.PI/4;
   line(ctx,x+29-Math.cos(a2)*9,base+4-Math.sin(a2)*9,x+29+Math.cos(a2)*9,base+4+Math.sin(a2)*9,1.6,c); }
  line(ctx,x-34,base+12,x+38,base+12,w,c); }
 else if(i===3){ poly(ctx,[[x-38,base+8],[x-20,base-34],[x+20,base-34],[x+38,base+8]],w,c,true);
  poly(ctx,[[x-29,base-12],[x+29,base-12],[x+24,base-24],[x-24,base-24]],1.8,c);
  line(ctx,x-20,base-34,x+20,base-34,w,c);
  for(k=0;k<5;k++) line(ctx,x-30+k*15,base+6,x-18+k*9,base-30,1.3,c);
  poly(ctx,[[x-7,base+8],[x-7,base-16],[x+7,base-16],[x+7,base+8]],2.4,c,true);
  textC(ctx,'陵',x,base-2,'bold 11px sans-serif',c);
  for(k=-1;k<=1;k+=2){ var tx=x+k*33;
   line(ctx,tx,base+8,tx,base-14,2.4,c); ring(ctx,tx,base-22,9,2,c);
   disc(ctx,tx-4,base-20,2,c); disc(ctx,tx+5,base-26,2,c); }
  line(ctx,x-40,base+12,x+40,base+12,w,c); }
 else if(i===4){ ctx.beginPath(); ctx.ellipse(x-16,base-18,17,8,-0.12,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  poly(ctx,[[x-30,base-22],[x-38,base-36],[x-29,base-40],[x-20,base-28]],w,c,true);
  poly(ctx,[[x-38,base-36],[x-44,base-31],[x-36,base-28]],2.2,c,true);
  disc(ctx,x-33,base-35,1.9,c);
  for(k=0;k<4;k++) arc(ctx,x-27+k*5,base-30+k*2,5,Math.PI*1.1,Math.PI*1.8,1.7,c);
  line(ctx,x-27,base-12,x-29,base+10,2.6,c); line(ctx,x-20,base-11,x-16,base+10,2.6,c);
  line(ctx,x-7,base-11,x-4,base+10,2.6,c); line(ctx,x-1,base-12,x+3,base+10,2.6,c);
  poly(ctx,[[x+1,base-24],[x+12,base-14],[x+7,base-4]],2.2,c);
  line(ctx,x-2,base-20,x+22,base-16,2.2,c);
  arc(ctx,x+24,base-30,17,Math.PI,0,w,c);
  line(ctx,x+24,base-30,x+24,base-6,2.4,c); disc(ctx,x+24,base-38,3,c);
  poly(ctx,[[x+12,base-16],[x+36,base-16],[x+34,base-2],[x+14,base-2]],2.4,c,true);
  disc(ctx,x+24,base-22,4,c);
  ring(ctx,x+24,base+4,10,2.6,c);
  for(k=0;k<4;k++){ var a3=k*Math.PI/4;
   line(ctx,x+24-Math.cos(a3)*10,base+4-Math.sin(a3)*10,x+24+Math.cos(a3)*10,base+4+Math.sin(a3)*10,1.6,c); }
  line(ctx,x-40,base+13,x+40,base+13,w,c); }
 else { line(ctx,x-6,base+10,x-4,base-22,w,c);
  line(ctx,x-4,base-14,x-24,base-30,2.6,c);
  line(ctx,x-4,base-18,x+16,base-34,2.6,c);
  line(ctx,x-4,base-10,x+22,base-18,2.2,c);
  ring(ctx,x-22,base-36,15,2.2,c); ring(ctx,x+12,base-40,17,2.2,c);
  ring(ctx,x+24,base-22,11,2,c); ring(ctx,x-4,base-30,13,1.8,c);
  var fr=[[-28,-32],[-14,-44],[6,-48],[20,-36],[28,-18],[-2,-24],[14,-28]];
  for(k=0;k<fr.length;k++){ disc(ctx,x+fr[k][0],base+fr[k][1],3.4,c);
   poly(ctx,[[x+fr[k][0]-2,base+fr[k][1]-3],[x+fr[k][0],base+fr[k][1]-7],[x+fr[k][0]+2,base+fr[k][1]-3]],1.6,c,true); }
  line(ctx,x-34,base+10,x-34,base-16,2.4,c); line(ctx,x+34,base+10,x+34,base-16,2.4,c);
  poly(ctx,[[x-40,base-16],[x+40,base-16],[x+34,base-24],[x-34,base-24]],2.2,c,true);
  line(ctx,x-40,base+13,x+40,base+13,w,c); }
 ctx.restore(); }
function tcmBack(ctx){ var i,r2,k;
 for(i=0;i<5;i++){ var ax=46+i*90;
  arc(ctx,ax,58,44,Math.PI*1.08,Math.PI*1.92,1.8,C_FAINT);
  line(ctx,ax,16,ax,34,1.5,C_FAINT); }
 for(r2=0;r2<3;r2++){ var ly=52+r2*30;
  poly(ctx,[[8,ly],[444,ly],[444,ly+22],[8,ly+22]],1.8,C_DIM,true);
  line(ctx,8,ly+11,444,ly+11,1.3,C_FAINT);
  for(i=0;i<6;i++) line(ctx,44+i*74,ly,44+i*74,ly+22,3,C_DIM);
  for(k=0;k<22;k++){ var wx=24+k*19+((r2%2)*8),wy=ly+13;
   disc(ctx,wx,wy-4,2.6,r2===1?C_MD:C_DIM);
   arc(ctx,wx,wy+5,4.6,Math.PI,0,1.6,r2===1?C_MD:C_DIM); } }
 for(i=0;i<12;i++) line(ctx,20+i*38,146,14+i*38,158,1.4,C_FAINT);
 line(ctx,6,160,446,160,2,C_DIM);
 line(ctx,6,202,446,202,2,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||TCMN[hot]);
 if(kind==='guide'){ tcmBack(ctx);
  ring(ctx,112,132,74,2.4,C_HI); ring(ctx,112,132,66,1.4,C_DIM);
  tcmScene(ctx,hot,112,168,1.55,C_HI,true);
  beam(ctx,182,112,352,104);
  person(ctx,380,176,1.2,C_HI);
  disc(ctx,380,122,6,C_HI); arc(ctx,380,134,17,Math.PI*1.15,Math.PI*1.85,2.4,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(236,12,210,80);
  var ey=tcmWrap(ctx,big,341,40,18,C_HI,true,200);
  tcmWrap(ctx,String(page.data.detail||''),341,ey+24,11,C_MD,false,200);
  textC(ctx,TCMN[hot],112,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ tcmBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,TCMX[i],150,37,2.2,C_HI); disc(ctx,TCMX[i]+27,118,5,C_HI);
    line(ctx,TCMX[i]+24,118,TCMX[i]+27,121,2,'#000000');
    line(ctx,TCMX[i]+27,121,TCMX[i]+31,114,2,'#000000'); }
   tcmScene(ctx,i,TCMX[i],186,0.92,lit?C_HI:C_DIM,lit);
   textC(ctx,TCMN[i],TCMX[i],218,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(116,4,220,40);
  textC(ctx,String(page.data.big||('已记 '+n+' 处')),226,30,'bold 18px sans-serif',C_HI); }
 else { tcmBack(ctx);
  beam(ctx,226,46,TCMX[hot],110);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,TCMX[i],150,38,2.6,C_HI); ring(ctx,TCMX[i],150,32,1.3,C_MD);
    disc(ctx,TCMX[i],104,4,C_HI); }
   tcmScene(ctx,i,TCMX[i],186,on?1.02:0.9,on?C_HI:C_MD,on);
   textC(ctx,TCMN[i],TCMX[i],218,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(126,4,200,38);
  textC(ctx,big,226,30,'bold 19px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
