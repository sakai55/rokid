<script def>
{
  "title": "秋ゲーム集",
  "navigationBarTitleText": "秋ゲーム集"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "nextTap", "primaryTap", "speakTap"];
const LABELS = ["もどる", "次へ", "開く", "音声案内"];


const KEY = "akiMatsuriGameShuuV1";
const DEF = {"selected": 0, "best": {}, "bestN": {}, "records": []};
const GAMES = ["月見数え", "栗拾い数え", "紅葉色当て", "秋刀魚方向当て", "収穫クイズ", "きのこ数え", "団子積み順", "コスモス色当て", "稲刈りリズム", "ハロウィン仮装当て", "さつまいも数え", "ぶどう色当て", "月見団子計算", "紅葉ステップ", "秋祭りくじ", "柿数え", "すすき方向当て", "秋の味覚当て", "焼き芋数え", "紅葉狩り記録"];
const URLS = ["/pages/t01/index", "/pages/t02/index", "/pages/t03/index", "/pages/t04/index", "/pages/t05/index", "/pages/t06/index", "/pages/t07/index", "/pages/t08/index", "/pages/t09/index", "/pages/t10/index", "/pages/t11/index", "/pages/t12/index", "/pages/t13/index", "/pages/t14/index", "/pages/t15/index", "/pages/t16/index", "/pages/t17/index", "/pages/t18/index", "/pages/t19/index", "/pages/t20/index"];
const STATUS = "秋祭りの待ち時間に家族で遊ぶ20本のゲーム集";
const GUIDE = "上下でゲームを選ぶ ・ うなずきで開く ・ 各ゲームのベスト記録が下に表示される";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var d = {}; d.status = STATUS; var i; for (i = 0; i < 5; i++) { var gi = (this._idx + i) % GAMES.length; d['r' + i] = ((i === 0 ? '▶ ' : '・ ') + GAMES[gi]); } d.big = GAMES[this._idx]; d.detail = 'ベスト: ' + ((st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : 'まだなし') + ' ・ 記録 ' + (st.records ? st.records.length : 0) + '件'; d.guide = GUIDE; d.evt = 'EVT: ' + GAMES[this._idx]; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % GAMES.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + GAMES.length - 1) % GAMES.length; this._recompute(); },
  primaryTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(URLS[this._idx]); },
  speakTap() { this._speak(GAMES[this._idx] + 'です。'); },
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
    <text class="band">秋ゲーム集</text>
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
