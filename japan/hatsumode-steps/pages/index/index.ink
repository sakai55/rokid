<script def>
{
  "title": "初詣の参拝手順",
  "navigationBarTitleText": "初詣の参拝手順"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "hatsumodeStepsV1";
const SLUG = "hatsumode-steps";
const STAGES = ["参道に入る", "手水舎", "参拝", "賽銭と鈴", "お守りと絵馬", "帰りの確認"];
const STEPS = [["鳥居の前で一礼する", "参道の端を歩く", "境内の案内板を確認する", "本殿の方角を確認する"], ["ひしゃくを右手で取る", "左手を清める", "右手を清める", "口をすすいでひしゃくを立てる"], ["本殿の前に立つ", "深く二礼する", "二回拍手する", "最後に一礼する"], ["お賽銭を用意する", "賽銭をそっと入れる", "鈴の緒を静かに引く", "鈴の音を聞いて手を合わせる"], ["授与所でお守りを選ぶ", "お守りを受け取る", "絵馬に願いを書く", "絵馬を掛ける"], ["お守りと絵馬を確認する", "帰りの参道を確かめる", "鳥居の前で一礼する", "参拝を終えたことを確かめる"]];
const DEF = {"selected": 0, "checks": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} var _s = this._load(); this._idx = (typeof _s.selected === 'number') ? _s.selected : 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { if (this._idx === 6) { var _st6 = this._load(); var _d6 = {}; _d6.status = "参拝の記録を見ます"; var _i6; for (_i6 = 0; _i6 < 6; _i6++) { _d6['r' + _i6] = ''; } _d6.big = "参拝記録"; _d6.detail = "うなずくと記録画面へ進みます"; _d6.guide = "スワイプで段階に戻ります"; _d6.evt = 'EVT: record-entry'; this.setData(_d6); this._d = _d6; this._draw(); return; } var st = this._load(); var checks = st.checks || {}; var done = 0; var i; for (i = 0; i < 6; i++) { if (checks[String(i)] === 4) done++; } var d = {}; d.status = "両手にお守りと絵馬を持ったまま、うなずきで参拝を進める"; for (i = 0; i < 6; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + STAGES[i] + ' ' + (checks[String(i)] || 0) + '/4'); } d.big = STAGES[this._idx]; d.detail = "終えた段階 " + done + " / 6段階"; d.guide = "上下スワイプで段階を選び、タップで参拝へ進む"; d.evt = 'EVT: ' + STAGES[this._idx]; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % 7; this._recompute(); },
  prevTap() { this._idx = (this._idx + 6) % 7; this._recompute(); },
  primaryTap() { this.openTap(); },
  openTap() { if (this._idx === 6) { this.recordTap(); return; } var st = this._load(); st.selected = this._idx; this._save(st); this._nav('/pages/guide/index'); },
  recordTap() { this._nav('/pages/record/index'); },
  speakTap() { if (this._idx === 6) { this._speak('参拝記録'); return; } this._speak(STAGES[this._idx]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'index', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.primaryTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="openTap">参拝へ</view><view class="btn" bindtap="nextTap">次の段階</view><view class="btn" bindtap="recordTap">記録</view><view class="btn" bindtap="speakTap">音声</view></view>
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
