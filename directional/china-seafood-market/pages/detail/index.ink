<script def>
{
  "title": "海鲜市场选摊",
  "navigationBarTitleText": "海鲜市场选摊"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["primaryTap", "finishTap", "backTap", "speakTap"];
const LABELS = ["确认一项", "完成", "返回", "播报"];

const KEY = "chinaSeafoodMarketV1";
const SLUG = "china-seafood-market";
const STALLS = [["活鱼摊", ["看今日活鱼", "挑一条鲈鱼", "确认鱼鳃鲜红", "付钱记一笔"]], ["虾蟹摊", ["看今日虾蟹", "挑一斤大虾", "确认虾蟹活蹦", "付钱记一笔"]], ["贝类摊", ["看今日贝类", "挑一斤花蛤", "确认贝壳紧闭", "付钱记一笔"]], ["干货摊", ["看今日干货", "称半斤鱿鱼干", "确认干度晒透", "付钱记一笔"]], ["冰鲜摊", ["看今日冰鲜鱼", "挑一条带鱼", "确认鱼眼清亮", "付钱记一笔"]], ["调料摊", ["看今日调料", "买一包海鲜料", "确认配料齐全", "付钱记一笔"]]];
const DEF = {"selected": 0, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'detail', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._n = 0; this._recompute(); },
  onShow() { this._recompute(); },
  _stall() { var st = this._load(); var s = (typeof st.selected === 'number') ? st.selected : 0; return STALLS[s]; },
  _recomputeRaw() { var stl = this._stall(); var d = {}; d.status = "点头逐项确认买海鲜步骤"; var i; for (i = 0; i < 4; i++) { d['r' + i] = ((i < this._n ? '已做 ' : (i === this._n ? '> ' : '- ')) + stl[1][i]); } d.r4 = ''; d.r5 = ''; d.big = stl[0] + ' ' + this._n + ' / 4'; d.detail = "每摊确认 4 项"; d.guide = "点头确认一项，4 项全确认后点完成"; d.evt = 'EVT: check ' + this._n; this.setData(d); },
  primaryTap() { var stl = this._stall(); if (this._n < 4) { this._speak(stl[1][this._n]); this._n++; } else { this._speak("4 项都确认了。"); } this._recompute(); },
  finishTap() { if (this._n < 4) { this._speak("还有确认项没完成。"); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "海鲜市场买海鲜", item: this._stall()[0], at: new Date().toISOString() }); this._save(st); this._speak("这个摊位买完了，已记录。"); this._nav('/pages/record/index'); },
  nextTap() { this.primaryTap(); },
  prevTap() { if (this._n > 0) this._n--; this._recompute(); },
  speakTap() { var stl = this._stall(); this._speak(stl[0]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook host
  // prefix is ignored; L.keyOnce ledger dedupes down/up pairs and long press.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">海鲜市场选摊</text>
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
