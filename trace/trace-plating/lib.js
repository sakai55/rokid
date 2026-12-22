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

var TP_IDS=['hongshaorou','zhengyu','liangcai','shuiguo','biandang','miantiao','shala','dianxin'];
var TP_NAMES={'hongshaorou':'家常红烧肉摆盘','zhengyu':'清蒸鱼摆盘','liangcai':'凉菜拼盘','shuiguo':'水果拼盘','biandang':'便当摆盘','miantiao':'面条摆盘','shala':'沙拉摆盘','dianxin':'点心摆盘'};
function tpPlate(ctx,x,y,r,c){ ring(ctx,x,y,r,2.8,c); ring(ctx,x,y,r*0.78,1.7,c); }
function tpLong(ctx,x,y,w,h,c){ rr(ctx,x-w/2,y-h/2,w,h,16); ctx.strokeStyle=c; ctx.lineWidth=2.8; ctx.stroke();
 rr(ctx,x-w/2+9,y-h/2+9,w-18,h-18,11); ctx.strokeStyle=c; ctx.lineWidth=1.6; ctx.stroke(); }
function tpLeaf(ctx,x,y,s,a,c){ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s);
 ctx.beginPath(); ctx.moveTo(0,-13); ctx.quadraticCurveTo(8,-4,0,13);
 ctx.quadraticCurveTo(-8,-4,0,-13); ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke();
 line(ctx,0,-11,0,11,1.4,c); ctx.restore(); }
function tpGlyph(ctx,id,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var k,i,j;
 if(id==='hongshaorou'){
  tpPlate(ctx,0,0,52,c);
  for(i=0;i<3;i++)for(j=0;j<3;j++){ rr(ctx,-34+j*19,-22+i*17,16,14,4);
   ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke(); disc(ctx,-26+j*19,-15+i*17,2,c); }
  ring(ctx,-8,2,40,1.6,c);
  tpLeaf(ctx,30,-30,0.9,0.6,c); tpLeaf(ctx,38,-20,0.8,1.1,c);
 }else if(id==='zhengyu'){
  tpLong(ctx,0,0,128,58,c);
  poly(ctx,[[-44,0],[-30,-13],[18,-11],[44,0],[18,11],[-30,13]],2.6,c,true);
  poly(ctx,[[44,0],[56,-13],[56,13]],2.4,c,true);
  disc(ctx,-34,-3,2.6,c); arc(ctx,-24,0,10,-1.1,1.1,2,c);
  for(k=0;k<5;k++)line(ctx,-16+k*11,-8,-10+k*11,7,1.7,c);
  line(ctx,-20,-16,30,-16,1.8,c);
 }else if(id==='liangcai'){
  tpPlate(ctx,0,0,52,c);
  line(ctx,0,0,0,-40,1.8,c); line(ctx,0,0,-35,20,1.8,c); line(ctx,0,0,35,20,1.8,c);
  for(k=0;k<4;k++)disc(ctx,-18+(k%2)*13,-26+Math.floor(k/2)*13,4.6,c);
  for(k=0;k<4;k++)ring(ctx,14+(k%2)*14,-24+Math.floor(k/2)*14,5,2,c);
  for(k=0;k<4;k++)tpLeaf(ctx,-16+k*11,26,0.62,k*0.5,c);
  disc(ctx,0,0,3.4,c);
 }else if(id==='shuiguo'){
  tpPlate(ctx,0,0,52,c);
  arc(ctx,0,0,34,Math.PI*0.95,Math.PI*1.75,5,c);
  arc(ctx,0,0,34,Math.PI*1.85,Math.PI*0.45,5,c);
  arc(ctx,0,0,34,Math.PI*0.55,Math.PI*0.85,5,c);
  ring(ctx,0,0,17,2.2,c);
  disc(ctx,-6,-5,4.4,c); disc(ctx,6,-6,4,c); disc(ctx,0,5,4.6,c); disc(ctx,-8,6,3.4,c); disc(ctx,9,5,3.4,c);
  tpLeaf(ctx,20,-16,0.8,0.9,c);
 }else if(id==='biandang'){
  rr(ctx,-56,-42,112,84,8); ctx.strokeStyle=c; ctx.lineWidth=2.8; ctx.stroke();
  line(ctx,2,-42,2,42,2.2,c); line(ctx,2,-4,56,-4,2.2,c); line(ctx,29,-4,29,42,2.2,c);
  for(k=0;k<9;k++)disc(ctx,-42+(k%3)*16,-26+Math.floor(k/3)*24,2.2,c);
  for(k=0;k<4;k++){ rr(ctx,10+(k%2)*22,-34+Math.floor(k/2)*16,17,12,4);
   ctx.strokeStyle=c; ctx.lineWidth=2; ctx.stroke(); }
  tpLeaf(ctx,16,20,0.8,0.4,c); disc(ctx,43,14,5,c); ring(ctx,43,30,5.4,2,c);
 }else if(id==='miantiao'){
  ring(ctx,0,2,50,2.8,c); ring(ctx,0,2,41,1.7,c);
  arc(ctx,0,2,28,0,Math.PI*1.6,2.6,c); arc(ctx,0,2,20,Math.PI*0.4,Math.PI*2.1,2.6,c);
  arc(ctx,0,2,12,Math.PI*0.9,Math.PI*2.6,2.6,c); disc(ctx,0,2,3,c);
  disc(ctx,-7,-8,4.6,c); disc(ctx,7,-9,4.2,c); disc(ctx,0,-15,4.4,c);
  for(k=0;k<8;k++){ var a=k/8*Math.PI*2; disc(ctx,Math.cos(a)*34,2+Math.sin(a)*34,1.9,c); }
  line(ctx,26,-34,52,-58,3,c); line(ctx,34,-28,58,-48,3,c);
 }else if(id==='shala'){
  tpPlate(ctx,0,0,54,c);
  for(k=0;k<9;k++){ var a2=k/9*Math.PI*2;
   tpLeaf(ctx,Math.cos(a2)*33,Math.sin(a2)*33,0.95,a2+Math.PI/2,c); }
  ring(ctx,-16,-12,11,2.2,c); disc(ctx,-16,-12,3.4,c);
  disc(ctx,16,-14,5,c); disc(ctx,26,-4,4.4,c); disc(ctx,12,-2,4,c);
  for(k=0;k<5;k++)disc(ctx,-14+k*8,20-(k%2)*6,2.6,c);
  wave(ctx,-26,-30,30,c,2.2,4); wave(ctx,8,-34,34,c,2,4);
 }else{ // dianxin
  tpLong(ctx,0,0,128,58,c);
  for(k=0;k<5;k++){ var px=-44+k*22,py=(k===2?-6:2),r=(k===2?11:9);
   ring(ctx,px,py,r,2.4,c); arc(ctx,px,py,r*0.55,Math.PI*0.2,Math.PI*1.5,1.8,c);
   disc(ctx,px,py,2,c); }
  tpLeaf(ctx,52,-18,0.75,0.8,c);
 }
 ctx.restore(); }
function tpWrap(s,n,max){ var out=[],cur='',str=String(s||''),k;
 for(k=0;k<str.length;k++){ if(cur.length>=n){ out.push(cur); cur=''; } cur+=str[k]; }
 if(cur)out.push(cur); return out.slice(0,max||6); }
function tpText(ctx,lines,x,y,lh,font,color){ for(var i=0;i<lines.length;i++)text(ctx,lines[i],x,y+i*lh,font,color); }
function tpBeads(ctx,cx,y,total,done){ var k,sp=17,x0=cx-(total-1)*sp/2;
 line(ctx,x0,y,x0+(total-1)*sp,y,1.6,C_FAINT);
 for(k=0;k<total;k++){ if(k<done)disc(ctx,x0+k*sp,y,4.6,C_HI);
  else if(k===done)ring(ctx,x0+k*sp,y,5.4,2.2,C_HI);
  else ring(ctx,x0+k*sp,y,3.6,1.6,C_DIM); } }
function tpTableBg(ctx){ var k;
 line(ctx,0,214,452,214,2,C_FAINT);
 for(k=0;k<12;k++)line(ctx,18+k*40,214,10+k*40,222,1.3,C_FAINT);
 for(k=0;k<14;k++)disc(ctx,16+((k*89)%424),12+((k*37)%40),1.4,C_FAINT); }
function tpTags(ctx,items,x,y){ var k;
 for(k=0;k<items.length;k++){ var ty=y+k*34;
  ring(ctx,x+9,ty-4,8,2.2,C_MD); ring(ctx,x+9,ty-4,4.4,1.6,C_HI);
  text(ctx,items[k],x+26,ty,'13px sans-serif',C_MD); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i;
 tpTableBg(ctx);
 if(kind==='index'){
  var cur=null; try{ cur=page._current(); }catch(e){}
  var rec={step:0,count:0};
  try{ var p=page._prog(); rec=(p.done||{})[cur.id]||rec; }catch(e){}
  ring(ctx,118,104,78,2.2,C_HI); ring(ctx,118,104,86,1.3,C_FAINT);
  if(cur)tpGlyph(ctx,cur.id,118,104,1.02,C_HI);
  if(cur)textC(ctx,cur.name,118,206,'bold 14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.contLine,17,3),222,52,21,'14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.todayLine,19,2),222,122,19,'13px sans-serif',C_MD);
  if(cur)tpBeads(ctx,316,168,cur.steps.length,Math.min(rec.step||0,cur.steps.length));
  for(i=0;i<8;i++)tpGlyph(ctx,TP_IDS[i],238+i*27,204,0.19,C_FAINT);
 }else if(kind==='gallery'||kind==='progress'){
  var items=[],rows=d.rows||[];
  if(kind==='gallery'){ try{ items=page._items(); }catch(e){} }
  else { var base=(page._page||0)*4;
   for(i=0;i<4;i++)items.push({id:TP_IDS[base+i],name:TP_NAMES[TP_IDS[base+i]]}); }
  for(i=0;i<items.length;i++){ var px=62+i*110,hot=(page._focus||0)===i&&kind==='gallery';
   if(hot){ ring(ctx,px,84,54,2.4,C_HI); ring(ctx,px,84,60,1.3,C_FAINT); }
   tpGlyph(ctx,items[i].id,px,84,0.74,hot?C_HI:C_DIM);
   var nm={'hongshaorou':'红烧肉','zhengyu':'清蒸鱼','liangcai':'凉菜拼盘','shuiguo':'水果拼盘','biandang':'便当','miantiao':'面条','shala':'沙拉','dianxin':'点心'}[items[i].id]||items[i].name;
   textC(ctx,nm,px,156,'bold 14px sans-serif',hot?C_HI:C_MD);
   var rw=String(rows[i]||''); var st=(rw.indexOf('：')>=0?rw.split('：')[1]:rw.split('·').slice(1).join('·')).split('·');
   tpText(ctx,tpWrap(st.join('·').trim(),10,3),px-48,174,15,'11px sans-serif',C_DIM); }
  if(kind==='progress'&&d.sumLine)textC(ctx,String(d.sumLine).split('（')[0],226,222,'12px sans-serif',C_MD);
 }else if(kind==='practice'){
  var w=page._plating,vs=0;
  try{ vs=page._viewStep(); }catch(e){}
  ring(ctx,104,108,74,2.2,C_HI); ring(ctx,104,108,82,1.3,C_FAINT);
  if(w)tpGlyph(ctx,w.id,104,108,1.0,C_HI);
  if(w)textC(ctx,w.name,104,204,'bold 14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.stepLine,18,2),200,40,20,'bold 14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.tipLine,18,3),200,86,19,'13px sans-serif',C_MD);
  tpText(ctx,tpWrap(d.diagramLine,19,3),200,152,17,'12px sans-serif',C_DIM);
  if(w)tpBeads(ctx,316,208,w.steps.length,Math.min(vs,w.steps.length));
 }else if(kind==='check'){
  var w2=page._plating,st2=0; try{ st2=page._step(); }catch(e){}
  var fx=36,fy=22,fw=196,fh=176,cl=26;
  poly(ctx,[[fx,fy+cl],[fx,fy],[fx+cl,fy]],3,C_HI);
  poly(ctx,[[fx+fw-cl,fy],[fx+fw,fy],[fx+fw,fy+cl]],3,C_HI);
  poly(ctx,[[fx,fy+fh-cl],[fx,fy+fh],[fx+cl,fy+fh]],3,C_HI);
  poly(ctx,[[fx+fw-cl,fy+fh],[fx+fw,fy+fh],[fx+fw,fy+fh-cl]],3,C_HI);
  if(w2)tpGlyph(ctx,w2.id,fx+fw/2,fy+fh/2,1.02,C_HI);
  if(w2)textC(ctx,w2.name+' · 第 '+(st2+1)+' 步',fx+fw/2,222,'bold 13px sans-serif',C_MD);
  tpTags(ctx,['主菜落位','色块分区','留白边距'],258,58);
  var verdict=[d.placeLine,d.zoneLine,d.marginLine].filter(function(s){return s;}).join('；');
  tpText(ctx,tpWrap(verdict||d.sumLine,16,4),258,168,18,'12px sans-serif',verdict?C_HI:C_DIM);
 }else if(kind==='finish'){
  var w3=page._plating;
  ring(ctx,112,104,76,2.2,C_HI); ring(ctx,112,104,84,1.3,C_FAINT);
  if(w3)tpGlyph(ctx,w3.id,112,104,1.02,C_HI);
  steam(ctx,88,34,30,C_MD,2.2); steam(ctx,112,28,36,C_HI,2.4); steam(ctx,136,34,30,C_MD,2.2);
  if(w3)textC(ctx,w3.name,112,210,'bold 14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.workLine,17,3),216,56,21,'14px sans-serif',C_HI);
  tpText(ctx,tpWrap(d.stepsLine,18,3),216,128,19,'13px sans-serif',C_MD);
  tpText(ctx,tpWrap(d.lastLine,18,2),216,190,18,'12px sans-serif',C_DIM);
 }
 labels(ctx,page,list.map(function(s){return String(s).replace('摆 ','').replace('家常','').replace('摆盘','');})); errStamp(ctx,page); }
