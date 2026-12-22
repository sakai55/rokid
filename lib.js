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

var kkFlow=['受付で受診券を出す','問診票を提出する','身長と体重をはかる','血圧をはかる','血液検査をうける','医師の診察をうける'];
var kkFlowShort=['受付','問診票','身長・体重','血圧','血液検査','医師診察'];
var kkExams=['身長と体重','血圧','血液検査','尿検査','胸部エックス線','心電図','視力','聴力'];
var kkExamShort=['身長・体重','血圧','血液検査','尿検査','胸部写真','心電図','視力','聴力'];
var kkPrepShort=['絶食','保険証','問診票','受診券','服装','眼鏡','お酒','早寝'];
var kkSX=[42,116,190,264,338,412];
function kkWrap(s,n,maxLines){ var out=[],cur='',k; s=String(s||'');
 for(k=0;k<s.length;k++){ cur+=s[k];
  if(cur.length>=n){ out.push(cur); cur=''; } }
 if(cur)out.push(cur); return out.slice(0,maxLines||4); }
function kkTitle(ctx,s,y,size){ s=String(s||''); if(!s)return;
 var w=textW(s,size)+26; ctx.fillStyle='#000000';
 ctx.fillRect(226-w/2,y-size-4,w,size+13);
 textC(ctx,s,226,y,'bold '+size+'px sans-serif',C_HI); }
function kkStation(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.2,k;
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ // reception counter, ticket card handed over, bell
  ring(ctx,12,-24,7,w,c); arc(ctx,12,-6,11,Math.PI*1.05,Math.PI*1.95,2.2,c);
  poly(ctx,[[-31,-31],[-7,-35],[-5,-20],[-29,-16]],2.2,c,true);
  fillPoly(ctx,[[-30,-30],[-8,-34],[-6,-21],[-28,-17]],'#000000');
  line(ctx,-26,-27,-11,-29,1.6,C_MD); line(ctx,-25,-22,-12,-24,1.6,C_DIM);
  ring(ctx,-11,-25,3.6,1.8,C_HI);
  ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fillRect(-32,-9,64,35);
  poly(ctx,[[-32,-9],[32,-9],[32,26],[-32,26]],w,c,true);
  line(ctx,-35,-11,35,-11,4,c);
  line(ctx,-32,2,32,2,1.6,C_DIM);
  for(k=0;k<4;k++)line(ctx,-24+k*16,2,-24+k*16,26,1.3,C_FAINT);
  textC(ctx,'受付',0,20,'bold 13px sans-serif',c);
  arc(ctx,24,-11,6,Math.PI,0,2.2,C_HI); disc(ctx,24,-18,2.2,C_HI);
  line(ctx,17,-11,31,-11,2,C_MD);
 } else if(i===1){ // questionnaire clipboard with checked boxes, pencil
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-19,-31,38,62,4); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-19,-31,38,62,4); ctx.stroke();
  ctx.fillStyle='#000000'; rr(ctx,-8,-37,16,11,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=2.2; rr(ctx,-8,-37,16,11,3); ctx.stroke();
  disc(ctx,0,-31,2.4,C_HI);
  for(k=0;k<4;k++){ var ry=-19+k*12;
   poly(ctx,[[-13,ry],[-6,ry],[-6,ry+7],[-13,ry+7]],1.7,c,true);
   if(k<3){ line(ctx,-12,ry+4,-9.5,ry+6.5,2,C_HI);
    line(ctx,-9.5,ry+6.5,-5,ry-1,2,C_HI); }
   line(ctx,-2,ry+3,13,ry+3,1.8,k<3?C_MD:C_DIM);
   line(ctx,-2,ry+7,9,ry+7,1.4,C_FAINT); }
  poly(ctx,[[15,22],[27,-8],[32,-5],[20,26]],2.1,c,true);
  fillPoly(ctx,[[16,21],[27,-7],[31,-5],[20,25]],C_FILL2);
  poly(ctx,[[15,22],[20,26],[13,29]],2,C_HI,true);
  line(ctx,24,0,29,2,1.6,C_MD);
 } else if(i===2){ // height bar and scale platform, person standing
  line(ctx,-21,30,-21,-37,3.4,c);
  for(k=0;k<8;k++)line(ctx,-21,-34+k*9,-21+(k%2?6:10),-34+k*9,1.7,C_MD);
  line(ctx,-21,-25,4,-25,3,c); disc(ctx,-21,-25,3.4,C_HI);
  poly(ctx,[[-27,30],[29,30],[25,20],[-23,20]],w,c,true);
  fillPoly(ctx,[[-26,29],[28,29],[24,21],[-22,21]],hot?C_FILL2:C_FILL);
  ring(ctx,7,-17,6.4,w,c);
  line(ctx,7,-11,7,7,2.8,c);
  line(ctx,7,-5,-4,3,2.4,c); line(ctx,7,-5,18,3,2.4,c);
  line(ctx,7,7,1,20,2.6,c); line(ctx,7,7,13,20,2.6,c);
  ring(ctx,21,13,6.4,2.1,C_MD); line(ctx,21,13,25,9,2,C_HI);
  disc(ctx,21,13,1.8,C_HI);
 } else if(i===3){ // blood-pressure cuff on an arm, gauge and bulb
  line(ctx,-31,19,-4,-3,7,c); disc(ctx,-32,20,4.4,c);
  ctx.save(); ctx.translate(-13,3); ctx.rotate(-0.55);
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-17,-12,34,24,7); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-17,-12,34,24,7); ctx.stroke();
  line(ctx,-8,-12,-8,12,1.8,C_MD); line(ctx,1,-12,1,12,1.8,C_MD);
  line(ctx,10,-12,10,12,1.8,C_DIM); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-2,-4);
  ctx.quadraticCurveTo(8,-14,10,-20);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; ctx.stroke();
  ring(ctx,20,-19,13.5,w,c); ring(ctx,20,-19,10,1.4,C_DIM);
  for(k=0;k<7;k++){ var a=Math.PI*0.75+k*Math.PI*1.5/6;
   line(ctx,20+Math.cos(a)*8,-19+Math.sin(a)*8,
     20+Math.cos(a)*11.5,-19+Math.sin(a)*11.5,1.7,C_MD); }
  line(ctx,20,-19,27,-27,2.6,C_HI); disc(ctx,20,-19,2.4,C_HI);
  ctx.beginPath(); ctx.moveTo(4,12);
  ctx.quadraticCurveTo(12,20,17,17);
  ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(24,17,8,10,0.5,0,Math.PI*2);
  ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke();
  line(ctx,19,10,24,24,1.7,C_DIM);
 } else if(i===4){ // blood tube rack with droplet
  disc(ctx,0,-31,3,C_HI);
  poly(ctx,[[-4,-27],[0,-35],[4,-27]],2,C_HI,true);
  var tx=[-21,0,21],lv=[-2,-12,-6];
  for(k=0;k<3;k++){ var x2=tx[k];
   ctx.fillStyle='#000000'; ctx.fillRect(x2-6,-24,12,38);
   poly(ctx,[[x2-6,-24],[x2+6,-24],[x2+6,8]],w,c);
   arc(ctx,x2,8,6,0,Math.PI,w,c); line(ctx,x2-6,8,x2-6,-24,w,c);
   ctx.fillStyle=hot?C_FILL2:C_FILL;
   ctx.fillRect(x2-8,-29,16,7);
   poly(ctx,[[x2-8,-29],[x2+8,-29],[x2+8,-22],[x2-8,-22]],2.1,c,true);
   fillPoly(ctx,[[x2-5,lv[k]],[x2+5,lv[k]],[x2+5,8],[x2-5,8]],'rgba(125,255,158,0.4)');
   line(ctx,x2-5,lv[k],x2+5,lv[k],2,C_HI);
   line(ctx,x2-3,-17,x2+3,-17,1.5,C_MD); line(ctx,x2-3,-13,x2+2,-13,1.5,C_DIM); }
  ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fillRect(-31,15,62,10);
  poly(ctx,[[-31,15],[31,15],[31,25],[-31,25]],w,c,true);
  for(k=0;k<3;k++)ring(ctx,tx[k],20,3.4,1.6,C_MD);
  line(ctx,-27,25,-27,31,2.6,c); line(ctx,27,25,27,31,2.6,c);
 } else { // doctor at a desk, stethoscope, chart board
  poly(ctx,[[15,-33],[33,-33],[33,0],[15,0]],2.1,c,true);
  fillPoly(ctx,[[16,-32],[32,-32],[32,-1],[16,-1]],C_FILL);
  poly(ctx,[[18,-20],[22,-20],[24,-27],[27,-14],[29,-20],[31,-20]],2,C_HI);
  line(ctx,18,-8,30,-8,1.6,C_MD); line(ctx,18,-4,27,-4,1.6,C_DIM);
  ring(ctx,-11,-22,8,w,c);
  arc(ctx,-11,-2,14,Math.PI*1.05,Math.PI*1.95,2.4,c);
  line(ctx,-17,-9,-11,2,2.2,C_MD); line(ctx,-5,-9,-11,2,2.2,C_MD);
  arc(ctx,-11,-13,8,Math.PI*0.15,Math.PI*0.85,2.2,C_HI);
  ctx.beginPath(); ctx.moveTo(-4,-8);
  ctx.quadraticCurveTo(4,-2,7,4);
  ctx.strokeStyle=C_HI; ctx.lineWidth=2.2; ctx.stroke();
  ring(ctx,8,7,4.4,2.2,C_HI); disc(ctx,8,7,1.8,C_HI);
  ctx.fillStyle=hot?C_FILL2:C_FILL; ctx.fillRect(-33,13,66,14);
  poly(ctx,[[-33,13],[33,13],[33,27],[-33,27]],w,c,true);
  line(ctx,-36,11,36,11,3.6,c);
  poly(ctx,[[-26,11],[-8,11],[-8,5],[-26,5]],1.9,C_MD,true);
  line(ctx,-23,8,-11,8,1.5,C_DIM);
  disc(ctx,26,6,3,C_HI); line(ctx,26,9,26,11,2.2,c);
 }
 ctx.restore(); }
function kkExam(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.2,k;
 if(i<3){ kkStation(ctx,i+2,x,y,s,c,hot); return; }
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===3){ // urine cup with lid
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-17,-16,34,9,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-17,-16,34,9,3); ctx.stroke();
  poly(ctx,[[-15,-7],[15,-7],[11,27],[-11,27]],w,c,true);
  fillPoly(ctx,[[-13,6],[13,6],[11,26],[-11,26]],'rgba(125,255,158,0.35)');
  wave(ctx,6,-13,13,C_HI,2,2.4);
  poly(ctx,[[-6,-24],[0,-33],[6,-24]],2,C_HI,true); disc(ctx,0,-22,2.6,C_HI);
  poly(ctx,[[-7,12],[7,12],[7,21],[-7,21]],1.7,C_MD,true);
  line(ctx,-4,16,4,16,1.6,C_MD);
 } else if(i===4){ // chest X-ray film on a lightbox
  ctx.fillStyle=C_FILL; rr(ctx,-23,-34,46,64,3); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-23,-34,46,64,3); ctx.stroke();
  line(ctx,-23,-27,23,-27,1.6,C_DIM);
  for(k=0;k<6;k++)disc(ctx,0,-20+k*8,2.2,C_MD);
  for(k=0;k<4;k++){ var ry=-16+k*11;
   arc(ctx,-3,ry,13,Math.PI*0.55,Math.PI*1.25,2,c);
   arc(ctx,3,ry,13,Math.PI*1.75,Math.PI*2.45,2,c); }
  line(ctx,-16,-24,-3,-19,2.2,C_MD); line(ctx,16,-24,3,-19,2.2,C_MD);
  disc(ctx,-14,22,2.4,C_HI); disc(ctx,14,22,2.4,C_HI);
 } else if(i===5){ // ECG monitor trace
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-31,-26,62,44,5); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-31,-26,62,44,5); ctx.stroke();
  poly(ctx,[[-25,-20],[25,-20],[25,8],[-25,8]],1.7,C_DIM,true);
  poly(ctx,[[-23,-6],[-14,-6],[-10,-13],[-5,3],[-1,-16],[3,-6],[11,-6],
    [15,-11],[19,0],[23,-6]],2.6,C_HI);
  disc(ctx,-18,13,2.6,C_MD); disc(ctx,-8,13,2.6,C_MD);
  line(ctx,4,13,22,13,2.2,C_MD);
  line(ctx,0,18,0,26,3,c); line(ctx,-14,28,14,28,3.4,c);
 } else if(i===6){ // Landolt rings, gaps in different directions
  arc(ctx,-6,-8,19,0.55,Math.PI*2-0.55,6,c);
  arc(ctx,20,14,10,Math.PI*1.4,Math.PI*2.9,4,C_MD);
  arc(ctx,-22,20,7,-0.5,Math.PI*1.5,3.4,C_MD);
  line(ctx,14,24,28,30,2.6,C_HI);
  poly(ctx,[[23,31],[30,31],[27,24]],2,C_HI,true);
  disc(ctx,22,-26,2.4,C_HI); disc(ctx,-28,-28,2.2,C_MD);
 } else { // ear with sound arcs and headphone band
  arc(ctx,-4,2,24,Math.PI*1.02,Math.PI*1.98,3.4,c);
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-30,-8,11,24,5); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-30,-8,11,24,5); ctx.stroke();
  arc(ctx,2,4,13,Math.PI*1.25,Math.PI*2.35,2.6,c);
  arc(ctx,3,5,7,Math.PI*1.3,Math.PI*2.3,2.2,C_MD);
  arc(ctx,2,12,5,Math.PI*0.2,Math.PI*1.1,2.2,c);
  arc(ctx,16,2,12,-0.9,0.9,2.4,C_HI);
  arc(ctx,16,2,19,-0.8,0.8,2,C_MD);
  arc(ctx,16,2,26,-0.65,0.65,1.8,C_DIM);
 }
 ctx.restore(); }
function kkPrep(ctx,i,x,y,s,c,hot){ var w=hot?2.9:2.2,k;
 if(i===2){ kkStation(ctx,1,x,y,s,c,hot); return; }
 ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
 if(i===0){ // clock at nine, fasting moon
  ring(ctx,-4,2,21,w,c); ring(ctx,-4,2,17,1.4,C_DIM);
  for(k=0;k<12;k++){ var a=k*Math.PI/6;
   line(ctx,-4+Math.cos(a)*14,2+Math.sin(a)*14,
     -4+Math.cos(a)*17,2+Math.sin(a)*17,1.7,C_MD); }
  line(ctx,-4,2,-16,2,3,C_HI); line(ctx,-4,2,-4,-12,2.6,C_HI);
  disc(ctx,-4,2,2.6,C_HI);
  arc(ctx,22,-20,9,Math.PI*0.4,Math.PI*1.6,2.6,c);
  arc(ctx,26,-20,8,Math.PI*0.45,Math.PI*1.55,2.2,C_MD);
  textC(ctx,'絶食',8,31,'bold 12px sans-serif',c);
 } else if(i===1){ // health insurance card
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-31,-20,62,40,5); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-31,-20,62,40,5); ctx.stroke();
  line(ctx,-31,-9,31,-9,3.4,C_MD);
  textC(ctx,'保険証',-8,-13,'bold 12px sans-serif',C_HI);
  poly(ctx,[[-24,-2],[-8,-2],[-8,10],[-24,10]],1.9,c,true);
  line(ctx,-24,4,-8,4,1.5,C_MD); line(ctx,-16,-2,-16,10,1.5,C_MD);
  line(ctx,-2,-1,24,-1,1.8,C_MD); line(ctx,-2,5,20,5,1.8,C_DIM);
  line(ctx,-2,11,24,11,1.8,C_MD); line(ctx,-24,16,10,16,1.6,C_DIM);
  ring(ctx,23,15,4.4,1.9,C_HI);
 } else if(i===3){ // examination ticket with stamp
  ctx.fillStyle=hot?C_FILL2:C_FILL; rr(ctx,-32,-17,64,34,4); ctx.fill();
  ctx.strokeStyle=c; ctx.lineWidth=w; rr(ctx,-32,-17,64,34,4); ctx.stroke();
  for(k=0;k<5;k++)line(ctx,14,-13+k*7,14,-9+k*7,1.8,C_DIM);
  textC(ctx,'受診券',-9,2,'bold 15px sans-serif',C_HI);
  line(ctx,-26,9,6,9,1.7,C_MD); line(ctx,-26,-8,-2,-8,1.5,C_DIM);
  ring(ctx,23,1,7,2.2,C_HI); disc(ctx,23,1,2.2,C_HI);
 } else if(i===4){ // easy-to-change clothes, shirt
  poly(ctx,[[-11,-24],[-27,-14],[-19,0],[-12,-5],[-12,27],[12,27],[12,-5],
    [19,0],[27,-14],[11,-24]],w,c,true);
  fillPoly(ctx,[[-10,-23],[-25,-14],[-18,-1],[-11,-5],[-11,26],[11,26],
    [11,-5],[18,-1],[25,-14],[10,-23]],hot?C_FILL2:C_FILL);
  arc(ctx,0,-24,11,Math.PI*0.1,Math.PI*0.9,2.4,C_HI);
  line(ctx,0,-14,0,27,1.8,C_MD);
  disc(ctx,0,-6,2,C_HI); disc(ctx,0,3,2,C_HI); disc(ctx,0,12,2,C_HI);
  line(ctx,-12,20,12,20,1.6,C_DIM);
 } else if(i===5){ // glasses in their case
  poly(ctx,[[-30,16],[30,16],[24,29],[-24,29]],2.1,C_MD,true);
  fillPoly(ctx,[[-29,17],[29,17],[23,28],[-23,28]],C_FILL);
  ring(ctx,-14,-4,12,w,c); ring(ctx,14,-4,12,w,c);
  arc(ctx,0,-8,5,Math.PI*1.05,Math.PI*1.95,2.4,c);
  line(ctx,-26,-8,-33,-18,2.4,c); line(ctx,26,-8,33,-18,2.4,c);
  line(ctx,-20,4,-9,-11,1.8,C_DIM); line(ctx,8,4,19,-11,1.8,C_DIM);
  disc(ctx,-14,-4,2,C_HI); disc(ctx,14,-4,2,C_HI);
 } else if(i===6){ // sake bottle and cup, crossed out
  poly(ctx,[[-20,27],[-20,-2],[-13,-12],[-13,-26],[-3,-26],[-3,-12],[4,-2],
    [4,27]],w,c,true);
  fillPoly(ctx,[[-19,26],[-19,-1],[-12,-11],[-12,-25],[-4,-25],[-4,-11],
    [3,-1],[3,26]],hot?C_FILL2:C_FILL);
  poly(ctx,[[-16,2],[0,2],[0,16],[-16,16]],1.8,C_MD,true);
  disc(ctx,-8,9,3.4,C_HI);
  poly(ctx,[[12,10],[30,10],[26,24],[16,24]],2.2,c,true);
  wave(ctx,13,13,29,C_MD,1.8,2);
  line(ctx,-29,-31,31,31,3.4,C_HI); line(ctx,31,-31,-29,31,3.4,C_HI);
 } else { // bed under the moon, early night
  arc(ctx,20,-22,10,Math.PI*0.4,Math.PI*1.6,2.6,c);
  arc(ctx,24,-22,9,Math.PI*0.45,Math.PI*1.55,2.2,C_MD);
  disc(ctx,-24,-26,2.2,C_HI); disc(ctx,-8,-31,1.9,C_MD);
  line(ctx,-32,24,-32,-8,3.4,c); line(ctx,32,24,32,2,3,c);
  poly(ctx,[[-32,10],[32,10],[32,24],[-32,24]],w,c,true);
  fillPoly(ctx,[[-31,11],[31,11],[31,23],[-31,23]],hot?C_FILL2:C_FILL);
  ctx.fillStyle='#000000'; rr(ctx,-28,-4,17,13,4); ctx.fill();
  ctx.strokeStyle=C_MD; ctx.lineWidth=2; rr(ctx,-28,-4,17,13,4); ctx.stroke();
  arc(ctx,8,10,20,Math.PI*1.08,Math.PI*1.92,2.4,c);
  wave(ctx,17,-6,28,C_DIM,1.7,2.4);
  line(ctx,-26,24,-26,30,2.8,c); line(ctx,26,24,26,30,2.8,c);
 }
 ctx.restore(); }
function kkBack(ctx,band){ var i,k;
 for(i=0;i<9;i++)line(ctx,26+i*52,38,26+i*52,202,1.1,C_FAINT);
 line(ctx,0,202,452,202,3,C_MD); line(ctx,0,210,452,210,1.5,C_DIM);
 for(i=0;i<12;i++)line(ctx,18+i*38,202,6+i*38,210,1.2,C_FAINT);
 // clinic sign with cross, top left
 ctx.fillStyle=C_FILL2; rr(ctx,8,5,108,29,5); ctx.fill();
 ctx.strokeStyle=C_MD; ctx.lineWidth=2.2; rr(ctx,8,5,108,29,5); ctx.stroke();
 ring(ctx,26,19,9,2,C_HI);
 line(ctx,26,13,26,25,3.4,C_HI); line(ctx,20,19,32,19,3.4,C_HI);
 textC(ctx,'健康診断',74,26,'bold 16px sans-serif',C_HI);
 // wall clock, top right
 ring(ctx,424,20,13,2.2,C_MD); ring(ctx,424,20,10,1.2,C_FAINT);
 line(ctx,424,20,424,12,2.4,C_HI); line(ctx,424,20,430,24,2.4,C_HI);
 disc(ctx,424,20,2,C_HI);
 if(!band)return;
 // waiting chairs and a plant, left
 for(k=0;k<3;k++){ var cx=26+k*30;
  poly(ctx,[[cx-11,66],[cx+11,66],[cx+11,80],[cx-11,80]],1.9,C_DIM,true);
  line(ctx,cx-13,86,cx+13,86,3,C_DIM);
  line(ctx,cx-10,86,cx-10,100,2.2,C_DIM); line(ctx,cx+10,86,cx+10,100,2.2,C_DIM);
  line(ctx,cx-11,80,cx-11,86,1.8,C_DIM); line(ctx,cx+11,80,cx+11,86,1.8,C_DIM); }
 poly(ctx,[[104,100],[118,100],[115,86],[107,86]],2,C_DIM,true);
 for(k=0;k<5;k++){ var pa=-Math.PI/2+(k-2)*0.5;
  line(ctx,111,86,111+Math.cos(pa)*15,86+Math.sin(pa)*15,1.9,C_MD);
  disc(ctx,111+Math.cos(pa)*16,86+Math.sin(pa)*16,2.6,C_MD); }
 // chest X-ray lightbox
 ctx.fillStyle=C_FILL; ctx.fillRect(130,42,58,58);
 poly(ctx,[[130,42],[188,42],[188,100],[130,100]],2.2,C_DIM,true);
 line(ctx,130,50,188,50,1.4,C_FAINT);
 for(k=0;k<5;k++)disc(ctx,159,56+k*9,1.9,C_DIM);
 for(k=0;k<3;k++){ arc(ctx,156,60+k*13,12,Math.PI*0.55,Math.PI*1.25,1.8,C_MD);
  arc(ctx,162,60+k*13,12,Math.PI*1.75,Math.PI*2.45,1.8,C_MD); }
 // eye chart with Landolt rings shrinking down the rows
 ctx.fillStyle=C_FILL; ctx.fillRect(198,42,46,58);
 poly(ctx,[[198,42],[244,42],[244,100],[198,100]],2.2,C_DIM,true);
 arc(ctx,221,56,9,0.55,Math.PI*2-0.55,3.4,C_MD);
 arc(ctx,212,76,6,Math.PI*0.55,Math.PI*2.45,2.8,C_MD);
 arc(ctx,230,76,6,Math.PI*1.05,Math.PI*2.95,2.8,C_MD);
 arc(ctx,214,92,4,Math.PI*1.55,Math.PI*3.45,2.2,C_DIM);
 arc(ctx,228,92,4,-0.5,Math.PI*1.5,2.2,C_DIM);
 // window blinds
 poly(ctx,[[254,42],[316,42],[316,86],[254,86]],2,C_DIM,true);
 for(k=0;k<6;k++)line(ctx,256,49+k*6,314,49+k*6,1.6,C_FAINT);
 line(ctx,285,42,285,86,1.6,C_DIM); line(ctx,250,90,320,90,2.6,C_DIM);
 // file shelf with chart folders
 line(ctx,330,100,376,100,3,C_DIM); line(ctx,330,72,376,72,2.2,C_DIM);
 for(k=0;k<6;k++){ var fx=334+k*7;
  poly(ctx,[[fx,72],[fx+5,72],[fx+5,100],[fx,100]],1.5,k%2?C_DIM:C_FAINT,true); }
 textC(ctx,'受付',353,64,'bold 12px sans-serif',C_MD);
 // consultation room door, right
 poly(ctx,[[388,40],[438,40],[438,102],[388,102]],2.4,C_DIM,true);
 poly(ctx,[[394,48],[432,48],[432,102],[394,102]],1.6,C_FAINT,true);
 ctx.fillStyle='#000000'; ctx.fillRect(398,43,30,17);
 textC(ctx,'診察室',413,56,'bold 11px sans-serif',C_MD);
 disc(ctx,426,78,2.6,C_MD);
 for(k=0;k<4;k++)line(ctx,398+k*9,62,398+k*9,98,1.1,C_FAINT); }
function kkPick(big,idx){ var i;
 var prepKeys=['絶食','保険証','問診票を記入','受診券を用意','服装','眼鏡','お酒','寝て'];
 for(i=0;i<8;i++)if(big.indexOf(prepKeys[i])>=0)
  return {t:'p',i:i,name:kkPrepShort[i]};
 for(i=0;i<6;i++)if(big===kkFlow[i])return {t:'s',i:i,name:kkFlowShort[i]};
 for(i=0;i<8;i++)if(big===kkExams[i])return {t:'e',i:i,name:kkExamShort[i]};
 var sel=Math.max(0,Math.min(5,idx||0));
 return {t:'s',i:sel,name:kkFlowShort[sel]}; }
function kkGlyph(ctx,pick,x,y,s,c,hot){
 if(pick.t==='e')kkExam(ctx,pick.i,x,y,s,c,hot);
 else if(pick.t==='p')kkPrep(ctx,pick.i,x,y,s,c,hot);
 else kkStation(ctx,pick.i,x,y,s,c,hot); }
export function draw(page,kind,list){ var ctx=canvas(page,'cv'); if(!ctx)return;
 ctx.fillStyle='#000000'; ctx.fillRect(0,0,452,252);
 var d=page.data||{},i,big=String(d.big||''),detail=String(d.detail||'');
 if(kind==='check'){ var pick=kkPick(big,page._idx||0);
  kkBack(ctx,true);
  ctx.fillStyle='#000000'; ctx.fillRect(198,0,254,228);
  ctx.fillStyle='#000000'; ctx.beginPath();
  ctx.arc(104,112,70,0,Math.PI*2); ctx.fill();
  ring(ctx,104,112,70,2.4,C_HI); ring(ctx,104,112,78,1.3,C_FAINT);
  kkGlyph(ctx,pick,104,110,1.85,C_HI,true);
  var nw=textW(pick.name,13)+20; ctx.fillStyle='#000000';
  ctx.fillRect(104-nw/2,190,nw,22);
  textC(ctx,pick.name,104,206,'bold 13px sans-serif',C_HI);
  beam(ctx,182,112,240,112); disc(ctx,240,112,4,C_HI);
  var bl=kkWrap(big||pick.name,9,3),dl=kkWrap(detail,13,4);
  for(i=0;i<bl.length;i++)
   textC(ctx,bl[i],344,64+i*27,'bold 19px sans-serif',C_HI);
  line(ctx,282,58+bl.length*27,406,58+bl.length*27,2,C_DIM);
  disc(ctx,344,58+bl.length*27,3,C_HI);
  for(i=0;i<dl.length;i++)
   textC(ctx,dl[i],344,84+bl.length*27+i*21,'13px sans-serif',C_MD);
 } else if(kind==='index'&&page._mode===1){
  var esel=Math.max(0,Math.min(7,page._idx||0));
  kkBack(ctx,false);
  kkTitle(ctx,big||kkExams[esel],27,17);
  beam(ctx,226,40,[62,164,266,368][esel%4],(esel<4?92:164)-38);
  for(i=0;i<8;i++){ var ex=[62,164,266,368][i%4],ey=i<4?92:164,hot=i===esel;
   if(hot){ ring(ctx,ex,ey,36,2.6,C_HI); ring(ctx,ex,ey,42,1.3,C_FAINT); }
   kkExam(ctx,i,ex,ey,hot?0.86:0.76,hot?C_HI:C_MD,hot);
   var ew=textW(kkExamShort[i],11)+14; ctx.fillStyle='#000000';
   ctx.fillRect(ex-ew/2,ey+38,ew,17);
   textC(ctx,kkExamShort[i],ex,ey+51,
     (hot?'bold 11px':'11px')+' sans-serif',hot?C_HI:C_DIM); }
 } else { var n=kind==='record'?Math.min(6,recordsOf(page).length):-1;
  var sel=Math.max(0,Math.min(5,page._idx||0));
  kkBack(ctx,true);
  if(kind!=='record')beam(ctx,226,38,kkSX[sel],104);
  for(i=0;i<6;i++){ var on=kind==='record'?(i<n):(i===sel);
   if(on){ ring(ctx,kkSX[i],142,37,2.6,C_HI);
    ring(ctx,kkSX[i],142,43,1.3,C_FAINT); }
   kkStation(ctx,i,kkSX[i],142,on?1.0:0.9,on?C_HI:C_DIM,on);
   if(kind==='record'){ disc(ctx,kkSX[i]+30,112,4.4,i<n?C_HI:C_FAINT);
    if(i<n){ line(ctx,kkSX[i]+27,112,kkSX[i]+30,115,2,'#000000');
     line(ctx,kkSX[i]+30,115,kkSX[i]+34,108,2,'#000000'); } }
   var lw=textW(kkFlowShort[i],11)+13; ctx.fillStyle='#000000';
   ctx.fillRect(kkSX[i]-lw/2,184,lw,17);
   textC(ctx,kkFlowShort[i],kkSX[i],197,
     (on?'bold 11px':'11px')+' sans-serif',on?C_HI:C_DIM); }
  if(kind==='record'){
   kkTitle(ctx,big||('記録は'+n+'件です。'),27,17);
   var rl=kkWrap(detail,36,2);
   for(i=0;i<rl.length;i++)
    textC(ctx,rl[i],226,212+i*13,'11px sans-serif',C_MD);
  } else {
   kkTitle(ctx,big||kkFlow[sel],27,17);
   line(ctx,kkSX[0],217,kkSX[5],217,1.8,C_DIM);
   for(i=0;i<6;i++){ var done=i<sel,cur=i===sel;
    disc(ctx,kkSX[i],217,8,cur?C_HI:'#000000');
    ring(ctx,kkSX[i],217,8,1.8,cur||done?C_HI:C_DIM);
    textC(ctx,String(i+1),kkSX[i],221,'bold 10px sans-serif',
      cur?'#000000':(done?C_HI:C_DIM));
    if(i<5)poly(ctx,[[kkSX[i]+30,213],[kkSX[i]+38,217],[kkSX[i]+30,221]],
      1.8,C_DIM,true); } } }
 labels(ctx,page,list); errStamp(ctx,page); }
