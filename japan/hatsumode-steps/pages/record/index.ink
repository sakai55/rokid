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

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var recs = st.records || []; var last = recs.slice(-6).reverse(); var d = {}; d.status = "参拝記録"; var i; for (i = 0; i < 6; i++) { d['r' + i] = (i < last.length) ? ('· ' + last[i].item + ' · ' + last[i].kind) : '· まだ記録がありません'; } d.big = (recs.length > 0) ? ('参拝記録 ' + recs.length + ' 件') : 'まだ参拝記録がありません'; d.detail = '最近 6 件を表示します'; d.guide = "記録は4歩を終えたときに付きます"; d.evt = 'EVT: ' + recs.length + ' records'; this.setData(d); this._d = d; this._draw(); },
  primaryTap() { this.indexTap(); },
  indexTap() { this._nav('/pages/index/index'); },
  speakTap() { var st = this._load(); var recs = st.records || []; this._speak((recs.length > 0) ? ('参拝記録が' + recs.length + '件あります。') : 'まだ参拝記録がありません。'); },
  nextTap() { this._recompute(); },
  prevTap() { this._recompute(); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'record', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 4 + 4) % 4; this._recompute(); },
  _enter() { var a = ['backTap', 'indexTap', 'speakTap', 'nextTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="backTap">戻る</view><view class="btn" bindtap="indexTap">トップへ</view><view class="btn" bindtap="speakTap">音声</view><view class="btn" bindtap="nextTap">更新</view></view>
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
