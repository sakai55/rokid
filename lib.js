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

var TK_PASS=['JR定期','地下鉄定期','バス定期']; var TK_SHORT=['JR','地下鉄','バス']; var TK_ITEMS=['財布','定期券','スマホ','鍵','ハンカチ','水筒'];
var TK_X=[52,126,200,274,348,414]; function tkCard(ctx,x,y,rot,s,label,c,hot){
 ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(s,s);
 poly(ctx,[[-52,-32],[52,-32],[52,32],[-52,32]],hot?3:2.2,c,true); line(ctx,-52,-16,52,-16,5,c);
 poly(ctx,[[-40,2],[-18,2],[-18,20],[-40,20]],2,c,true); line(ctx,-40,11,-18,11,1.6,c);
 line(ctx,-8,4,40,4,1.8,c); line(ctx,-8,14,30,14,1.8,c); line(ctx,-8,24,36,24,1.5,c);
 text(ctx,label,-44,-21,'bold 13px sans-serif',c); ctx.restore(); } function tkGate(ctx,lit){
 var centers=[86,226,366],i,k; line(ctx,10,212,442,212,2.4,C_DIM);
 for(k=0;k<7;k++) line(ctx,30+k*64,212,8+k*72,226,1.4,C_FAINT); for(i=0;i<3;i++){ var x=centers[i],c=i===lit?C_HI:C_DIM;
  poly(ctx,[[x-52,208],[x-44,158],[x+44,158],[x+52,208]],2.4,c,true);
  poly(ctx,[[x-44,158],[x-34,146],[x+54,146],[x+44,158]],2.2,c,true); ring(ctx,x+24,152,10,2.4,c); ring(ctx,x+24,152,5,1.8,c);
  disc(ctx,x+24,152,2,c); poly(ctx,[[x-40,176],[x-8,186],[x-8,204],[x-40,198]],2,c,true);
  poly(ctx,[[x+40,176],[x+10,186],[x+10,204],[x+40,198]],2,c,true); line(ctx,x-34,166,x+6,166,2,c);
  disc(ctx,x-26,166,3,i===lit?C_HI:C_FAINT); if(i===lit)arc(ctx,x+24,152,17,Math.PI*1.1,Math.PI*1.9,2,C_HI); } }
function tkItem(ctx,i,x,y,s,c){ ctx.save(); ctx.translate(x,y); ctx.scale(s,s); var w=2.3; if(i===0){
  poly(ctx,[[-20,-13],[20,-13],[20,14],[-20,14]],w,c,true); line(ctx,-20,-5,20,-5,1.8,c);
  poly(ctx,[[6,2],[18,2],[18,10],[6,10]],1.8,c,true); disc(ctx,12,6,2,c); }else if(i===1){
  poly(ctx,[[-21,-13],[21,-13],[21,13],[-21,13]],w,c,true); line(ctx,-21,-5,21,-5,4,c);
  poly(ctx,[[-15,1],[-4,1],[-4,9],[-15,9]],1.7,c,true); line(ctx,2,3,15,3,1.7,c); line(ctx,2,9,12,9,1.7,c); }else if(i===2){
  poly(ctx,[[-11,-21],[11,-21],[11,21],[-11,21]],w,c,true); line(ctx,-11,-14,11,-14,1.7,c); line(ctx,-11,14,11,14,1.7,c);
  ring(ctx,0,17,2.6,1.8,c); poly(ctx,[[-6,-8],[3,-8],[-2,2],[6,2],[-5,11],[-1,0],[-7,0]],1.8,c,true); }else if(i===3){
  ring(ctx,-10,-8,10,w,c); ring(ctx,-10,-8,4.5,1.8,c); line(ctx,-3,-1,16,16,3.4,c);
  line(ctx,8,8,15,3,2.6,c); line(ctx,13,13,20,9,2.6,c); }else if(i===4){
  poly(ctx,[[-18,-14],[10,-18],[18,8],[-6,16],[-18,4]],w,c,true); poly(ctx,[[-18,-14],[-2,0],[10,-18]],1.8,c);
  disc(ctx,-8,-6,2.2,c); disc(ctx,4,4,2.2,c); disc(ctx,-4,9,1.8,c); }else{
  poly(ctx,[[-12,-8],[12,-8],[14,20],[-14,20]],w,c,true); poly(ctx,[[-7,-8],[-7,-17],[7,-17],[7,-8]],w,c,true);
  line(ctx,-8,-21,8,-21,3.4,c); arc(ctx,0,4,9,Math.PI*0.1,Math.PI*0.9,1.8,c); line(ctx,-12,12,12,12,1.7,c); } ctx.restore(); }
function tkWrap(s,n){ var out=[],cur='',k; s=String(s||''); for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } } if(cur)out.push(cur); return out.slice(0,3); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var big=String(page.data.big||''),detail=String(page.data.detail||'');
 var i,sel,hot,c; if(kind==='check'){ sel=Math.max(0,Math.min(5,page._idx||0));
  poly(ctx,[[126,196],[140,112],[312,112],[326,196]],2.8,C_MD,true); arc(ctx,180,112,34,Math.PI,0,3,C_MD);
  arc(ctx,272,112,34,Math.PI,0,3,C_MD); poly(ctx,[[140,112],[226,146],[312,112]],2.2,C_DIM);
  line(ctx,150,168,302,168,1.8,C_FAINT); poly(ctx,[[196,196],[196,168],[256,168],[256,196]],2,C_DIM,true);
  disc(ctx,226,182,4,C_HI); for(i=0;i<6;i++){ hot=i===sel; c=hot?C_HI:C_DIM; var iy=i%2?78:104;
   if(hot){ ring(ctx,TK_X[i],iy,34,2.5,C_HI); ring(ctx,TK_X[i],iy,40,1.3,C_FAINT); beam(ctx,226,44,TK_X[i],iy-36); }
   tkItem(ctx,i,TK_X[i],iy,hot?1.15:0.85,c);
   textC(ctx,TK_ITEMS[i],TK_X[i],218,(hot?'bold 12px':'11px')+' sans-serif',hot?C_HI:C_MD); } if(big){ var bw=textW(big,16);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw/2-10,4,bw+20,27); textC(ctx,big,226,24,'bold 16px sans-serif',C_HI); }
  if(detail)textC(ctx,detail,226,204,'11px sans-serif',C_MD); }else{ sel=Math.max(0,Math.min(2,page._idx||0));
  var n=kind==='record'?Math.min(6,recordsOf(page).length):-1; tkGate(ctx,kind==='record'?-1:sel); var cx=[132,226,320],rot=[-0.17,0,0.17];
  for(i=0;i<3;i++){ hot=kind==='record'?(i<n):(i===sel); c=hot?C_HI:C_DIM; var cy=hot?82:98; if(hot&&kind!=='record'){
    ring(ctx,cx[i],cy,62,2.2,C_HI); beam(ctx,cx[i],cy+38,[86,226,366][i]+24,140); }
   tkCard(ctx,cx[i],cy,rot[i],hot?1.02:0.88,TK_SHORT[i],c,hot);
   textC(ctx,TK_PASS[i],cx[i],218,(hot?'bold 13px':'11px')+' sans-serif',hot?C_HI:C_MD); } if(big){ var bw2=textW(big,16);
   ctx.fillStyle='#000000'; ctx.fillRect(226-bw2/2-10,2,bw2+20,26); textC(ctx,big,226,21,'bold 16px sans-serif',C_HI); }
  if(kind==='record'){ for(i=0;i<6;i++)disc(ctx,176+i*20,132,4.4,i<n?C_HI:C_FAINT);
   } } labels(ctx,page,list); errStamp(ctx,page);
}
