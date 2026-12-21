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

var BZBN=['鲜肉包','素菜包','豆沙包','小笼包','叉烧包','南瓜包'];
var BZBX=[42,116,190,264,338,412];
function bzbWrap(ctx,s,cx,y,size,color,bold,maxW){ s=String(s||''); if(!s)return y;
 var lines=[],cur='',i; for(i=0;i<s.length;i++){ var ch=s.charAt(i);
  if(textW(cur+ch,size)>maxW&&cur){lines.push(cur);cur=ch;}else cur+=ch; }
 if(cur)lines.push(cur); if(lines.length>3)lines=lines.slice(0,3);
 for(i=0;i<lines.length;i++) textC(ctx,lines[i],cx,y+i*(size+5),(bold?'bold ':'')+size+'px sans-serif',color);
 return y+(lines.length-1)*(size+5); }
function bzbBasket(ctx,x,y,c,hot){ var w=hot?2.8:2;
 ctx.beginPath(); ctx.ellipse(x,y,32,7.5,0,0,Math.PI*2);
 ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
 poly(ctx,[[x-32,y],[x-25,y+16],[x+25,y+16],[x+32,y]],w,c);
 for(var s2=-3;s2<=3;s2++) line(ctx,x+s2*9,y+3,x+s2*7.4,y+15,1.5,hot?C_MD:C_DIM);
 line(ctx,x-29,y+8,x+29,y+8,1.6,hot?C_MD:C_DIM); }
function bzbBun(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.translate(-x,-y);
 if(i===0){ arc(ctx,x,y+14,27,Math.PI,0,w,c); line(ctx,x-27,y+14,x+27,y+14,w,c);
  for(k=-3;k<=3;k++) line(ctx,x,y-12,x+k*8,y+12-Math.abs(k)*2,1.8,c);
  arc(ctx,x,y-9,8,Math.PI*1.1,Math.PI*2.1,2,c); disc(ctx,x,y-13,3,c); }
 else if(i===1){ poly(ctx,[[x-30,y+12],[x-18,y-14],[x+4,y-22],[x+30,y-2],[x+22,y+13]],w,c,true);
  line(ctx,x-26,y+10,x+24,y-4,2.2,c);
  for(k=0;k<4;k++){ var vx=x-14+k*11,vy=y+6-k*3;
   line(ctx,vx,vy,vx+4,vy-11,1.7,c); line(ctx,vx,vy,vx+7,vy+5,1.7,c); }
  line(ctx,x+28,y-3,x+37,y-12,2.4,c); disc(ctx,x-8,y-6,2,c); }
 else if(i===2){ arc(ctx,x,y+14,26,Math.PI*0.95,Math.PI*0.05,w,c);
  line(ctx,x-26,y+13,x+26,y+13,w,c);
  arc(ctx,x-8,y-2,13,Math.PI*1.15,Math.PI*1.7,2.2,c);
  var ses=[[-14,6],[-4,-4],[7,2],[15,8],[0,9],[-18,-2],[11,-7]];
  for(k=0;k<ses.length;k++) disc(ctx,x+ses[k][0],y+ses[k][1],1.9,c); }
 else if(i===3){ arc(ctx,x-6,y+14,21,Math.PI,0,w,c);
  line(ctx,x-27,y+14,x+15,y+14,w,c);
  for(k=-2;k<=2;k++) line(ctx,x-6,y-6,x-6+k*8,y+11-Math.abs(k),1.7,c);
  disc(ctx,x-6,y-8,2.6,c);
  ctx.beginPath(); ctx.ellipse(x+24,y+4,9,13,0.4,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x+24,y+6,5,8,0.4,0,Math.PI*2);
  ctx.strokeStyle=hot?C_MD:C_DIM; ctx.lineWidth=1.6; ctx.stroke();
  line(ctx,x+29,y-7,x+38,y-24,3,c); disc(ctx,x+24,y+4,2.2,c); }
 else if(i===4){ arc(ctx,x,y+14,27,Math.PI,0,w,c); line(ctx,x-27,y+14,x+27,y+14,w,c);
  poly(ctx,[[x-13,y-6],[x-4,y-20],[x+2,y-7]],2.4,c,true);
  poly(ctx,[[x+1,y-8],[x+11,y-19],[x+14,y-4]],2.4,c,true);
  poly(ctx,[[x-20,y+2],[x-11,y-9],[x-6,y+3]],2.2,c,true);
  disc(ctx,x+1,y-9,3.4,c); disc(ctx,x-8,y-2,2.4,c); disc(ctx,x+9,y-3,2.4,c);
  line(ctx,x-18,y+8,x+18,y+8,1.6,c); }
 else { ctx.beginPath(); ctx.ellipse(x,y,25,19,0,0,Math.PI*2);
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  for(k=-2;k<=2;k++){ ctx.beginPath();
   ctx.ellipse(x,y,Math.abs(k)*8+3,19,0,0,Math.PI*2);
   ctx.strokeStyle=k?c:(hot?C_MD:C_DIM); ctx.lineWidth=1.7; ctx.stroke(); }
  poly(ctx,[[x-3,y-18],[x+2,y-28],[x+8,y-25],[x+4,y-17]],2.4,c,true);
  arc(ctx,x+14,y-22,9,Math.PI*1.2,Math.PI*2,2,c); }
 bzbBasket(ctx,x,y+16,c,hot);
 steam(ctx,x-13,y-30,20,hot?C_HI:C_DIM,1.9);
 steam(ctx,x+11,y-32,23,hot?C_HI:C_DIM,1.9);
 ctx.restore(); }
function bzbTier(ctx,x,y,w2,h,c,hot){ var i;
 poly(ctx,[[x-w2/2,y],[x+w2/2,y],[x+w2/2-6,y+h],[x-w2/2+6,y+h]],hot?2.8:2.2,c,true);
 for(i=0;i<9;i++){ var vx=x-w2/2+10+i*(w2-20)/8;
  line(ctx,vx,y+3,vx-2,y+h-3,1.3,C_FAINT); }
 line(ctx,x-w2/2+3,y+h/2,x+w2/2-3,y+h/2,1.5,C_DIM);
 for(i=0;i<6;i++) line(ctx,x-w2/2+8+i*(w2-16)/5,y+2,x-w2/2+16+i*(w2-16)/5,y+h-2,1.1,C_FAINT); }
function bzbBack(ctx){ var i;
 for(i=0;i<5;i++){ var lx=46+i*90;
  line(ctx,lx,0,lx,16,1.6,C_DIM);
  ctx.beginPath(); ctx.ellipse(lx,27,14,11,0,0,Math.PI*2);
  ctx.strokeStyle=C_DIM; ctx.lineWidth=2; ctx.stroke();
  line(ctx,lx-14,27,lx+14,27,1.3,C_FAINT); disc(ctx,lx,42,2.2,C_DIM); }
 arc(ctx,226,74,82,Math.PI,0,2.8,C_MD);
 arc(ctx,226,74,64,Math.PI,0,1.8,C_DIM);
 line(ctx,144,74,308,74,2.6,C_MD);
 disc(ctx,226,44,4,C_MD); line(ctx,226,48,226,56,2.2,C_MD);
 for(i=0;i<7;i++) line(ctx,162+i*21,72,176+i*17,44+((i*13)%10),1.2,C_FAINT);
 bzbTier(ctx,226,76,164,24,C_MD,false);
 bzbTier(ctx,226,102,172,24,C_MD,false);
 bzbTier(ctx,226,128,180,24,C_MD,false);
 steam(ctx,168,36,30,C_MD,2.1); steam(ctx,226,30,36,C_HI,2.3); steam(ctx,284,36,30,C_MD,2.1);
 line(ctx,10,198,442,198,2.6,C_MD); line(ctx,10,206,442,206,1.6,C_DIM);
 for(i=0;i<8;i++) line(ctx,28+i*56,198,28+i*56,206,1.5,C_FAINT); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,t;
 if(kind==='watch'){
  arc(ctx,166,66,118,Math.PI,0,3,C_HI);
  arc(ctx,166,66,94,Math.PI,0,2,C_MD);
  line(ctx,48,66,284,66,3,C_HI);
  disc(ctx,166,32,5,C_HI); line(ctx,166,37,166,46,2.4,C_HI);
  for(t=0;t<3;t++){ var ty=68+t*38,tw=236+t*8;
   poly(ctx,[[166-tw/2,ty],[166+tw/2,ty],[166+tw/2-8,ty+36],[166-tw/2+8,ty+36]],2.8,C_MD,true);
   for(i=0;i<11;i++){ var vx=166-tw/2+12+i*(tw-24)/10;
    line(ctx,vx,ty+4,vx-3,ty+32,1.3,C_FAINT); }
   for(i=0;i<4;i++){ var bx2=92+i*50,by2=ty+30;
    arc(ctx,bx2,by2,19,Math.PI,0,2.2,t===1?C_HI:C_MD);
    line(ctx,bx2-19,by2,bx2+19,by2,2,t===1?C_HI:C_MD);
    disc(ctx,bx2,by2-19,2.4,t===1?C_HI:C_MD);
    line(ctx,bx2,by2-17,bx2-9,by2-3,1.4,C_DIM);
    line(ctx,bx2,by2-17,bx2+9,by2-3,1.4,C_DIM); } }
  poly(ctx,[[58,182],[274,182],[262,206],[70,206]],2.6,C_DIM,true);
  wave(ctx,194,84,248,C_MD,1.8,2.4);
  for(i=0;i<5;i++){ var fx=104+i*32;
   poly(ctx,[[fx,222],[fx+7,208],[fx+14,222]],2,C_MD,true); }
  steam(ctx,92,44,38,C_MD,2.2); steam(ctx,166,36,44,C_HI,2.4); steam(ctx,240,44,38,C_MD,2.2);
  bzbBun(ctx,hot,378,152,1.42,C_HI,true);
  var ey=bzbWrap(ctx,String(page.data.big||BZBN[hot]),378,44,19,C_HI,true,140);
  bzbWrap(ctx,String(page.data.detail||''),378,ey+26,11,C_MD,false,140);
  textC(ctx,BZBN[hot],378,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ bzbBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,BZBX[i],152,37,2.2,C_HI); disc(ctx,BZBX[i]+27,118,5,C_HI);
    line(ctx,BZBX[i]+24,118,BZBX[i]+27,121,2,'#000000');
    line(ctx,BZBX[i]+27,121,BZBX[i]+31,114,2,'#000000'); }
   bzbBun(ctx,i,BZBX[i],160,0.94,lit?C_HI:C_DIM,lit);
   textC(ctx,BZBN[i],BZBX[i],218,lit?'bold 12px sans-serif':'12px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(126,2,200,34);
  textC(ctx,String(page.data.big||('已记 '+n+' 笼')),226,26,'bold 17px sans-serif',C_HI); }
 else { bzbBack(ctx);
  beam(ctx,226,52,BZBX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,BZBX[i],152,38,2.6,C_HI); ring(ctx,BZBX[i],152,32,1.3,C_MD);
    disc(ctx,BZBX[i],106,4,C_HI); }
   bzbBun(ctx,i,BZBX[i],160,on?1.04:0.92,on?C_HI:C_MD,on);
   textC(ctx,BZBN[i],BZBX[i],218,on?'bold 12px sans-serif':'12px sans-serif',on?C_HI:C_DIM); }
  var big=String(page.data.big||BZBN[hot]);
  ctx.fillStyle='#000000'; ctx.fillRect(116,2,220,32);
  textC(ctx,big,226,25,'bold 18px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
