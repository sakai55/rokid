// sense.js —— 朝向传感器与定位适配器（官方 API，失败映射裸码）。
// 朝向 = AbsoluteOrientationSensor 四元数推导 yaw（无眼动）；
// 定位 = navigator.geolocation（WGS-84 十进制度），失败不挡建房。
import { ERR, fail } from './err.js';

export function yawFromQuat(q) {
  if (!q || q.length < 4) return null;
  var x = q[0], y = q[1], z = q[2], w = q[3];
  var yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
  return (yaw * 180 / Math.PI + 360) % 360;
}

// startHeading(onYaw, onErr) → stop()。传感器不存在/出错 E7001，
// 启动 5 秒无读数 E7008（首读 null 是正常态，不当错误）。
export function startHeading(onYaw, onErr) {
  var Ctor = (typeof AbsoluteOrientationSensor !== 'undefined') ? AbsoluteOrientationSensor : null;
  if (!Ctor) {
    if (onErr) onErr(ERR.SENSOR_NA);
    return function () {};
  }
  var sensor = null, got = false, stopped = false;
  var timer = setTimeout(function () {
    if (!got && !stopped && onErr) onErr(ERR.SENSOR_NODATA);
  }, 5000);
  try {
    sensor = new Ctor({ frequency: 5 });
    sensor.addEventListener('reading', function () {
      var deg = yawFromQuat(sensor.quaternion);
      if (deg === null) return;
      got = true;
      if (onYaw) onYaw(deg);
    });
    sensor.addEventListener('error', function () {
      if (onErr) onErr(ERR.SENSOR_NA);
      try { sensor.stop(); } catch (e) {}
    });
    sensor.start();
  } catch (e) {
    if (onErr) onErr(ERR.SENSOR_NA);
  }
  return function () {
    stopped = true;
    clearTimeout(timer);
    try { if (sensor) sensor.stop(); } catch (e) {}
  };
}

// 一次定位：成功 cb({lat,lng,acc}, null)，失败 cb(null, 裸码)。
export function geoOnce(cb) {
  if (typeof navigator === 'undefined' || !navigator.geolocation ||
      !navigator.geolocation.getCurrentPosition) {
    cb(null, ERR.GEO_FAIL);
    return;
  }
  try {
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var c = pos && pos.coords;
        if (!c || !isFinite(c.latitude) || !isFinite(c.longitude)) { cb(null, ERR.GEO_FAIL); return; }
        cb({
          lat: Math.round(c.latitude * 1e6) / 1e6,
          lng: Math.round(c.longitude * 1e6) / 1e6,
          acc: isFinite(c.accuracy) ? Math.round(c.accuracy) : null
        }, null);
      },
      function (err) {
        var code = (err && err.code === 1) ? ERR.GEO_DENIED : ERR.GEO_FAIL;
        if (code === ERR.GEO_DENIED) fail(ERR.GEO_DENIED, 'geo permission denied');
        cb(null, code);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  } catch (e) { cb(null, ERR.GEO_FAIL); }
}
