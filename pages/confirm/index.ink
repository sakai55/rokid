<script def>
{
  "title": "回転寿司注文",
  "navigationBarTitleText": "回転寿司注文"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "kaitenSushiOrderV1";
const SLUG = "kaiten-sushi-order";
const RAMEN = ["まぐろ", "サーモン", "えび", "たまご", "いくら", "あなご"];
const TOPPINGS = ["わさび多め", "しょうゆ多め", "ねぎ増し", "生姜"];
const DEF = {"selected": 0, "checks": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._n = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _ramen() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; return RAMEN[s]; },
  _recompute() { var rm = this._ramen(); var d = {}; d.status = "うなずきでトッピングを一つずつ確認する"; var i; for (i = 0; i < 4; i++) { d['r' + i] = ((i < this._n ? '済 ' : (i === this._n ? '▶ ' : '· ')) + TOPPINGS[i]); } d.r4 = '寿司：' + rm; d.r5 = (this._n >= 4) ? "4つとも確認ずみ" : ("次：" + TOPPINGS[this._n]); d.big = rm + ' ' + this._n + ' / 4'; d.detail = "注文はうなずきで確定します。"; d.guide = "うなずく＝次のトッピングを確認 · 4つ終えたら「注文を記録」"; d.evt = 'EVT: check ' + this._n; this.setData(d); this._d = d; this._draw(); },
  primaryTap() { if (this._n < 4) { this._speak(TOPPINGS[this._n] + "を確認しました。"); this._n++; } else { this._speak("4つとも確認ずみです。"); } this._recompute(); },
  finishTap() { if (this._n < 4) { this._speak("まだ確認していないトッピングがあります。"); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "回転寿司注文", item: this._ramen(), at: new Date().toISOString() }); if (!st.checks) st.checks = {}; st.checks[String((typeof st.selected === 'number') ? st.selected : 0)] = 4; this._save(st); this._speak(this._ramen() + "、トッピング4つで注文しました。"); this._nav('/pages/record/index'); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._n > 0) this._n--; this._recompute(); },
  speakTap() { this._speak(this._ramen() + '、' + this._n + ' / 4'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'confirm', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 4 + 4) % 4; this._recompute(); },
  _enter() { var a = ['primaryTap', 'finishTap', 'backTap', 'speakTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="primaryTap">確認する</view><view class="btn" bindtap="finishTap">注文を記録</view><view class="btn" bindtap="backTap">戻る</view><view class="btn" bindtap="speakTap">音声</view></view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#020d05;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#020d05;}
.btnrow{position:absolute;left:14px;top:312px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
