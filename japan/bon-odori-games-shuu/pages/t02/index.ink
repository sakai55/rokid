<script def>
{
  "title": "盆踊り提灯数え",
  "navigationBarTitleText": "盆踊り提灯数え"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "bonOdoriGamesShuuV1";
const SLUG = "bon-odori-games-shuu";
const GI = 1;
const GNAME = "盆踊り提灯数え";
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._count = 0; this._done = false; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var best = (st.best && st.best[String(GI)]) ? st.best[String(GI)] : 0; var d = {}; d.status = "うなずきで進み、終われば記録が残る"; d.r0 = "目標： " + 12; d.r1 = "数えた数： " + this._count; d.r2 = this._done ? ("終わり： " + this._count + " / " + 12) : "終わるまで続けよう"; d.r3 = "ベスト： " + best; d.r4 = ''; d.r5 = GNAME; d.big = this._done ? ("終わり " + this._count) : (this._count + ' / ' + 12); d.detail = "ベストと記録は次も残る"; d.guide = "うなずくか進むで数え、次へで終わり、戻るで一覧へ"; d.evt = 'EVT: count ' + this._count; this.setData(d); this._d = d; this._draw(); },
  _settle() { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: GNAME, item: this._count + ' / ' + 12, at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.best[String(GI)] || this._count > st.best[String(GI)]) st.best[String(GI)] = this._count; this._save(st); this._speak("終わり、" + this._count); this._recompute(); },
  actionTap() { if (this._done) { this._nav('/pages/index/index'); return; } this._count++; this._speak(String(this._count)); if (this._count >= 12) { this._settle(); return; } this._recompute(); },
  secondTap() { if (this._done) { this._nav('/pages/index/index'); return; } if (this._count === 0) { this._speak("まず一つ数えてください。"); this._recompute(); return; } this._settle(); },
  primaryTap() { this.actionTap(); },
  nextTap() { this.actionTap(); },
  prevTap() { this._recompute(); },
  speakTap() { this._speak(this._done ? ("終わり、" + this._count) : (this._count + "数えた")); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this._err = code; this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 't02', this); },
  _swipe(dir) { this._focus = (((this._focus || 0) + dir) % 4 + 4) % 4; this._recompute(); },
  _enter() { var a = ['actionTap', 'secondTap', 'backTap', 'speakTap'][this._focus || 0]; if (this[a]) this[a](); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="actionTap">進む</view><view class="btn" bindtap="secondTap">次へ</view><view class="btn" bindtap="backTap">戻る</view><view class="btn" bindtap="speakTap">読み上げ</view></view>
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
