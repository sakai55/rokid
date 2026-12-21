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

var SHELVES=['一号架','二号架','三号架','四号架','五号架','六号架'];
var GOODS=['牛奶','鸡蛋','馒头','饺子','苹果','香蕉','青菜','土豆','纸巾','洗衣液','汤圆','水饺'];
function goods(ctx,i,x,base,s,c){ var w=2.2*s; ctx.save(); ctx.translate(x,base); ctx.scale(s,s); ctx.translate(-x,-base);
 if(i===0){ poly(ctx,[[x-9,base],[x-9,base-30],[x-4,base-40],[x-4,base-46],[x+4,base-46],[x+4,base-40],[x+9,base-30],[x+9,base]],w,c,true);
   line(ctx,x-5,base-46,x+5,base-46,3.4,c); line(ctx,x-9,base-24,x+9,base-24,1.6,c); line(ctx,x-9,base-10,x+9,base-10,1.6,c); disc(ctx,x,base-17,3.4,c); }
 else if(i===1){ poly(ctx,[[x-16,base],[x-13,base-14],[x+13,base-14],[x+16,base]],w,c,true);
   for(var k=-1;k<=1;k++){ ctx.beginPath(); ctx.ellipse(x+k*10,base-20,6,8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); }
   line(ctx,x-13,base-7,x+13,base-7,1.5,c); }
 else if(i===2){ ctx.beginPath(); ctx.ellipse(x,base-6,18,6,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   line(ctx,x-18,base-6,x-15,base,w,c); line(ctx,x-15,base,x+15,base,w,c); line(ctx,x+15,base,x+18,base-6,w,c);
   arc(ctx,x-9,base-12,8,Math.PI,0,w,c); arc(ctx,x+9,base-12,8,Math.PI,0,w,c); arc(ctx,x,base-20,8,Math.PI,0,w,c);
   disc(ctx,x,base-24,1.8,c); disc(ctx,x-9,base-16,1.6,c); disc(ctx,x+9,base-16,1.6,c); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(x,base-4,19,6,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   for(var k2=-1;k2<=1;k2++){ var cx=x+k2*11,cy=base-13-(k2===0?5:0);
     arc(ctx,cx,cy,8,Math.PI*1.05,Math.PI*1.95,w,c); line(ctx,cx-8,cy-1,cx+8,cy-1,1.6,c);
     line(ctx,cx-4,cy-6,cx-3,cy-1,1.3,c); line(ctx,cx,cy-7,cx,cy-1,1.3,c); line(ctx,cx+4,cy-6,cx+3,cy-1,1.3,c); } }
 else if(i===4){ ctx.beginPath(); ctx.ellipse(x-6,base-13,10,12,0.2,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x+6,base-13,10,12,-0.2,0,Math.PI*2); ctx.stroke();
   line(ctx,x,base-24,x+2,base-33,w,c);
   ctx.beginPath(); ctx.ellipse(x+9,base-31,7,3.4,-0.5,0,Math.PI*2); ctx.stroke();
   arc(ctx,x-6,base-16,5,Math.PI*0.7,Math.PI*1.4,1.6,c); }
 else if(i===5){ arc(ctx,x-2,base-20,17,Math.PI*0.15,Math.PI*0.95,w,c); arc(ctx,x-2,base-20,11,Math.PI*0.1,Math.PI*0.95,w,c);
   arc(ctx,x+4,base-24,17,Math.PI*0.2,Math.PI*0.9,1.8,c);
   line(ctx,x+14,base-26,x+18,base-34,w,c); line(ctx,x-18,base-14,x-14,base-8,1.8,c); }
 else if(i===6){ for(var k3=-2;k3<=2;k3++){ line(ctx,x+k3*3,base,x+k3*8,base-24,2,c);
     ctx.beginPath(); ctx.ellipse(x+k3*8,base-30,6,10,k3*0.35,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.9; ctx.stroke(); }
   line(ctx,x-7,base-6,x+7,base-6,2.6,c); }
 else if(i===7){ ctx.beginPath(); ctx.ellipse(x,base-14,16,13,0.25,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   disc(ctx,x-7,base-19,1.9,c); disc(ctx,x+4,base-23,1.9,c); disc(ctx,x+8,base-11,1.9,c); disc(ctx,x-3,base-8,1.9,c);
   arc(ctx,x-12,base-6,7,Math.PI*0.2,Math.PI*1.1,1.6,c); }
 else if(i===8){ poly(ctx,[[x-16,base],[x-16,base-20],[x+16,base-20],[x+16,base]],w,c,true);
   line(ctx,x-16,base-13,x+16,base-13,1.5,c);
   poly(ctx,[[x-6,base-20],[x-2,base-34],[x+3,base-27],[x+7,base-36],[x+9,base-20]],w,c);
   ring(ctx,x,base-7,3.4,1.6,c); }
 else if(i===9){ poly(ctx,[[x-11,base],[x-11,base-34],[x-4,base-40],[x+8,base-40],[x+12,base-32],[x+12,base]],w,c,true);
   line(ctx,x-7,base-40,x-7,base-47,3,c); line(ctx,x-11,base-47,x-3,base-47,3.4,c);
   arc(ctx,x+1,base-33,6,Math.PI,0,1.8,c); line(ctx,x-11,base-22,x+12,base-22,1.6,c); line(ctx,x-11,base-9,x+12,base-9,1.6,c);
   disc(ctx,x,base-15,3.2,c); }
 else if(i===10){ arc(ctx,x,base-16,18,0,Math.PI,w,c); line(ctx,x-18,base-16,x+18,base-16,w,c);
   line(ctx,x-9,base,x+9,base,w,c); line(ctx,x-12,base-4,x-9,base,1.8,c); line(ctx,x+12,base-4,x+9,base,1.8,c);
   ring(ctx,x-9,base-20,6,w,c); ring(ctx,x+3,base-23,6.4,w,c); ring(ctx,x+12,base-18,5,w,c); disc(ctx,x+3,base-23,1.8,c);
   steam(ctx,x-8,base-34,12,c,1.6); steam(ctx,x+8,base-34,12,c,1.6); }
 else { arc(ctx,x,base-14,18,0,Math.PI,w,c); line(ctx,x-18,base-14,x+18,base-14,w,c);
   line(ctx,x-9,base,x+9,base,w,c);
   for(var k4=-1;k4<=1;k4++){ arc(ctx,x+k4*10,base-17-(k4===0?4:0),7,Math.PI,0,w,c); }
   line(ctx,x+6,base-30,x+20,base-44,2,c); line(ctx,x+11,base-27,x+24,base-38,2,c); }
 ctx.restore(); }
function tick(ctx,x,y){ disc(ctx,x,y,8,C_HI); poly(ctx,[[x-4,y],[x-1,y+3.4],[x+4.4,y-3.6]],2.4,'#000000'); }
function marksOf(page){ if(page._marks&&page._marks.length===12)return page._marks;
 var out=[],i; try{ var st=page._load(); var ch=(st&&st.checks)||{};
   for(i=0;i<12;i++)out.push(!!ch[String(i)]); }catch(e){ for(i=0;i<12;i++)out.push(false); } return out; }
function rack(ctx,page,hot,litMode){ var mk=marksOf(page),i,j;
 poly(ctx,[[24,204],[24,50],[428,50],[428,204]],3,C_MD);
 line(ctx,24,60,428,60,1.6,C_FAINT); line(ctx,18,204,434,204,3.4,C_MD);
 for(i=0;i<6;i++){ var bx=24+i*67.3,cx=bx+33.6;
   if(i>0)line(ctx,bx,50,bx,204,2,C_DIM);
   var both=mk[i*2]&&mk[i*2+1],one=mk[i*2]||mk[i*2+1];
   var glow=litMode?both:(i===hot);
   if(glow){ ctx.fillStyle=C_FILL; ctx.fillRect(bx+2,52,63,150); }
   else if(litMode&&one){ ctx.fillStyle=C_FILL2; ctx.fillRect(bx+2,52,63,150); }
   line(ctx,bx+3,188,bx+64,188,3,glow?C_HI:C_DIM);
   line(ctx,bx+3,194,bx+64,194,1.4,C_FAINT);
   textC(ctx,SHELVES[i],cx,76,(glow?'bold 12px':'11px')+' sans-serif',glow?C_HI:C_MD);
   disc(ctx,cx,86,2.2,glow?C_HI:C_DIM);
   for(j=0;j<2;j++){ var gi=i*2+j,gx=bx+17+j*34;
     goods(ctx,gi,gx,186,glow?1.06:0.94,glow?C_HI:C_DIM);
     if(mk[gi])tick(ctx,gx+13,132);
     textC(ctx,GOODS[gi],gx,216,'10px sans-serif',glow?C_HI:C_MD); }
   if(glow)ring(ctx,cx,122,30,1.4,'rgba(125,255,158,0.4)'); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='check'){ var sh=(typeof page._shelf==='number')?page._shelf:(page._idx||0);
   var mk=marksOf(page),sub=(typeof page._sub==='number')?page._sub:0;
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
   ctx.fillStyle=C_FILL; ctx.fillRect(96,52,260,146);
   poly(ctx,[[96,198],[96,52],[356,52],[356,198]],3,C_HI);
   line(ctx,102,182,350,182,3.4,C_HI); line(ctx,102,190,350,190,1.6,C_FAINT);
   textC(ctx,SHELVES[sh],226,78,'bold 15px sans-serif',C_HI);
   for(i=0;i<2;i++){ var gi=sh*2+i,gx=166+i*120;
     if(i===sub)ring(ctx,gx,128,52,1.6,'rgba(125,255,158,0.55)');
     goods(ctx,gi,gx,180,1.9,C_HI);
     if(mk[gi])tick(ctx,gx+34,92);
     textC(ctx,GOODS[gi],gx,216,'bold 13px sans-serif',C_HI); }
   var cx0=58,cy0=44,cx1=394,cy1=210,L=26;
   poly(ctx,[[cx0,cy0+L],[cx0,cy0],[cx0+L,cy0]],3.4,C_HI);
   poly(ctx,[[cx1-L,cy0],[cx1,cy0],[cx1,cy0+L]],3.4,C_HI);
   poly(ctx,[[cx1,cy1-L],[cx1,cy1],[cx1-L,cy1]],3.4,C_HI);
   poly(ctx,[[cx0+L,cy1],[cx0,cy1],[cx0,cy1-L]],3.4,C_HI);
   disc(ctx,226,44,3,C_HI);
   textC(ctx,String(page.data.detail||''),226,222,'11px sans-serif',C_MD);
 } else if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,String(page.data.big||('取货核对 '+n)),226,32,'bold 17px sans-serif',C_HI);
   rack(ctx,page,-1,true);
 } else { var hot=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
   beam(ctx,226,40,57+hot*67.3,52); disc(ctx,57+hot*67.3,52,4,C_HI);
   rack(ctx,page,hot,false);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
