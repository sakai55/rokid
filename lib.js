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

var BBQ_NAMES=['羊肉串','鸡翅','玉米','茄子','五花肉','秋刀鱼'];
var BBQ_X=[46,118,190,262,334,406];
function bbqFood(ctx,i,x,y,s,c,hot,tilt){ var w=hot?2.8:2.1,k,j;
 ctx.save(); ctx.translate(x,y); ctx.rotate(tilt||0); ctx.scale(s,s);
 line(ctx,0,-48,0,54,2.4,C_MD); ring(ctx,0,56,4,2,C_MD);
 if(i===0){ var cy=[-32,-13,6,25];
   for(k=0;k<4;k++){ ctx.fillStyle=k%2?C_FILL:C_FILL2;
     rr(ctx,-14,cy[k]-8,28,16,4); ctx.fill();
     ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-14,cy[k]-8,28,16,4); ctx.stroke();
     disc(ctx,-5,cy[k]-2,2.4,C_HI); disc(ctx,6,cy[k]+3,2,C_MD);
     poly(ctx,[[14,cy[k]-5],[20,cy[k]],[14,cy[k]+5]],1.8,C_HI,true); } }
 else if(i===1){ ctx.beginPath(); ctx.ellipse(-3,-12,14,27,0.32,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(7,8,10,19,0.5,0,Math.PI*2);
   ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=c; ctx.stroke();
   arc(ctx,-6,-18,9,0.4,2.6,1.8,C_MD); arc(ctx,2,2,8,0.6,2.9,1.8,C_MD);
   line(ctx,10,24,17,40,3.4,C_HI); disc(ctx,15,43,4,C_HI); disc(ctx,21,41,4,C_HI);
   for(k=0;k<4;k++)disc(ctx,-9+k*6,-26+k*11,1.7,C_HI); }
 else if(i===2){ ctx.fillStyle=C_FILL2; rr(ctx,-13,-40,26,74,12); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-13,-40,26,74,12); ctx.stroke();
   for(k=0;k<8;k++)for(j=0;j<4;j++)
     disc(ctx,-8+j*5.4,-32+k*8.4,1.8,(k+j)%2?C_HI:C_MD);
   poly(ctx,[[-12,32],[-24,48],[-6,40]],2,C_MD,true);
   poly(ctx,[[12,32],[24,48],[6,40]],2,C_MD,true);
   line(ctx,0,-40,0,-48,3,C_HI); }
 else if(i===3){ ctx.beginPath(); ctx.ellipse(0,4,16,38,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(0,6,10,31,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=C_MD; ctx.lineWidth=1.8; ctx.stroke();
   for(k=0;k<7;k++)disc(ctx,-4+(k%3)*4,-16+k*8,1.7,C_HI);
   poly(ctx,[[-13,-28],[0,-40],[13,-28],[6,-22],[-6,-22]],2.2,C_HI,true);
   line(ctx,0,-38,3,-48,3.4,C_HI);
   line(ctx,-8,-6,8,-2,1.6,C_DIM); line(ctx,-8,14,8,18,1.6,C_DIM); }
 else if(i===4){ var sy=[-27,0,27];
   for(k=0;k<3;k++){ ctx.fillStyle=k%2?C_FILL:C_FILL2;
     rr(ctx,-20,sy[k]-9,40,18,7); ctx.fill();
     ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-20,sy[k]-9,40,18,7); ctx.stroke();
     wave(ctx,sy[k]-3,-17,17,C_HI,2.2,3); wave(ctx,sy[k]+4,-17,17,C_MD,1.8,3); }
   for(k=0;k<5;k++)disc(ctx,-14+k*7,-27+(k%2)*27,1.6,C_HI); }
 else { ctx.beginPath(); ctx.ellipse(0,-4,11,38,0,0,Math.PI*2);
   ctx.fillStyle=C_FILL2; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   poly(ctx,[[-3,30],[-15,48],[-4,44],[0,50],[4,44],[15,48],[3,30]],2.2,c,true);
   disc(ctx,-4,-32,2.6,C_HI); ring(ctx,-4,-32,4.6,1.6,C_MD);
   arc(ctx,0,-24,8,0.25,Math.PI-0.25,1.8,C_MD);
   poly(ctx,[[10,-6],[20,4],[10,10]],1.9,C_MD,true);
   for(k=0;k<4;k++)line(ctx,-8,-14+k*13,8,-8+k*13,2,C_MD);
   line(ctx,0,-20,0,28,1.5,C_DIM); }
 ctx.restore(); }
function bbqGrill(ctx,x,y,w,h){ var k,j;
 ctx.fillStyle=C_FILL; ctx.fillRect(x,y,w,h);
 ctx.strokeStyle=C_MD; ctx.lineWidth=3; ctx.strokeRect(x,y,w,h);
 ctx.strokeStyle=C_DIM; ctx.lineWidth=1.6; ctx.strokeRect(x+7,y+7,w-14,h-14);
 for(k=0;k<26;k++)for(j=0;j<7;j++){ var cx=x+18+k*(w-36)/25+((j%2)*7-3);
   var cy=y+16+j*(h-32)/6+((k*7+j*3)%5-2);
   disc(ctx,cx,cy,2.6,(k+j)%4?C_DIM:C_HI); }
 for(k=1;k<12;k++)line(ctx,x+k*w/12,y+4,x+k*w/12,y+h-4,1.1,C_FAINT);
 for(k=1;k<6;k++)line(ctx,x+4,y+k*h/6,x+w-4,y+k*h/6,1.1,C_FAINT);
 arc(ctx,x-2,y+h/2,13,Math.PI*0.55,Math.PI*1.45,3,C_MD);
 arc(ctx,x+w+2,y+h/2,13,-Math.PI*0.45,Math.PI*0.45,3,C_MD);
 for(k=0;k<9;k++){ var fx=x+26+k*(w-52)/8;
   poly(ctx,[[fx-7,y+h-6],[fx-2,y+h-20],[fx+3,y+h-12],[fx+7,y+h-24],[fx+9,y+h-6]],1.7,C_MD); } }
function bbqWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='watch'){ bbqGrill(ctx,26,128,206,74);
   ring(ctx,128,104,72,1.8,'rgba(125,255,158,0.5)'); ring(ctx,128,104,61,1.2,C_FAINT);
   bbqFood(ctx,sel,122,100,1.32,C_HI,true,-0.22);
   line(ctx,140,58,232,26,4.4,C_HI); line(ctx,128,66,214,20,4.4,C_MD);
   disc(ctx,136,62,4,C_HI); ring(ctx,238,24,7,2.4,C_MD);
   steam(ctx,66,118,34,C_MD,2.3); steam(ctx,196,114,38,C_MD,2.3);
   for(i=0;i<4;i++)disc(ctx,108+i*10,168+i*4,2.2,C_HI);
   textC(ctx,BBQ_NAMES[sel],128,220,'bold 14px sans-serif',C_HI);
   var bl=bbqWrap(big,9),dl=bbqWrap(detail,12);
   for(i=0;i<bl.length;i++)textC(ctx,bl[i],344,52+i*27,'bold 20px sans-serif',C_HI);
   line(ctx,278,62+bl.length*27,410,62+bl.length*27,2,C_DIM);
   disc(ctx,344,62+bl.length*27,3,C_HI);
   for(i=0;i<dl.length;i++)textC(ctx,dl[i],344,90+bl.length*27+i*21,'13px sans-serif',C_MD);
 } else { steam(ctx,70,60,26,C_DIM,2.1); steam(ctx,382,60,26,C_DIM,2.1);
   steam(ctx,150,58,20,C_FAINT,1.8); steam(ctx,302,58,20,C_FAINT,1.8);
   bbqGrill(ctx,18,66,416,128);
   var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ beam(ctx,226,44,BBQ_X[sel],84); disc(ctx,BBQ_X[sel],84,4,C_HI);
     ring(ctx,BBQ_X[sel],116,41,2,'rgba(125,255,158,0.6)');
     line(ctx,BBQ_X[sel]+10,80,BBQ_X[sel]+66,50,4,C_HI);
     line(ctx,BBQ_X[sel]-2,76,BBQ_X[sel]+50,42,4,C_MD); disc(ctx,BBQ_X[sel]+5,78,3.6,C_HI); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,BBQ_X[i],128,38,1.8,'rgba(125,255,158,0.55)');
     bbqFood(ctx,i,BBQ_X[i],hot&&kind!=='record'?116:128,hot?0.94:0.82,
       hot?C_HI:C_DIM,hot,hot&&kind!=='record'?-0.16:0);
     if(kind==='record')disc(ctx,BBQ_X[i],204,3.4,i<n?C_HI:C_FAINT);
     var nw=textW(BBQ_NAMES[i],12)+14; ctx.fillStyle='#000000';
     ctx.fillRect(BBQ_X[i]-nw/2,208,nw,17);
     textC(ctx,BBQ_NAMES[i],BBQ_X[i],221,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   if(big){ var bs=big.length>15?14:17,bw=Math.min(440,textW(big,bs)+26);
     ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2,5,bw,29);
     textC(ctx,big,226,27,'bold '+bs+'px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,37,dw,20);
     textC(ctx,detail,226,51,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
