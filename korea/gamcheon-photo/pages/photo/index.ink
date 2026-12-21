<script def>
{
  "title": "감천 사진 확인",
  "navigationBarTitleText": "감천 사진 확인"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "photoTap", "tickTap", "confirmTap"];
const LABELS = ["돌아가기", "사진 찍기", "확인", "마침 확인"];


const KEY = "gamcheonPhotoV1";
const SLUG = "gamcheon-photo";
const SPOTS = ["감천문화마을 입구", "작은 왕자 전망대", "물고기 계단", "감천 언덕길", "감천문화마을 박물관", "감천 전망대"];
const ITEMS = ["감천문화마을 입구 - 입구 안내판", "감천문화마을 입구 - 마을 지도 앞", "작은 왕자 전망대 - 작은 왕자 조형물", "작은 왕자 전망대 - 부산 항구 전망", "물고기 계단 - 물고기 벽화", "물고기 계단 - 계단 전망", "감천 언덕길 - 언덕길 벽화", "감천 언덕길 - 골목길 풍경", "감천문화마을 박물관 - 박물관 입구", "감천문화마을 박물관 - 마을 모형 앞", "감천 전망대 - 전망대 전경", "감천 전망대 - 마을 지붕 풍경"];
const DEF = {"selected": 0, "checks": {}, "photo": null, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', r6: '', r7: '', r8: '', r9: '', r10: '', r11: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} var st = this._load(); this._spot = (typeof st.selected === 'number') ? st.selected : 0; var saved = st.checks || {}; this._marks = ITEMS.map(function (_, i) { return !!saved[String(i)]; }); this._sub = 0; this._photo = !!(st.photo); this._photoBytes = st.photo ? st.photo.bytes : 0; this._notice = ''; this._armed = true; this._startSensor(); this._recompute(); },
  onShow() { this._recompute(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; self._fail('E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; this._fail('E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._spot = (this._spot + SPOTS.length - 1) % SPOTS.length; this._sub = 0; this._armed = false; } else if (this._armed && yaw > 0.35) { this._spot = (this._spot + 1) % SPOTS.length; this._sub = 0; this._armed = false; } this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'photo', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var done = 0; var i; for (i = 0; i < this._marks.length; i++) if (this._marks[i]) done++; var d = {}; d.status = "먼저 사진을 찍고 하나씩 확인하며, 12곳을 모두 확인해야 끝난다"; for (i = 0; i < ITEMS.length; i++) { d['r' + i] = (((Math.floor(i / 2) === this._spot && i % 2 === this._sub) ? '> ' : '- ') + (this._marks[i] ? '[x] ' : '[ ] ') + ITEMS[i]); } d.big = this._photo ? ('사진 촬영함 - ' + done + '/12 확인') : ('아직 사진 없음 - ' + done + '/12 확인'); d.detail = this._notice || ('장소: ' + SPOTS[this._spot] + (this._photo ? (' - 사진 ' + this._photoBytes + ' 바이트') : '')); d.guide = "사진은 본인 확인용으로만 쓰며, 다른 사람의 얼굴을 인식하지 않는다. 사진이 없으면 마칠 수 없다"; d.evt = 'EVT: ' + done + '/12 photo ' + (this._photo ? 'yes' : 'no'); this.setData(d); },
  _persist() { var st = this._load(); var c = {}; var i; for (i = 0; i < this._marks.length; i++) c[String(i)] = !!this._marks[i]; st.checks = c; st.selected = this._spot; this._save(st); },
  tickTap() { var i = this._spot * 2 + this._sub; this._marks[i] = !this._marks[i]; this._notice = ''; this._sub = 1 - this._sub; this._persist(); this._speak(ITEMS[i] + (this._marks[i] ? ' 확인함.' : ' 확인 취소함.')); this._recompute(); },
  _blobToDataUrl(blob) { var self = this; return blob.arrayBuffer().then(function (buf) { var bytes = new Uint8Array(buf); var bin = ''; var CH = 0x8000; var i; for (i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH)); return 'data:' + (blob.type || 'image/jpeg') + ';base64,' + btoa(bin); }); },
  photoTap() { var self = this; var stream = null; if (typeof navigator === 'undefined' || !navigator.mediaDevices || typeof ImageCapture === 'undefined') { this._fail('E8004', 'camera n/a'); return; } return navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) { stream = s; var track = stream.getVideoTracks()[0]; if (!track) throw new Error('no video track'); var cap = new ImageCapture(track); return cap.takePhoto({ mode: 'wide' }); }).then(function (blob) { return self._blobToDataUrl(blob).then(function (url) { self._photoUrl = url; self._photo = true; self._photoBytes = blob.size; var st = self._load(); st.photo = { at: new Date().toISOString(), bytes: blob.size }; self._save(st); self._notice = ''; self._speak('사진은 본인 확인용으로만 보관한다.'); self._recompute(); }, function (e) { self._fail('E2013', 'encode'); }); }).catch(function (e) { if (String((e && e.message) || e).indexOf('E2013') < 0) self._fail('E2001', 'takePhoto'); }).then(function () { if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) {} } }); },
  primaryTap() { this.photoTap(); },
  confirmTap() { if (!this._photo) { this._notice = '먼저 사진을 찍어야 마칠 수 있다.'; this._speak('먼저 사진을 찍으세요.'); this._recompute(); return; } var missing = 0; var i; for (i = 0; i < this._marks.length; i++) if (!this._marks[i]) missing++; if (missing > 0) { this._notice = missing + '곳 남음 - 먼저 확인하세요.'; this._speak(missing + '곳 남음.'); this._recompute(); return; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: "감천 사진 산책 완료", item: SPOTS[this._spot] + ' - 12/12', at: new Date().toISOString() }); this._save(st); this._notice = ''; this._speak('12곳을 모두 마쳤다.'); this._recompute(); },
  nextTap() { this._spot = (this._spot + 1) % SPOTS.length; this._sub = 0; this._recompute(); },
  prevTap() { this._spot = (this._spot + SPOTS.length - 1) % SPOTS.length; this._sub = 0; this._recompute(); },
  speakTap() { this._speak(ITEMS[this._spot * 2 + this._sub]); },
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
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">감천 사진 확인</text>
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
