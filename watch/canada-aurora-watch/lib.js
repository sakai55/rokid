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

var NAMES=['Yellowknife','Whitehorse','Churchill','Jasper','Dawson','Iqaluit'];
var SX=[46,120,194,268,342,416];
function pine(ctx,x,base,h,c){ line(ctx,x,base,x,base-h*0.3,2.2,c);
 poly(ctx,[[x-h*0.34,base-h*0.28],[x,base-h],[x+h*0.34,base-h*0.28]],2,c);
 poly(ctx,[[x-h*0.26,base-h*0.52],[x,base-h*1.08],[x+h*0.26,base-h*0.52]],1.8,c); }
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ poly(ctx,[[x-24,base],[x-24,base-26],[x+24,base-26],[x+24,base]],w,c,true);
   poly(ctx,[[x-30,base-26],[x,base-44],[x+30,base-26]],w,c);
   poly(ctx,[[x-7,base],[x-7,base-16],[x+7,base-16],[x+7,base]],2,c);
   disc(ctx,x+15,base-18,3.4,c); line(ctx,x+16,base-38,x+16,base-48,2.4,c); steam(ctx,x+16,base-52,16,c,1.8); }
 else if(i===1){ poly(ctx,[[x-34,base],[x-6,base-30],[x+16,base-22],[x+34,base]],w,c);
   poly(ctx,[[x-2,base-26],[x+12,base-48],[x+26,base-26]],w,c,true);
   poly(ctx,[[x+6,base-26],[x+12,base-38],[x+18,base-26]],2,c);
   line(ctx,x+12,base-48,x+12,base-58,2,c); disc(ctx,x+12,base-61,3,c); }
 else if(i===2){ line(ctx,x-32,base-4,x+32,base-4,w,c);
   line(ctx,x-24,base-4,x-24,base+10,2.4,c); line(ctx,x+24,base-4,x+24,base+10,2.4,c); line(ctx,x,base-4,x,base+10,2.4,c);
   poly(ctx,[[x-20,base-4],[x-12,base-20],[x+8,base-20],[x+18,base-4]],w,c,true);
   line(ctx,x+2,base-20,x+2,base-40,2.2,c); line(ctx,x+2,base-40,x+16,base-22,1.8,c);
   poly(ctx,[[x-34,base+14],[x-18,base+6],[x-4,base+14]],2,c,true); }
 else if(i===3){ line(ctx,x-26,base,x+26,base,2,c);
   line(ctx,x-16,base,x+16,base-16,2.6,c); line(ctx,x+16,base,x-16,base-16,2.6,c);
   line(ctx,x-18,base-16,x+18,base-16,2.6,c);
   poly(ctx,[[x-9,base-16],[x,base-38],[x+9,base-16]],w,c);
   poly(ctx,[[x-5,base-16],[x,base-30],[x+5,base-16]],2,c);
   disc(ctx,x-24,base-8,2.6,c); disc(ctx,x+24,base-8,2.6,c); disc(ctx,x,base-44,3,c); }
 else if(i===4){ poly(ctx,[[x-36,base],[x-8,base-24],[x+20,base-18],[x+36,base]],w,c);
   line(ctx,x-20,base-18,x+14,base-12,w,c);
   line(ctx,x-16,base-18,x-16,base-26,2.2,c); line(ctx,x+8,base-13,x+8,base-21,2.2,c);
   arc(ctx,x+18,base-12,7,Math.PI*1.1,Math.PI*2,2.4,c);
   ring(ctx,x-4,base-34,7,w,c); line(ctx,x-4,base-27,x-2,base-16,2.4,c); line(ctx,x-2,base-16,x+8,base-14,2.2,c); }
 else { poly(ctx,[[x-16,base],[x-12,base-12],[x+12,base-12],[x+16,base]],w,c,true);
   poly(ctx,[[x-11,base-12],[x-8,base-24],[x+8,base-24],[x+11,base-12]],w,c,true);
   poly(ctx,[[x-24,base-24],[x+24,base-24],[x+20,base-34],[x-20,base-34]],w,c,true);
   poly(ctx,[[x-8,base-34],[x-6,base-46],[x+6,base-46],[x+8,base-34]],w,c,true);
   line(ctx,x-24,base-29,x-32,base-18,2.2,c); line(ctx,x+24,base-29,x+32,base-18,2.2,c); } }
function aurora(ctx,top,amp,alpha){ var b,k,pts;
 for(b=0;b<3;b++){ pts=[]; for(k=0;k<=28;k++){ var x=10+k*15.4;
     pts.push([x,top+b*17+Math.sin(k*0.55+b*1.3)*amp+Math.sin(k*0.23+b)*amp*0.6]); }
   poly(ctx,pts,3-b*0.7,'rgba(125,255,158,'+(alpha-b*0.16)+')'); }
 for(k=0;k<16;k++) disc(ctx,24+((k*83)%410),22+((k*47)%66),1.6,'rgba(125,255,158,0.65)'); }
function shore(ctx){ var i;
 for(i=0;i<9;i++) pine(ctx,26+i*52,168,30+((i*29)%16),C_DIM);
 line(ctx,8,168,444,168,2.6,C_MD);
 ctx.fillStyle=C_FILL; ctx.fillRect(8,170,444,40);
 wave(ctx,14,184,438,'rgba(125,255,158,0.4)',1.7,2.5);
 wave(ctx,14,198,438,'rgba(125,255,158,0.28)',1.5,2.5);
 line(ctx,8,210,444,210,2.2,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; aurora(ctx,44,10,0.75); shore(ctx);
   textC(ctx,'Sightings logged '+n,226,32,'bold 17px sans-serif',C_HI);
   for(i=0;i<6;i++){ scene(ctx,i,SX[i],168,i<n?C_HI:C_DIM,i<n); if(i<n)disc(ctx,SX[i],200,4,C_HI);
     textC(ctx,NAMES[i],SX[i],222,'10px sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='watch'){ aurora(ctx,52,14,0.95); shore(ctx); var sel=page._idx||0;
   ctx.save(); ctx.translate(226,168); ctx.scale(1.55,1.55); ctx.translate(-226,-168);
   scene(ctx,sel,226,168,C_HI,true); ctx.restore();
   ring(ctx,226,116,58,1.5,'rgba(125,255,158,0.45)');
   beam(ctx,120,44,196,96); beam(ctx,332,44,256,96);
   textC(ctx,String(page.data.big||''),226,34,'bold 18px sans-serif',C_HI);
   textC(ctx,NAMES[sel],226,222,'bold 12px sans-serif',C_HI);
 } else { aurora(ctx,48,11,0.85); shore(ctx); var hot=page._idx||0;
   beam(ctx,226,40,SX[hot],104); disc(ctx,SX[hot],104,4.4,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot; scene(ctx,i,SX[i],168,isHot?C_HI:C_DIM,isHot);
     if(isHot)ring(ctx,SX[i],134,38,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],222,(isHot?'bold 11px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
   textC(ctx,String(page.data.big||''),226,30,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
