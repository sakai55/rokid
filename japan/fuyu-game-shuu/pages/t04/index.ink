<script def>
{
  "title": "こたつクイズ",
  "navigationBarTitleText": "こたつクイズ"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "answerTap", "nextTap", "speakTap"];
const LABELS = ["もどる", "答える", "選択肢を変える", "音声案内"];


const KEY = "fuyuGameShuuV1";
const DEF = {"selected": 0, "best": {}, "records": []};
const KIND = "こたつクイズ";
const QS = [{"q": "こたつに入るとまず温まるのは?", "opts": ["頭", "足元", "背中"], "a": 1}, {"q": "こたつと一緒に置くことが多いものは?", "opts": ["すいか", "みかん", "かき氷"], "a": 1}, {"q": "こたつから出たあとに気をつけることは?", "opts": ["急に寒い所へ行かない", "走る", "冷たい水を飲む"], "a": 0}, {"q": "こたつの布団の役割は?", "opts": ["飾り", "音を消す", "熱を逃がさない"], "a": 2}];
const STATUS = "こたつクイズ";
const GUIDE = "上下で選択肢を変える ・ うなずきで答える ・ 4問で集計";
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._sel = (typeof st.selected === 'number') ? st.selected : 0; this._qi = 0; this._choice = 0; this._correct = 0; this._done = false; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't04', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; if (this._done) { d.r0 = '集計が終わりました'; d.r1 = '正解 ' + this._correct + ' / 全4問'; d.r2 = ''; d.r3 = ''; d.r4 = '第4問まで終えました'; d.r5 = '正解 ' + this._correct + '問'; d.big = '結果 ' + this._correct + '問正解'; d.detail = KIND + 'を終えました。記録に残しました。'; } else { var q = QS[this._qi]; d.r0 = q.q; var i; for (i = 0; i < 3; i++) { d['r' + (i + 1)] = ((i === this._choice ? '▶ ' : '・ ') + q.opts[i]); } d.r4 = '第' + (this._qi + 1) + '問 / 全4問'; d.r5 = '正解 ' + this._correct + '問'; d.big = '第' + (this._qi + 1) + '問'; d.detail = '上下で選択肢を変える ・ うなずきで答える'; } d.guide = GUIDE; d.evt = 'EVT: ' + this._qi + '/4 correct ' + this._correct; this.setData(d); },
  answerTap() { if (this._done) { this._nav('/pages/index/index'); return; } var q = QS[this._qi]; if (this._choice === q.a) { this._correct++; this._speak('正解です。'); } else { this._speak('はずれました。正解は' + q.opts[q.a] + 'です。'); } this._qi++; if (this._qi >= 4) { this._done = true; this._finish(KIND, this._correct + '問正解', this._correct, this._correct + '問正解'); this._speak(KIND + 'が終わりました。正解は' + this._correct + '問でした。'); } else { this._choice = 0; } this._recompute(); },
  primaryTap() { this.answerTap(); },
  nextTap() { if (!this._done) { this._choice = (this._choice + 1) % 3; this._recompute(); } },
  prevTap() { if (!this._done) { this._choice = (this._choice + 2) % 3; this._recompute(); } },
  speakTap() { if (this._done) this._speak('結果は' + this._correct + '問正解でした。'); else this._speak(QS[this._qi].q + 'です。'); },
  backTap() { this._back(); },

  _saveBest(score, text) { var st = this._load(); if (!st.best) st.best = {}; var old = st.best[String(this._sel)]; var oldN = (old === undefined || old === null) ? -1 : parseInt(old, 10); if (isNaN(oldN)) oldN = -1; if (score > oldN) { st.best[String(this._sel)] = text; this._save(st); } },
  _finish(kind, item, score, text) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: kind, item: item, at: new Date().toISOString() }); this._save(st); this._saveBest(score, text); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: 'fuyu-game-shuu', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">こたつクイズ</text>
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
