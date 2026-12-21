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

var UKN=['Windermere','Grasmere','Ambleside','Keswick','Coniston','Ullswater'];
var UKX=[42,116,190,264,338,412];
function ukScene(ctx,i,x,base,s,c,hot){ var w=hot?2.9:2.1;
 ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ line(ctx,x-34,base-14,x+34,base-14,w,c);
  for(var p=-2;p<=2;p++) line(ctx,x+p*15,base-14,x+p*15,base+4,2.2,c);
  poly(ctx,[[x-24,base+12],[x+22,base+12],[x+13,base+22],[x-14,base+22]],w,c,true);
  line(ctx,x-2,base+12,x-2,base-34,w,c);
  poly(ctx,[[x,base-34],[x,base+9],[x+18,base+9]],2,c,true);
  poly(ctx,[[x-4,base-28],[x-4,base+9],[x-17,base+9]],1.8,c,true);
  disc(ctx,x+28,base-24,4.4,c); line(ctx,x+28,base-20,x+28,base-14,2,c); }
 else if(i===1){ for(var h=0;h<3;h++){ var hx=x-30+h*27,hh=24+(h%2)*8;
    poly(ctx,[[hx,base],[hx,base-hh],[hx+22,base-hh],[hx+22,base]],w,c);
    poly(ctx,[[hx-4,base-hh],[hx+11,base-hh-11],[hx+26,base-hh]],w,c);
    line(ctx,hx+16,base-hh-8,hx+16,base-hh-16,2.2,c);
    arc(ctx,hx+16,base-hh-20,4,Math.PI,Math.PI*1.8,1.6,c);
    poly(ctx,[[hx+7,base],[hx+7,base-11],[hx+15,base-11],[hx+15,base]],1.8,c);
    disc(ctx,hx+11,base-hh+7,2.6,c); }
  line(ctx,x-36,base,x+36,base,w,c); }
 else if(i===2){ line(ctx,x-36,base-18,x+36,base-18,w,c);
  line(ctx,x-36,base-30,x+36,base-30,2,c);
  for(var q=-3;q<=3;q++){ line(ctx,x+q*11,base-30,x+q*11,base+8,2.3,c);
    disc(ctx,x+q*11,base-33,2.2,c); }
  line(ctx,x-30,base-18,x-8,base+6,1.6,c); line(ctx,x+30,base-18,x+8,base+6,1.6,c);
  poly(ctx,[[x-16,base+13],[x+20,base+13],[x+11,base+22],[x-8,base+22]],w,c,true);
  line(ctx,x+2,base+13,x+2,base-8,2.2,c); disc(ctx,x+2,base-12,3.4,c); }
 else if(i===3){ line(ctx,x,base,x,base-48,w,c);
  poly(ctx,[[x-13,base],[x+13,base],[x+8,base-9],[x-8,base-9]],w,c,true);
  line(ctx,x-16,base-40,x+16,base-40,w,c); disc(ctx,x,base-53,4.6,c);
  line(ctx,x,base-48,x,base-44,2,c);
  for(var st=-1;st<=1;st+=2){ var sx=x+st*25;
    poly(ctx,[[sx-13,base-22],[sx,sx===x-25?base-33:base-33],[sx+13,base-22]],w,c);
    line(ctx,sx-11,base-22,sx-11,base,2,c); line(ctx,sx+11,base-22,sx+11,base,2,c);
    line(ctx,sx-12,base-10,sx+12,base-10,2,c);
    disc(ctx,sx-6,base-14,2.4,c); disc(ctx,sx,base-15,2.4,c); disc(ctx,sx+6,base-14,2.4,c); } }
 else if(i===4){ line(ctx,x-36,base-12,x+30,base-12,w,c);
  for(var r=-2;r<=2;r++) line(ctx,x+r*14,base-12,x+r*14,base+6,2.2,c);
  poly(ctx,[[x-27,base+11],[x+29,base+11],[x+18,base+22],[x-16,base+22]],w,c,true);
  line(ctx,x-20,base+12,x+20,base+12,1.7,c);
  line(ctx,x-4,base+10,x+22,base-16,2.4,c);
  poly(ctx,[[x+22,base-16],[x+31,base-9],[x+23,base-5]],2,c,true);
  disc(ctx,x-8,base+3,4.2,c); line(ctx,x-8,base+7,x-8,base+12,2.2,c);
  ring(ctx,x-31,base-22,6,2,c); line(ctx,x-31,base-16,x-31,base-12,2,c); }
 else { arc(ctx,x,base+16,38,Math.PI*1.08,Math.PI*1.92,w,c);
  line(ctx,x-37,base+3,x+37,base+3,w,c);
  for(var b=-3;b<=3;b++){ var by=base+3-Math.sqrt(Math.max(0,38*38-(b*11)*(b*11)))+22;
    line(ctx,x+b*11,base+3,x+b*11,by-14,1.8,c); }
  arc(ctx,x,base+16,27,Math.PI*1.15,Math.PI*1.85,2,c);
  line(ctx,x-30,base-16,x-30,base-30,2.2,c); disc(ctx,x-30,base-34,4,c);
  line(ctx,x+30,base-16,x+30,base-30,2.2,c); disc(ctx,x+30,base-34,4,c);
  wave(ctx,base+24,x-34,x+34,c,1.7,2.4); }
 ctx.restore(); }
function ukBack(ctx){ var i;
 fillPoly(ctx,[[0,116],[52,58],[104,92],[158,38],[216,88],[272,30],[330,84],[388,46],[452,100],[452,122],[0,122]],C_FILL);
 poly(ctx,[[0,116],[52,58],[104,92],[158,38],[216,88],[272,30],[330,84],[388,46],[452,100]],2,C_DIM);
 fillPoly(ctx,[[0,128],[70,84],[132,112],[202,66],[268,108],[340,72],[452,118],[452,132],[0,132]],C_FILL2);
 poly(ctx,[[0,128],[70,84],[132,112],[202,66],[268,108],[340,72],[452,118]],1.8,C_FAINT);
 for(i=0;i<9;i++) line(ctx,28+i*50,74+((i*29)%34),42+i*50,88+((i*29)%34),1.3,C_FAINT);
 line(ctx,6,132,446,132,2.4,C_MD);
 wave(ctx,142,14,438,C_DIM,1.7,2.6); wave(ctx,156,30,422,C_FAINT,1.5,2.2);
 wave(ctx,196,18,434,C_DIM,1.7,2.6);
 line(ctx,226,132,226,82,2.4,C_MD);
 poly(ctx,[[228,84],[228,128],[254,128]],2,C_MD,true);
 poly(ctx,[[224,92],[224,128],[204,128]],1.8,C_DIM,true);
 poly(ctx,[[206,134],[250,134],[240,142],[214,142]],2.2,C_MD,true);
 wave(ctx,148,196,262,C_MD,1.6,2);
 line(ctx,4,200,448,200,2,C_MD); for(i=0;i<12;i++) line(ctx,20+i*38,200,20+i*38,206,1.6,C_DIM); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var hot=Math.max(0,Math.min(5,page._idx||0)),i,big=String(page.data.big||UKN[hot]);
 if(kind==='guide'){ ukBack(ctx);
  ring(ctx,112,132,74,2.4,C_HI); ring(ctx,112,132,66,1.4,C_DIM);
  ukScene(ctx,hot,112,166,1.65,C_HI,true);
  beam(ctx,182,112,330,96);
  person(ctx,356,150,1.5,C_HI);
  disc(ctx,356,82,7,C_HI); arc(ctx,356,96,20,Math.PI*1.15,Math.PI*1.85,2.4,C_HI);
  ctx.fillStyle='#000000'; ctx.fillRect(238,18,208,64);
  textC(ctx,big,342,44,'bold 19px sans-serif',C_HI);
  textC(ctx,String(page.data.detail||''),342,68,'11px sans-serif',C_MD);
  textC(ctx,UKN[hot],112,218,'bold 13px sans-serif',C_HI); }
 else if(kind==='record'){ ukBack(ctx); var n=recordsOf(page).length;
  for(i=0;i<6;i++){ var lit=i<Math.min(6,n);
   if(lit){ ring(ctx,UKX[i],150,37,2.2,C_HI); disc(ctx,UKX[i]+27,118,5,C_HI);
     line(ctx,UKX[i]+24,118,UKX[i]+27,121,2,'#000000');
     line(ctx,UKX[i]+27,121,UKX[i]+31,114,2,'#000000'); }
   ukScene(ctx,i,UKX[i],184,0.92,lit?C_HI:C_DIM,lit);
   textC(ctx,UKN[i],UKX[i],218,lit?'bold 11px sans-serif':'11px sans-serif',lit?C_HI:C_DIM); }
  ctx.fillStyle='#000000'; ctx.fillRect(96,8,260,42);
  textC(ctx,String(page.data.big||('Met '+n+' of 6')),226,34,'bold 18px sans-serif',C_HI); }
 else { ukBack(ctx);
  beam(ctx,226,48,UKX[hot],112);
  for(i=0;i<6;i++){ var on=i===hot;
   if(on){ ring(ctx,UKX[i],150,38,2.6,C_HI); ring(ctx,UKX[i],150,32,1.3,C_MD);
     disc(ctx,UKX[i],104,4,C_HI); }
   ukScene(ctx,i,UKX[i],184,on?1.02:0.9,on?C_HI:C_MD,on);
   textC(ctx,UKN[i],UKX[i],218,on?'bold 11px sans-serif':'11px sans-serif',on?C_HI:C_DIM); }
  var bw=Math.min(420,textW(big,19)+36);
  ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,8,bw,40);
  textC(ctx,big,226,34,'bold 19px sans-serif',C_HI); }
 labels(ctx,page,list); errStamp(ctx,page); }
