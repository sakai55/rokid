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

var TKB_NAMES=['衣類','食品','日用品','書籍','家電小物','贈り物'];
var TKB_X=[44,118,192,266,340,414];
function tkbParcel(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ ctx.fillStyle=C_FILL2; rr(ctx,-23,-19,46,38,2); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-23,-19,46,38,2); ctx.stroke();
   line(ctx,-23,-19,0,-9,1.8,C_DIM); line(ctx,23,-19,0,-9,1.8,C_DIM);
   arc(ctx,0,-8,3.4,Math.PI,0,1.8,C_HI); line(ctx,0,-5,0,-1,1.8,C_HI);
   poly(ctx,[[0,-1],[-13,7],[-9,14],[9,14],[13,7]],2,C_HI);
   line(ctx,-9,14,-9,8,1.6,C_MD); line(ctx,9,14,9,8,1.6,C_MD); }
 else if(i===1){ ctx.fillStyle=C_FILL2; rr(ctx,-24,-12,48,31,3); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-24,-12,48,31,3); ctx.stroke();
   ctx.fillStyle=C_FILL; rr(ctx,-26,-21,52,11,3); ctx.fill();
   ctx.strokeStyle=c; rr(ctx,-26,-21,52,11,3); ctx.stroke();
   line(ctx,-8,-21,-8,-12,2,C_MD); line(ctx,8,-21,8,-12,2,C_MD);
   for(k=0;k<3;k++){ var a=k*Math.PI/3;
     line(ctx,-Math.cos(a)*8,4-Math.sin(a)*8,Math.cos(a)*8,4+Math.sin(a)*8,2.2,C_HI); }
   ring(ctx,0,4,3,1.8,C_HI);
   line(ctx,-18,15,-10,15,1.8,C_DIM); line(ctx,10,15,18,15,1.8,C_DIM); }
 else if(i===2){ poly(ctx,[[-17,-6],[17,-6],[21,20],[-21,20]],w,c,true);
   fillPoly(ctx,[[-16,-5],[16,-5],[20,19],[-20,19]],C_FILL2);
   arc(ctx,-8,-6,6,Math.PI,0,2.4,c); arc(ctx,8,-6,6,Math.PI,0,2.4,c);
   poly(ctx,[[-5,-6],[-5,-19],[3,-19],[3,-6]],2,C_HI,true);
   line(ctx,-6,-23,4,-23,3.4,C_HI);
   ring(ctx,9,6,6,2,C_MD); disc(ctx,9,6,2,C_HI);
   line(ctx,-14,13,0,13,1.8,C_DIM); }
 else if(i===3){ var bw=[-20,-7,6],bh=[30,36,27];
   for(k=0;k<3;k++){ ctx.fillStyle=k%2?C_FILL:C_FILL2;
     rr(ctx,bw[k],19-bh[k],12,bh[k],1); ctx.fill();
     ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,bw[k],19-bh[k],12,bh[k],1); ctx.stroke();
     line(ctx,bw[k]+2,24-bh[k],bw[k]+10,24-bh[k],1.7,C_MD);
     line(ctx,bw[k]+6,19-bh[k],bw[k]+6,19,1.3,C_DIM); }
   line(ctx,-22,-2,20,-2,2.4,C_HI); line(ctx,-22,10,20,10,2.4,C_HI);
   disc(ctx,-1,-2,2.6,C_HI); }
 else if(i===4){ ctx.fillStyle=C_FILL2; rr(ctx,-22,-19,44,38,2); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-22,-19,44,38,2); ctx.stroke();
   line(ctx,-22,-8,22,-8,1.8,C_DIM); line(ctx,0,-19,0,-8,1.8,C_DIM);
   ring(ctx,-6,5,10,2.2,C_HI); disc(ctx,-6,5,2.6,C_HI);
   for(k=0;k<3;k++){ var a2=k*Math.PI*2/3;
     arc(ctx,-6+Math.cos(a2)*5,5+Math.sin(a2)*5,4,a2,a2+2.4,2,C_MD); }
   poly(ctx,[[12,2],[20,2],[20,10],[12,10]],2,C_HI,true);
   line(ctx,14,2,14,-4,2.2,C_HI); line(ctx,18,2,18,-4,2.2,C_HI);
   poly(ctx,[[16,10],[22,16],[15,18]],1.8,C_MD); }
 else { ctx.fillStyle=C_FILL2; rr(ctx,-21,-8,42,28,2); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-21,-8,42,28,2); ctx.stroke();
   ctx.fillStyle=C_FILL; rr(ctx,-24,-17,48,10,2); ctx.fill();
   ctx.strokeStyle=c; rr(ctx,-24,-17,48,10,2); ctx.stroke();
   line(ctx,0,-17,0,20,3.4,C_HI); line(ctx,-21,6,21,6,2,C_MD);
   arc(ctx,-8,-21,7,Math.PI*0.85,Math.PI*2.15,2.4,C_HI);
   arc(ctx,8,-21,7,Math.PI*0.85,Math.PI*2.15,2.4,C_HI);
   disc(ctx,0,-19,3,C_HI); }
 ctx.restore(); }
function tkbTruck(ctx){ var k;
 ctx.fillStyle=C_FILL; ctx.fillRect(18,56,252,108);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=2.6; ctx.strokeRect(18,56,252,108);
 for(k=0;k<6;k++)line(ctx,52+k*38,56,52+k*38,164,1.2,C_FAINT);
 line(ctx,18,74,270,74,1.8,C_FAINT);
 textC(ctx,'宅配',144,68,'bold 13px sans-serif',C_MD);
 poly(ctx,[[270,164],[270,92],[306,92],[338,124],[338,164]],2.6,C_DIM,true);
 poly(ctx,[[278,100],[302,100],[326,124],[278,124]],2,C_DIM,true);
 line(ctx,278,132,330,132,1.8,C_FAINT); disc(ctx,322,142,3,C_MD);
 line(ctx,10,196,446,196,3,C_MD);
 for(k=0;k<8;k++)line(ctx,26+k*54,206,52+k*54,206,2.4,C_FAINT);
 ring(ctx,70,182,17,3,C_MD); ring(ctx,70,182,7,2,C_DIM); disc(ctx,70,182,2.6,C_HI);
 ring(ctx,222,182,17,3,C_MD); ring(ctx,222,182,7,2,C_DIM); disc(ctx,222,182,2.6,C_HI);
 ring(ctx,310,182,17,3,C_MD); ring(ctx,310,182,7,2,C_DIM); disc(ctx,310,182,2.6,C_HI);
 poly(ctx,[[386,196],[386,66],[434,66],[434,196]],2.6,C_DIM);
 poly(ctx,[[380,66],[410,48],[440,66]],2.6,C_MD);
 poly(ctx,[[398,196],[398,92],[422,92],[422,196]],2.2,C_MD,true);
 ring(ctx,410,108,7,1.8,C_DIM); disc(ctx,416,146,2.6,C_HI);
 ctx.fillStyle=C_FILL2; rr(ctx,360,160,34,34,2); ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; rr(ctx,360,160,34,34,2); ctx.stroke();
 line(ctx,360,172,394,172,1.8,C_DIM); disc(ctx,386,166,2.4,C_HI);
 textC(ctx,'宅配BOX',377,188,'bold 9px sans-serif',C_MD); }
function tkbWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='check'){ tkbTruck(ctx);
   ctx.fillStyle='rgba(0,0,0,0.68)'; ctx.fillRect(16,30,216,190);
   ring(ctx,124,122,80,1.8,'rgba(125,255,158,0.55)'); ring(ctx,124,122,68,1.2,C_FAINT);
   tkbParcel(ctx,sel,124,120,2.5,C_HI,true);
   textC(ctx,TKB_NAMES[sel],124,218,'bold 14px sans-serif',C_HI);
   beam(ctx,318,96,208,104); disc(ctx,208,104,4,C_HI);
   ring(ctx,408,52,24,2.6,C_MD); disc(ctx,408,52,3,C_HI);
   line(ctx,408,52,408,36,2.6,C_HI); line(ctx,408,52,420,58,2.6,C_HI);
   for(i=0;i<4;i++){ var a=i*Math.PI/2;
     line(ctx,408+Math.cos(a)*18,52+Math.sin(a)*18,408+Math.cos(a)*21,52+Math.sin(a)*21,2,C_DIM); }
   var bl=tkbWrap(big,8),dl=tkbWrap(detail,11);
   for(i=0;i<bl.length;i++)textC(ctx,bl[i],332,66+i*26,'bold 19px sans-serif',C_HI);
   line(ctx,272,76+bl.length*26,392,76+bl.length*26,2,C_DIM);
   disc(ctx,332,76+bl.length*26,3,C_HI);
   for(i=0;i<dl.length;i++)textC(ctx,dl[i],332,102+bl.length*26+i*20,'13px sans-serif',C_MD);
 } else { tkbTruck(ctx);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ ring(ctx,TKB_X[sel],142,37,2,'rgba(125,255,158,0.6)');
     beam(ctx,226,42,TKB_X[sel],102); disc(ctx,TKB_X[sel],102,4,C_HI); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,TKB_X[i],142,34,1.8,'rgba(125,255,158,0.55)');
     tkbParcel(ctx,i,TKB_X[i],hot?138:144,hot?0.98:0.85,hot?C_HI:C_DIM,hot);
     if(kind==='record')disc(ctx,TKB_X[i],196,3.4,i<n?C_HI:C_FAINT);
     textC(ctx,TKB_NAMES[i],TKB_X[i],220,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   if(big){ var bw=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,6,bw,28);
     textC(ctx,big,226,27,'bold 17px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,38,dw,20);
     textC(ctx,detail,226,52,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
