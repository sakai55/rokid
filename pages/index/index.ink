<script def>
{
  "title": "Sound Compass",
  "navigationBarTitleText": "Sound Compass"
}
</script>

<script setup>
import wx from 'wx';

// Sound Compass v1.2.4 — azimuth ripple map UI.
// v1.2.3: the five action labels are non-interactive views, not
// host-focusable buttons, so a Simulator Arrow keyup can only move
// the focus ring and can never also activate the focused label;
// actions run only on Enter (or a steady nod for SPEAK), and no
// action handler moves the focus ring — swipe to STOP, Enter stops.
// Keys act on keydown AND on an unpaired keyup (Studio Simulator
// swipe sends keyup only), with paired keydown+keyup de-duplicated
// so a real-device tap or swipe still acts exactly once. Swipe
// moves a visible focus over SCAN/STOP/DEMO/SPEAK/CLEAR, Enter
// runs the focused action, so DEMO is reachable in the Simulator
// (swipe, swipe, Enter).
// The whole screen is one drawn picture, the same picture the
// proposal uses to explain the agent: you at the centre of an
// azimuth ring, loudness arriving as ripple arcs from the
// direction it was heard, a scan sector that follows your head,
// and — after a scan — the loudest direction frozen as a rippling
// source with a turn-back arrow. Text is annotation on the drawing,
// not boxes of text.
//
// Error codes: bare E<4 digits> per repo ERROR-CODES.md.
//   E7001 heading sensor unavailable   E3011 mic stream failed
//   E3008 mic permission not given     E3010 mic mode fallback (note)
//   E8004 required runtime API missing E3005 TTS speak failed
//   E2002 canvas unavailable           E9001 unclassified (original kept)
var ERR = {
  HEADING: 'E7001', MIC: 'E3011', MIC_DENIED: 'E3008', MIC_FALLBACK: 'E3010',
  RUNTIME: 'E8004', TTS: 'E3005', CANVAS: 'E2002', UNKNOWN: 'E9001'
};
var ERR_TXT = {
  E7001: 'heading sensor unavailable', E3011: 'microphone stream failed',
  E3008: 'microphone permission not given', E3010: 'mic mode fallback',
  E8004: 'required runtime API missing', E3005: 'speech failed',
  E2002: 'canvas unavailable', E9001: 'unclassified error'
};

// Monochrome green only; brightest #7dff9e, never pure white.
var C_HI = '#7dff9e';
var C_MD = '#35e065';
var C_DIM = 'rgba(64,255,94,0.55)';
var C_FAINT = 'rgba(64,255,94,0.22)';
var C_GHOST = 'rgba(64,255,94,0.10)';
var C_BG = '#000000';
var C_PANEL = '#03130a';

// Focus ring over the five actions; swipe moves it, Enter runs it.
var ACTIONS = ['SCAN', 'STOP', 'DEMO', 'SPEAK', 'CLEAR'];

export default {
  data: {
    status: 'SCAN + Enter, turn slowly in a circle',
    lastEvent: 'EVT: coarse scan - loudest while you turned, not a bearing',
    busy: false,
    // Action-label classes; the focused action is drawn highlighted.
    cls0: 'btn btn-focus', cls1: 'btn', cls2: 'btn', cls3: 'btn', cls4: 'btn'
  },

  onLoad() {
    this._heading = null;
    this._headingSrc = 'NONE';
    this._demo = false;
    this._sensor = null;
    this._steady = false;
    this._buckets = null;      // 72 x 5 deg buckets, max level 0..1, -1 = empty
    this._curLevel = 0;
    this._peak = null;         // { deg, level } after a finished scan
    this._lastSpeak = null;
    this._scanning = false;
    this._scanLeft = 0;
    this._scanTimer = null;
    this._stream = null;
    this._actx = null;
    this._analyser = null;
    this._srcNode = null;
    this._buf = null;
    this._demoTimer = null;
    this._demoStep = 0;
    this._phase = 0;           // ripple pulse phase for the result state
    this._pulseTimer = null;
    this._errCode = null;      // last bare error code shown on screen
    this._focusIdx = 0;        // focused action, default SCAN
    this._demoExitAt = 0;      // when DEMO last handed heading back to the sensor
    this._keyDownAt = {};      // code -> keydown time, for keyup de-dupe
    try { this.enableWorldAwareness(); } catch (e) { /* optional on preview host */ }
    this._startHeading();
    this._recompute();
  },

  onReady() { this._draw(); },

  onShow() {
    if (!this._sensor && !this._demo) this._startHeading();
    this._draw();
  },

  onHide() {
    this._stopScan(true);
    this._stopDemo();
    this._stopPulse();
    this._stopHeading();
  },

  onUnload() {
    this._stopScan(true);
    this._stopDemo();
    this._stopPulse();
    this._stopHeading();
  },

  onOrientationStabilityChange(event) {
    this._steady = !!(event && event.stable);
    this._draw();
  },

  onHeadGesture(event) {
    var g = (event && event.gesture) || '';
    this.setData({ lastEvent: 'EVT: head gesture ' + g });
    if (g !== 'nod') return;
    if (this._peak) {
      if (this._steady) this.speakTap();
      else this.setData({ lastEvent: 'EVT: nod ignored - hold head steady to SPEAK' });
    }
  },

  onVoiceWakeup(event) {
    this.setData({ lastEvent: 'EVT: wakeup ' + ((event && event.keyword) || '') });
  },

  // Gesture map (temple touchpad -> keys): swipe = ArrowUp/Down
  // moves the focus over SCAN/STOP/DEMO/SPEAK/CLEAR and nothing
  // else, tap = Enter runs the focused action, double-tap =
  // Backspace (host back). Default focus is SCAN. The focus ring
  // is stable: no action handler ever moves it, so stopping a
  // running scan/DEMO is swipe to STOP, then Enter. Nod while
  // steady = SPEAK.
  //
  // Host key fact (key-probe, Studio Simulator measured 2026-12-20):
  // every Temple gesture is prefixed with a GlobalHook keydown/keyup
  // pair - swipe = GlobalHook pair + Arrow pair, tap = GlobalHook
  // pair + Enter pair, double-tap = GlobalHook pair + Backspace
  // pair. GlobalHook is a host prefix, never an action: it falls
  // outside the whitelist below and is explicitly ignored (not
  // executed, not ledgered), and so is any unknown code. Execution
  // is Enter / steady nod only. Both phases feed one handler:
  // keydown acts and stamps the code; a keyup paired with that
  // keydown (within 3s) is the same press and is swallowed, while
  // an unpaired keyup acts. One physical tap/swipe = one action on
  // every host. The action labels are plain views, not buttons.
  onKeyDown(event) { this._onKey(event, 'down'); },

  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._onKey(event, 'up');
  },

  _onKey(event, phase) {
    var raw = event && (event.code || event.key);
    if (!raw) return;
    var code = raw; // GlobalHook/unknown: not whitelisted, ignored
    if (code !== 'Enter' && code !== 'ArrowUp' &&
        code !== 'ArrowDown' && code !== 'Backspace') return;
    if (typeof event.preventDefault === 'function') event.preventDefault();
    if (!this._keyDownAt) this._keyDownAt = {};
    var now = Date.now();
    if (phase === 'down') {
      this._keyDownAt[code] = now;
      if (event.repeat) return; // held key: stamp only, never re-act
    } else {
      var downAt = this._keyDownAt[code];
      if (downAt && now - downAt <= 3000) {
        delete this._keyDownAt[code];
        return; // paired keyup: keydown already acted
      }
      // Unpaired keyup (Simulator swipe): fall through and act.
    }
    if (code === 'Enter') {
      this._activateFocus();
    } else if (code === 'ArrowDown') {
      this._moveFocus(1);
    } else if (code === 'ArrowUp') {
      this._moveFocus(-1);
    } else if (code === 'Backspace') {
      this.setData({ lastEvent: 'EVT: Backspace back (host handles close)' });
    }
  },

  _setFocus(idx) {
    this._focusIdx = ((idx % ACTIONS.length) + ACTIONS.length) % ACTIONS.length;
    var d = {};
    for (var i = 0; i < ACTIONS.length; i++) {
      d['cls' + i] = 'btn' + (i === this._focusIdx ? ' btn-focus' : (i === 0 ? ' btn-main' : ''));
    }
    this.setData(d);
  },

  _moveFocus(dir) {
    this._setFocus((this._focusIdx || 0) + dir);
    this.setData({
      lastEvent: 'EVT: focus ' + ACTIONS[this._focusIdx] + ' - Enter runs it'
    });
  },

  _activateFocus() {
    var idx = this._focusIdx || 0;
    this.setData({ lastEvent: 'EVT: Enter -> ' + ACTIONS[idx] });
    if (idx === 0) this.scanTap();
    else if (idx === 1) this.stopTap();
    else if (idx === 2) this.demoTap();
    else if (idx === 3) this.speakTap();
    else this.clearTap();
  },

  _err(e) {
    if (!e) return 'unknown error';
    return String(e.message || e.name || e).slice(0, 60);
  },

  // Single failure exit: bare code on screen + original kept in the
  // event line. Never throws, never invents a direction.
  _fail(code, detail) {
    this._errCode = code;
    try {
      wx.setStorageSync('sound-compass:lastError', {
        code: code, slug: 'sound-compass', version: '1.2.4',
        orig: String(detail || '').slice(0, 60)
      });
    } catch (e) { /* error handling must never create a new error */ }
    this.setData({
      busy: false,
      status: code + ' ' + (ERR_TXT[code] || ''),
      lastEvent: 'EVT: ' + code + (detail ? ' - ' + detail : '')
    });
    this._draw();
  },

  _withTimeout(promise, ms, label) {
    return Promise.race([
      promise,
      new Promise(function (resolve, reject) {
        setTimeout(function () { reject(new Error(label + ' timeout ' + ms + 'ms')); }, ms);
      })
    ]);
  },

  // ---------- heading (AbsoluteOrientationSensor) ----------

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
        self.setData({ lastEvent: 'EVT: ' + ERR.HEADING + ' orientation sensor error - heading NONE' });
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
    if (this._errCode === ERR.HEADING && !this._scanning) {
      // Heading is back (e.g. first reading after leaving DEMO): the
      // E7001 refusal banner must not outlive the missing sensor.
      this._errCode = null;
      this.setData({
        status: this._peak ? 'SCAN DONE - turn back to the loudest direction'
          : 'SCAN + Enter, turn slowly in a circle',
        lastEvent: 'EVT: heading back - SCAN ready'
      });
    }
    if (changed && !this._scanning) this._recompute();
  },

  // ---------- direction math ----------

  _dirName(rel) {
    var a = Math.abs(rel);
    if (a <= 22.5) return { en: 'FRONT', zh: '正前方' };
    if (a <= 67.5) return rel > 0 ? { en: 'RIGHT-FRONT', zh: '右前方' } : { en: 'LEFT-FRONT', zh: '左前方' };
    if (a <= 112.5) return rel > 0 ? { en: 'RIGHT', zh: '右边' } : { en: 'LEFT', zh: '左边' };
    if (a <= 157.5) return rel > 0 ? { en: 'RIGHT-BACK', zh: '右后方' } : { en: 'LEFT-BACK', zh: '左后方' };
    return { en: 'BACK', zh: '正后方' };
  },

  _turnHint(rel) {
    var a = Math.abs(rel);
    if (a <= 15) return 'you face it now';
    if (a <= 67.5) return rel > 0 ? 'turn right a bit' : 'turn left a bit';
    if (a <= 112.5) return rel > 0 ? 'turn right' : 'turn left';
    if (a <= 157.5) return rel > 0 ? 'turn around right' : 'turn around left';
    return 'turn around';
  },

  // Relative angle of a stored direction vs the current heading, -180..180 (+ = right).
  _relOf(deg) {
    return ((deg - this._heading + 540) % 360) - 180;
  },

  // ---------- buckets ----------

  _resetBuckets() {
    var b = [];
    for (var i = 0; i !== 72; i++) b.push(-1);
    this._buckets = b;
  },

  _covered() {
    if (!this._buckets) return 0;
    var n = 0;
    for (var i = 0; i !== 72; i++) if (this._buckets[i] >= 0) n++;
    return n;
  },

  _bucketSample(headingDeg, level) {
    if (!this._buckets) this._resetBuckets();
    var idx = Math.floor(((headingDeg % 360) + 360) % 360 / 5) % 72;
    if (level > this._buckets[idx]) this._buckets[idx] = level;
  },

  // Highest-level bucket wins; ties go to the first found.
  _peakPick() {
    if (!this._buckets) return null;
    var best = -1, bestLvl = -1;
    for (var i = 0; i !== 72; i++) {
      if (this._buckets[i] > bestLvl) { bestLvl = this._buckets[i]; best = i; }
    }
    if (best < 0) return null;
    return { deg: best * 5 + 2, level: bestLvl };
  },

  _top3() {
    if (!this._buckets) return [];
    var items = [];
    for (var i = 0; i !== 72; i++) {
      if (this._buckets[i] >= 0) items.push({ deg: i * 5 + 2, level: this._buckets[i] });
    }
    items.sort(function (a, b) { return b.level - a.level; });
    return items.slice(0, 3);
  },

  // ---------- SCAN (real mic turn-scan) ----------

  async scanTap() {
    if (this._scanning || this._demoTimer) {
      this.setData({ lastEvent: 'EVT: scan already running - swipe to STOP, Enter stops it' });
      return;
    }
    if (this.data.busy) return;
    this._exitDemo(); // a real scan never runs on a synthetic heading
    // Hard refusal, with one narrow exception: leaving DEMO restarts
    // the sensor and its first reading lands a beat later, so only
    // inside that 1.5s restart window may SCAN wait for the heading.
    // Any other missing heading (e.g. Simulator from launch, src
    // NONE) refuses immediately below — no waiting loop.
    var _restartUntil = (this._demoExitAt || 0) + 1500;
    if (this._heading === null && Date.now() < _restartUntil) {
      this.setData({ busy: true, status: 'SCAN: waiting for heading...' });
      while (this._heading === null && Date.now() < _restartUntil) {
        await new Promise(function (r) { setTimeout(r, 100); });
      }
      this.setData({ busy: false });
    }
    // Honest refusal: a turn-scan is meaningless without a heading.
    if (!this._demo && (this._heading === null || this._headingSrc === 'NONE')) {
      this._fail(ERR.HEADING, 'SCAN refused - turn-scan requires the orientation sensor');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this._fail(ERR.RUNTIME, 'mediaDevices n/a on this host');
      return;
    }
    if (typeof AudioContext === 'undefined') {
      this._fail(ERR.RUNTIME, 'AudioContext n/a on this host');
      return;
    }
    this._errCode = null;
    this.setData({ busy: true, status: 'SCAN: opening mic (omnidirectional)...' });
    var stream = null;
    var actx = null;
    var micNote = '';
    try {
      try {
        stream = await this._withTimeout(navigator.mediaDevices.getUserMedia({
          audio: { captureSource: 'microphone', microphoneMode: 'omnidirectional' }
        }), 9000, 'mic');
      } catch (eMode) {
        // media.md: not every device supports every mode - fall back to
        // the default microphone and say so, do not fake the mode.
        if (!eMode || eMode.name !== 'OverconstrainedError') throw eMode;
        stream = await this._withTimeout(navigator.mediaDevices.getUserMedia({ audio: true }), 9000, 'mic');
        micNote = ERR.MIC_FALLBACK + ' omnidirectional n/a - default mic used - ';
      }
      this._stream = stream;
      actx = new AudioContext();
      this._actx = actx;
      await actx.resume();
      var src = actx.createMediaStreamSource(stream);
      var an = actx.createAnalyser();
      an.fftSize = 2048;
      src.connect(an); // analyser only - never to destination (feedback)
      this._srcNode = src;
      this._analyser = an;
      this._buf = new Float32Array(an.fftSize);
      this._resetBuckets();
      this._peak = null;
      this._lastSpeak = null;
      this._stopPulse();
      this._scanning = true;
      this._scanLeft = 20;
      var self = this;
      this._scanTimer = setInterval(function () { self._sampleTick(); }, 100);
      this.setData({
        busy: false,
        status: 'SCANNING: turn slowly, full circle',
        lastEvent: 'EVT: ' + micNote + 'scan running - swipe to STOP, Enter stops it'
      });
      this._recompute();
    } catch (e) {
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) {}
        this._stream = null;
      }
      if (actx) { try { await actx.close(); } catch (e3) {} this._actx = null; }
      var code = (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError'))
        ? ERR.MIC_DENIED : ERR.MIC;
      this._fail(code, this._err(e));
    }
  },

  _sampleTick() {
    if (!this._scanning) return;
    this._scanLeft -= 0.1;
    var lvl = 0;
    if (this._analyser && this._buf) {
      this._analyser.getFloatTimeDomainData(this._buf);
      var sum = 0;
      for (var i = 0; i !== this._buf.length; i++) sum += this._buf[i] * this._buf[i];
      var rms = Math.sqrt(sum / this._buf.length);
      lvl = Math.min(1, rms * 3);
    }
    this._curLevel = lvl;
    if (this._heading !== null) this._bucketSample(this._heading, lvl);
    if (this._scanLeft <= 0) {
      this._finishScan('20s up');
      return;
    }
    this._recompute();
  },

  stopTap() {
    if (this._demoTimer) {
      this._exitDemo();
      this.setData({
        status: 'DEMO stopped - swipe to DEMO, Enter re-runs it',
        lastEvent: 'EVT: demo sweep stopped early'
      });
      this._recompute();
      return;
    }
    if (!this._scanning) {
      this.setData({ lastEvent: 'EVT: nothing scanning - swipe to SCAN or DEMO, Enter runs it' });
      return;
    }
    this._finishScan('stopped by you');
  },

  // Stops mic/context/timers; silent=true on hide/unload (no result UI).
  _stopScan(silent) {
    if (this._scanTimer) { clearInterval(this._scanTimer); this._scanTimer = null; }
    this._scanning = false;
    if (this._srcNode) { try { this._srcNode.disconnect(); } catch (e) {} this._srcNode = null; }
    this._analyser = null;
    this._buf = null;
    if (this._stream) {
      try { this._stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      this._stream = null;
    }
    if (this._actx) {
      var c = this._actx;
      this._actx = null;
      try { c.close(); } catch (e) {}
    }
    if (!silent) this._curLevel = 0;
  },

  _finishScan(why) {
    this._stopScan(false);
    var covered = this._covered();
    this._peak = this._peakPick();
    if (this._peak && this._peak.level < 0.03) {
      // Silence has no loudest direction; never crown bucket zero.
      this._peak = null;
      this.setData({
        status: 'SCAN DONE: too quiet - no clear loudest',
        lastEvent: 'EVT: peak level under 3 - swipe to SCAN, Enter scans again'
      });
      this._recompute();
      return;
    }
    if (!this._peak) {
      this.setData({
        status: 'SCAN DONE: no samples - turn while scanning',
        lastEvent: 'EVT: scan finished (' + why + ') - swipe to SCAN, Enter scans again'
      });
      this._recompute();
      return;
    }
    this.setData({
      status: 'SCAN DONE - peak from ' + covered + ' buckets' +
        (covered < 24 ? ' (narrow turn)' : ''),
      lastEvent: 'EVT: loudest bucket ' + this._peak.deg + ' deg - swipe to SPEAK, Enter reads it' +
        (covered < 24 ? ' - only within the arc you scanned' : '')
    });
    this._startPulse();
    this._recompute();
  },

  // ---------- DEMO (synthetic sweep, peak at 140 deg) ----------

  // DEMO synthesizes a full turn: heading sweeps 0..355 while a fake
  // level profile (gaussian peak at 140 deg + noise floor) fills the
  // buckets, then the normal RESULT path runs - no mic, no sensor.
  demoTap() {
    if (this._scanning || this._demoTimer) {
      this.setData({ lastEvent: 'EVT: busy - swipe to STOP, Enter stops it first' });
      return;
    }
    this._demo = true;
    this._errCode = null;
    this._headingSrc = 'DEMO';
    this._resetBuckets();
    this._peak = null;
    this._lastSpeak = null;
    this._stopPulse();
    this._demoStep = 0;
    this._heading = 0;
    this.setData({
      status: 'DEMO: synthetic sweep, peak at 140',
      lastEvent: 'EVT: DEMO running - swipe to STOP, Enter stops it'
    });
    var self = this;
    this._demoTimer = setInterval(function () { self._demoTick(); }, 90);
    this._recompute();
  },

  _demoLevel(deg) {
    var d = Math.abs(((deg - 140 + 540) % 360) - 180); // angular distance to 140
    var g = Math.exp(-(d * d) / (2 * 22 * 22));
    var noise = 0.02 + 0.015 * (0.5 + 0.5 * Math.sin(deg * 1.7));
    return Math.min(1, 0.08 + 0.85 * g + noise);
  },

  _demoTick() {
    var deg = this._demoStep * 5;
    if (deg > 355) {
      this._stopDemo();
      this._heading = 0; // end facing 0 so the peak sits RIGHT-BACK 140
      this._finishScan('demo sweep done');
      return;
    }
    this._heading = deg;
    this._curLevel = this._demoLevel(deg);
    this._bucketSample(deg, this._curLevel);
    this._demoStep++;
    this._recompute();
  },

  _stopDemo() {
    if (this._demoTimer) { clearInterval(this._demoTimer); this._demoTimer = null; }
  },

  // Leaving DEMO must hand heading back to the real sensor: without
  // this, a later real SCAN would bucket loudness under the stale
  // synthetic heading and the sensor would stay ignored forever.
  _exitDemo() {
    if (!this._demo) return;
    this._stopDemo();
    this._demo = false;
    this._heading = null;
    this._headingSrc = 'NONE';
    this._demoExitAt = Date.now(); // sensor-restart window for SCAN
    this._startHeading();
  },

  clearTap() {
    if (this._scanning || this._demoTimer) {
      this.setData({ lastEvent: 'EVT: stop before CLEAR - swipe to STOP, Enter stops it' });
      return;
    }
    this._exitDemo();
    this._buckets = null;
    this._peak = null;
    this._lastSpeak = null;
    this._curLevel = 0;
    this._errCode = null;
    this._stopPulse();
    this.setData({
      status: 'Cleared - swipe to SCAN or DEMO, Enter scans again',
      lastEvent: 'EVT: buckets + result cleared'
    });
    this._recompute();
  },

  // Result-state ripple pulse (the frozen source keeps breathing).
  _startPulse() {
    this._stopPulse();
    var self = this;
    this._pulseTimer = setInterval(function () {
      self._phase = (self._phase + 1) % 4;
      self._draw();
    }, 450);
  },

  _stopPulse() {
    if (this._pulseTimer) { clearInterval(this._pulseTimer); this._pulseTimer = null; }
  },

  // ---------- state -> spoken result + redraw ----------

  _recompute() {
    if (!this._peak) {
      this._lastSpeak = null;
    } else if (this._heading === null) {
      this._lastSpeak = null;
    } else {
      var rel = this._relOf(this._peak.deg);
      var dir = this._dirName(rel);
      this._lastSpeak = {
        zh: dir.zh, deg: Math.round(Math.abs(rel)), ahead: Math.abs(rel) <= 15
      };
    }
    this._draw();
  },

  // ---------- the azimuth ripple map (canvas 460x238) ----------
  // Frame: absolute bucket degrees, 0 at top, clockwise — the same
  // frame as the proposal's ripple map. Your head glyph rotates
  // with the real heading; the scan sector follows it; loudness
  // arrives as ripple arcs from the direction it was heard.

  _pt(cx, cy, r, deg) {
    var a = deg * Math.PI / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  },

  _arc(ctx, cx, cy, r, deg0, deg1) {
    // canvas arc angles: 0 = +x axis, clockwise positive (y down).
    // Our deg: 0 = up, clockwise. Convert: rad = (deg - 90) in rad.
    ctx.beginPath();
    ctx.arc(cx, cy, r, (deg0 - 90) * Math.PI / 180, (deg1 - 90) * Math.PI / 180);
    ctx.stroke();
  },

  _txt(ctx, s, x, y, font, color, align) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.fillText(s, x, y);
    ctx.textAlign = 'left';
  },

  _draw() {
    var ctx;
    try {
      ctx = wx.createCanvasContext('rippleCv');
    } catch (e) {
      return; // canvas not ready yet; onReady redraws
    }
    if (!ctx) return;
    try {
      this._drawMap(ctx);
      if (ctx.flush) ctx.flush();
    } catch (e) {
      // Drawing must never break the scan; surface the bare code once.
      if (this._errCode !== ERR.CANVAS) {
        this._errCode = ERR.CANVAS;
        this.setData({ lastEvent: 'EVT: ' + ERR.CANVAS + ' draw failed - ' + this._err(e) });
      }
    }
  },

  _drawMap(ctx) {
    var W = 460, H = 238;
    var cx = 122, cy = 119, R = 104;
    var heading = this._heading;
    var scanning = this._scanning || !!this._demoTimer;
    var peak = this._peak;

    ctx.fillStyle = C_BG;
    ctx.fillRect(0, 0, W, H);

    // --- range rings ---
    ctx.lineWidth = 1;
    ctx.strokeStyle = C_GHOST;
    var rings = [30, 55, 80, R];
    for (var ri = 0; ri < rings.length; ri++) {
      ctx.beginPath(); ctx.arc(cx, cy, rings[ri], 0, Math.PI * 2); ctx.stroke();
    }

    // --- azimuth ticks + labels ---
    for (var td = 0; td < 360; td += 15) {
      var major = td % 45 === 0;
      var p0 = this._pt(cx, cy, R - (major ? 11 : 6), td);
      var p1 = this._pt(cx, cy, R, td);
      ctx.strokeStyle = major ? C_DIM : C_FAINT;
      ctx.lineWidth = major ? 2 : 1;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    }
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = C_DIM;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    this._txt(ctx, '0°', cx, cy - R + 20, '10px monospace', C_DIM, 'center');
    this._txt(ctx, '90°', cx + R - 22, cy + 3, '10px monospace', C_DIM, 'center');
    this._txt(ctx, '180°', cx, cy + R - 12, '10px monospace', C_DIM, 'center');
    this._txt(ctx, '270°', cx - R + 22, cy + 3, '10px monospace', C_DIM, 'center');

    // --- bucket ripples: loudness arriving from its direction ---
    // Each filled bucket draws echo arcs centred on you at a radius
    // set by its level; louder = farther out, brighter, more echoes.
    if (this._buckets) {
      for (var i = 0; i < 72; i++) {
        var lvl = this._buckets[i];
        if (lvl < 0) continue;
        var deg = i * 5 + 2;
        var isPeak = peak && deg === peak.deg;
        if (isPeak) continue; // peak drawn as a source, below
        var rOut = 38 + lvl * 60;
        var echoes = lvl > 0.55 ? 3 : (lvl > 0.3 ? 2 : 1);
        for (var e = 0; e < echoes; e++) {
          var r = rOut - e * 13;
          if (r < 20) break;
          ctx.strokeStyle = 'rgba(64,255,94,' + (0.30 + lvl * 0.62 - e * 0.16).toFixed(2) + ')';
          ctx.lineWidth = e === 0 ? (1 + lvl * 2.2) : 1.2;
          this._arc(ctx, cx, cy, r, deg - 3.8, deg + 3.8);
        }
        // faint spoke tying the ripple to its azimuth
        var s0 = this._pt(cx, cy, 18, deg);
        var s1 = this._pt(cx, cy, rOut, deg);
        ctx.strokeStyle = C_GHOST;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]); ctx.stroke();
      }
    }

    // --- scan sector follows the head ---
    if (heading !== null && (scanning || !peak)) {
      var half = 15;
      var a0 = (heading - half - 90) * Math.PI / 180;
      var a1 = (heading + half - 90) * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R - 2, a0, a1);
      ctx.closePath();
      ctx.fillStyle = scanning ? 'rgba(64,255,94,0.10)' : 'rgba(64,255,94,0.05)';
      ctx.fill();
      ctx.strokeStyle = scanning ? C_MD : C_FAINT;
      ctx.lineWidth = 1.4;
      var e0 = this._pt(cx, cy, R - 2, heading - half);
      var e1 = this._pt(cx, cy, R - 2, heading + half);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(e0[0], e0[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(e1[0], e1[1]); ctx.stroke();
      // live level pulse inside the sector while scanning
      if (scanning && this._curLevel > 0.03) {
        ctx.strokeStyle = C_HI;
        ctx.lineWidth = 2.4;
        this._arc(ctx, cx, cy, 26 + this._curLevel * 68, heading - 13, heading + 13);
        ctx.strokeStyle = C_MD;
        ctx.lineWidth = 1.4;
        this._arc(ctx, cx, cy, 18 + this._curLevel * 68, heading - 10, heading + 10);
      }
    }

    // --- result: frozen rippling source + turn-back arrow ---
    if (peak) {
      var sp = this._pt(cx, cy, 82, peak.deg);
      // sight cone from you to the source
      ctx.strokeStyle = C_FAINT;
      ctx.lineWidth = 1.2;
      var c0 = this._pt(cx, cy, R - 4, peak.deg - 16);
      var c1 = this._pt(cx, cy, R - 4, peak.deg + 16);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(c0[0], c0[1]); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(c1[0], c1[1]); ctx.stroke();
      // ripple arcs around the source, opening back toward you;
      // the pulse phase breathes them in the result state
      for (var k = 0; k < 4; k++) {
        var rr = 13 + k * 12 + (this._phase === k ? 3 : 0);
        ctx.strokeStyle = k === 0 ? C_HI : C_MD;
        ctx.lineWidth = k === 0 ? 2.6 : 1.8;
        this._arc(ctx, sp[0], sp[1], rr, peak.deg + 180 - 52, peak.deg + 180 + 52);
      }
      ctx.fillStyle = C_HI;
      ctx.beginPath(); ctx.arc(sp[0], sp[1], 5.5, 0, Math.PI * 2); ctx.fill();
      // pointing arrow: centre -> source
      var ap = this._pt(cx, cy, 58, peak.deg);
      var ab0 = this._pt(cx, cy, 44, peak.deg - 9);
      var ab1 = this._pt(cx, cy, 44, peak.deg + 9);
      ctx.fillStyle = C_HI;
      ctx.beginPath();
      ctx.moveTo(ap[0], ap[1]); ctx.lineTo(ab0[0], ab0[1]); ctx.lineTo(ab1[0], ab1[1]);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C_HI;
      ctx.lineWidth = 2.4;
      var sh0 = this._pt(cx, cy, 20, peak.deg);
      ctx.beginPath(); ctx.moveTo(sh0[0], sh0[1]); ctx.lineTo(ap[0], ap[1]); ctx.stroke();
      // turn arc from current heading to the peak
      if (heading !== null) {
        var rel = this._relOf(peak.deg);
        if (Math.abs(rel) > 15) {
          ctx.strokeStyle = C_MD;
          ctx.lineWidth = 2;
          if (rel > 0) this._arc(ctx, cx, cy, 42, heading + 4, peak.deg - 4);
          else this._arc(ctx, cx, cy, 42, peak.deg + 4, heading - 4);
          var tp = this._pt(cx, cy, 42, peak.deg);
          var tb0 = this._pt(cx, cy, 34, peak.deg - (rel > 0 ? 10 : -10));
          var tb1 = this._pt(cx, cy, 50, peak.deg - (rel > 0 ? 10 : -10));
          ctx.fillStyle = C_MD;
          ctx.beginPath();
          ctx.moveTo(tp[0], tp[1]); ctx.lineTo(tb0[0], tb0[1]); ctx.lineTo(tb1[0], tb1[1]);
          ctx.closePath(); ctx.fill();
        }
      }
    }

    // --- you, at the centre: head glyph + ears + nose ---
    var hd = heading === null ? 0 : heading;
    ctx.strokeStyle = heading === null ? C_FAINT : C_HI;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke();
    var nose = this._pt(cx, cy, 21, hd);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nose[0], nose[1]); ctx.stroke();
    var earL = this._pt(cx, cy, 13, hd - 90);
    var earR = this._pt(cx, cy, 13, hd + 90);
    ctx.fillStyle = heading === null ? C_FAINT : C_HI;
    ctx.beginPath(); ctx.arc(earL[0], earL[1], 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(earR[0], earR[1], 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill();
    if (heading === null) {
      this._txt(ctx, '?', cx, cy - 24, 'bold 13px monospace', C_DIM, 'center');
    }

    // ================= right annotation column =================
    var px = 248, pw = 202;
    ctx.fillStyle = C_PANEL;
    ctx.fillRect(px, 6, pw, H - 30);
    ctx.strokeStyle = C_FAINT;
    ctx.lineWidth = 1;
    ctx.strokeRect(px, 6, pw, H - 30);
    var tx = px + 14;
    var covered = this._covered();

    // heading readout, always honest about its source
    var headTxt = heading === null ? '---' : String(Math.round(heading));
    this._txt(ctx, 'HEAD ' + headTxt + '° · ' + this._headingSrc,
      tx, 28, '11px monospace', C_DIM);
    this._txt(ctx, this._steady ? 'STEADY' : 'moving',
      px + pw - 12, 28, '10px monospace', this._steady ? C_MD : C_FAINT, 'right');

    if (this._errCode && !scanning && !peak) {
      this._txt(ctx, this._errCode, tx, 78, 'bold 34px monospace', C_HI);
      this._txt(ctx, ERR_TXT[this._errCode] || '', tx, 100, '12px sans-serif', C_MD);
      this._txt(ctx, 'No direction invented.', tx, 124, '12px sans-serif', C_DIM);
      this._txt(ctx, 'DEMO runs without', tx, 146, '12px sans-serif', C_DIM);
      this._txt(ctx, 'mic or sensor.', tx, 164, '12px sans-serif', C_DIM);
    } else if (scanning) {
      var left = this._demoTimer ? null : Math.max(0, Math.ceil(this._scanLeft));
      this._txt(ctx, this._demoTimer ? 'DEMO SWEEP' : 'SCANNING', tx, 58,
        'bold 19px sans-serif', C_HI);
      this._txt(ctx, left === null ? 'synthetic turn' : left + 's left - keep turning',
        tx, 80, '12px sans-serif', C_MD);
      // level as ripple bars
      var lvlNow = this._curLevel;
      for (var b = 0; b < 16; b++) {
        var bh = 6 + (b / 15) * 30;
        ctx.fillStyle = (b / 16) < lvlNow ? (b > 11 ? C_HI : C_MD) : 'rgba(64,255,94,0.07)';
        ctx.fillRect(tx + b * 11, 128 - bh, 7, bh);
      }
      this._txt(ctx, 'LVL ' + Math.round(lvlNow * 100), tx, 146, '11px monospace', C_DIM);
      // coverage ring of 72 bucket ticks
      var ccx = tx + 26, ccy = 182;
      for (var ci = 0; ci < 72; ci++) {
        var filled = this._buckets && this._buckets[ci] >= 0;
        var cp0 = this._pt(ccx, ccy, 17, ci * 5 + 2);
        var cp1 = this._pt(ccx, ccy, 22, ci * 5 + 2);
        ctx.strokeStyle = filled ? C_MD : C_GHOST;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cp0[0], cp0[1]); ctx.lineTo(cp1[0], cp1[1]); ctx.stroke();
      }
      this._txt(ctx, covered + '/72', ccx, ccy + 4, '11px monospace', C_MD, 'center');
      this._txt(ctx, 'buckets filled', tx + 62, 178, '12px sans-serif', C_DIM);
      this._txt(ctx, 'by your heading', tx + 62, 196, '12px sans-serif', C_DIM);
    } else if (peak) {
      var rel2 = heading === null ? null : this._relOf(peak.deg);
      var ahead = rel2 !== null && Math.abs(rel2) <= 15;
      this._txt(ctx, 'LOUDEST', tx, 56, 'bold 15px sans-serif', C_DIM);
      if (rel2 === null) {
        this._txt(ctx, peak.deg + '°', tx, 94, 'bold 36px monospace', C_HI);
        this._txt(ctx, 'heading n/a now', tx, 118, '12px sans-serif', C_MD);
      } else if (ahead) {
        this._txt(ctx, 'AHEAD', tx, 94, 'bold 34px sans-serif', C_HI);
        this._txt(ctx, 'you face it - ' + Math.round(Math.abs(rel2)) + '° off',
          tx, 118, '12px sans-serif', C_MD);
      } else {
        var dir = this._dirName(rel2);
        this._txt(ctx, dir.en, tx, 88, 'bold 25px sans-serif', C_HI);
        this._txt(ctx, Math.round(Math.abs(rel2)) + '° — ' + this._turnHint(rel2),
          tx, 112, '13px sans-serif', C_MD);
      }
      // TOP3 with mini level bars
      var top = this._top3();
      this._txt(ctx, 'TOP', tx, 134, '10px monospace', C_DIM);
      for (var ti = 0; ti < top.length; ti++) {
        var ty = 152 + ti * 18;
        this._txt(ctx, top[ti].deg + '°', tx, ty, '12px monospace',
          ti === 0 ? C_HI : C_MD);
        ctx.fillStyle = ti === 0 ? C_HI : C_MD;
        ctx.fillRect(tx + 42, ty - 9, Math.round(top[ti].level * 92), 7);
        this._txt(ctx, String(Math.round(top[ti].level * 100)),
          tx + 42 + Math.round(top[ti].level * 92) + 6, ty, '11px monospace', C_DIM);
      }
      this._txt(ctx, 'nod steady = SPEAK', tx, 204, '10px monospace', C_FAINT);
    } else {
      this._txt(ctx, 'TURN &', tx, 66, 'bold 26px sans-serif', C_HI);
      this._txt(ctx, 'LISTEN', tx, 94, 'bold 26px sans-serif', C_HI);
      this._txt(ctx, 'SCAN, turn one slow', tx, 120, '12px sans-serif', C_MD);
      this._txt(ctx, 'circle - ripples gather', tx, 138, '12px sans-serif', C_MD);
      this._txt(ctx, 'where it was loudest.', tx, 156, '12px sans-serif', C_MD);
      this._txt(ctx, 'No mic / sensor?', tx, 184, '12px sans-serif', C_DIM);
      this._txt(ctx, 'DEMO sweeps for you.', tx, 202, '12px sans-serif', C_DIM);
    }

    // permanent honesty line + version, on the drawing itself
    this._txt(ctx, 'COARSE: loudest while you turned', 14, H - 6,
      '9px monospace', C_DIM);
    this._txt(ctx, 'v1.2.4', W - 10, H - 6, '9px monospace', C_FAINT, 'right');
  },

  // ---------- speech ----------

  speakTap() {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') {
        this._fail(ERR.RUNTIME, 'speechSynthesis n/a on this host');
        return;
      }
      var s = this._lastSpeak;
      var text;
      if (!s) {
        text = '还没有扫描结果。先扫描，慢慢转一圈。';
      } else if (s.ahead) {
        text = '刚才最响的声音就在你正前方。';
      } else {
        text = '刚才最响的方向在你' + s.zh + '，大约' + s.deg + '度。';
      }
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      this.setData({ lastEvent: 'EVT: TTS speak sent: ' + text });
    } catch (e) {
      this._fail(ERR.TTS, this._err(e));
    }
  }
};
</script>

<page>
  <view class="page">
    <view class="head">
      <text class="title">SOUND COMPASS</text>
      <text class="status">{{status}}</text>
    </view>
    <canvas id="rippleCv" width="460" height="238" class="cv"></canvas>
    <view class="actions">
      <view class="{{cls0}}">SCAN</view>
      <view class="{{cls1}}">STOP</view>
      <view class="{{cls2}}">DEMO</view>
      <view class="{{cls3}}">SPEAK</view>
      <view class="{{cls4}}">CLEAR</view>
    </view>
    <text class="foot">{{lastEvent}}</text>
  </view>
</page>

<style>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 6px 10px;
  background-color: #000000;
}
.head {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-bottom: 3px;
}
.title {
  color: #7dff9e;
  font-size: 17px;
  font-weight: 500;
  line-height: 21px;
  margin-right: 12px;
  flex-shrink: 0;
  white-space: nowrap;
}
.status {
  flex: 1;
  color: rgba(64,255,94,0.72);
  font-family: monospace;
  font-size: 11px;
  line-height: 15px;
}
.cv {
  width: 460px;
  height: 238px;
}
.actions {
  display: flex;
  flex-direction: row;
  gap: 7px;
  margin-top: 5px;
}
.btn {
  flex-grow: 1;
  color: rgba(64,255,94,0.72);
  border: 1px solid rgba(64,255,94,0.48);
  border-radius: 4px;
  padding: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 17px;
  text-align: center;
}
.btn-main {
  color: #7dff9e;
  border-color: rgba(64,255,94,0.72);
  background-color: rgba(64,255,94,0.12);
}
.btn-focus {
  color: #7dff9e;
  border-color: #7dff9e;
  background-color: rgba(64,255,94,0.30);
  font-weight: 700;
}
.foot {
  color: rgba(64,255,94,0.55);
  font-family: monospace;
  font-size: 10px;
  line-height: 14px;
  margin-top: 3px;
}
</style>
