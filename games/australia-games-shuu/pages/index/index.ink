<script def>
{
  "title": "Australia Games",
  "navigationBarTitleText": "Australia Games"
}
</script>

<script setup>
import wx from 'wx';

const KEY = "australiaGamesShuuV1";
const SLUG = "australia-games-shuu";
const TOOLS = [{"name": "Boomerang Count", "url": "/pages/g01/index"}, {"name": "AFL Direction", "url": "/pages/g02/index"}, {"name": "Cricket Quiz", "url": "/pages/g03/index"}, {"name": "Bush Dance Steps", "url": "/pages/g04/index"}, {"name": "Wallaby Count", "url": "/pages/g05/index"}, {"name": "Surf Colour Match", "url": "/pages/g06/index"}, {"name": "Didgeridoo Direction", "url": "/pages/g07/index"}, {"name": "Barbie Cook Steps", "url": "/pages/g08/index"}, {"name": "Wombat Count", "url": "/pages/g09/index"}, {"name": "Opal Colour Match", "url": "/pages/g10/index"}, {"name": "Billabong Steps", "url": "/pages/g11/index"}, {"name": "Stockman Direction", "url": "/pages/g12/index"}, {"name": "Emu Count", "url": "/pages/g13/index"}, {"name": "Koala Quiz", "url": "/pages/g14/index"}, {"name": "Lamington Steps", "url": "/pages/g15/index"}, {"name": "Cricket Arithmetic", "url": "/pages/g16/index"}, {"name": "Swell Direction", "url": "/pages/g17/index"}, {"name": "Boomerang Arithmetic", "url": "/pages/g18/index"}, {"name": "Outback Arithmetic", "url": "/pages/g19/index"}, {"name": "Australia Record", "url": "/pages/g20/index"}];
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onReady() { this._draw(); },
  onShow() { this._idx = 0; this._recompute(); },
  _recompute() { var st = this._load(); var d = {}; d.status = "20 games on one continent board"; var i; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '> ' : '- ') + TOOLS[ti].name); } d.r5 = ''; d.big = TOOLS[this._idx].name; d.detail = "Best: " + ((st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : "none yet") + " settled records: " + (st.records ? st.records.length : 0); d.guide = "Swipe to pick a game - Nod or tap Open to start it"; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  primaryTap() { this.openTap(); },
  speakTap() { this._speak(TOOLS[this._idx].name); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.code || event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.code || event.key) >= 0) event.preventDefault(); },

  // ---------- v1.1.0 drawn interface (canvas 452x252, monochrome green) ----------
  // The continent is the board; every game is a landmark on it and
  // each page draws its own mechanism. Interface layer only: game
  // logic, content, storage, error codes and permissions unchanged.
  _t(ctx, s, x, y, f, c, a) { ctx.font = f; ctx.fillStyle = c; ctx.textAlign = a || 'left'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; },
  _ln(ctx, pts, c, w, close) { ctx.strokeStyle = c; ctx.lineWidth = w || 1.5; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); ctx.stroke(); },
  _ci(ctx, x, y, r, c, w, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = c; ctx.fill(); } else { ctx.strokeStyle = c; ctx.lineWidth = w || 1.5; ctx.stroke(); } },
  _ell(ctx, cx, cy, rx, ry, c, w, fill) { var pts = []; for (var i = 0; i <= 40; i++) { var a = i / 40 * Math.PI * 2; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } if (fill) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]); ctx.closePath(); ctx.fill(); } else this._ln(ctx, pts, c, w, true); },
  _au(ctx, x, y, w, h, c, lw) {
    var AU = [[0.08,0.60],[0.05,0.44],[0.10,0.28],[0.18,0.19],[0.27,0.15],[0.34,0.18],[0.38,0.12],[0.44,0.16],[0.50,0.20],[0.56,0.14],[0.60,0.03],[0.63,0.12],[0.66,0.20],[0.72,0.27],[0.78,0.36],[0.82,0.46],[0.80,0.56],[0.74,0.66],[0.66,0.70],[0.58,0.68],[0.52,0.73],[0.44,0.72],[0.36,0.77],[0.27,0.76],[0.18,0.79],[0.11,0.70]];
    var pts = []; for (var i = 0; i < AU.length; i++) pts.push([x + AU[i][0] * w, y + AU[i][1] * h]);
    this._ln(ctx, pts, c, lw || 2, true);
    this._ln(ctx, [[x + 0.68 * w, y + 0.80 * h], [x + 0.75 * w, y + 0.80 * h], [x + 0.71 * w, y + 0.89 * h]], c, lw || 2, true);
  },
  _head(ctx, x, y, r, ang) {
    this._ci(ctx, x, y, r, '#7dff9e', 2);
    var nx = x + Math.sin(ang) * r, ny = y - Math.cos(ang) * r;
    this._ln(ctx, [[x, y], [nx, ny]], '#7dff9e', 2);
    this._ci(ctx, nx, ny, 2.5, '#7dff9e', 1, true);
    var px = Math.cos(ang) * r * 0.85, py = Math.sin(ang) * r * 0.85;
    this._ci(ctx, x + px, y + py, 2, '#35e065', 1, true);
    this._ci(ctx, x - px, y - py, 2, '#35e065', 1, true);
  },
  _pips(ctx, x, y, n, filled, dx, r) { for (var i = 0; i < n; i++) this._ci(ctx, x + i * dx, y, r || 4, i < filled ? '#7dff9e' : 'rgba(64,255,94,0.35)', 1.2, i < filled); },
  _boom(ctx, x, y, s, ang) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = '#7dff9e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s, s * 0.55); ctx.quadraticCurveTo(0, -s * 0.5, s, s * 0.55); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(64,255,94,0.55)';
    ctx.beginPath(); ctx.moveTo(-s, s * 0.8); ctx.quadraticCurveTo(0, -s * 0.25, s, s * 0.8); ctx.stroke();
    ctx.restore();
  },
  _opts(ctx, labels, sel, y, shape) {
    for (var i = 0; i < 3; i++) {
      var x = 96 + i * 130, on = i === sel;
      var c = on ? '#7dff9e' : 'rgba(64,255,94,0.45)';
      if (shape === 'gem') this._ln(ctx, [[x - 20, y - 8], [x - 8, y - 22], [x + 8, y - 22], [x + 20, y - 8], [x, y + 18]], c, on ? 2.5 : 1.5, true);
      else if (shape === 'leaf') { this._ell(ctx, x, y - 4, 22, 11, c, on ? 2.5 : 1.5); this._ln(ctx, [[x - 22, y + 4], [x + 22, y - 12]], c, 1.2); }
      else if (shape === 'sign') { this._ln(ctx, [[x, y + 18], [x, y - 6]], c, 2.5); this._ln(ctx, [[x - 26, y - 22], [x + 26, y - 22], [x + 26, y - 4], [x - 26, y - 4]], c, on ? 2.5 : 1.5, true); }
      else if (shape === 'stump') { for (var k = -1; k <= 1; k++) this._ln(ctx, [[x + k * 9, y + 16], [x + k * 9, y - 18]], c, on ? 3 : 2); this._ln(ctx, [[x - 13, y - 18], [x + 13, y - 18]], c, 1.2); }
      else if (shape === 'wave') { for (var wv = 0; wv < 3; wv++) { var pts = []; for (var px = -26; px <= 26; px += 4) pts.push([x + px, y - 12 + wv * 10 + Math.sin(px / 8 + wv) * 3]); this._ln(ctx, pts, c, on ? 2.2 : 1.3); } }
      else { this._ci(ctx, x, y - 4, 17, c, on ? 2.5 : 1.5); this._ln(ctx, [[x - 12, y - 16], [x - 4, y - 4], [x - 12, y + 8]], c, 1.2); }
      if (on) this._ci(ctx, x, y - 4, 27, 'rgba(64,255,94,0.5)', 1.2);
      this._t(ctx, labels[i], x, y + 36, (on ? 'bold ' : '') + (labels[i].length > 12 ? '12px' : '14px') + ' sans-serif', on ? '#7dff9e' : 'rgba(64,255,94,0.6)', 'center');
    }
  },
  _guide(ctx, s) { this._t(ctx, s, 226, 244, '11px sans-serif', 'rgba(64,255,94,0.65)', 'center'); },
  _best() { var st = this._load(); return (st.best && st.best[String(GI)]) ? st.best[String(GI)] : 0; },
  _draw() {
    var ctx;
    try { ctx = wx.createCanvasContext('cv'); } catch (e) { return; }
    if (!ctx) return;
    try {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 252);
      this._scene(ctx);
      if (this._done) {
        ctx.save(); ctx.translate(392, 46); ctx.rotate(-0.22);
        this._ci(ctx, 0, 0, 33, '#7dff9e', 2.5); this._ci(ctx, 0, 0, 27, 'rgba(64,255,94,0.55)', 1.2);
        this._t(ctx, 'SETTLED', 0, 4, 'bold 11px sans-serif', '#7dff9e', 'center');
        ctx.restore();
      }
      this._t(ctx, 'v1.1.0', 6, 246, '9px monospace', 'rgba(64,255,94,0.45)');
      if (ctx.flush) ctx.flush();
    } catch (e) { /* drawing must never break play */ }
  },

  _scene(ctx) {
    // The continent is the board: 20 landmarks, swipe travels, nod opens.
    var POS = [[0.47,0.48],[0.70,0.68],[0.76,0.60],[0.60,0.50],[0.30,0.62],[0.84,0.50],[0.37,0.15],[0.57,0.69],[0.71,0.84],[0.44,0.60],[0.64,0.38],[0.28,0.30],[0.40,0.42],[0.79,0.42],[0.68,0.60],[0.10,0.63],[0.16,0.72],[0.52,0.34],[0.34,0.50],[0.76,0.66]];
    var bx = 8, by = 6, bw = 300, bh = 238;
    // latitude / longitude graticule, faint
    var i, pts;
    for (i = 1; i < 5; i++) this._ln(ctx, [[bx + bw * i / 5, by + 8], [bx + bw * i / 5, by + bh - 8]], 'rgba(64,255,94,0.10)', 1);
    for (i = 1; i < 4; i++) this._ln(ctx, [[bx + 8, by + bh * i / 4], [bx + bw - 8, by + bh * i / 4]], 'rgba(64,255,94,0.10)', 1);
    this._au(ctx, bx, by, bw, bh, '#35e065', 2.2);
    // dashed travel route through the landmarks in play order
    ctx.save(); if (ctx.setLineDash) ctx.setLineDash([3, 5]);
    pts = []; for (i = 0; i < 20; i++) pts.push([bx + POS[i][0] * bw, by + POS[i][1] * bh]);
    this._ln(ctx, pts, 'rgba(64,255,94,0.35)', 1.2);
    ctx.restore();
    for (i = 0; i < 20; i++) {
      var x = bx + POS[i][0] * bw, y = by + POS[i][1] * bh;
      if (i === this._idx) continue;
      this._ci(ctx, x, y, 3, '#35e065', 1, true);
      this._t(ctx, String(i + 1), x + 5, y + 3, '8px monospace', 'rgba(64,255,94,0.55)');
    }
    var sx = bx + POS[this._idx][0] * bw, sy = by + POS[this._idx][1] * bh;
    this._ci(ctx, sx, sy, 17, 'rgba(64,255,94,0.45)', 1.2);
    this._ci(ctx, sx, sy, 11, '#7dff9e', 2);
    this._head(ctx, sx, sy, 7, 0.6);
    this._t(ctx, 'N', bx + bw - 6, by + 16, 'bold 12px sans-serif', '#7dff9e', 'center');
    this._ln(ctx, [[bx + bw - 6, by + 34], [bx + bw - 6, by + 20]], '#7dff9e', 1.8);
    this._ln(ctx, [[bx + bw - 11, by + 26], [bx + bw - 6, by + 19], [bx + bw - 1, by + 26]], '#7dff9e', 1.8);
    // right rail: where you have travelled to
    var st = this._load();
    var best = (st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : 'none yet';
    this._t(ctx, 'THE BOARD', 322, 26, '10px monospace', 'rgba(64,255,94,0.6)');
    this._t(ctx, 'STOP ' + (this._idx + 1) + ' / 20', 322, 44, 'bold 15px sans-serif', '#7dff9e');
    var words = TOOLS[this._idx].name.split(' '), line = '', ly = 74;
    for (i = 0; i < words.length; i++) {
      if ((line + ' ' + words[i]).length > 13 && line) { this._t(ctx, line, 322, ly, 'bold 17px sans-serif', '#7dff9e'); ly += 21; line = words[i]; }
      else line = line ? line + ' ' + words[i] : words[i];
    }
    if (line) { this._t(ctx, line, 322, ly, 'bold 17px sans-serif', '#7dff9e'); ly += 21; }
    this._t(ctx, 'Best: ' + best, 322, ly + 8, '12px sans-serif', '#35e065');
    this._t(ctx, 'Settled: ' + (st.records ? st.records.length : 0), 322, ly + 26, '12px sans-serif', '#35e065');
    var prev = TOOLS[(this._idx + 19) % 20].name, next = TOOLS[(this._idx + 1) % 20].name;
    this._t(ctx, '< ' + prev, 322, 196, '10px sans-serif', 'rgba(64,255,94,0.55)');
    this._t(ctx, '> ' + next, 322, 212, '10px sans-serif', 'rgba(64,255,94,0.55)');
    this._t(ctx, 'Swipe travels the', 322, 232, '11px sans-serif', 'rgba(64,255,94,0.7)');
    this._t(ctx, 'board - nod opens', 322, 246, '11px sans-serif', 'rgba(64,255,94,0.7)');
  }

};

</script>

<page>
  <view class="page">
    <view class="head"><text class="title">AUSTRALIA GAMES</text><text class="status">{{ status }}</text></view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="btnrow"><button class="btn main" bindtap="openTap">OPEN</button><button class="btn" bindtap="nextTap">NEXT</button><button class="btn" bindtap="speakTap">SPEAK</button><button class="btn" bindtap="backTap">BACK</button></view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:6px 14px;box-sizing:border-box;position:relative;}
.head{display:flex;flex-direction:row;align-items:center;}
.title{color:#7dff9e;font-size:16px;font-weight:bold;white-space:nowrap;}
.status{flex:1;color:rgba(64,255,94,0.65);font-family:monospace;font-size:10px;text-align:right;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:252px;margin-top:3px;background-color:#000000;}
.btnrow{display:flex;flex-direction:row;margin-top:5px;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:8px;font-size:13px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;border-color:#40ff5e;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.55);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
