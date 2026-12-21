<script def>
{
  "title": "秋祭りくじ",
  "navigationBarTitleText": "秋祭りくじ"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "drawTap", "nextTap", "speakTap"];
const LABELS = ["もどる", "くじを引く", "表示更新", "音声案内"];


const KEY = "akiMatsuriGameShuuV1";
const DEF = {"selected": 0, "best": {}, "bestN": {}, "records": []};
const KIND = "秋祭りくじ";
const PRIZES = ["大吉", "中吉", "小吉", "末吉"];
const STATUS = "秋祭りくじ";
const GUIDE = "うなずきでくじを引く ・ 3回引いたら一番良い結果で集計";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._sel = (typeof st.selected === 'number') ? st.selected : 14; this._draws = 0; this._best = 3; this._last = ''; this._done = false; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't15', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = STATUS; if (this._done) { d.big = '一番良い結果: ' + PRIZES[this._best]; d.r0 = '3回引き終わりました'; d.r1 = '一番良い結果: ' + PRIZES[this._best]; d.r2 = 'ベスト: ' + ((st.best && st.best[String(this._sel)]) ? st.best[String(this._sel)] : 'まだなし'); d.r3 = '記録 ' + (st.records ? st.records.length : 0) + '件'; d.r4 = ''; d.r5 = ''; d.detail = '秋祭りくじの集計です。記録に残しました。'; } else { d.big = this._last ? ('引いた結果: ' + this._last) : 'くじを引こう'; d.r0 = '引いた回数: ' + this._draws + ' / 3回'; d.r1 = this._last ? ('今回の結果: ' + this._last) : 'まだ引いていません'; d.r2 = this._draws > 0 ? ('今までで一番良い結果: ' + PRIZES[this._best]) : '今までで一番良い結果: まだなし'; d.r3 = 'ベスト: ' + ((st.best && st.best[String(this._sel)]) ? st.best[String(this._sel)] : 'まだなし'); d.r4 = '記録 ' + (st.records ? st.records.length : 0) + '件'; d.r5 = 'うなずきでくじを引く'; d.detail = 'くじはお祭りの遊びです。当たり外れは遊びの結果です。'; } d.guide = GUIDE; d.evt = 'EVT: draws ' + this._draws + '/3'; this.setData(d); },
  drawTap() { if (this._done) { this._speak('もう引き終わりました。'); this._recompute(); return; } var idx = (this._draws * 2 + 1) % PRIZES.length; this._last = PRIZES[idx]; if (idx < this._best) this._best = idx; this._draws++; this._speak(this._last + 'です。'); if (this._draws >= 3) { this._done = true; this._finish(KIND, '一番良い結果 ' + PRIZES[this._best], 3 - this._best, '一番良い結果 ' + PRIZES[this._best]); this._speak('一番良い結果は' + PRIZES[this._best] + 'です。'); } this._recompute(); },
  primaryTap() { this.drawTap(); },
  nextTap() { this._recompute(); },
  prevTap() { this._recompute(); },
  speakTap() { if (this._done) this._speak('一番良い結果は' + PRIZES[this._best] + 'です。'); else this._speak(this._last ? ('今回の結果は' + this._last + 'です。') : 'まだ引いていません。'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'aki-matsuri-game-shuu', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _finish(kind, item, score, text) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: kind, item: item, at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.bestN) st.bestN = {}; var oldN = st.bestN[String(this._sel)]; if (oldN === undefined || oldN === null || score > oldN) { st.bestN[String(this._sel)] = score; st.best[String(this._sel)] = text; } this._save(st); },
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
    <text class="band">秋祭りくじ</text>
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
