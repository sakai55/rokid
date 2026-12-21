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

var NAMES=['拙政园','虎丘塔','平江路','山塘街','留园','金鸡湖'];
var SX=[46,120,194,268,342,416];
function scene(ctx,i,x,base,c,hot){ var w=hot?2.8:2;
 if(i===0){ line(ctx,x-30,base,x-30,base-40,w,c); line(ctx,x+30,base,x+30,base-40,w,c); line(ctx,x-30,base-40,x+30,base-40,w,c);
   poly(ctx,[[x-36,base-40],[x,base-56],[x+36,base-40]],w,c); line(ctx,x-36,base-40,x+36,base-40,w,c);
   ring(ctx,x,base-19,15,w,c); line(ctx,x-15,base-19,x-15,base,2,c); line(ctx,x+15,base-19,x+15,base,2,c);
   disc(ctx,x-23,base-32,2.4,c); disc(ctx,x+23,base-32,2.4,c); }
 else if(i===1){ for(var t=0;t<4;t++){ var tw=40-t*8,ty=base-t*14;
     poly(ctx,[[x-tw/2,ty],[x+tw/2,ty],[x+tw/2,ty-10],[x-tw/2,ty-10]],w,c,true);
     poly(ctx,[[x-tw/2-7,ty-10],[x,ty-19],[x+tw/2+7,ty-10]],w,c); }
   line(ctx,x,base-66,x,base-78,2,c); disc(ctx,x,base-81,3,c);
   arc(ctx,x,base-5,6,Math.PI,0,2,c); }
 else if(i===2){ line(ctx,x-24,base,x-24,base-52,3.4,c); line(ctx,x+24,base,x+24,base-52,3.4,c);
   line(ctx,x-34,base-46,x+34,base-46,w,c); line(ctx,x-28,base-34,x+28,base-34,w,c);
   poly(ctx,[[x-38,base-52],[x,base-64],[x+38,base-52]],w,c);
   line(ctx,x-12,base-46,x-12,base-34,1.8,c); line(ctx,x+12,base-46,x+12,base-34,1.8,c);
   disc(ctx,x,base-40,4,c); line(ctx,x-24,base-14,x+24,base-14,1.6,c); }
 else if(i===3){ line(ctx,x-30,base-6,x+30,base-6,w,c);
   line(ctx,x-24,base-6,x-24,base+8,2.4,c); line(ctx,x+24,base-6,x+24,base+8,2.4,c); line(ctx,x,base-6,x,base+8,2.4,c);
   poly(ctx,[[x-26,base+16],[x+26,base+16],[x+16,base+26],[x-16,base+26]],w,c,true);
   arc(ctx,x,base+16,15,Math.PI,0,w,c); line(ctx,x+18,base+16,x+30,base+2,2,c);
   line(ctx,x-30,base-6,x-30,base-30,2.4,c); disc(ctx,x-30,base-35,4.6,c); }
 else if(i===4){ poly(ctx,[[x-22,base],[x-22,base-34],[x+22,base-34],[x+22,base]],w,c);
   poly(ctx,[[x-28,base-34],[x,base-48],[x+28,base-34]],w,c);
   arc(ctx,x,base-8,9,Math.PI,0,2.4,c); line(ctx,x-9,base-8,x-9,base,2.4,c); line(ctx,x+9,base-8,x+9,base,2.4,c);
   line(ctx,x+30,base,x+28,base-22,2.6,c); ring(ctx,x+28,base-32,13,2,c); ring(ctx,x+18,base-24,8,1.8,c);
   line(ctx,x-30,base,x-31,base-16,2.4,c); ring(ctx,x-31,base-24,9,1.8,c); }
 else { ring(ctx,x+16,base-52,12,w,c); arc(ctx,x+21,base-52,10,Math.PI*0.4,Math.PI*1.6,2,c);
   line(ctx,x-32,base-4,x+20,base-4,w,c);
   line(ctx,x-26,base-4,x-26,base+10,2.4,c); line(ctx,x-6,base-4,x-6,base+10,2.4,c); line(ctx,x+14,base-4,x+14,base+10,2.4,c);
   line(ctx,x-32,base-4,x-32,base-26,2.4,c); disc(ctx,x-32,base-31,4.6,c);
   poly(ctx,[[x-14,base+18],[x+14,base+18],[x+7,base+26],[x-7,base+26]],w,c,true); } }
function canal(ctx){ var i,x;
 for(i=0;i<7;i++){ x=18+i*64; var hh=34+((i*37)%18);
   poly(ctx,[[x,118],[x,118-hh],[x+44,118-hh],[x+44,118]],1.8,C_DIM);
   poly(ctx,[[x-5,118-hh],[x+22,118-hh-13],[x+49,118-hh]],2.2,C_DIM);
   line(ctx,x+12,118-hh+12,x+12,118-8,1.4,C_FAINT); line(ctx,x+30,118-hh+12,x+30,118-8,1.4,C_FAINT); }
 line(ctx,8,118,444,118,2.6,C_MD);
 ctx.fillStyle=C_FILL; ctx.fillRect(8,120,444,58);
 wave(ctx,14,134,438,'rgba(125,255,158,0.5)',1.8,3);
 wave(ctx,14,156,438,'rgba(125,255,158,0.35)',1.6,3);
 wave(ctx,14,172,438,'rgba(125,255,158,0.25)',1.4,3);
 arc(ctx,226,178,64,Math.PI,0,2.6,C_DIM); arc(ctx,226,178,50,Math.PI,0,1.8,C_FAINT);
 line(ctx,162,178,162,196,2.4,C_DIM); line(ctx,290,178,290,196,2.4,C_DIM);
 poly(ctx,[[66,148],[112,148],[100,160],[78,160]],2.2,C_MD,true);
 arc(ctx,89,148,14,Math.PI,0,2.2,C_MD); line(ctx,104,148,118,134,2,C_MD);
 line(ctx,8,196,444,196,2.6,C_MD); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252); var i;
 if(kind==='record'){ var n=recordsOf(page).length; canal(ctx);
   textC(ctx,String(page.data.big||('记录 '+n)),226,34,'bold 17px sans-serif',C_HI);
   for(i=0;i<6;i++){ scene(ctx,i,SX[i],118,i<n?C_HI:C_DIM,i<n); if(i<n)disc(ctx,SX[i],206,4,C_HI);
     textC(ctx,NAMES[i],SX[i],216,'10px sans-serif',i<n?C_HI:C_MD); }
 } else if(kind==='guide'){ canal(ctx); var sel=page._idx||0;
   ctx.save(); ctx.translate(104,118); ctx.scale(1.5,1.5); ctx.translate(-104,-118);
   scene(ctx,sel,104,118,C_HI,true); ctx.restore();
   ring(ctx,104,74,54,1.5,'rgba(125,255,158,0.45)');
   beam(ctx,150,64,386,58); disc(ctx,386,58,6,C_HI); person(ctx,386,150,26,C_HI);
   textC(ctx,NAMES[sel],104,216,'bold 13px sans-serif',C_HI);
   textC(ctx,String(page.data.big||''),306,104,'bold 18px sans-serif',C_HI);
   textC(ctx,String(page.data.detail||''),306,128,'11px sans-serif',C_MD);
 } else { canal(ctx); var hot=page._idx||0;
   beam(ctx,226,40,SX[hot],44); disc(ctx,SX[hot],44,4.4,C_HI);
   for(i=0;i<6;i++){ var isHot=i===hot; scene(ctx,i,SX[i],118,isHot?C_HI:C_DIM,isHot);
     if(isHot)ring(ctx,SX[i],82,38,1.5,'rgba(125,255,158,0.5)');
     textC(ctx,NAMES[i],SX[i],216,(isHot?'bold 12px':'10px')+' sans-serif',isHot?C_HI:C_MD); }
   ctx.fillStyle='#000000'; ctx.fillRect(126,8,200,26);
   textC(ctx,String(page.data.big||''),226,28,'bold 17px sans-serif',C_HI);
 }
 labels(ctx,page,list); errStamp(ctx,page); }
