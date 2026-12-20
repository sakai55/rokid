<script def>
{
  "title": "Karuta Tori",
  "navigationBarTitleText": "Karuta Tori"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["playTap", "spotTap", "recordTap"];
const LABELS = ["対戦", "次の札", "記録"];

// JP25 karuta-tori - 札一覧 (menu page).
// Cards: 20 ORIGINAL kami phrases (seasonal / daily life), NOT Hyakunin
// Isshu quotations. Grid shows all 20 cards with taken marks from the last
// finished game (wx storage 'karutaToriV1', lastTaken). Spotlight cycles
// through the phrases one at a time. ArrowUp/ArrowDown cycles the ▶ menu
// (対戦 / 記録); Enter opens the selected page.
const KEY = 'karutaToriV1';
const CARDS = [
  '春の朝 まどをあけると さくら舞う',
  '夏の夜 せみの声きく 庭の隅',
  '秋の風 きんもくせいが 香る道',
  '冬の朝 ゆげのたつお茶 手を温める',
  '雨あがり 水たまりには 空うつる',
  '夕焼けに 帰り道ゆく 自転車',
  '朝ごはん 湯気のごはんに 卵焼き',
  '昼下がり 猫はひなたで 丸くなる',
  '夕方の 台所からは カレーの香り',
  '星空に 流れ星ひとつ 願い込む',
  '春の川 桜の花びら 流れてく',
  '夏祭り 提灯ゆれる 夜店の灯',
  '秋の山 栗ひろいする 子どもたち',
  '雪の朝 足あとつづく 白い道',
  '風の強い日 洗濯物が 踊ってる',
  '本を読む 窓辺の椅子で 午後の光',
  '散歩道 犬としっぽを ふりながら',
  'お月さま 雲の合間から 顔を出す',
  '朝の駅 電車のドアが 閉まる音',
  '夜の海 波の音だけ 聞こえてる'
];

export default {
  data: { status: '', spot: '', m0: '', m1: '', evt: 'EVT: ready',
    c0: '', c1: '', c2: '', c3: '', c4: '', c5: '', c6: '', c7: '', c8: '', c9: '',
    c10: '', c11: '', c12: '', c13: '', c14: '', c15: '', c16: '', c17: '', c18: '', c19: '' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._sel = 0; this._spot = 0; this._recompute(); },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { best: 0, takenTotal: 0, plays: 0, lastScore: 0, lastCorrect: 0, lastTaken: [] }; },
  onReady() { this._ready = true; this._draw(); },
  _recompute(a) { this._recomputeRaw(a); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  _recomputeRaw() {
    const st = this._load();
    const taken = {};
    (st.lastTaken || []).forEach(function (i) { taken[i] = true; });
    const patch = {
      status: 'かるた取り：20首（自作オリジナル）・前回 ' + (st.lastCorrect || 0) + '枚 / ベスト ' + (st.best || 0) + '点',
      spot: '今の札 ' + (this._spot + 1) + '：' + CARDS[this._spot],
      m0: (this._sel === 0 ? '▶ ' : '· ') + '対戦する（頭で札を取る）',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '記録を見る（ベスト・取札数）'
    };
    for (let i = 0; i < 20; i++) patch['c' + i] = (i + 1) + (taken[i] ? ' ●' : ' ○');
    this.setData(patch);
  },
  spotTap() { this._spot = (this._spot + 1) % CARDS.length; this._recompute(); },
  playTap() { try { wx.navigateTo({ url: '/pages/play/index' }); } catch (e) {} },
  recordTap() { try { wx.navigateTo({ url: '/pages/record/index' }); } catch (e) {} },
  openSel() { if (this._sel === 0) this.playTap(); else this.recordTap(); },
  speakTap() { this._speak('かるた取りです。' + CARDS[this._spot]); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.openSel(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every Temple Controls action: ignored, never executed.
  // L.keyOnce ledger: paired keyup swallowed, orphan keyup executes once.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">かるた取り</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ spot }}</text>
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
