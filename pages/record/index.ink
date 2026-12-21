<script def>
{
  "title": "对话确认记录",
  "navigationBarTitleText": "对话确认记录"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["heardTap", "repeatTap", "speakTap", "backTap"];
const LABELS = ["听清了", "重说", "语音播报", "返回"];

// CC18 speak-up-cue - record: confirm after each conversation whether heard
const KEY = "speakUpCueV1";
const DEF = {"selected": 0, "ratings": [], "heard": 0, "total": 0, "logs": []};
const STATUS = "每次对话后确认一次: 对方听清了吗";
const GUIDE = "本机不测量声压、不测分贝——听清率来自对话后本人确认, 不是仪器测量";
function RATEFN(st) { if (!st.total) return "还没有对话确认记录"; return "对话 " + st.total + " 次 · 听清 " + st.heard + " 次 · 听清率 " + Math.round(st.heard * 100 / st.total) + "%"; }
function LASTFN(st) { if (!st.logs || !st.logs.length) return "最近记录: 无"; var l = st.logs[st.logs.length - 1]; return "最近一次: " + l.result; }

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var logs = (st.logs || []).slice(-6); var d = {}; d.status = STATUS; d.big = RATEFN(st); var i; for (i = 0; i < 6; i++) { d['r' + i] = (i < logs.length) ? ('· ' + logs[i].result + ' · ' + logs[i].at.slice(0, 16)) : '· —'; } d.detail = LASTFN(st) + ' · 跟读自评 ' + (st.ratings ? st.ratings.length : 0) + ' 条'; d.guide = GUIDE; d.evt = 'EVT: ' + st.total + ' conversations'; this.setData(d); },
  nextTap() { this._idx = (this._idx + 1) % 6; this._recompute(); },
  prevTap() { this._idx = (this._idx + 5) % 6; this._recompute(); },
  _confirm(result) { var st = this._load(); if (!st.logs) st.logs = []; st.logs.push({ result: result, at: new Date().toISOString() }); st.total = (st.total || 0) + 1; if (result === '听清') st.heard = (st.heard || 0) + 1; this._save(st); this._speak('已记下: ' + result); this._recompute(); },
  heardTap() { this._confirm('听清'); },
  repeatTap() { this._confirm('重说'); },
  primaryTap() { this.heardTap(); },
  speakTap() { var st = this._load(); this._speak(RATEFN(st)); },
  backTap() { this._back(); },
  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._fail('E5002', 'storage read'); } return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'speak-up-cue', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is
  // the host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">对话确认记录</text>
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
