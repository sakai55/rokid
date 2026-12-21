<script def>
{
  "title": "甘酒色当て",
  "navigationBarTitleText": "甘酒色当て"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["hintTap", "confirmTap", "nextTap", "speakTap", "backTap"];
const LABELS = ["ヒント", "確定", "選択を変える", "音声案内", "もどる"];


const KEY = "oshogatsuGameShuuV1";
const DEF = {"selected": 0, "best": {}, "records": []};
const ROUNDS = [{"q": "甘酒の色は？", "opts": ["白", "赤", "緑"], "ans": 0, "hint": "温かい飲み物です"}, {"q": "おしるこの色は？", "opts": ["白", "小豆色", "緑"], "ans": 1, "hint": "甘い汁物です"}, {"q": "抹茶の色は？", "opts": ["赤", "白", "緑"], "ans": 2, "hint": "お茶の色です"}, {"q": "みかんの色は？", "opts": ["橙色", "青", "紫"], "ans": 0, "hint": "冬の果物です"}];
const GUIDE = "うなずきで確定する ・ ヒントボタンで助言が出る";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._sel = (typeof st.selected === 'number') ? st.selected : 0; this._round = 0; this._score = 0; this._opt = 0; this._done = false; this._hint = false; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't14', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = '甘酒色当ての問い'; var r = ROUNDS[Math.min(this._round, ROUNDS.length - 1)]; var i; for (i = 0; i < r.opts.length; i++) { d['r' + i] = ((i === this._opt && !this._done) ? '▶ ' : '・ ') + r.opts[i]; } d.big = this._done ? ('結果 ' + this._score + '点') : r.q; d.detail = this._done ? ('全' + ROUNDS.length + '問で' + this._score + '点でした。記録に残しました。') : ('第' + (this._round + 1) + '問 / 全' + ROUNDS.length + '問 ・ 現在 ' + this._score + '点' + (this._hint ? (' ・ ヒント: ' + r.hint) : '')); d.guide = GUIDE; d.evt = 'EVT: ' + this._round + '/' + ROUNDS.length + ' score ' + this._score; this.setData(d); },
  confirmTap() { if (this._done) { this._speak('もう終わっています。'); this._recompute(); return; } var r = ROUNDS[this._round]; if (this._opt === r.ans) { this._score++; this._speak('正解です。'); } else { this._speak('はずれです。正解は' + r.opts[r.ans] + 'です。'); } this._round++; this._opt = 0; this._hint = false; if (this._round >= ROUNDS.length) { this._done = true; this._finish('甘酒色当て', this._score + '点', this._score, this._score + '点'); this._speak('結果は' + this._score + '点です。'); } this._recompute(); },
  primaryTap() { this.confirmTap(); },
  nextTap() { var r = ROUNDS[Math.min(this._round, ROUNDS.length - 1)]; this._opt = (this._opt + 1) % r.opts.length; this._recompute(); },
  prevTap() { var r = ROUNDS[Math.min(this._round, ROUNDS.length - 1)]; this._opt = (this._opt + r.opts.length - 1) % r.opts.length; this._recompute(); },

  hintTap() { if (this._done) return; this._hint = true; this._recompute(); },
  speakTap() { var r = ROUNDS[Math.min(this._round, ROUNDS.length - 1)]; this._speak(r.opts[this._opt]); },
  backTap() { this._back(); },

  _saveBest(score, text) { var st = this._load(); if (!st.best) st.best = {}; var old = st.best[String(this._sel)]; var oldN = (old === undefined || old === null) ? -1 : parseInt(old, 10); if (isNaN(oldN)) oldN = -1; if (score > oldN) { st.best[String(this._sel)] = text; this._save(st); } },
  _finish(kind, item, score, text) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: kind, item: item, at: new Date().toISOString() }); this._save(st); this._saveBest(score, text); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'oshogatsu-game-shuu', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};
</script>

<page>
  <view class="page">
    <text class="band">甘酒色当て</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ detail }}</text>
    <text class="foot">{{ evt }} v1.1.0</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:252px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:11px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
