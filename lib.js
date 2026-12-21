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

var NAMES=['雪合戦数え','雪だるま積み','雪うさぎ数え','こたつクイズ','凧方向当て','雪かき数え','温泉湯気当て','みかん数え','鏡餅積み順','雪道歩数','氷割りリズム','手袋色当て','雪結晶当て','冬料理当て','スキー方向当て','スノーボード数え','暖房温度当て','雪像順番','冬歌ステップ','雪だるま色当て'];
function glyph(ctx,i,x,y,c){ var w=2.2,k;
 if(i===0){ ring(ctx,x-8,y+7,7,w,c); ring(ctx,x+7,y+8,6,w,c); ring(ctx,x,y-3,6.4,w,c);
   arc(ctx,x+2,y-6,16,Math.PI*1.15,Math.PI*1.85,1.6,c); disc(ctx,x-13,y-13,2,c); disc(ctx,x+15,y-12,2,c); }
 else if(i===1){ ring(ctx,x,y+9,9,w,c); ring(ctx,x,y-4,6.6,w,c); ring(ctx,x,y-14,4.6,w,c);
   line(ctx,x-6,y-17,x+6,y-17,2.6,c); poly(ctx,[[x-4,y-17],[x-4,y-23],[x+4,y-23],[x+4,y-17]],w,c,true);
   disc(ctx,x,y-4,1.6,c); disc(ctx,x,y+6,1.6,c); line(ctx,x-6,y-6,x-13,y-12,1.8,c); line(ctx,x+6,y-6,x+13,y-12,1.8,c); }
 else if(i===2){ ctx.beginPath(); ctx.ellipse(x,y+7,12,8,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,x+9,y-2,6,w,c);
   ctx.beginPath(); ctx.ellipse(x+5,y-14,3,9,-0.25,0,Math.PI*2); ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x+13,y-14,3,9,0.25,0,Math.PI*2); ctx.stroke();
   disc(ctx,x+11,y-3,1.7,c); ctx.beginPath(); ctx.ellipse(x-2,y+2,5,2.6,-0.5,0,Math.PI*2); ctx.stroke(); }
 else if(i===3){ line(ctx,x-17,y-6,x+17,y-6,3,c);
   poly(ctx,[[x-15,y-6],[x+15,y-6],[x+18,y+13],[x-18,y+13]],w,c);
   line(ctx,x-16,y+4,x+16,y+4,1.5,c); ring(ctx,x,y-11,5,w,c);
   line(ctx,x,y-16,x+3,y-20,1.8,c); steam(ctx,x-10,y-12,10,c,1.6); }
 else if(i===4){ poly(ctx,[[x,y-17],[x+12,y-4],[x,y+9],[x-12,y-4]],w,c,true);
   line(ctx,x,y-17,x,y+9,1.5,c); line(ctx,x-12,y-4,x+12,y-4,1.5,c);
   poly(ctx,[[x,y+9],[x-4,y+15],[x+3,y+18],[x-2,y+23]],1.8,c);
   disc(ctx,x-4,y+15,1.8,c); disc(ctx,x+3,y+18,1.8,c); }
 else if(i===5){ line(ctx,x+12,y-16,x-4,y+4,3,c); line(ctx,x+8,y-19,x+16,y-13,3,c);
   poly(ctx,[[x-4,y+4],[x-15,y+8],[x-12,y+16],[x+1,y+13]],w,c,true);
   arc(ctx,x-8,y+16,10,Math.PI,0,1.8,c); disc(ctx,x-14,y+2,1.8,c); disc(ctx,x-6,y-2,1.8,c); }
 else if(i===6){ arc(ctx,x-13,y+12,8,Math.PI,0,w,c); arc(ctx,x+2,y+13,10,Math.PI,0,w,c); arc(ctx,x+14,y+12,7,Math.PI,0,w,c);
   wave(ctx,x-16,y+13,x+16,c,1.8,2);
   steam(ctx,x-8,y-2,16,c,2); steam(ctx,x+6,y-4,18,c,2); }
 else if(i===7){ ring(ctx,x-7,y+7,8,w,c); ring(ctx,x+8,y+8,7.4,w,c); ring(ctx,x,y-5,8,w,c);
   line(ctx,x,y-13,x+2,y-17,2,c);
   ctx.beginPath(); ctx.ellipse(x+8,y-16,6,2.8,-0.5,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
   disc(ctx,x-7,y+7,1.6,c); disc(ctx,x+8,y+8,1.6,c); }
 else if(i===8){ line(ctx,x-15,y+14,x+15,y+14,3,c); line(ctx,x-9,y+14,x-9,y+8,2.4,c); line(ctx,x+9,y+14,x+9,y+8,2.4,c);
   ctx.beginPath(); ctx.ellipse(x,y+4,14,7,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,y-6,10,6,0,0,Math.PI*2); ctx.stroke();
   ring(ctx,x,y-14,4.6,w,c); line(ctx,x,y-18,x+3,y-22,1.8,c); }
 else if(i===9){ for(k=0;k<3;k++){ var fx=x-10+k*10,fy=y+10-k*9;
     ctx.beginPath(); ctx.ellipse(fx,fy,4.4,7,k%2?0.3:-0.3,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
     disc(ctx,fx-3,fy-8,1.5,c); disc(ctx,fx,fy-9,1.5,c); disc(ctx,fx+3,fy-8,1.5,c); } }
 else if(i===10){ poly(ctx,[[x-16,y-6],[x-5,y-14],[x+9,y-12],[x+17,y-2],[x+11,y+11],[x-4,y+14],[x-15,y+7]],w,c,true);
   poly(ctx,[[x,y-2],[x-8,y-10],[x-14,y-5]],1.7,c); poly(ctx,[[x,y-2],[x+8,y-11],[x+15,y-2]],1.7,c);
   poly(ctx,[[x,y-2],[x+6,y+9],[x-3,y+12]],1.7,c); disc(ctx,x,y-2,2,c); }
 else if(i===11){ arc(ctx,x-2,y-4,10,Math.PI,0,w,c);
   poly(ctx,[[x-12,y-4],[x-12,y+8],[x+8,y+8],[x+8,y-4]],w,c);
   arc(ctx,x+10,y+2,6,-Math.PI*0.6,Math.PI*0.5,w,c);
   line(ctx,x-13,y+12,x+9,y+12,3.2,c); line(ctx,x-8,y-9,x+4,y-9,1.5,c); disc(ctx,x-2,y+1,2.4,c); }
 else if(i===12){ for(k=0;k<6;k++){ var a=k*Math.PI/3;
     line(ctx,x,y,x+Math.cos(a)*15,y+Math.sin(a)*15,2.2,c);
     line(ctx,x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a+0.6)*13,y+Math.sin(a+0.6)*13,1.7,c);
     line(ctx,x+Math.cos(a)*9,y+Math.sin(a)*9,x+Math.cos(a-0.6)*13,y+Math.sin(a-0.6)*13,1.7,c); }
   ring(ctx,x,y,3.4,1.8,c); }
 else if(i===13){ arc(ctx,x,y+2,15,0,Math.PI,w,c); line(ctx,x-15,y+2,x+15,y+2,w,c);
   arc(ctx,x-17,y+4,4,Math.PI*0.5,Math.PI*1.5,2,c); arc(ctx,x+17,y+4,4,-Math.PI*0.5,Math.PI*0.5,2,c);
   arc(ctx,x,y,12,Math.PI,0,1.9,c); disc(ctx,x,y-13,2.6,c);
   disc(ctx,x-7,y-3,2,c); disc(ctx,x+7,y-3,2,c); steam(ctx,x-8,y-14,10,c,1.6); steam(ctx,x+8,y-14,10,c,1.6); }
 else if(i===14){ line(ctx,x-17,y+13,x+15,y-9,2,c);
   line(ctx,x-13,y+15,x+13,y-5,2.6,c); line(ctx,x-8,y+17,x+16,y-1,2.6,c);
   arc(ctx,x+15,y-6,4,-Math.PI*0.5,Math.PI*0.4,2,c);
   line(ctx,x-2,y+2,x-6,y-12,2,c); line(ctx,x+6,y-2,x+3,y-15,2,c);
   ring(ctx,x+1,y-13,4,2,c); }
 else if(i===15){ arc(ctx,x,y+12,17,Math.PI*1.08,Math.PI*1.92,3,c);
   line(ctx,x-16,y+7,x+16,y+7,2.4,c);
   poly(ctx,[[x-9,y+7],[x-9,y-2],[x-3,y-2],[x-3,y+7]],w,c,true);
   poly(ctx,[[x+4,y+7],[x+4,y-2],[x+10,y-2],[x+10,y+7]],w,c,true);
   line(ctx,x-6,y-2,x-8,y-12,2.2,c); line(ctx,x+7,y-2,x+10,y-12,2.2,c); ring(ctx,x+1,y-15,4.4,2,c); }
 else if(i===16){ poly(ctx,[[x-12,y-12],[x+12,y-12],[x+12,y+13],[x-12,y+13]],w,c,true);
   for(k=0;k<3;k++)line(ctx,x-7+k*7,y-7,x-7+k*7,y+8,2.4,c);
   disc(ctx,x,y+11,1.8,c);
   steam(ctx,x-7,y-16,9,c,1.7); steam(ctx,x+7,y-16,9,c,1.7); }
 else if(i===17){ poly(ctx,[[x-13,y+14],[x+13,y+14],[x+9,y+7],[x-9,y+7]],w,c,true);
   ring(ctx,x,y-9,7,w,c); disc(ctx,x-2.6,y-10,1.6,c); disc(ctx,x+2.6,y-10,1.6,c);
   poly(ctx,[[x-2,y-6],[x+2,y-6],[x,y-3]],1.7,c,true);
   arc(ctx,x,y+7,9,Math.PI,0,w,c); arc(ctx,x-10,y+2,5,Math.PI*0.6,Math.PI*1.7,1.8,c); arc(ctx,x+10,y+2,5,Math.PI*1.3,Math.PI*0.4,1.8,c); }
 else if(i===18){ line(ctx,x-6,y+8,x-6,y-12,2.4,c); line(ctx,x+9,y+4,x+9,y-15,2.4,c);
   line(ctx,x-6,y-12,x+9,y-15,3,c);
   ctx.beginPath(); ctx.ellipse(x-9,y+10,4.6,3.4,-0.4,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x+6,y+6,4.6,3.4,-0.4,0,Math.PI*2); ctx.stroke();
   arc(ctx,x-15,y-8,5,Math.PI*1.2,Math.PI*1.9,1.7,c); arc(ctx,x+16,y-10,5,Math.PI*1.1,Math.PI*1.8,1.7,c); }
 else { ring(ctx,x,y+8,9,w,c); ring(ctx,x,y-6,6.4,w,c);
   line(ctx,x-6,y-9,x+6,y-9,3,c); line(ctx,x+4,y-9,x+8,y+1,3,c);
   disc(ctx,x,y+5,1.7,c); disc(ctx,x,y+11,1.7,c);
   disc(ctx,x-14,y-12,2.6,c); ring(ctx,x+14,y-12,2.8,1.8,c); disc(ctx,x-15,y+3,2.2,c); ring(ctx,x+15,y+4,2.4,1.8,c); } }
function pos(i){ var row=Math.floor(i/7),col=i%7;
 if(row===1)col=6-col;
 if(row===2)col=i-14;
 return [46+col*60,74+row*52]; }
function field(ctx,dim){ var i;
 disc(ctx,404,40,13,C_DIM); ring(ctx,404,40,19,1.4,C_FAINT);
 arc(ctx,64,196,52,Math.PI,0,2.4,dim?C_FAINT:C_DIM);
 arc(ctx,64,196,36,Math.PI,0,1.8,dim?C_FAINT:C_DIM);
 arc(ctx,64,162,11,Math.PI,0,2,dim?C_FAINT:C_MD);
 line(ctx,53,162,75,162,2,dim?C_FAINT:C_MD);
 ring(ctx,398,178,10,2,dim?C_FAINT:C_DIM); ring(ctx,398,158,7.4,2,dim?C_FAINT:C_DIM); ring(ctx,398,144,5,2,dim?C_FAINT:C_DIM);
 line(ctx,392,140,404,140,2.4,dim?C_FAINT:C_DIM);
 for(i=0;i<3;i++){ var tx=130+i*96;
   poly(ctx,[[tx,44],[tx-11,62],[tx+11,62]],1.8,C_FAINT,true);
   poly(ctx,[[tx,32],[tx-8,48],[tx+8,48]],1.8,C_FAINT,true); }
 for(i=0;i<26;i++){ var sx=(i*67)%440+8,sy=(i*41)%180+34; disc(ctx,sx,sy,1.3,'rgba(125,255,158,0.5)'); }
 for(i=0;i<5;i++)arc(ctx,40+i*96,222,52,Math.PI,0,1.8,C_FAINT);
 ctx.save(); ctx.setLineDash([3,6]); ctx.strokeStyle=C_FAINT; ctx.lineWidth=2; ctx.beginPath();
 for(i=0;i<20;i++){ var p=pos(i); if(i===0)ctx.moveTo(p[0],p[1]+20); else ctx.lineTo(p[0],p[1]+20); }
 ctx.stroke(); ctx.restore(); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind!=='index'){ var num=parseInt(kind.slice(1),10)||1,sel=Math.min(19,Math.max(0,num-1));
   field(ctx,true);
   for(i=0;i<20;i++){ var p=pos(i); if(i!==sel)glyph(ctx,i,p[0],p[1]+6,C_FAINT); }
   ctx.fillStyle='rgba(0,0,0,0.72)'; ctx.fillRect(126,34,200,168);
   ring(ctx,226,116,62,1.6,'rgba(125,255,158,0.5)');
   ctx.save(); ctx.translate(226,116); ctx.scale(2.5,2.5); ctx.translate(-226,-116);
   glyph(ctx,sel,226,116,C_HI); ctx.restore();
   textC(ctx,NAMES[sel],226,196,'bold 15px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),226,218,'11px sans-serif',C_MD);
 } else { var hot=page._idx||0;
   field(ctx,false);
   for(i=0;i<20;i++){ var q=pos(i),isHot=i===hot;
     if(isHot){ ring(ctx,q[0],q[1],27,1.6,'rgba(125,255,158,0.6)');
       ctx.save(); ctx.translate(q[0],q[1]); ctx.scale(1.45,1.45); ctx.translate(-q[0],-q[1]);
       glyph(ctx,i,q[0],q[1],C_HI); ctx.restore();
       textC(ctx,NAMES[i],q[0],q[1]+38,'bold 11px sans-serif',C_HI); }
     else glyph(ctx,i,q[0],q[1],C_DIM); }
   textC(ctx,String(page.data.big||''),226,28,'bold 18px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
