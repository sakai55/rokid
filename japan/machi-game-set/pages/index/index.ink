<script def>
{
  "title": "Machi Game Set",
  "navigationBarTitleText": "Machi Game Set"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["taikoTap", "quizTap", "resetTap", "speakTap"];
const LABELS = ["祭り太鼓", "ことわざ", "記録を消す", "読み上げ"];

// JP21 machi-game-set - waiting-time game set (menu page).
// Merged rebuild of JP15 matsuri-taiko + JP17 kotowaza-quiz.
// Scores/progress persist in wx storage 'machiGameSetV1'.
// v1.1.0: drawn festival-stall interface (drum face and proverb tags);
// mechanism, content set and storage key unchanged.
const KEY = 'machiGameSetV1';

export default {
  data: { status: '', taikoBest: '', quizBest: '', plays: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { taikoBest: 0, quizBest: 0, quizStage: 0, plays: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _recomputeRaw() {
    const st = this._load();
    this.setData({
      status: '待ち時間ゲーム集：遊びたい方を選んでください',
      taikoBest: 'BEST ' + st.taikoBest,
      quizBest: 'BEST ' + st.quizBest + ' ・ 到達 ' + (st.quizStage ? ('第' + st.quizStage + '級') : '—'),
      plays: 'プレイ回数 ' + st.plays + ' 回（記録は端末に保存されます）'
    });
  },
  taikoTap() { try { wx.navigateTo({ url: '/pages/taiko/index' }); } catch (e) {} },
  quizTap() { try { wx.navigateTo({ url: '/pages/quiz/index' }); } catch (e) {} },
  resetTap() { this._save({ taikoBest: 0, quizBest: 0, quizStage: 0, plays: 0 }); this.setData({ evt: 'EVT: scores cleared' }); this._recompute(); },
  speakTap() { const st = this._load(); this._speak('待ち時間ゲーム集です。太鼓のベストは' + st.taikoBest + '点、ことわざのベストは' + st.quizBest + '点です。'); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap. GlobalHook and unknown
  // codes return at once; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">Machi Game Set</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ plays }}</text>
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
