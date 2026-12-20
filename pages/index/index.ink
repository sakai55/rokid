<script def>
{
  "title": "盆踊りゲーム集",
  "navigationBarTitleText": "盆踊りゲーム集"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

const KEY = "bonOdoriGamesShuuV1";
const SLUG = "bon-odori-games-shuu";
const TOOLS = [{"name": "盆踊り数え", "url": "/pages/t01/index"}, {"name": "盆踊り提灯数え", "url": "/pages/t02/index"}, {"name": "盆踊り順番", "url": "/pages/t03/index"}, {"name": "盆踊りクイズ", "url": "/pages/t04/index"}, {"name": "提灯方向当て", "url": "/pages/t05/index"}, {"name": "うちわ数え", "url": "/pages/t06/index"}, {"name": "やぐら飾り順番", "url": "/pages/t07/index"}, {"name": "盆踊り方向当て", "url": "/pages/t08/index"}, {"name": "提灯順番", "url": "/pages/t09/index"}, {"name": "提灯色当て", "url": "/pages/t10/index"}, {"name": "浴衣色当て", "url": "/pages/t11/index"}, {"name": "盆踊りお盆クイズ", "url": "/pages/t12/index"}, {"name": "浴衣方向当て", "url": "/pages/t13/index"}, {"name": "提灯計算", "url": "/pages/t14/index"}, {"name": "盆踊り振り付け順番", "url": "/pages/t15/index"}, {"name": "盆踊り計算", "url": "/pages/t16/index"}, {"name": "浴衣数え", "url": "/pages/t17/index"}, {"name": "うちわ方向当て", "url": "/pages/t18/index"}, {"name": "浴衣計算", "url": "/pages/t19/index"}, {"name": "盆踊り記録", "url": "/pages/t20/index"}];
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { this._focus = 0; try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._draw(); },
  _recompute() { var st = this._load(); var d = {}; d.status = "盆踊りゲーム集、20のゲーム"; var i; for (i = 0; i < 5; i++) { var ti = (this._idx - 2 + i + TOOLS.length) % TOOLS.length; d['r' + i] = ((ti === this._idx ? '> ' : '- ') + TOOLS[ti].name); } d.r5 = ''; d.big = TOOLS[this._idx].name; d.detail = "ベスト： " + ((st.best && st.best[String(this._idx)]) ? st.best[String(this._idx)] : "まだなし") + " 終わった記録： " + (st.records ? st.records.length : 0) + "件"; d.guide = "スワイプでゲームをえらび、うなずくか開くで始める"; d.evt = 'EVT: ' + TOOLS[this._idx].name; this.setData(d); this._d = d; this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % TOOLS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + TOOLS.length - 1) % TOOLS.length; this._recompute(); },
  openTap() { var st = this._load(); st.selected = this._idx; this._save(st); this._nav(TOOLS[this._idx].url); },
  primaryTap() { this.openTap(); },
  speakTap() { this._speak(TOOLS[this._idx].name); },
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
    <view class="btnrow"><view class="btn main" bindtap="openTap">開く</view><view class="btn" bindtap="nextTap">次へ</view><view class="btn" bindtap="speakTap">読み上げ</view><view class="btn" bindtap="backTap">戻る</view></view>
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
