<script def>
{
  "title": "Opal Colour Match",
  "navigationBarTitleText": "Opal Colour Match"
}
</script>

<script setup>
import wx from 'wx';

const KEY = "australiaGamesShuuV1";
const SLUG = "australia-games-shuu";
const GI = 9;
const GNAME = "Opal Colour Match";
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._opt = 0; this._done = false; this._score = 0; this._recompute(); },
  onReady() { this._draw(); },
  onShow() { this._recompute(); },
  _recompute() { var st = this._load(); var best = (st.best && st.best[String(GI)]) ? st.best[String(GI)] : 0; var d = {}; d.status = "Nod to play - settling writes a record"; d.r0 = "What colour is the base stone of a black opal?"; var i; for (i = 0; i < 3; i++) { d['r' + (i + 1)] = ((i === this._opt ? '> ' : '- ') + ["Black", "White", "Yellow"][i]); } d.r4 = this._done ? ("Score: " + this._score) : ''; d.r5 = "Best: " + best; d.big = this._done ? ("Settled " + this._score) : ["Black", "White", "Yellow"][this._opt]; d.detail = "Best kept across sessions"; d.guide = "Nod or tap Count - Finish settles early - Back returns to the hub"; d.evt = 'EVT: quiz opt ' + this._opt; this.setData(d); this._draw(); },
  _settle() { this._done = true; this._score = (this._opt === 0) ? 10 : 0; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: GNAME, item: this._score + ' / 10', at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.best[String(GI)] || this._score > st.best[String(GI)]) st.best[String(GI)] = this._score; this._save(st); this._speak("Score: " + this._score); this._recompute(); },
  actionTap() { if (this._done) { this._nav('/pages/index/index'); return; } this._settle(); },
  secondTap() { if (this._done) { this._nav('/pages/index/index'); return; } this._opt = (this._opt + 1) % 3; this._recompute(); },
  primaryTap() { this.actionTap(); },
  nextTap() { this.secondTap(); },
  prevTap() { this._recompute(); },
  speakTap() { this._speak("What colour is the base stone of a black opal?"); },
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
    // Black opal underground: faceted stone in the strata, pick beside it.
    var i;
    for (i = 0; i < 5; i++) {
      var pts = [];
      for (var k = 0; k <= 20; k++) { var t = k / 20; pts.push([14 + t * 424, 58 + i * 34 + Math.sin(t * 7 + i * 2) * 5]); }
      this._ln(ctx, pts, 'rgba(64,255,94,' + (0.14 + i * 0.05).toFixed(2) + ')', 1.4);
    }
    var cx = 226, cy = 108;
    var gem = [[cx - 74, cy - 26], [cx - 38, cy - 58], [cx + 38, cy - 58], [cx + 74, cy - 26], [cx, cy + 66]];
    this._ln(ctx, gem, '#7dff9e', 2.8, true);
    this._ln(ctx, [[cx - 74, cy - 26], [cx + 74, cy - 26]], '#35e065', 1.8);
    this._ln(ctx, [[cx - 38, cy - 58], [cx - 26, cy - 26], [cx, cy + 66]], 'rgba(64,255,94,0.65)', 1.5);
    this._ln(ctx, [[cx + 38, cy - 58], [cx + 26, cy - 26], [cx, cy + 66]], 'rgba(64,255,94,0.65)', 1.5);
    this._ln(ctx, [[cx - 26, cy - 26], [cx + 26, cy - 26]], 'rgba(64,255,94,0.65)', 1.5);
    this._ln(ctx, [[cx - 38, cy - 58], [cx + 38, cy - 58]], 'rgba(64,255,94,0.65)', 1.5);
    for (i = 0; i < 5; i++) {
      var sx = cx - 52 + i * 26, sy = cy - 6 + (i % 2) * 22;
      this._ln(ctx, [[sx - 6, sy], [sx + 6, sy]], '#7dff9e', 1.6);
      this._ln(ctx, [[sx, sy - 6], [sx, sy + 6]], '#7dff9e', 1.6);
    }
    // pickaxe
    ctx.save(); ctx.translate(384, 128); ctx.rotate(0.7);
    this._ln(ctx, [[0, -58], [0, 58]], '#35e065', 4);
    ctx.strokeStyle = '#7dff9e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -34, 40, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.restore();
    this._t(ctx, 'What colour is the base stone', 24, 28, 'bold 16px sans-serif', '#7dff9e');
    this._t(ctx, 'of a black opal?', 24, 48, 'bold 16px sans-serif', '#7dff9e');
    this._opts(ctx, ['Black', 'White', 'Yellow'], this._opt, 208, 'gem');
  }

};

</script>

<page>
  <view class="page">
    <view class="head"><text class="title">OPAL COLOUR MATCH</text><text class="status">{{ status }}</text></view>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <view class="btnrow"><button class="btn main" bindtap="actionTap">ANSWER</button><button class="btn" bindtap="secondTap">NEXT</button><button class="btn" bindtap="backTap">BACK</button><button class="btn" bindtap="speakTap">SPEAK</button></view>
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
