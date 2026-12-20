<script def>
{
  "title": "Exit Radar",
  "navigationBarTitleText": "Exit Radar"
}
</script>

<script setup>
import wx from 'wx';

// Bare error codes (fleet table ERROR-CODES.md): E7001 heading sensor,
// E1001 camera open, E1009 photo, E3005 speech, E5001/E5002 storage,
// E2002 canvas. Screen/TTS/README use the bare code only.
var ERR = { SENSOR: 'E7001', CAMERA: 'E1001', PHOTO: 'E1009', SPEECH: 'E3005',
  SAVE: 'E5001', LOAD: 'E5002', CANVAS: 'E2002' };
var C_HI = '#7dff9e', C_MD = '#2ee66b', C_DIM = '#1f9d4d', C_FAINT = '#0e4d26', C_BG = '#000000';
var LABEL_EN = { '安全出口': 'EXIT', '楼梯间': 'STAIRWELL', '消防通道': 'FIRE PASSAGE', '大堂方向': 'LOBBY' };

function pol(cx, cy, r, bearingDeg) {
  var a = bearingDeg * Math.PI / 180;
  return { x: cx + Math.sin(a) * r, y: cy - Math.cos(a) * r };
}
function txt(ctx, str, x, y, font, color, align) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
// Running-man exit glyph in a doorway frame, centred on (x,y), half-height h.
function exitGlyph(ctx, x, y, h, color, filled) {
  var w = h * 0.78;
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.4, h * 0.11);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x - w, y - h, w * 2, h * 2, 3); else ctx.rect(x - w, y - h, w * 2, h * 2);
  if (filled) { ctx.fillStyle = 'rgba(125,255,158,0.16)'; ctx.fill(); }
  ctx.stroke();
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + h * 0.22, y - h * 0.52, h * 0.21, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = Math.max(1.6, h * 0.16);
  ctx.beginPath(); // torso leaning into the run
  ctx.moveTo(x + h * 0.14, y - h * 0.28); ctx.lineTo(x - h * 0.12, y + h * 0.12); ctx.stroke();
  ctx.beginPath(); // arms: one back, one reaching for the door
  ctx.moveTo(x + h * 0.02, y - h * 0.14); ctx.lineTo(x - h * 0.42, y + h * 0.06);
  ctx.moveTo(x + h * 0.02, y - h * 0.14); ctx.lineTo(x + h * 0.46, y - h * 0.02); ctx.stroke();
  ctx.beginPath(); // legs mid-stride
  ctx.moveTo(x - h * 0.12, y + h * 0.12); ctx.lineTo(x + h * 0.34, y + h * 0.34); ctx.lineTo(x + h * 0.40, y + h * 0.72);
  ctx.moveTo(x - h * 0.12, y + h * 0.12); ctx.lineTo(x - h * 0.44, y + h * 0.44); ctx.lineTo(x - h * 0.30, y + h * 0.74); ctx.stroke();
}

export default {
  data: {
    status: 'MARK: look at an exit sign, tap MARK',
    headingLine: 'HEAD: --- deg · SRC: NONE',
    steadyText: 'HEAD moving',
    modeLine: 'MODE: MARK · LABEL: 安全出口',
    countLine: 'EXITS: 0/6 · stored on this device only',
    photoLine: 'PHOTO record only',
    rows: [
      { text: '(no exits) - MARK one here, or DEMO' }
    ],
    arrow: '·',
    relLine: 'GUIDE: tap GUIDE for the nearest exit',
    relCls: 'rel',
    nearLine: 'NEAREST: ---',
    lastEvent: 'EVT: real emergency: follow building signs + alarms first',
    busy: false,
    cls0: 'btn', cls1: 'btn', cls2: 'btn btn-main btn-focus', cls3: 'btn',
    cls4: 'btn', cls5: 'btn', cls6: 'btn', cls7: 'btn'
  },

  onLoad() {
    this._mode = 'MARK';
    this._labelIdx = 0;
    this._records = this._loadRecords();
    this._heading = null;
    this._headingSrc = 'NONE';
    this._demo = false;
    this._demoHeading = 0;
    this._sensor = null;
    this._timer = null;
    this._steady = false;
    this._lastSpeak = null;
    this._stream = null;
    this._sweep = 0;
    this._drawTimer = null;
    this._lastError = '';
    this._wasAhead = false;
    this._lastAutoSpeak = 0;
    this._canvasErrShown = false;
    this._sensorEvtMuteUntil = 0;
    this._focus = 2; // MARK button; swipe moves focus, Enter activates
    this._keysDown = {};
    try { this.enableWorldAwareness(); } catch (e) { /* optional on preview host */ }
    this._startHeading();
    this._startTimer();
    this._recompute();
    if (this._lastError === ERR.LOAD) this.setData({ lastEvent: 'EVT: ' + ERR.LOAD + ' saved exits could not be read' });
  },

  onReady() { this._draw(); },

  onShow() {
    if (!this._sensor && !this._demo) this._startHeading();
    this._startTimer();
  },

  onHide() {
    this._stopTimer();
    this._stopHeading();
    this._stopStream();
  },

  onUnload() {
    this._stopTimer();
    this._stopHeading();
    this._stopStream();
    this._saveRecords();
  },

  onOrientationStabilityChange(event) {
    this._steady = !!(event && event.stable);
    this.setData({
      steadyText: this._steady ? 'HEAD STEADY' : 'HEAD moving'
    });
  },

  onHeadGesture(event) {
    var g = (event && event.gesture) || '';
    this.setData({ lastEvent: 'EVT: head gesture ' + g });
    if (g !== 'nod') return;
    if (this._mode === 'MARK') {
      if (this._steady) this.markTap();
      else this.setData({ lastEvent: 'EVT: nod ignored - hold head steady to MARK' });
    } else {
      this.speakTap();
    }
  },

  onVoiceWakeup(event) {
    this.setData({ lastEvent: 'EVT: wakeup ' + ((event && event.keyword) || '') });
  },

  // Host key fact (key-probe, Studio Simulator measured 2026-12-20):
  // every Temple gesture is prefixed with a GlobalHook keydown/keyup
  // pair - swipe = GlobalHook pair + Arrow pair, tap = GlobalHook
  // pair + Enter pair, double-tap = GlobalHook pair + Backspace
  // pair. GlobalHook is a host prefix, never an action: it is
  // explicitly ignored below (not executed, not ledgered), and so
  // is any unknown code. Execution is Enter / nod only. Both phases
  // are handled with pair dedup (a keyup matching a handled keydown
  // is swallowed; a lone keyup still acts), so one gesture acts
  // exactly once. Swipe moves the focus ring across the 8 buttons,
  // Enter activates the focused one (incl. DEMO).
  onKeyDown(event) { this._key(event, true); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, false);
  },

  _key(event, isDown) {
    var code = event && event.code;
    if (code !== 'ArrowDown' && code !== 'ArrowUp' &&
        code !== 'Enter' && code !== 'Backspace') return; // GlobalHook + unknown: ignore
    var now = Date.now();
    if (isDown) {
      var prev = this._keysDown[code];
      if (prev && now - prev < 1200) return; // auto-repeat / same press
      this._keysDown[code] = now;
    } else {
      if (this._keysDown[code]) { delete this._keysDown[code]; return; } // pair of handled keydown
      // lone keyup: simulator swipe - handle it below
    }
    if (code === 'ArrowDown') {
      this._focus = (this._focus + 1) % 8;
      this.setData({ lastEvent: 'EVT: focus -> ' + this._btnName(this._focus) });
      this._recompute();
    } else if (code === 'ArrowUp') {
      this._focus = (this._focus + 7) % 8;
      this.setData({ lastEvent: 'EVT: focus -> ' + this._btnName(this._focus) });
      this._recompute();
    } else if (code === 'Enter') {
      this._activateFocus();
    } else if (code === 'Backspace') {
      this.setData({ lastEvent: 'EVT: Backspace back (host handles close)' });
    }
  },

  _btnName(i) {
    return ['MODE', 'LABEL', 'MARK', 'GUIDE', 'PHOTO', 'DEMO', 'SPEAK', 'CLEAR'][i] || '?';
  },

  _activateFocus() {
    var i = this._focus;
    this.setData({ lastEvent: 'EVT: Enter -> ' + this._btnName(i) });
    if (i === 0) this.modeTap();
    else if (i === 1) this.labelTap();
    else if (i === 2) this.markTap();
    else if (i === 3) this.guideTap();
    else if (i === 4) this.photoTap();
    else if (i === 5) this.demoTap();
    else if (i === 6) this.speakTap();
    else if (i === 7) this.clearTap();
  },

  _err(e) {
    if (!e) return 'unknown error';
    return String(e.message || e.name || e).slice(0, 60);
  },

  _withTimeout(promise, ms, label) {
    return Promise.race([
      promise,
      new Promise(function (resolve, reject) {
        setTimeout(function () { reject(new Error(label + ' timeout ' + ms + 'ms')); }, ms);
      })
    ]);
  },

  _nowTime() {
    var d = new Date();
    var hh = d.getHours(); if (hh < 10) hh = '0' + hh;
    var mm = d.getMinutes(); if (mm < 10) mm = '0' + mm;
    return hh + ':' + mm;
  },

  // ---------- labels ----------

  _labels() { return ['安全出口', '楼梯间', '消防通道', '大堂方向']; },
  _label() { return this._labels()[this._labelIdx || 0]; },

  labelTap() {
    this._focus = 1;
    if (this._mode !== 'MARK') {
      this.setData({ lastEvent: 'EVT: LABEL only applies in MARK mode' });
      return;
    }
    this._labelIdx = ((this._labelIdx || 0) + 1) % this._labels().length;
    this.setData({ lastEvent: 'EVT: label -> ' + this._label() });
    this._recompute();
  },

  // ---------- persistence (wx sync storage, key 'exitRadar', max 6) ----------

  _loadRecords() {
    try {
      var raw = wx.getStorageSync('exitRadar');
      if (!raw || Object.prototype.toString.call(raw) !== '[object Array]') return [];
      var out = [];
      for (var i = 0; i !== raw.length && out.length < 6; i++) {
        var r = raw[i];
        if (r && typeof r.label === 'string' && isFinite(r.heading) && typeof r.time === 'string') {
          out.push({
            label: String(r.label).slice(0, 8),
            heading: ((Math.round(r.heading) % 360) + 360) % 360,
            time: String(r.time).slice(0, 5),
            demo: !!r.demo
          });
        }
      }
      return out;
    } catch (e) {
      this._lastError = ERR.LOAD;
      return [];
    }
  },

  _saveRecords() {
    try {
      wx.setStorageSync('exitRadar', this._records || []);
    } catch (e) {
      this._lastError = ERR.SAVE; /* records stay in memory */
      try { this.setData({ lastEvent: 'EVT: ' + ERR.SAVE + ' exits kept in memory only' }); } catch (e2) {}
    }
  },

  // Beyond 6 records the oldest is dropped.
  _addRecord(rec) {
    var arr = this._records || [];
    arr.push(rec);
    while (arr.length > 6) arr.shift();
    this._records = arr;
    this._saveRecords();
  },

  // ---------- heading (AbsoluteOrientationSensor, same as head-nav) ----------

  _startHeading() {
    var Ctor = typeof AbsoluteOrientationSensor !== 'undefined' ? AbsoluteOrientationSensor : null;
    if (!Ctor) {
      if (!this._demo) this._headingSrc = 'NONE';
      this._recompute();
      return;
    }
    var self = this;
    try {
      var s = new Ctor({ frequency: 5 });
      s.addEventListener('reading', function () { self._onHeading(s); });
      s.addEventListener('error', function (ev) {
        self._headingSrc = 'NONE';
        try { s.stop(); } catch (e) {}
        if (self._sensor === s) self._sensor = null;
        self._lastError = ERR.SENSOR;
        if (Date.now() > self._sensorEvtMuteUntil) self.setData({ lastEvent: 'EVT: ' + ERR.SENSOR + ' heading NONE' });
        self._recompute();
      });
      s.start();
      this._sensor = s;
    } catch (e) {
      this._headingSrc = 'NONE';
      this._sensor = null;
    }
  },

  _stopHeading() {
    if (this._sensor) {
      try { this._sensor.stop(); } catch (e) {}
      this._sensor = null;
    }
  },

  _yawDeg(q) {
    if (!q || q.length < 4) return null;
    var x = q[0], y = q[1], z = q[2], w = q[3];
    var yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
    var deg = yaw * 180 / Math.PI;
    return (deg + 360) % 360;
  },

  _onHeading(sensor) {
    if (this._demo) return; // demo heading wins while simulating
    var deg = this._yawDeg(sensor.quaternion);
    if (deg === null) return;
    var changed = this._heading === null || Math.abs(deg - this._heading) >= 1;
    this._heading = deg;
    this._headingSrc = 'SENSOR';
    if (changed) this._recompute();
  },

  _startTimer() {
    if (!this._drawTimer) {
      var dself = this;
      this._drawTimer = setInterval(function () {
        dself._sweep = (dself._sweep + 1) % 24;
        dself._draw();
      }, 220);
    }
    if (this._timer) return;
    var self = this;
    this._timer = setInterval(function () {
      if (!self._demo && self._sensor && self._sensor.quaternion) {
        self._onHeading(self._sensor);
      } else {
        self._recompute();
      }
    }, 5000);
  },

  _stopTimer() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (this._drawTimer) { clearInterval(this._drawTimer); this._drawTimer = null; }
  },

  // ---------- modes ----------

  modeTap() {
    this._focus = 0;
    this._mode = this._mode === 'MARK' ? 'GUIDE' : 'MARK';
    this.setData({
      status: this._mode === 'MARK'
        ? 'MARK: look at an exit sign, tap MARK'
        : 'GUIDE: nearest exit vs your heading',
      lastEvent: 'EVT: mode -> ' + this._mode
    });
    this._recompute();
  },

  guideTap() {
    this._focus = 3;
    if (this._mode !== 'GUIDE') {
      this._mode = 'GUIDE';
      this.setData({
        status: 'GUIDE: nearest exit vs your heading',
        lastEvent: 'EVT: mode -> GUIDE'
      });
    } else {
      this.setData({ lastEvent: 'EVT: GUIDE refreshed - turn your head' });
    }
    this._recompute();
  },

  // ---------- MARK ----------

  markTap() {
    this._focus = 2;
    if (this._mode !== 'MARK') {
      this.setData({ lastEvent: 'EVT: MARK only applies in MARK mode (MODE toggles)' });
      return;
    }
    if (this._heading === null) {
      // Same honesty rule as find-my-thing: never invent a heading.
      this.setData({
        status: 'MARK FAIL ' + ERR.SENSOR + ': no heading',
        lastEvent: 'EVT: ' + ERR.SENSOR + ' MARK refused - never invent a heading'
      });
      return;
    }
    var droppedOldest = (this._records || []).length >= 6;
    var rec = {
      label: this._label(),
      heading: ((Math.round(this._heading) % 360) + 360) % 360,
      time: this._nowTime(),
      demo: !!this._demo
    };
    this._addRecord(rec);
    this.setData({
      status: 'MARKED: ' + rec.label + ' · ' + rec.heading + '° · ' + rec.time +
        (droppedOldest ? ' (oldest out)' : ''),
      lastEvent: 'EVT: exit registered ' + rec.label + ' at heading ' + rec.heading +
        ' deg' + (rec.demo ? ' (DEMO heading)' : '')
    });
    this._recompute();
  },

  clearTap() {
    this._focus = 7;
    this._records = [];
    this._saveRecords();
    var wasDemo = this._demo;
    this._demo = false; // CLEAR is also the way out of DEMO simulation
    this._mode = 'MARK';
    this._wasAhead = false;
    if (wasDemo) { this._heading = null; this._headingSrc = 'NONE'; this._sensorEvtMuteUntil = Date.now() + 2000; this._startHeading(); }
    this.setData({
      status: 'MARK: look at an exit sign, tap MARK',
      photoLine: 'PHOTO record only',
      lastEvent: 'EVT: all exits cleared' + (wasDemo ? ' - DEMO off, back to sensor' : '')
    });
    this._recompute();
  },

  // ---------- PHOTO (telephoto record of the sign, no recognition) ----------

  _stopStream() {
    if (this._stream) {
      try { this._stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      this._stream = null;
    }
  },

  async photoTap() {
    this._focus = 4;
    this._recompute();
    if (this.data.busy) return;
    if (this._mode !== 'MARK') {
      this.setData({ lastEvent: 'EVT: PHOTO is for MARK - look at the sign, record it' });
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.setData({
        photoLine: 'PHOTO: FAIL ' + ERR.CAMERA,
        lastEvent: 'EVT: ' + ERR.CAMERA + ' photo FAIL (host has no camera)'
      });
      return;
    }
    this.setData({ busy: true, photoLine: 'PHOTO: capturing sign (telephoto)...' });
    var stream = null;
    try {
      stream = await this._withTimeout(
        navigator.mediaDevices.getUserMedia({ video: true }), 9000, 'camera');
      this._stream = stream;
      var track = stream.getVideoTracks()[0];
      if (!track) throw new Error('no video track');
      if (typeof ImageCapture === 'undefined') throw new Error('ImageCapture n/a');
      var cap = new ImageCapture(track);
      var blob = await this._withTimeout(cap.takePhoto({ mode: 'telephoto' }), 9000, 'telephoto photo');
      var bytes = blob && blob.size ? blob.size : 0;
      this.setData({
        photoLine: 'PHOTO: ' + bytes + 'B · telephoto · record only',
        lastEvent: 'EVT: sign photo recorded ' + bytes + 'B (visual record only, no reading)'
      });
    } catch (e) {
      var firstErr = e;
      if (stream) { this._stopStream(); stream = null; }
      // Fallback: wx camera context, like gaze-translate / parking-return.
      try {
        var ctx = wx.media && wx.media.createCameraContext ? wx.media.createCameraContext() : null;
        if (!ctx) throw firstErr;
        var res = await this._withTimeout(ctx.takePhoto({}), 9000, 'wx photo');
        var size = res && res.data ? res.data.byteLength : 0;
        if (!size) throw firstErr;
        this.setData({
          photoLine: 'PHOTO: wx ' + size + 'B · record only',
          lastEvent: 'EVT: sign wx photo recorded ' + size + 'B (visual record only)'
        });
      } catch (e2) {
        this.setData({
          photoLine: 'PHOTO: FAIL ' + ERR.PHOTO,
          lastEvent: 'EVT: ' + ERR.PHOTO + ' photo FAIL - ' + this._err(firstErr)
        });
      }
    } finally {
      if (stream) this._stopStream();
      this.setData({ busy: false });
    }
  },

  // ---------- DEMO ----------

  // DEMO registers 3 labeled exits at 40 / 170 / 300 deg and switches to
  // GUIDE; further taps step the simulated heading +45 deg, so the
  // nearest exit changes - at heading 45 the 40 deg exit is 5 deg off
  // and the EXIT AHEAD state lights up.
  demoTap() {
    this._focus = 5;
    if (!this._demo) {
      var realCount = (this._records || []).filter(function (r) { return !r.demo; }).length;
      if (realCount > 3) {
        this.setData({ lastEvent: 'EVT: DEMO refused - ' + realCount + ' real exits kept, CLEAR first' });
        return;
      }
      this._demo = true;
      this._demoHeading = 0;
      this._heading = 0;
      this._headingSrc = 'DEMO';
      // Re-entering DEMO replaces older demo records instead of piling up.
      this._records = (this._records || []).filter(function (r) { return !r.demo; });
      var t = this._nowTime();
      this._addRecord({ label: '安全出口', heading: 40, time: t, demo: true });
      this._addRecord({ label: '楼梯间', heading: 170, time: t, demo: true });
      this._addRecord({ label: '消防通道', heading: 300, time: t, demo: true });
      this._mode = 'GUIDE';
      this.setData({
        status: 'DEMO GUIDE: 3 exits (DEMO +45/tap)',
        lastEvent: 'EVT: DEMO on - exits at 40/170/300 deg, mode GUIDE'
      });
    } else {
      this._demoHeading = (this._demoHeading + 45) % 360;
      this._heading = this._demoHeading;
      this._headingSrc = 'DEMO';
      this.setData({
        status: 'DEMO heading ' + this._demoHeading + '° (DEMO: +45)',
        lastEvent: 'EVT: DEMO heading -> ' + this._demoHeading + ' deg'
      });
    }
    this._recompute();
  },

  // ---------- guidance math (same as head-nav / find-my-thing) ----------

  _dirName(rel) {
    var a = Math.abs(rel);
    if (a <= 22.5) return { en: 'FRONT', zh: '正前方' };
    if (a <= 67.5) return rel > 0 ? { en: 'RIGHT-FRONT', zh: '右前方' } : { en: 'LEFT-FRONT', zh: '左前方' };
    if (a <= 112.5) return rel > 0 ? { en: 'RIGHT', zh: '右边' } : { en: 'LEFT', zh: '左边' };
    if (a <= 157.5) return rel > 0 ? { en: 'RIGHT-BACK', zh: '右后方' } : { en: 'LEFT-BACK', zh: '左后方' };
    return { en: 'BACK', zh: '正后方' };
  },

  // Angularly nearest registered exit vs the current heading.
  _nearest() {
    var recs = this._records || [];
    if (!recs.length || this._heading === null) return null;
    var best = null;
    for (var i = 0; i !== recs.length; i++) {
      var rel = ((recs[i].heading - this._heading + 540) % 360) - 180; // -180..180, + = right
      if (!best || Math.abs(rel) < Math.abs(best.rel)) best = { rec: recs[i], rel: rel };
    }
    return best;
  },

  _cls(i) {
    var c = 'btn';
    if ((i === 2 && this._mode === 'MARK') || (i === 3 && this._mode === 'GUIDE')) c += ' btn-main';
    if (i === this._focus) c += ' btn-focus';
    return c;
  },

  _recompute() {
    var headTxt = this._heading === null ? '---' : String(Math.round(this._heading));
    var patch = {
      headingLine: 'HEAD ' + (this._heading === null ? '---' : headTxt + '°') + ' · SRC ' + this._headingSrc +
        (this._demo ? ' (DEMO)' : ''),
      modeLine: 'MODE: ' + this._mode + ' · LABEL: ' + this._label(),
      cls0: this._cls(0), cls1: this._cls(1), cls2: this._cls(2), cls3: this._cls(3),
      cls4: this._cls(4), cls5: this._cls(5), cls6: this._cls(6), cls7: this._cls(7)
    };
    var recs = this._records || [];
    if (!recs.length) {
      patch.rows = [{ text: '(no exits) - MARK one here, or DEMO' }];
    } else {
      patch.rows = recs.map(function (r) {
        return { text: r.label + ' · ' + r.heading + '° · ' + r.time + (r.demo ? ' DEMO' : '') };
      });
    }
    patch.countLine = 'EXITS: ' + recs.length + '/6 · stored on this device only';

    if (this._mode === 'MARK') {
      patch.arrow = '·';
      patch.relLine = recs.length
        ? 'GUIDE: tap GUIDE for the nearest exit'
        : 'GUIDE: no exits yet - MARK first';
      patch.relCls = 'rel';
      patch.nearLine = 'NEAREST: ---';
      // In MARK the SPEAK button reads the nearest exit too, so
      // compute the speak payload here as well.
      var nb = this._nearest();
      this._wasAhead = false;
      this._lastSpeak = nb ? {
        kind: 'guide', label: nb.rec.label, zh: this._dirName(nb.rel).zh,
        deg: Math.round(Math.abs(nb.rel)), ahead: Math.abs(nb.rel) <= 15
      } : null;
      this.setData(patch);
      this._draw();
      return;
    }
    // GUIDE mode
    if (!recs.length) {
      patch.arrow = '·';
      patch.relLine = 'GUIDE: no exits - MARK some first';
      patch.relCls = 'rel';
      patch.nearLine = 'NEAREST: ---';
      this._lastSpeak = null;
      this._wasAhead = false;
      this.setData(patch);
      this._draw();
      return;
    }
    if (this._heading === null) {
      patch.arrow = '·';
      patch.relLine = 'GUIDE: heading n/a - SRC NONE, tap DEMO';
      patch.relCls = 'rel';
      patch.nearLine = 'NEAREST: ---';
      this._lastSpeak = null;
      this._wasAhead = false;
      this.setData(patch);
      this._draw();
      return;
    }
    var b = this._nearest();
    var rel = b.rel;
    var rel360 = (b.rec.heading - this._heading + 360) % 360;
    var arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
    patch.arrow = arrows[Math.round(rel360 / 45) % 8];
    var dir = this._dirName(rel);
    var deg = Math.round(Math.abs(rel));
    var ahead = Math.abs(rel) <= 15;
    if (ahead) {
      patch.relLine = 'EXIT AHEAD — look for the green sign';
      patch.relCls = 'rel rel-on';
    } else {
      patch.relLine = 'NEAREST EXIT: ' + dir.en + ' ' + deg + '° — ' + b.rec.label;
      patch.relCls = 'rel';
    }
    patch.nearLine = 'NEAREST: ' + b.rec.label + ' · reg ' + b.rec.heading + '° · ' +
      b.rec.time + (b.rec.demo ? ' · DEMO' : '');
    this._lastSpeak = { kind: 'guide', label: b.rec.label, zh: dir.zh, deg: deg, ahead: ahead };
    this.setData(patch);
    this._draw();
    // Turn guidance spoken hands-free: announce once when the nearest
    // exit enters the EXIT AHEAD zone, not on every recompute.
    if (ahead && !this._wasAhead && Date.now() - this._lastAutoSpeak > 8000) {
      this._lastAutoSpeak = Date.now();
      this._doSpeak(true);
    }
    this._wasAhead = ahead;
  },


  // ---------- polar ring view (the interface) ----------
  // Bearings are head headings: 0 up, clockwise. Exits sit on the outer
  // ring where they were registered; the wedge is where your head faces
  // now. MARK shows a ghost glyph at the heading (where the next MARK
  // lands); GUIDE draws the dashed ray + turn arc to the nearest exit.
  _draw() {
    try {
      var ctx = wx.createCanvasContext('radarCv');
      if (!ctx) { this._lastError = ERR.CANVAS; return; }
      var W = 452, H = 224, cx = 112, cy = 112, R = 86;
      ctx.fillStyle = C_BG; ctx.fillRect(0, 0, W, H);
      var recs = this._records || [];
      var head = this._heading;
      var near = this._mode === 'GUIDE' ? this._nearest() : null;
      var blink = (this._sweep % 6) < 4;

      // spokes + concentric rings + bearing ticks
      ctx.strokeStyle = 'rgba(46,230,107,0.13)'; ctx.lineWidth = 1;
      for (var sp = 0; sp < 12; sp++) {
        var a1 = pol(cx, cy, 14, sp * 30), a2 = pol(cx, cy, R, sp * 30);
        ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(a2.x, a2.y); ctx.stroke();
      }
      [30, 52, 70].forEach(function (r) {
        ctx.strokeStyle = 'rgba(46,230,107,0.20)';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.strokeStyle = C_DIM; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      for (var t = 0; t < 24; t++) {
        var major = t % 6 === 0, mid = t % 3 === 0;
        var p1 = pol(cx, cy, R - (major ? 9 : mid ? 6 : 3.5), t * 15);
        var p2 = pol(cx, cy, R, t * 15);
        ctx.strokeStyle = major ? C_MD : C_FAINT; ctx.lineWidth = major ? 1.8 : 1;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      [0, 90, 180, 270].forEach(function (d) {
        var lp = pol(cx, cy, R + 12, d);
        txt(ctx, String(d) + '°', lp.x, lp.y, '9px monospace', C_DIM, 'center');
      });

      // sight sector: where the head faces now, with a sweeping edge
      if (head !== null) {
        var half = 26;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        for (var sa = -half; sa <= half; sa += 4) {
          var wp = pol(cx, cy, R, head + sa);
          ctx.lineTo(wp.x, wp.y);
        }
        ctx.closePath();
        ctx.fillStyle = this._mode === 'MARK' ? 'rgba(125,255,158,0.10)' : 'rgba(125,255,158,0.07)';
        ctx.fill();
        [-half, half].forEach(function (off) {
          var ep = pol(cx, cy, R, head + off);
          ctx.strokeStyle = 'rgba(125,255,158,0.45)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ep.x, ep.y); ctx.stroke();
        });
        var sweepDeg = head - half + (this._sweep / 24) * half * 2;
        var swp = pol(cx, cy, R, sweepDeg);
        ctx.strokeStyle = 'rgba(125,255,158,0.75)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(swp.x, swp.y); ctx.stroke();
        // heading needle
        var hp = pol(cx, cy, R + 2, head);
        ctx.strokeStyle = C_HI; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(hp.x, hp.y); ctx.stroke();
        ctx.fillStyle = C_HI;
        ctx.beginPath(); ctx.arc(hp.x, hp.y, 3.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(cx, cy, R - 12, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        txt(ctx, 'HEAD ---', cx, cy - 26, 'bold 11px monospace', C_DIM, 'center');
        txt(ctx, ERR.SENSOR + ' SRC NONE', cx, cy + 30, '9px monospace', C_DIM, 'center');
      }

      // GUIDE: turn arc from heading to nearest exit + dashed ray
      if (near && head !== null) {
        var rel = near.rel, steps = Math.max(2, Math.round(Math.abs(rel) / 4));
        ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (var i = 0; i <= steps; i++) {
          var ap = pol(cx, cy, 58, head + rel * i / steps);
          if (i === 0) ctx.moveTo(ap.x, ap.y); else ctx.lineTo(ap.x, ap.y);
        }
        ctx.stroke();
        var np = pol(cx, cy, 70, near.rec.heading);
        ctx.strokeStyle = C_HI; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(np.x, np.y); ctx.stroke();
        ctx.setLineDash([]);
        // arrowhead on the ray, pointing out at the exit
        var ah = pol(cx, cy, 62, near.rec.heading);
        [-150, 150].forEach(function (off) {
          var bp = pol(ah.x, ah.y, 9, near.rec.heading + off);
          ctx.strokeStyle = C_HI; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(ah.x, ah.y); ctx.lineTo(bp.x, bp.y); ctx.stroke();
        });
      }

      // registered exits on the ring
      for (var k = 0; k < recs.length; k++) {
        var r = recs[k];
        var ep2 = pol(cx, cy, 70, r.heading);
        var isNear = near && near.rec === r;
        if (isNear) {
          ctx.strokeStyle = blink ? C_HI : C_MD; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(ep2.x, ep2.y, 19, 0, Math.PI * 2); ctx.stroke();
          exitGlyph(ctx, ep2.x, ep2.y, 13, C_HI, true);
        } else {
          exitGlyph(ctx, ep2.x, ep2.y, 10.5, this._mode === 'GUIDE' ? C_DIM : C_MD, false);
        }
      }

      // MARK ghost: where the next MARK will land
      if (this._mode === 'MARK' && head !== null) {
        var gp = pol(cx, cy, 70, head);
        ctx.strokeStyle = blink ? C_HI : C_MD; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(gp.x, gp.y, 17, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        exitGlyph(ctx, gp.x, gp.y, 11, blink ? C_HI : C_MD, false);
      }
      if (!recs.length && head !== null) {
        var np2 = pol(cx, cy, 50, head + 180);
        txt(ctx, 'NO EXITS YET', np2.x, np2.y, 'bold 10px monospace', C_DIM, 'center');
      }

      // centre: you
      ctx.fillStyle = C_HI;
      ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C_MD; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.stroke();
      txt(ctx, 'YOU', cx, cy + 17, '8px monospace', C_DIM, 'center');

      // ---- right readout (drawn, same language) ----
      var rx = 232;
      ctx.strokeStyle = 'rgba(46,230,107,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(rx - 8, 8); ctx.lineTo(rx - 8, H - 8); ctx.stroke();
      ctx.setLineDash([]);
      var headTxt = head === null ? '---' : String(Math.round(head)) + '°';
      txt(ctx, this._mode + (this._demo ? ' · DEMO' : ''), rx, 16, 'bold 13px monospace', C_HI);
      txt(ctx, 'HEAD ' + headTxt + ' · ' + this._headingSrc, rx + 118, 16, '10px monospace', C_DIM);

      if (this._mode === 'MARK') {
        txt(ctx, 'LOOK AT A SIGN,', rx, 44, '11px monospace', C_DIM);
        txt(ctx, 'MARK BINDS IT HERE:', rx, 60, '11px monospace', C_DIM);
        exitGlyph(ctx, rx + 20, 92, 17, C_HI, true);
        txt(ctx, LABEL_EN[this._label()] || this._label(), rx + 46, 84, 'bold 17px sans-serif', C_HI);
        txt(ctx, this._label() + ' · at ' + headTxt, rx + 46, 104, '11px sans-serif', C_MD);
        txt(ctx, head === null ? ERR.SENSOR + ' no heading — MARK will refuse'
          : (this._steady ? 'HEAD STEADY — nod = MARK' : 'hold still, then MARK / nod'),
          rx, 128, '10px monospace', head === null ? C_MD : C_DIM);
      } else if (near) {
        var deg = Math.round(Math.abs(near.rel));
        var ahead = Math.abs(near.rel) <= 15;
        // big turn arrow, rotated by the relative angle
        var ax = rx + 30, ay = 76;
        var tip = pol(ax, ay, 26, near.rel), tail = pol(ax, ay, -14, near.rel);
        ctx.strokeStyle = C_HI; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tail.x, tail.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();
        [-145, 145].forEach(function (off) {
          var bp2 = pol(tip.x, tip.y, 13, near.rel + off);
          ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(bp2.x, bp2.y); ctx.stroke();
        });
        txt(ctx, ahead ? 'EXIT AHEAD' : 'TURN ' + deg + '°', rx + 68, 66, 'bold 19px monospace', C_HI);
        txt(ctx, ahead ? 'look for the green sign' : this._dirName(near.rel).en + ' · Δ ' +
          (near.rel > 0 ? '+' : '') + Math.round(near.rel) + '°', rx + 68, 88, '11px monospace', C_MD);
        exitGlyph(ctx, rx + 16, 122, 13, C_HI, true);
        txt(ctx, (LABEL_EN[near.rec.label] || near.rec.label) + ' ' + near.rec.heading + '°',
          rx + 38, 116, 'bold 13px sans-serif', C_HI);
        txt(ctx, near.rec.label + ' · reg ' + near.rec.time + (near.rec.demo ? ' · DEMO' : ''),
          rx + 38, 134, '10px sans-serif', C_DIM);
      } else {
        exitGlyph(ctx, rx + 20, 84, 16, C_FAINT, false);
        txt(ctx, recs.length ? 'HEADING N/A' : 'NO EXITS YET', rx + 46, 78, 'bold 15px monospace', C_MD);
        txt(ctx, recs.length ? ERR.SENSOR + ' — tap DEMO or wait' : 'MARK some first — look around',
          rx + 46, 98, '10px monospace', C_DIM);
      }

      // exit slots: six glyphs, filled as registered (not a list)
      txt(ctx, 'EXITS ' + recs.length + '/6', rx, 158, '10px monospace', C_DIM);
      for (var s2 = 0; s2 < 6; s2++) {
        var sx = rx + 16 + s2 * 34;
        if (s2 < recs.length) {
          var isN2 = near && near.rec === recs[s2];
          exitGlyph(ctx, sx, 182, 11, isN2 ? C_HI : C_MD, isN2);
          txt(ctx, recs[s2].heading + '°', sx, 202, '8px monospace', isN2 ? C_HI : C_DIM, 'center');
        } else {
          ctx.strokeStyle = C_FAINT; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.arc(sx, 182, 12, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      txt(ctx, 'on-device · signs first', rx, 216, '8px monospace', C_DIM);
      txt(ctx, 'v1.2.1', W - 2, 216, '8px monospace', C_FAINT, 'right');
      if (ctx.flush) ctx.flush();
    } catch (e) {
      this._lastError = ERR.CANVAS;
      if (!this._canvasErrShown) {
        this._canvasErrShown = true;
        try { this.setData({ lastEvent: 'EVT: ' + ERR.CANVAS + ' ring view draw failed' }); } catch (e2) {}
      }
    }
  },

  // ---------- speech ----------

  speakTap() { this._focus = 6; this._recompute(); this._doSpeak(false); },

  _doSpeak(auto) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        this.setData({ lastEvent: 'EVT: ' + ERR.SPEECH + ' SPEAK FAIL - speechSynthesis n/a' });
        return;
      }
      var s = this._lastSpeak;
      var text;
      if (!s) {
        text = '还没有登记出口。先慢慢环视一周，看着出口标志点登记。';
      } else if (s.ahead) {
        text = '最近的出口就在你正前方，是' + s.label + '。往前走，找绿色标志。';
      } else {
        text = '最近的出口在你' + s.zh + ' ' + s.deg + '度，是' + s.label + '。转身找绿色标志。';
      }
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      this.setData({ lastEvent: 'EVT: TTS' + (auto ? ' auto (EXIT AHEAD)' : '') + ' speak sent: ' + text });
    } catch (e) {
      this.setData({ lastEvent: 'EVT: ' + ERR.SPEECH + ' SPEAK FAIL - ' + this._err(e) });
    }
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">EXIT RADAR</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="radarCv" width="452" height="224" class="cv"></canvas>
    <text class="sub">{{headingLine}} · {{steadyText}} · {{photoLine}}</text>
    <view class="actions">
      <button class="{{cls0}}" bindtap="modeTap">MODE</button>
      <button class="{{cls1}}" bindtap="labelTap">LABEL</button>
      <button class="{{cls2}}" bindtap="markTap">MARK</button>
      <button class="{{cls3}}" bindtap="guideTap">GUIDE</button>
    </view>
    <view class="actions">
      <button class="{{cls4}}" bindtap="photoTap">PHOTO</button>
      <button class="{{cls5}}" bindtap="demoTap">DEMO</button>
      <button class="{{cls6}}" bindtap="speakTap">SPEAK</button>
      <button class="{{cls7}}" bindtap="clearTap">CLEAR</button>
    </view>
    <text class="foot">{{lastEvent}}</text>
  </view>
</page>

<style>
.page { display: flex; flex-direction: column; height: 100vh; padding: 6px 14px; background-color: #000000; }
.head { display: flex; flex-direction: row; align-items: center; }
.title { color: #7dff9e; font-size: 19px; font-weight: 700; line-height: 23px; margin-right: 12px; flex-shrink: 0; }
.status { color: rgba(125,255,158,0.72); font-family: monospace; font-size: 11px; line-height: 15px; flex-grow: 1; }
.cv { width: 452px; height: 224px; }
.sub { color: rgba(125,255,158,0.48); font-family: monospace; font-size: 9px; line-height: 12px; margin-top: 2px; }
.actions { display: flex; flex-direction: row; gap: 7px; margin-top: 4px; }
.btn { flex-grow: 1; color: rgba(125,255,158,0.78); border: 1px solid rgba(125,255,158,0.42); border-radius: 4px; padding: 3px; font-size: 11px; font-weight: 600; line-height: 15px; text-align: center; }
.btn-main { color: #7dff9e; border-color: rgba(125,255,158,0.8); background-color: rgba(125,255,158,0.14); }
.btn-focus { color: #000000; border-color: #7dff9e; background-color: #7dff9e; }
.foot { color: rgba(125,255,158,0.6); font-family: monospace; font-size: 9px; line-height: 12px; margin-top: 3px; }
</style>
