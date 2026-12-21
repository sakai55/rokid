<script def>
{
  "title": "アレルギークイズ",
  "navigationBarTitleText": "アレルギークイズ"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "primaryTap", "nextTap", "speakTap"];
const LABELS = ["もどる", "決定する", "選択肢を変える", "音声案内"];


// JP31 ekiben-erabi - quiz
const KEY = "ekibenErabiV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const QS = [{"q": "牛肉弁当に含まれるものはどれですか", "opts": ["牛肉・小麦", "えび・小麦", "卵だけ"], "ans": 0, "explain": "牛肉弁当は牛肉と小麦を含みます。"}, {"q": "海鮮弁当に含まれるものはどれですか", "opts": ["えび・小麦", "牛肉・小麦", "さけだけ"], "ans": 0, "explain": "海鮮弁当はえびと小麦を含みます。"}, {"q": "幕の内弁当に含まれるものはどれですか", "opts": ["卵・小麦", "えび・小麦", "牛肉だけ"], "ans": 0, "explain": "幕の内弁当は卵と小麦を含みます。"}, {"q": "鶏めし弁当に含まれるものはどれですか", "opts": ["鶏肉・小麦", "豚肉・小麦", "さけ・小麦"], "ans": 0, "explain": "鶏めし弁当は鶏肉と小麦を含みます。"}, {"q": "鮭弁当に含まれるものはどれですか", "opts": ["さけ・小麦", "えび・小麦", "卵・小麦"], "ans": 0, "explain": "鮭弁当はさけと小麦を含みます。"}, {"q": "野菜弁当に含まれるものはどれですか", "opts": ["小麦", "えび", "卵"], "ans": 0, "explain": "野菜弁当は小麦を含みます。"}, {"q": "カツサンドに含まれるものはどれですか", "opts": ["豚肉・小麦・卵", "さけ・小麦", "牛肉だけ"], "ans": 0, "explain": "カツサンドは豚肉と小麦と卵を含みます。"}, {"q": "おにぎりセットに含まれるものはどれですか", "opts": ["さけ", "えび", "牛肉"], "ans": 0, "explain": "おにぎりセットはさけを含みます。"}];
const __USESTORE__ = true;
const NOWTXT = "いま: ";
const CHOOSETXT = "選んで、決定で答える";
const CORRECTTXT = "正解です。";
const WRONG1 = "ちがいます。答えは";
const WRONG2 = "です。";
const QEND = "。";
const QSEP = "、";
const GOALTXT = " ・ 目標達成";
const CNT1 = "、いま";
const CNT2 = "、目標は";
const CNT3 = "です。";
const REC1 = "記録は";
const REC2 = "件です。";
const RECNONE = "記録はまだありません。";
const PHRASEDETAIL = "選んだ文を、声で代わりに言います。";
const WORDLAST = "最後の語です。言い終えたら完了を押してください。";
const WORDNEXT = "うなずくたびに、次の語へ進みます。";
const WORDDONE = "言い終えました。";
const LINELAST = "最後の行です。読み終えたら完了を押してください。";
const LINENEXT = "うなずくたびに、次の行へ進みます。";
const LINEDONE = "読み終えました。";
const ANSSEP = " ・ ";
const ANSLBL = "答え: ";
const QSTATUS = "アレルギークイズ: {i} / {t} 問 ・ {s} 点";
const GUIDE = "NEXTで弁当を変える ・ クイズで確認 ・ うなずきは主確認";
const REC_KIND = "クイズ完了";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._qi = __USESTORE__ && (typeof st.qi === 'number') ? st.qi : 0; this._oi = 0; this._score = __USESTORE__ && (typeof st.score === 'number') ? st.score : 0; this._done = false; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'quiz', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var q = QS[this._qi]; var d = {}; d.status = QSTATUS.replace('{i}', (this._qi + 1)).replace('{t}', QS.length).replace('{s}', this._score); d.big = q.q; var i; for (i = 0; i < 3; i++) { d['r' + i] = ((i === this._oi ? '▶ ' : '· ') + q.opts[i]); } d.detail = this._done ? (ANSLBL + q.opts[q.ans] + ANSSEP + q.explain) : CHOOSETXT; d.guide = GUIDE; d.evt = 'EVT: Q' + (this._qi + 1) + ' score ' + this._score; this.setData(d); },
  _persist() { var st = this._load(); st.qi = this._qi; st.score = this._score; this._save(st); },
  primaryTap() { var q = QS[this._qi]; if (this._done) { this._qi = (this._qi + 1) % QS.length; this._oi = 0; this._done = false; this._persist(); this._recompute(); return; } this._done = true; if (this._oi === q.ans) { this._score++; this._speak(CORRECTTXT + q.explain); } else { this._speak(WRONG1 + q.opts[q.ans] + WRONG2 + q.explain); } if (this._qi >= QS.length - 1) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, score: this._score, at: new Date().toISOString() }); this._save(st); } this._persist(); this._recompute(); },
  nextTap() { if (!this._done) this._oi = (this._oi + 1) % 3; this._recompute(); },
  prevTap() { if (!this._done) this._oi = (this._oi + 2) % 3; this._recompute(); },
  speakTap() { var q = QS[this._qi]; this._speak(q.q + QEND + q.opts.join(QSEP)); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'ekiben-erabi', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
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
    <text class="band">アレルギークイズ</text>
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
