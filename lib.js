import wx from 'wx';
export var VERSION = '1.1.0';
export var C_HI = '#7dff9e';
export var C_MD = '#40ff5e';
export var C_DIM = 'rgba(64,255,94,0.45)';
export var C_FAINT = 'rgba(64,255,94,0.18)';
export var C_FILL = '#06220f';
export var C_FILL2 = '#0a2f16';
// keyup ledger: GlobalHook ignored; keydown records, paired keyup always
// swallowed however long held, orphan keyup executes; auto-repeat keydown
// does not re-execute; ledger is module-level so it is shared across pages.
var _keyDownAt = {};
export function keyOnce(key, phase) {
  if (key === 'GlobalHook') return false; // host prefix, explicitly ignored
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

// Ferry crossing the strait: the hull in section with its wake, twelve photo
// items as lamps on the two headlands, one lamp lit per ticked item (v1.1.0).
// Mechanism, content, storage key, error codes unchanged from v1.0.0.
var SPOTS = ['Ferry Terminal', 'Te Papa Steps', 'Cable Car Top', 'Oriental Bay', 'Mt Victoria', 'Wellington Museum'];
var LAMP = [[52,74],[86,58],[128,84],[162,62],[204,80],[238,56],[282,78],[314,60],[354,82],[386,58],[416,76],[438,96]];
function hills(ctx) {
  fillPoly(ctx, [[0,226],[0,96],[70,58],[150,92],[226,54],[310,90],[386,52],[452,88],[452,226]], C_FILL);
  poly(ctx, [[0,96],[70,58],[150,92],[226,54],[310,90],[386,52],[452,88]], 2, 'rgba(64,255,94,0.5)');
  var i; for (i=0;i<10;i++){ var x=18+i*46; poly(ctx,[[x,226],[x+10,150-(i%3)*18],[x-2,110-(i%4)*10]],1.1,C_FAINT); }
  wave(ctx, 206, 0, 452, 'rgba(64,255,94,0.35)', 1.6, 4);
  wave(ctx, 218, 0, 452, 'rgba(64,255,94,0.22)', 1.4, 3);
}
function ferry(ctx, x, y, s, c) {
  // hull in section, superstructure, funnel with smoke, wake astern
  fillPoly(ctx, [[x-58*s,y],[x+52*s,y],[x+66*s,y-16*s],[x-44*s,y-16*s]], C_FILL2);
  poly(ctx, [[x-58*s,y],[x+52*s,y],[x+66*s,y-16*s],[x-44*s,y-16*s]], 2.2, c, true);
  rr(ctx, x-38*s, y-38*s, 72*s, 22*s, 3); ctx.fillStyle=C_FILL; ctx.fill(); ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.stroke();
  var i; for (i=0;i<6;i++){ disc(ctx, x-28*s+i*12*s, y-27*s, 2.6*s, i%2?C_HI:C_MD); }
  poly(ctx, [[x+34*s,y-38*s],[x+34*s,y-52*s],[x+48*s,y-52*s],[x+44*s,y-38*s]], 2, c, true); // bridge
  line(ctx, x-30*s, y-38*s, x-30*s, y-58*s, 5*s, c); // funnel
  steam(ctx, x-34*s, y-60*s, 22*s, C_DIM, 2); steam(ctx, x-24*s, y-60*s, 16*s, C_FAINT, 2);
  line(ctx, x+58*s, y-16*s, x+58*s, y-44*s, 1.8, c); disc(ctx, x+58*s, y-46*s, 2.4*s, C_HI); // mast light
  for (i=0;i<4;i++) wave(ctx, y+6*s+i*6*s, x-58*s-i*26*s, x-6*s, 'rgba(125,255,158,'+(0.55-i*0.11)+')', 2, 3);
  poly(ctx, [[x+66*s,y-4*s],[x+92*s,y+4*s],[x+66*s,y+8*s]], 1.6, 'rgba(125,255,158,0.5)'); // bow wave
}
function spotIcon(ctx, i, x, y, s, c) {
  var k;
  if (i===0){ // terminal: arched shed + gangway
    poly(ctx,[[x-26*s,y],[x-26*s,y-20*s],[x,y-34*s],[x+26*s,y-20*s],[x+26*s,y]],2.2,c);
    arc(ctx,x,y-2*s,13*s,Math.PI,0,2,c); line(ctx,x+26*s,y-8*s,x+42*s,y+2*s,2,c);
  } else if (i===1){ // museum steps
    for(k=0;k<4;k++) poly(ctx,[[x-30*s+k*7*s,y-k*8*s],[x+30*s-k*7*s,y-k*8*s],[x+30*s-k*7*s,y-(k+1)*8*s]],2,c);
    line(ctx,x,y-32*s,x,y-46*s,2,c); disc(ctx,x,y-48*s,3*s,c);
  } else if (i===2){ // cable car on its wire
    line(ctx,x-42*s,y-42*s,x+42*s,y-30*s,1.8,c); line(ctx,x,y-36*s,x,y-22*s,2,c);
    rr(ctx,x-16*s,y-22*s,32*s,26*s,4); ctx.strokeStyle=c; ctx.lineWidth=2.2; ctx.stroke();
    line(ctx,x-16*s,y-10*s,x+16*s,y-10*s,1.6,c); line(ctx,x,y-22*s,x,y+4*s,1.4,c);
  } else if (i===3){ // bay fountain
    arc(ctx,x,y,26*s,Math.PI,0,2.2,c); line(ctx,x-26*s,y,x+26*s,y,2,c);
    for(k=-2;k<=2;k++){ ctx.strokeStyle=c; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(x,y-8*s); ctx.quadraticCurveTo(x+k*11*s,y-44*s,x+k*15*s,y-6*s); ctx.stroke(); }
    disc(ctx,x,y-14*s,3*s,c);
  } else if (i===4){ // lookout telescope on tripod
    poly(ctx,[[x-24*s,y-30*s],[x+22*s,y-44*s],[x+28*s,y-34*s],[x-16*s,y-20*s]],2.2,c,true);
    line(ctx,x-2*s,y-22*s,x-14*s,y+6*s,2,c); line(ctx,x-2*s,y-22*s,x+12*s,y+6*s,2,c); line(ctx,x-2*s,y-22*s,x-1*s,y+6*s,2,c);
    disc(ctx,x+34*s,y-40*s,2.6*s,C_HI);
  } else { // museum anchor
    ring(ctx,x,y-40*s,6*s,2.2,c); line(ctx,x,y-34*s,x,y+4*s,2.6,c); line(ctx,x-16*s,y-24*s,x+16*s,y-24*s,2.2,c);
    arc(ctx,x,y-8*s,20*s,0.15*Math.PI,0.85*Math.PI,2.6,c);
    poly(ctx,[[x-20*s,y-2*s],[x-27*s,y-12*s],[x-12*s,y-10*s]],2,c); poly(ctx,[[x+20*s,y-2*s],[x+27*s,y-12*s],[x+12*s,y-10*s]],2,c);
  }
}
function lamps(ctx, checks, hotSpot) {
  var i; for (i=0;i<12;i++){
    var lit = checks && checks[String(i)], hot = Math.floor(i/2)===hotSpot;
    var x=LAMP[i][0], y=LAMP[i][1];
    line(ctx,x,y+14,x,y,1.6,hot?C_HI:C_DIM);
    if (lit){ disc(ctx,x,y-3,5,C_HI); ring(ctx,x,y-3,9,1.4,'rgba(125,255,158,0.6)'); }
    else ring(ctx,x,y-3,hot?5:4,1.8,hot?C_HI:C_DIM);
  }
}
function checksOf(page){ try{ var st=page._load(); return (st&&st.checks)||{}; }catch(e){ return {}; } }
function doneOf(checks){ var d=0,i; for(i=0;i<12;i++) if(checks[String(i)]) d++; return d; }
export function draw(page, kind, list) {
  var ctx = canvas(page, 'cv'); if (!ctx) return;
  ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
  var i;
  if (kind === 'index') {
    var idx = page._idx || 0, checks = checksOf(page), done = doneOf(checks);
    hills(ctx); lamps(ctx, checks, idx);
    ferry(ctx, 226, 168, 1.05, C_MD);
    spotIcon(ctx, idx, 226, 128, 0.85, C_HI);
    textC(ctx, SPOTS[idx], 226, 34, 'bold 17px sans-serif', C_HI);
    textC(ctx, done + ' / 12 lamps lit', 226, 196, '13px sans-serif', C_MD);
    for (i=0;i<6;i++){ var x=151+i*30; if(i===idx) disc(ctx,x,214,4,C_HI); else ring(ctx,x,214,3.4,1.5,C_DIM); }
  } else if (kind === 'photo') {
    var spot = page._spot || 0, sub = page._sub || 0, marks = page._marks || [];
    hills(ctx);
    // viewfinder corners around the current scene
    var vx=96, vy=26, vw=260, vh=158, cl=26;
    poly(ctx,[[vx,vy+cl],[vx,vy],[vx+cl,vy]],2.6,C_HI); poly(ctx,[[vx+vw-cl,vy],[vx+vw,vy],[vx+vw,vy+cl]],2.6,C_HI);
    poly(ctx,[[vx,vy+vh-cl],[vx,vy+vh],[vx+cl,vy+vh]],2.6,C_HI); poly(ctx,[[vx+vw-cl,vy+vh],[vx+vw,vy+vh],[vx+vw,vy+vh-cl]],2.6,C_HI);
    spotIcon(ctx, spot, 226, 140, 1.9, C_HI);
    ferry(ctx, 226, 214, 0.62, C_DIM);
    textC(ctx, SPOTS[spot], 226, 50, 'bold 16px sans-serif', C_HI);
    // the two items of this spot as lamps, current one ringed
    for (i=0;i<2;i++){
      var lx=196+i*60, lit=marks[spot*2+i];
      if (lit) disc(ctx,lx,168,6,C_HI); else ring(ctx,lx,168,6,2,C_MD);
      if (i===sub) ring(ctx,lx,168,11,1.6,'rgba(125,255,158,0.7)');
    }
    // film frame: filled once a photo is kept
    rr(ctx, 18, 40, 52, 38, 4); ctx.strokeStyle=page._photo?C_HI:C_DIM; ctx.lineWidth=2; ctx.stroke();
    if (page._photo){ fillPoly(ctx,[[24,72],[40,54],[50,64],[58,56],[66,72]],C_FILL2); disc(ctx,56,50,4,C_HI); }
    textC(ctx, page._photo?'photo kept':'no photo', 44, 92, '10px sans-serif', page._photo?C_HI:C_DIM);
    // head-turn arrows
    poly(ctx,[[52,140],[34,152],[52,164]],2.4,C_MD); poly(ctx,[[400,140],[418,152],[400,164]],2.4,C_MD);
    var done2=0; for(i=0;i<marks.length;i++) if(marks[i]) done2++;
    textC(ctx, done2 + ' / 12 ticked', 226, 206, '12px sans-serif', C_MD);
    for (i=0;i<12;i++){ var x2=151+i*14; if(marks[i]) disc(ctx,x2,220,3,C_HI); else ring(ctx,x2,220,2.6,1.2,C_DIM); }
  } else {
    // record: the wake route across the strait, a flag per finished walk
    hills(ctx);
    var recs = recordsOf(page), checks2 = checksOf(page);
    lamps(ctx, checks2, -1);
    ctx.strokeStyle='rgba(125,255,158,0.65)'; ctx.lineWidth=2.2; ctx.setLineDash([7,6]);
    ctx.beginPath(); ctx.moveTo(24,196); ctx.bezierCurveTo(140,150,300,214,404,158); ctx.stroke(); ctx.setLineDash([]);
    ferry(ctx, 392, 150, 0.66, C_MD);
    textC(ctx, 'Finished walks: ' + recs.length, 226, 34, 'bold 16px sans-serif', C_HI);
    if (!recs.length) textC(ctx, 'No finished walk yet', 226, 120, '13px sans-serif', C_DIM);
    for (i=0;i<Math.min(recs.length,8);i++){
      var fx=52+i*48, fy=196-Math.sin(i/7*Math.PI)*34;
      line(ctx,fx,fy,fx,fy-30,2,C_MD);
      fillPoly(ctx,[[fx,fy-30],[fx+20,fy-23],[fx,fy-16]], i%2?C_FILL2:'rgba(64,255,94,0.35)');
      poly(ctx,[[fx,fy-30],[fx+20,fy-23],[fx,fy-16]],1.6,C_HI,true);
    }
    textC(ctx, doneOf(checks2) + ' / 12 lamps lit now', 226, 220, '12px sans-serif', C_MD);
  }
  errStamp(ctx, page);
  labels(ctx, page, list);
  if (ctx.flush) ctx.flush();
}
