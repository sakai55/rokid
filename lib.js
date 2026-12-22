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

var tsTitles=['坊っちゃん','吾輩は猫である','銀河鉄道の夜','人間失格',
 'こころ','雪国','羅生門','蜘蛛の糸'];
var tsDue=['11月2日','11月2日','11月5日','11月5日',
 '11月9日','11月9日','11月12日','11月12日'];
var tsTag=['11/2','11/2','11/5','11/5','11/9','11/9','11/12','11/12'];
var tsX=[34,78,122,166,210,254,298,342];
var tsW=[36,40,38,34,38,36,40,34];
var tsH=[116,124,120,110,114,122,118,108];
function tsWrap(s,n,maxLines){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } }
 if(cur)out.push(cur); return out.slice(0,maxLines||4); }
function tsTitle(ctx,s,y,size){ s=String(s||''); if(!s)return;
 var w=textW(s,size)+26; ctx.fillStyle='#000000';
 ctx.fillRect(226-w/2,y-size-4,w,size+13);
 textC(ctx,s,226,y,'bold '+size+'px sans-serif',C_HI); }
function tsVert(ctx,s,x,y,size,color,step){ var k;
 for(k=0;k<s.length;k++)
  textC(ctx,s[k],x,y+k*step,'bold '+size+'px sans-serif',color); }
function tsMotif(ctx,i,x,y,c,s){ var k; ctx.save();
 ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ line(ctx,-9,-6,9,-6,2.4,c); line(ctx,-9,6,9,6,2.4,c);
  ring(ctx,0,0,5.4,2.2,c); disc(ctx,0,0,2,c); }
 else if(i===1){ poly(ctx,[[-8,-4],[-9,-12],[-2,-7]],2,c,true);
  poly(ctx,[[8,-4],[9,-12],[2,-7]],2,c,true);
  ring(ctx,0,0,8,2.2,c);
  disc(ctx,-3,-1,1.5,c); disc(ctx,3,-1,1.5,c);
  line(ctx,-11,3,-5,2,1.6,c); line(ctx,11,3,5,2,1.6,c);
  arc(ctx,0,3,3.4,Math.PI*0.15,Math.PI*0.85,1.8,c); }
 else if(i===2){ disc(ctx,-7,-7,2.2,c); disc(ctx,4,-10,1.8,c);
  disc(ctx,8,-3,2,c); disc(ctx,-2,-2,1.6,c);
  line(ctx,-11,9,11,3,2.2,c); line(ctx,-11,13,11,7,2.2,c);
  for(k=0;k<4;k++)line(ctx,-8+k*6,11-k*1.6,-6+k*6,6-k*1.6,1.7,c); }
 else if(i===3){ poly(ctx,[[-10,-9],[10,-3],[10,3],[-10,-3]],2.1,c,true);
  fillPoly(ctx,[[-9,-8],[9,-2],[9,2],[-9,-2]],C_FILL2);
  ring(ctx,0,9,4.6,2,c); disc(ctx,0,9,1.7,c); }
 else if(i===4){ arc(ctx,-4,-3,5,Math.PI*0.9,Math.PI*2.1,2.4,c);
  arc(ctx,4,-3,5,Math.PI*0.9,Math.PI*2.1,2.4,c);
  poly(ctx,[[-9,-2],[0,11],[9,-2]],2.4,c);
  disc(ctx,0,1,2,c); }
 else if(i===5){ for(k=0;k<3;k++){ var a=k*Math.PI/3;
   line(ctx,-Math.cos(a)*10,-Math.sin(a)*10,
     Math.cos(a)*10,Math.sin(a)*10,2.2,c); }
  ring(ctx,0,0,3.6,1.9,c); disc(ctx,0,0,1.6,c);
  disc(ctx,-8,-9,1.7,c); disc(ctx,9,8,1.7,c); }
 else if(i===6){ line(ctx,-11,-9,11,-9,3,c);
  line(ctx,-8,-4,8,-4,2.2,c);
  line(ctx,-7,-9,-7,11,2.8,c); line(ctx,7,-9,7,11,2.8,c);
  line(ctx,0,-4,0,4,2.2,c); disc(ctx,0,-12,2.2,c); }
 else { line(ctx,0,-14,0,-4,1.9,c);
  disc(ctx,0,1,4.6,c); disc(ctx,0,-4,2.8,c);
  for(k=0;k<3;k++){ var ly=-1+k*4;
   line(ctx,-3,ly,-11,ly-4,1.9,c); line(ctx,3,ly,11,ly-4,1.9,c);
   line(ctx,-11,ly-4,-13,ly+2,1.7,c); line(ctx,11,ly-4,13,ly+2,1.7,c); } }
 ctx.restore(); }
function tsSpine(ctx,i,x,base,c,hot){ var w=tsW[i],h=tsH[i],top=base-h,k;
 ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fillRect(x-w/2,top,w,h);
 poly(ctx,[[x-w/2,top],[x+w/2,top],[x+w/2,base],[x-w/2,base]],
   hot?2.9:2.1,c,true);
 poly(ctx,[[x-w/2+4,top+4],[x+w/2-4,top+4],[x+w/2-4,base-4],
   [x-w/2+4,base-4]],1.2,C_FAINT,true);
 line(ctx,x-w/2,top+9,x+w/2,top+9,2.2,c);
 line(ctx,x-w/2,base-27,x+w/2,base-27,1.8,C_DIM);
 for(k=0;k<3;k++)disc(ctx,x-w/2+7+k*(w-14)/2,top+5,1.5,C_MD);
 tsVert(ctx,tsTitles[i],x,top+24,11,hot?C_HI:C_MD,11.5);
 tsMotif(ctx,i,x,base-14,c,0.82);
 // due-date tag hanging from the spine foot
 line(ctx,x,base,x,base+4,1.8,c);
 ctx.fillStyle='#000000'; rr(ctx,x-19,base+4,38,16,4); ctx.fill();
 ctx.strokeStyle=c; ctx.lineWidth=hot?2.4:1.8;
 rr(ctx,x-19,base+4,38,16,4); ctx.stroke();
 disc(ctx,x,base+7,1.8,C_HI);
 textC(ctx,tsTag[i],x,base+17,'bold 10px sans-serif',hot?C_HI:C_MD); }
function tsBack(ctx){ var i,k;
 // tall shelf wall behind: uprights, boards, rows of small spines
 for(i=0;i<5;i++)line(ctx,10+i*108,8,10+i*108,64,2.4,C_DIM);
 line(ctx,6,64,446,64,3,C_MD); line(ctx,6,34,446,34,2,C_DIM);
 for(i=0;i<26;i++){ var bx=16+i*16.6,bh=20+((i*7)%9);
  var by=i%2?64:34;
  poly(ctx,[[bx,by-bh],[bx+11,by-bh],[bx+11,by],[bx,by]],
    1.3,i%3?C_FAINT:C_DIM,true);
  line(ctx,bx,by-bh+5,bx+11,by-bh+5,1.1,C_FAINT); }
 // library sign, top left over the shelves
 ctx.fillStyle=C_FILL2; rr(ctx,8,5,92,29,5); ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; rr(ctx,8,5,92,29,5); ctx.stroke();
 textC(ctx,'図書館',54,27,'bold 17px sans-serif',C_HI);
 // wall clock, top right
 ring(ctx,424,20,13,2.2,C_MD); ring(ctx,424,20,10,1.2,C_FAINT);
 line(ctx,424,20,424,12,2.4,C_HI); line(ctx,424,20,430,24,2.4,C_HI);
 disc(ctx,424,20,2,C_HI);
 // pendant reading lamps over the cart
 var lx=[150,292];
 for(k=0;k<2;k++){ line(ctx,lx[k],0,lx[k],22,2,C_DIM);
  poly(ctx,[[lx[k]-15,38],[lx[k]+15,38],[lx[k]+6,22],[lx[k]-6,22]],
    2.2,C_MD,true);
  fillPoly(ctx,[[lx[k]-14,37],[lx[k]+14,37],[lx[k]+6,23],[lx[k]-6,23]],
    C_FILL2);
  disc(ctx,lx[k],40,3,C_HI);
  fillPoly(ctx,[[lx[k]-13,40],[lx[k]+13,40],[lx[k]+30,76],[lx[k]-30,76]],
    'rgba(125,255,158,0.07)'); }
 // floor line under the cart and the return post
 line(ctx,0,208,452,208,2.6,C_MD); line(ctx,0,215,452,215,1.4,C_DIM);
 for(i=0;i<12;i++)line(ctx,18+i*38,208,6+i*38,215,1.1,C_FAINT); }
function tsPost(ctx){ var k;
 // book-return post at the right end, a book sliding into the slot
 ctx.fillStyle=C_FILL; ctx.fillRect(374,94,72,108);
 poly(ctx,[[374,94],[446,94],[446,202],[374,202]],2.6,C_MD,true);
 line(ctx,370,92,450,92,4,C_MD);
 poly(ctx,[[384,108],[436,108],[436,120],[384,120]],2.4,C_HI,true);
 ctx.fillStyle='#000000'; ctx.fillRect(386,110,48,8);
 poly(ctx,[[392,110],[414,86],[428,92],[406,114]],2.2,C_HI,true);
 fillPoly(ctx,[[393,109],[414,87],[427,92],[406,113]],C_FILL2);
 line(ctx,398,104,420,92,1.7,C_MD);
 tsVert(ctx,'返却ポスト',410,142,13,C_MD,15);
 for(k=0;k<3;k++)line(ctx,382,132+k*22,392,132+k*22,1.6,C_DIM);
 for(k=0;k<3;k++)line(ctx,428,132+k*22,438,132+k*22,1.6,C_DIM);
 line(ctx,374,190,446,190,1.8,C_DIM);
 line(ctx,384,202,384,208,3,C_MD); line(ctx,436,202,436,208,3,C_MD);
 // reading lamp standing on the post, aimed at the cart
 line(ctx,382,92,382,66,2.6,C_MD);
 line(ctx,382,66,366,56,2.6,C_MD);
 poly(ctx,[[352,64],[368,48],[378,58],[362,72]],2.2,C_HI,true);
 fillPoly(ctx,[[354,63],[368,50],[376,58],[362,70]],C_FILL2);
 disc(ctx,362,64,3,C_HI); }
function tsCart(ctx){ var k;
 // return cart: shelf rail, lower rail, end handle, casters
 line(ctx,8,196,364,196,4,C_MD);
 line(ctx,8,202,364,202,1.6,C_DIM);
 for(k=0;k<9;k++)line(ctx,22+k*40,196,22+k*40,202,1.3,C_FAINT);
 line(ctx,14,196,14,214,2.6,C_MD); line(ctx,358,196,358,214,2.6,C_MD);
 line(ctx,14,214,358,214,2.4,C_DIM);
 arc(ctx,364,188,10,Math.PI*1.5,Math.PI*2.5,2.6,C_MD);
 ring(ctx,44,220,6,2.2,C_MD); disc(ctx,44,220,2,C_MD);
 ring(ctx,328,220,6,2.2,C_MD); disc(ctx,328,220,2,C_MD); }
function tsRow(ctx,sel,n){ var i;
 tsBack(ctx); tsPost(ctx);
 if(sel>=0)beam(ctx,tsX[sel],196-tsH[sel]-4,410,112);
 tsCart(ctx);
 for(i=0;i<8;i++){ var on=n>=0?(i<n):(i===sel);
  if(on&&n<0){ ctx.beginPath();
   ctx.ellipse(tsX[i],196-tsH[i]/2,tsW[i]/2+7,tsH[i]/2+7,0,0,Math.PI*2);
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.6; ctx.stroke();
   ctx.beginPath();
   ctx.ellipse(tsX[i],196-tsH[i]/2,tsW[i]/2+12,tsH[i]/2+12,0,0,Math.PI*2);
   ctx.strokeStyle=C_FAINT; ctx.lineWidth=1.3; ctx.stroke();
   disc(ctx,tsX[i],196-tsH[i]-13,4,C_HI); }
  tsSpine(ctx,i,tsX[i],196,on?C_HI:C_DIM,on);
  if(n>=0){ disc(ctx,tsX[i]+16,196-tsH[i]-2,4.6,i<n?C_HI:C_FAINT);
   if(i<n){ line(ctx,tsX[i]+13,196-tsH[i]-2,tsX[i]+16,196-tsH[i]+1,2,'#000000');
    line(ctx,tsX[i]+16,196-tsH[i]+1,tsX[i]+20,196-tsH[i]-6,2,'#000000'); } } } }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||''),detail=String(d.detail||'');
 var sel=Math.max(0,Math.min(7,page._idx||0));
 if(kind==='check'){
  tsBack(ctx); tsPost(ctx);
  ctx.fillStyle='#000000'; ctx.fillRect(198,0,254,228);
  ring(ctx,104,112,78,1.3,C_FAINT); ring(ctx,104,112,71,2.4,C_HI);
  // the chosen book large: cover, spine band, vertical title, motif
  ctx.fillStyle=C_FILL2; rr(ctx,56,32,96,158,5); ctx.fill();
  ctx.strokeStyle=C_HI; ctx.lineWidth=2.8; rr(ctx,56,32,96,158,5); ctx.stroke();
  line(ctx,72,32,72,190,2.4,C_MD); line(ctx,77,32,77,190,1.4,C_DIM);
  for(i=0;i<4;i++)disc(ctx,64,52+i*38,2.2,C_MD);
  poly(ctx,[[84,42],[144,42],[144,180],[84,180]],1.4,C_FAINT,true);
  var tlen=tsTitles[sel].length;
  tsVert(ctx,tsTitles[sel],114,58,16,C_HI,tlen>=7?15:(tlen>=5?17:20));
  tsMotif(ctx,sel,114,168,C_HI,1.35);
  // due-date tag under the book
  line(ctx,104,190,104,196,2,C_MD);
  ctx.fillStyle='#000000'; rr(ctx,58,196,92,19,5); ctx.fill();
  ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; rr(ctx,58,196,92,19,5); ctx.stroke();
  textC(ctx,'期限 '+tsDue[sel],104,210,'bold 12px sans-serif',C_HI);
  beam(ctx,182,112,240,112); disc(ctx,240,112,4,C_HI);
  var bl=tsWrap(big||(tsTitles[sel]+' ・ 返却期限'+tsDue[sel]),9,3);
  var dl=tsWrap(detail,13,4);
  for(i=0;i<bl.length;i++)
   textC(ctx,bl[i],344,64+i*27,'bold 19px sans-serif',C_HI);
  line(ctx,282,58+bl.length*27,406,58+bl.length*27,2,C_DIM);
  disc(ctx,344,58+bl.length*27,3,C_HI);
  for(i=0;i<dl.length;i++)
   textC(ctx,dl[i],344,84+bl.length*27+i*21,'13px sans-serif',C_MD);
 } else if(kind==='record'){
  var n=Math.min(8,recordsOf(page).length);
  tsRow(ctx,-1,n);
  tsTitle(ctx,big||('返却記録は'+n+'件です。'),27,16);
  if(detail){ var dw=textW(detail,11)+18;
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw/2,44,dw,17);
   textC(ctx,detail,226,57,'11px sans-serif',C_MD); }
 } else {
  tsRow(ctx,sel,-1);
  tsTitle(ctx,big||(tsTitles[sel]+' ・ 返却期限'+tsDue[sel]),27,15);
  if(detail){ var dw2=textW(detail,11)+18;
   ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,44,dw2,17);
   textC(ctx,detail,226,57,'11px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
