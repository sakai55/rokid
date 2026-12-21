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

var NAMES=['大雄宝殿','天王殿','藏经阁','钟楼','鼓楼','山门'];
var SX=[44,118,192,266,340,414];
var BY=[192,184,176,184,192,198];
function roof(ctx,x,y,w,c,hot){ var lw=hot?2.8:2.1;
 poly(ctx,[[x-w,y],[x-w*0.55,y-13],[x,y-19],[x+w*0.55,y-13],[x+w,y]],lw,c);
 poly(ctx,[[x-w*0.78,y+3],[x+w*0.78,y+3]],1.6,c);
 line(ctx,x-w,y,x-w+5,y-7,lw,c); line(ctx,x+w,y,x+w-5,y-7,lw,c);
 disc(ctx,x,y-21,2.6,c); }
function hall(ctx,i,x,base,c,hot){ var w=hot?2.8:2.1,k;
 if(i===0){ roof(ctx,x,base-58,34,c,hot); roof(ctx,x,base-34,28,c,hot);
   for(k=-2;k<=2;k++)line(ctx,x+k*12,base-30,x+k*12,base,2,c);
   line(ctx,x-30,base,x+30,base,w,c);
   disc(ctx,x,base-22,6,c); poly(ctx,[[x-10,base],[x,base-16],[x+10,base]],w,c,true);
   disc(ctx,x-18,base-18,3,c); disc(ctx,x+18,base-18,3,c); }
 else if(i===1){ roof(ctx,x,base-62,32,c,hot);
   for(k=-1;k<=1;k++)line(ctx,x+k*24,base-44,x+k*24,base,2,c);
   line(ctx,x-28,base,x+28,base,w,c);
   person(ctx,x-15,base,20,c); person(ctx,x+15,base,20,c);
   line(ctx,x-15,base-30,x-26,base-42,2.2,c); line(ctx,x+15,base-30,x+26,base-42,2.2,c);
   disc(ctx,x,base-38,5,c); }
 else if(i===2){ roof(ctx,x,base-72,27,c,hot); roof(ctx,x,base-46,30,c,hot);
   poly(ctx,[[x-23,base-42],[x+23,base-42],[x+23,base],[x-23,base]],w,c,true);
   for(k=0;k<3;k++){ line(ctx,x-19,base-30+k*12,x+19,base-30+k*12,1.8,c);
     for(var j=0;j<5;j++)line(ctx,x-15+j*8,base-38+k*12,x-15+j*8,base-30+k*12,1.7,c); }
   disc(ctx,x,base-52,3,c); }
 else if(i===3){ roof(ctx,x,base-70,29,c,hot);
   line(ctx,x-24,base-52,x-24,base,2.4,c); line(ctx,x+24,base-52,x+24,base,2.4,c);
   line(ctx,x-28,base,x+28,base,w,c); line(ctx,x-24,base-52,x+24,base-52,2,c);
   poly(ctx,[[x-13,base-48],[x+13,base-48],[x+17,base-14],[x-17,base-14]],w,c,true);
   arc(ctx,x,base-14,17,0,Math.PI,2,c); disc(ctx,x,base-8,3.4,c);
   line(ctx,x,base-52,x,base-58,2.4,c); disc(ctx,x,base-34,4,c); }
 else if(i===4){ roof(ctx,x,base-70,29,c,hot);
   line(ctx,x-24,base-52,x-24,base,2.4,c); line(ctx,x+24,base-52,x+24,base,2.4,c);
   line(ctx,x-28,base,x+28,base,w,c);
   ctx.beginPath(); ctx.ellipse(x,base-30,19,17,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ctx.beginPath(); ctx.ellipse(x,base-30,12,10,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=1.7; ctx.stroke();
   disc(ctx,x,base-30,3.4,c);
   line(ctx,x-24,base-52,x-8,base-38,2.2,c); line(ctx,x+24,base-52,x+8,base-38,2.2,c);
   disc(ctx,x-26,base-54,3,c); disc(ctx,x+26,base-54,3,c); }
 else { roof(ctx,x,base-64,34,c,hot);
   line(ctx,x-27,base-46,x-27,base,2.8,c); line(ctx,x+27,base-46,x+27,base,2.8,c);
   line(ctx,x-27,base-46,x+27,base-46,2.2,c); line(ctx,x-33,base,x+33,base,w,c);
   arc(ctx,x,base-18,15,Math.PI,0,2.4,c); line(ctx,x-15,base-18,x-15,base,2.4,c); line(ctx,x+15,base-18,x+15,base,2.4,c);
   ctx.beginPath(); ctx.ellipse(x+22,base-10,9,7,0,0,Math.PI*2); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
   ring(ctx,x+22,base-20,6,w,c); disc(ctx,x+20,base-21,1.8,c); disc(ctx,x+25,base-21,1.8,c);
   line(ctx,x+15,base-3,x+15,base,2.4,c); line(ctx,x+29,base-3,x+29,base,2.4,c); } }
function frame(ctx,x,y,w,h,c){ var l=16;
 poly(ctx,[[x-w+l,y-h],[x-w,y-h],[x-w,y-h+l]],3,c);
 poly(ctx,[[x+w-l,y-h],[x+w,y-h],[x+w,y-h+l]],3,c);
 poly(ctx,[[x+w,y+h-l],[x+w,y+h],[x+w-l,y+h]],3,c);
 poly(ctx,[[x-w+l,y+h],[x-w,y+h],[x-w,y+h-l]],3,c);
 disc(ctx,x,y,2.6,c); }
function axis(ctx){ var k;
 poly(ctx,[[196,220],[218,96],[234,96],[256,220]],1.8,C_FAINT);
 for(k=0;k<7;k++){ var y=112+k*16,ww=10+k*3; line(ctx,226-ww,y,226+ww,y,1.7,C_FAINT); }
 poly(ctx,[[120,96],[180,52],[226,72],[272,52],[332,96]],1.8,'rgba(64,255,94,0.35)');
 line(ctx,40,220,412,220,2.4,C_DIM);
 ctx.beginPath(); ctx.ellipse(226,206,25,8,0,0,Math.PI*2); ctx.fillStyle=C_FILL; ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.4; ctx.stroke();
 poly(ctx,[[204,208],[248,208],[240,220],[212,220]],2.2,C_MD);
 for(k=-1;k<=1;k++){ line(ctx,226+k*9,204,226+k*9,190,2.2,C_HI); disc(ctx,226+k*9,187,2.6,C_HI); }
 steam(ctx,214,182,20,C_MD,2); steam(ctx,238,180,24,C_MD,2); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length;
   textC(ctx,'拍照记录 '+n,226,30,'bold 17px sans-serif',C_HI); axis(ctx);
   for(i=0;i<6;i++){ var lit=i<n; hall(ctx,i,SX[i],BY[i],lit?C_HI:C_DIM,lit);
     if(lit){ frame(ctx,SX[i],BY[i]-38,36,44,'rgba(125,255,158,0.65)'); disc(ctx,SX[i],BY[i]+8,3.4,C_HI); }
     textC(ctx,NAMES[i],SX[i],218,lit?'bold 11px sans-serif':'10px sans-serif',lit?C_HI:C_MD); }
 } else if(kind==='photo'){ var sel=page._idx||0;
   textC(ctx,String(page.data.big||''),226,30,'bold 18px sans-serif',C_HI);
   poly(ctx,[[90,96],[170,54],[226,76],[282,54],[362,96]],1.8,'rgba(64,255,94,0.35)');
   ctx.save(); ctx.translate(226,204); ctx.scale(1.75,1.75); ctx.translate(-226,-204);
   hall(ctx,sel,226,204,C_HI,true); ctx.restore();
   frame(ctx,226,128,112,82,C_HI);
   line(ctx,52,220,400,220,2.6,C_DIM);
   for(i=0;i<5;i++)line(ctx,116+i*55,220,104+i*55,232,1.6,C_FAINT);
   steam(ctx,92,196,24,C_MD,2.2); steam(ctx,360,196,24,C_MD,2.2);
   textC(ctx,NAMES[sel],226,222,'bold 13px sans-serif',C_HI);
 } else { var hot=page._idx||0; axis(ctx);
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
   beam(ctx,226,84,SX[hot],BY[hot]-82); disc(ctx,SX[hot],BY[hot]-82,4.2,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot;
     hall(ctx,i,SX[i],BY[i],isHot?C_HI:C_DIM,isHot);
     if(isHot)frame(ctx,SX[i],BY[i]-38,37,46,'rgba(125,255,158,0.7)');
     textC(ctx,NAMES[i],SX[i],218,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
 }
 labels(ctx,page,list); errStamp(ctx,page); }
