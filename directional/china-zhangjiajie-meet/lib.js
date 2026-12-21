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

var ZJJ_NAMES=['索道站','观景台','金鞭溪','黄石寨','画廊口','宝峰湖'];
var ZJJ_FULL=['天门山索道站','袁家界观景台','金鞭溪入口','黄石寨索道站','十里画廊入口','宝峰湖码头'];
var ZJJ_X=[44,118,192,266,340,414];
var ZJJ_Y=[150,138,152,136,150,152];
function zjjSpot(ctx,i,x,y,s,c,hot){ var w=hot?2.8:2.1,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ poly(ctx,[[-20,20],[-20,-2],[20,-2],[20,20]],w,c,true);
   poly(ctx,[[-26,-2],[0,-18],[26,-2]],w,c,true);
   line(ctx,-34,-26,34,-34,2,C_MD);
   line(ctx,10,-32,10,-24,2.2,C_HI);
   ctx.fillStyle=C_FILL2; rr(ctx,1,-24,18,15,3); ctx.fill();
   ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; rr(ctx,1,-24,18,15,3); ctx.stroke();
   line(ctx,10,-24,10,-9,1.6,C_MD);
   poly(ctx,[[-7,20],[-7,6],[7,6],[7,20]],2,C_HI);
   line(ctx,-16,12,-11,12,2,C_MD); line(ctx,13,12,17,12,2,C_MD); }
 else if(i===1){ poly(ctx,[[-24,8],[24,8],[16,22],[-16,22]],w,c,true);
   for(k=0;k<5;k++)line(ctx,-20+k*10,8,-20+k*10,-8,2.2,c);
   line(ctx,-23,-8,23,-8,2.8,c); line(ctx,-23,0,23,0,1.8,C_MD);
   line(ctx,-4,-8,8,-20,3.4,C_HI); line(ctx,2,-8,14,-18,3.4,C_HI);
   ring(ctx,10,-21,4,2,C_HI); ring(ctx,16,-19,4,2,C_HI);
   line(ctx,0,-8,0,8,2.6,C_MD);
   poly(ctx,[[-20,22],[-12,14],[-4,22]],1.6,C_DIM,true); }
 else if(i===2){ line(ctx,-16,22,-16,-14,3.4,c);
   ctx.fillStyle=C_FILL2; rr(ctx,-30,-24,28,15,2); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-30,-24,28,15,2); ctx.stroke();
   textC(ctx,'溪',-16,-12,'bold 12px sans-serif',C_HI);
   wave(ctx,8,-2,30,C_HI,2.4,4); wave(ctx,16,-6,32,C_MD,2.2,4);
   wave(ctx,23,0,28,C_DIM,2,3);
   poly(ctx,[[14,-8],[24,-20],[30,-6]],2,C_MD,true);
   line(ctx,24,-20,24,-28,2.4,C_MD);
   arc(ctx,24,-30,8,Math.PI,0,2,C_MD);
   disc(ctx,6,-14,2.4,C_HI); disc(ctx,12,-4,2,C_HI); }
 else if(i===3){ poly(ctx,[[-13,24],[-7,-2],[7,-2],[13,24]],2,C_DIM,true);
   for(k=0;k<3;k++)line(ctx,-10+k*2,14-k*7,10-k*2,14-k*7,1.4,C_FAINT);
   line(ctx,-15,-2,-15,-16,2.6,c); line(ctx,15,-2,15,-16,2.6,c);
   line(ctx,-18,-8,18,-8,1.8,C_MD);
   poly(ctx,[[-24,-16],[-8,-26],[0,-30],[8,-26],[24,-16]],w,c);
   poly(ctx,[[-14,-27],[0,-38],[14,-27]],w,c);
   line(ctx,0,-38,0,-44,2,c); disc(ctx,0,-46,2.6,C_HI);
   disc(ctx,-19,-11,3,C_HI); disc(ctx,19,-11,3,C_HI); }
 else if(i===4){ ctx.fillStyle=C_FILL2; rr(ctx,-26,-14,38,20,4); ctx.fill();
   ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-26,-14,38,20,4); ctx.stroke();
   poly(ctx,[[12,-10],[24,-2],[24,6],[12,6]],w,c,true);
   for(k=0;k<3;k++){ ctx.strokeStyle=C_MD; ctx.lineWidth=1.8;
     rr(ctx,-22+k*12,-10,8,9,1); ctx.stroke(); }
   disc(ctx,18,-4,2,C_HI);
   ring(ctx,-16,12,6,2.4,c); ring(ctx,2,12,6,2.4,c); ring(ctx,18,12,5,2.4,c);
   disc(ctx,-16,12,1.8,C_HI); disc(ctx,2,12,1.8,C_HI);
   line(ctx,-32,20,32,20,2.6,C_MD);
   for(k=0;k<6;k++)line(ctx,-28+k*11,17,-28+k*11,23,1.8,C_DIM);
   steam(ctx,-20,-20,14,C_MD,1.8); }
 else { poly(ctx,[[-28,10],[24,10],[14,22],[-16,22]],w,c,true);
   line(ctx,-20,10,-20,-12,3,c);
   poly(ctx,[[-20,-12],[8,-4],[-20,2]],2,C_HI,true);
   line(ctx,-8,10,-8,0,2.2,C_MD);
   arc(ctx,-8,-2,12,Math.PI,0,2,C_MD);
   wave(ctx,26,-30,30,C_MD,2.2,3);
   line(ctx,26,22,26,6,2.6,C_DIM); line(ctx,32,22,32,10,2.6,C_DIM);
   line(ctx,22,8,36,8,2.4,C_DIM);
   disc(ctx,2,15,2.2,C_HI); disc(ctx,-12,15,2.2,C_HI); }
 ctx.restore(); }
function zjjPillars(ctx){ var px=[18,74,138,206,276,344,404];
 var ph=[128,168,108,178,122,162,118],k,j;
 for(k=0;k<7;k++){ var x=px[k],top=206-ph[k];
   fillPoly(ctx,[[x-17,206],[x-11,top+16],[x,top],[x+12,top+14],[x+18,206]],
     k%2?C_FILL:C_FILL2);
   poly(ctx,[[x-17,206],[x-11,top+16],[x,top],[x+12,top+14],[x+18,206]],
     1.9,k%2?C_DIM:C_MD);
   for(j=0;j<5;j++){ var yy=top+26+j*26;
     if(yy<200)line(ctx,x-13+j,yy,x+14-j,yy+5,1.2,C_FAINT); }
   line(ctx,x,top,x-13,top-9,1.8,C_MD); line(ctx,x,top,x+13,top-9,1.8,C_MD);
   arc(ctx,x,top-6,13,Math.PI,0,1.8,C_MD); }
 line(ctx,-6,44,458,96,2,C_DIM); line(ctx,-6,52,458,104,1.4,C_FAINT);
 line(ctx,96,57,96,68,2.2,C_MD);
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; rr(ctx,86,68,20,16,3); ctx.stroke();
 line(ctx,96,68,96,84,1.5,C_DIM);
 line(ctx,330,84,330,95,2.2,C_MD);
 ctx.strokeStyle=C_DIM; rr(ctx,321,95,18,14,3); ctx.stroke();
 wave(ctx,104,0,452,'rgba(125,255,158,0.35)',5,5);
 wave(ctx,168,0,452,'rgba(125,255,158,0.28)',6,6);
 wave(ctx,196,0,452,'rgba(125,255,158,0.2)',5,5);
 line(ctx,8,208,444,208,2.6,C_MD); }
function zjjWrap(s,n){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,4); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,sel=((page._idx||0)%6+6)%6,big=String(d.big||''),detail=String(d.detail||'');
 zjjPillars(ctx);
 if(kind==='guide'){ ctx.fillStyle='rgba(0,0,0,0.66)'; ctx.fillRect(30,44,222,168);
   ring(ctx,141,126,82,1.8,'rgba(125,255,158,0.55)'); ring(ctx,141,126,70,1.2,C_FAINT);
   zjjSpot(ctx,sel,141,126,2.35,C_HI,true);
   textC(ctx,ZJJ_FULL[sel],141,220,'bold 13px sans-serif',C_HI);
   person(ctx,372,150,1.5,C_HI);
   beam(ctx,358,132,232,112); disc(ctx,232,112,4,C_HI);
   line(ctx,312,198,430,198,2.4,C_MD);
   for(i=0;i<5;i++)line(ctx,324+i*24,198,324+i*24,188,2,C_DIM);
   var bl=zjjWrap(big,8),dl=zjjWrap(detail,10);
   for(i=0;i<bl.length;i++){ var bw=textW(bl[i],18)+18;
     ctx.fillStyle='#000000'; ctx.fillRect(356-bw/2,40+i*26,bw,28);
     textC(ctx,bl[i],356,61+i*26,'bold 18px sans-serif',C_HI); }
   for(i=0;i<dl.length;i++){ var dw=textW(dl[i],12)+16;
     ctx.fillStyle='#000000'; ctx.fillRect(356-dw/2,48+bl.length*26+i*19,dw,20);
     textC(ctx,dl[i],356,62+bl.length*26+i*19,'12px sans-serif',C_MD); }
 } else { var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
   if(kind!=='record'){ ring(ctx,ZJJ_X[sel],ZJJ_Y[sel],37,2,'rgba(125,255,158,0.6)');
     beam(ctx,226,40,ZJJ_X[sel],ZJJ_Y[sel]-40); disc(ctx,ZJJ_X[sel],ZJJ_Y[sel]-40,4,C_HI); }
   for(i=0;i<6;i++){ var hot=kind==='record'?(i<n):(i===sel);
     if(kind==='record'&&hot)ring(ctx,ZJJ_X[i],ZJJ_Y[i],34,1.8,'rgba(125,255,158,0.55)');
     zjjSpot(ctx,i,ZJJ_X[i],ZJJ_Y[i],hot?1.02:0.88,hot?C_HI:C_DIM,hot);
     line(ctx,ZJJ_X[i],ZJJ_Y[i]+30,ZJJ_X[i],206,1.2,C_FAINT);
     if(kind==='record')disc(ctx,ZJJ_X[i],206,3.4,i<n?C_HI:C_FAINT);
     textC(ctx,ZJJ_NAMES[i],ZJJ_X[i],220,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD); }
   if(big){ var bw2=textW(big,17)+26; ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2,6,bw2,28);
     textC(ctx,big,226,27,'bold 17px sans-serif',C_HI); }
   if(kind==='record'&&detail){ var dw2=textW(detail,12)+20;
     ctx.fillStyle='#000000'; ctx.fillRect(226-dw2/2,38,dw2,20);
     textC(ctx,detail,226,52,'12px sans-serif',C_MD); } }
 labels(ctx,page,list); errStamp(ctx,page); }
