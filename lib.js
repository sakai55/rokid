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

var TK_IDS=['pingjie','bazijie','shuangyuren','chengrenjie','hudiejie','danjie','jieshengjie','huojie'];
var TK_NAMES={'pingjie':'平结','bazijie':'八字结','shuangyuren':'双渔人结','chengrenjie':'称人结','hudiejie':'蝴蝶结','danjie':'单结','jieshengjie':'接绳结','huojie':'活结'};
function tkRope(ctx,pts,w,c){ poly(ctx,pts,w,c); }
function tkLoop(ctx,x,y,r,w,c,a0,a1){ arc(ctx,x,y,r,a0,a1,w,c); }
function tkGlyph(ctx,id,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 var w=3.4;
 if(id==='pingjie'){
  tkRope(ctx,[[-46,-34],[-12,-8],[14,-8],[46,-34]],w,c);
  tkRope(ctx,[[46,34],[12,8],[-14,8],[-46,34]],w,c);
  tkLoop(ctx,-13,0,13,w,c,Math.PI*0.5,Math.PI*1.9);
  tkLoop(ctx,13,0,13,w,c,Math.PI*1.5,Math.PI*0.9);
  line(ctx,-46,-34,-52,-44,3,c); line(ctx,46,-34,52,-44,3,c);
  line(ctx,-46,34,-52,44,3,c); line(ctx,46,34,52,44,3,c);
 }else if(id==='bazijie'){
  tkLoop(ctx,0,-17,17,w,c,0,Math.PI*2);
  tkLoop(ctx,0,17,17,w,c,0,Math.PI*2);
  tkRope(ctx,[[12,-30],[26,-46]],w,c); tkRope(ctx,[[-12,30],[-20,48]],w,c);
  disc(ctx,0,0,3.4,c);
 }else if(id==='shuangyuren'){
  tkRope(ctx,[[-56,-7],[56,-7]],3,c); tkRope(ctx,[[-56,7],[56,7]],3,c);
  var k; for(k=0;k<2;k++){ tkLoop(ctx,-30+k*13,0,13,w,c,0,Math.PI*2);
   tkLoop(ctx,30-k*13,0,13,w,c,0,Math.PI*2); }
  tkRope(ctx,[[-24,-12],[-38,-30]],3,c); tkRope(ctx,[[24,12],[38,30]],3,c);
 }else if(id==='chengrenjie'){
  tkRope(ctx,[[0,-52],[0,-16]],w,c);
  tkLoop(ctx,0,-8,11,w,c,0,Math.PI*2);
  tkRope(ctx,[[-8,-2],[-26,14],[-30,38]],w,c);
  tkRope(ctx,[[8,-2],[26,14],[30,38]],w,c);
  arc(ctx,0,38,30,0,Math.PI,w,c);
  tkRope(ctx,[[9,-14],[24,-26]],3,c);
 }else if(id==='hudiejie'){
  ring(ctx,-28,-10,18,w,c); ring(ctx,28,-10,18,w,c);
  arc(ctx,-28,-10,11,Math.PI*0.3,Math.PI*1.7,2.2,c);
  arc(ctx,28,-10,11,Math.PI*1.3,Math.PI*0.7,2.2,c);
  ring(ctx,0,2,8,w,c);
  tkRope(ctx,[[-6,8],[-20,34],[-26,48]],3,c);
  tkRope(ctx,[[6,8],[20,34],[26,48]],3,c);
 }else if(id==='danjie'){
  tkRope(ctx,[[0,-50],[0,-14]],w,c);
  tkLoop(ctx,0,0,15,w,c,Math.PI*0.2,Math.PI*1.9);
  tkRope(ctx,[[-13,8],[14,-10],[20,-30]],w,c);
  tkRope(ctx,[[0,15],[0,48]],w,c);
 }else if(id==='jieshengjie'){
  tkLoop(ctx,-14,0,22,4.4,c,Math.PI*0.3,Math.PI*2.15);
  tkRope(ctx,[[-34,-16],[-54,-30]],4.4,c); tkRope(ctx,[[-34,16],[-54,30]],4.4,c);
  arc(ctx,-14,0,30,Math.PI*1.2,Math.PI*2.5,2.8,c);
  tkRope(ctx,[[14,-24],[44,-34],[56,-24]],2.8,c);
  tkRope(ctx,[[16,22],[44,32]],2.8,c);
 }else{ // huojie
  tkRope(ctx,[[0,-50],[0,-18]],w,c);
  tkLoop(ctx,-6,-2,16,w,c,Math.PI*0.1,Math.PI*1.85);
  tkLoop(ctx,22,-26,13,3,c,0,Math.PI*2);
  tkRope(ctx,[[12,-16],[2,-4]],3,c);
  tkRope(ctx,[[30,-16],[44,6],[48,30]],3,c);
  tkRope(ctx,[[-16,10],[-24,44]],w,c);
 }
 ctx.restore(); }
function tkWrap(s,n,max){ var out=[],cur='',str=String(s||''),k;
 for(k=0;k<str.length;k++){ if(cur.length>=n){ out.push(cur); cur=''; } cur+=str[k]; }
 if(cur)out.push(cur); return out.slice(0,max||6); }
function tkText(ctx,lines,x,y,lh,font,color){ for(var i=0;i<lines.length;i++)text(ctx,lines[i],x,y+i*lh,font,color); }
function tkBeads(ctx,cx,y,total,done){ var k,sp=17,x0=cx-(total-1)*sp/2;
 line(ctx,x0,y,x0+(total-1)*sp,y,1.6,C_FAINT);
 for(k=0;k<total;k++){ if(k<done)disc(ctx,x0+k*sp,y,4.6,C_HI);
  else if(k===done)ring(ctx,x0+k*sp,y,5.4,2.2,C_HI);
  else ring(ctx,x0+k*sp,y,3.6,1.6,C_DIM); } }
function tkRopeBg(ctx){ var k;
 ctx.strokeStyle=C_FAINT; ctx.lineWidth=2; ctx.beginPath();
 ctx.moveTo(-6,206); ctx.bezierCurveTo(110,182,190,224,300,200);
 ctx.bezierCurveTo(380,184,430,206,458,196); ctx.stroke();
 for(k=0;k<16;k++)disc(ctx,16+((k*97)%424),12+((k*41)%44),1.4,C_FAINT); }
function tkTags(ctx,items,x,y){ var k;
 for(k=0;k<items.length;k++){ var ty=y+k*34;
  ring(ctx,x+9,ty-4,7,2.2,C_MD); disc(ctx,x+9,ty-4,2.2,C_HI);
  text(ctx,items[k],x+24,ty,'13px sans-serif',C_MD); } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i;
 tkRopeBg(ctx);
 if(kind==='index'){
  var cur=null; try{ cur=page._current(); }catch(e){}
  var rec={step:0,count:0};
  try{ var p=page._prog(); rec=(p.done||{})[cur.id]||rec; }catch(e){}
  ring(ctx,118,104,76,2.4,C_HI); ring(ctx,118,104,84,1.3,C_FAINT);
  if(cur)tkGlyph(ctx,cur.id,118,104,1.05,C_HI);
  if(cur)textC(ctx,cur.name,118,204,'bold 16px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.contLine,17,3),222,52,21,'14px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.todayLine,19,2),222,122,19,'13px sans-serif',C_MD);
  if(cur)tkBeads(ctx,316,168,cur.steps.length,Math.min(rec.step||0,cur.steps.length));
  for(i=0;i<8;i++)tkGlyph(ctx,TK_IDS[i],238+i*27,206,0.20,C_FAINT);
 }else if(kind==='gallery'||kind==='progress'){
  var items=[],rows=d.rows||[];
  if(kind==='gallery'){ try{ items=page._items(); }catch(e){} }
  else { var base=(page._page||0)*4;
   for(i=0;i<4;i++)items.push({id:TK_IDS[base+i],name:TK_NAMES[TK_IDS[base+i]]}); }
  for(i=0;i<items.length;i++){ var px=62+i*110,hot=(page._focus||0)===i&&kind==='gallery';
   if(hot){ ring(ctx,px,86,52,2.4,C_HI); ring(ctx,px,86,58,1.3,C_FAINT); }
   tkGlyph(ctx,items[i].id,px,86,0.72,hot?C_HI:C_DIM);
   textC(ctx,items[i].name,px,156,'bold 14px sans-serif',hot?C_HI:C_MD);
   var rw=String(rows[i]||''); var st=(rw.indexOf('：')>=0?rw.split('：')[1]:rw.split('·').slice(1).join('·')).split('·');
   tkText(ctx,tkWrap(st.join('·').trim(),9,3).map(function(s){return s;}),px-44,176,16,'11px sans-serif',C_DIM); }
  if(kind==='progress'&&d.sumLine)textC(ctx,String(d.sumLine).split('（')[0],226,222,'12px sans-serif',C_MD);
 }else if(kind==='practice'){
  var w=page._knot,vs=0,cur2=0;
  try{ vs=page._viewStep(); cur2=page._step(); }catch(e){}
  ring(ctx,104,108,72,2.4,C_HI); ring(ctx,104,108,80,1.3,C_FAINT);
  if(w)tkGlyph(ctx,w.id,104,108,1.0,C_HI);
  if(w)textC(ctx,w.name,104,202,'bold 15px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.stepLine,18,2),200,40,20,'bold 14px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.tipLine,18,3),200,86,19,'13px sans-serif',C_MD);
  tkText(ctx,tkWrap(d.checksLine,19,3),200,152,17,'12px sans-serif',C_DIM);
  if(w)tkBeads(ctx,316,208,w.steps.length,Math.min(vs,w.steps.length));
 }else if(kind==='check'){
  var w2=page._knot,st2=0; try{ st2=page._step(); }catch(e){}
  // viewfinder corners around the knot held up to the eyes
  var fx=36,fy=22,fw=196,fh=176,cl=26;
  poly(ctx,[[fx,fy+cl],[fx,fy],[fx+cl,fy]],3,C_HI);
  poly(ctx,[[fx+fw-cl,fy],[fx+fw,fy],[fx+fw,fy+cl]],3,C_HI);
  poly(ctx,[[fx,fy+fh-cl],[fx,fy+fh],[fx+cl,fy+fh]],3,C_HI);
  poly(ctx,[[fx+fw-cl,fy+fh],[fx+fw,fy+fh],[fx+fw,fy+fh-cl]],3,C_HI);
  if(w2)tkGlyph(ctx,w2.id,fx+fw/2,fy+fh/2,1.05,C_HI);
  if(w2)textC(ctx,w2.name+' · 第 '+(st2+1)+' 步',fx+fw/2,222,'bold 13px sans-serif',C_MD);
  tkTags(ctx,['圈数','穿向','收尾位置'],258,58);
  var verdict=[d.passLine,d.issuesLine,d.confLine].filter(function(s){return s;}).join('；');
  tkText(ctx,tkWrap(verdict||d.sumLine,16,4),258,168,18,'12px sans-serif',verdict?C_HI:C_DIM);
 }else if(kind==='finish'){
  var w3=page._knot;
  ring(ctx,112,104,74,2.4,C_HI); ring(ctx,112,104,82,1.3,C_FAINT);
  if(w3)tkGlyph(ctx,w3.id,112,104,1.05,C_HI);
  // tightened tails pulled both ways
  line(ctx,44,178,84,160,2.6,C_MD); line(ctx,180,178,140,160,2.6,C_MD);
  poly(ctx,[[44,178],[56,172],[54,186]],2.2,C_MD,true);
  poly(ctx,[[180,178],[168,172],[170,186]],2.2,C_MD,true);
  if(w3)textC(ctx,w3.name,112,210,'bold 15px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.workLine,17,3),216,56,21,'14px sans-serif',C_HI);
  tkText(ctx,tkWrap(d.stepsLine,18,3),216,128,19,'13px sans-serif',C_MD);
  tkText(ctx,tkWrap(d.lastLine,18,2),216,190,18,'12px sans-serif',C_DIM);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
