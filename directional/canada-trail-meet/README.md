# Banff Trail Meet

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-canada-trail-meet
```

**Latest AIX download (v1.1.0):** [canada-trail-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-trail-meet.aix)

![Mechanism drawing: a contour mountain slope crossed by a zigzag switchback trail, six trailheads as flags planted on the switchbacks, a beam running to the chosen flag](../../screenshots/canada-trail-meet/proposal-canada-trail-meet-drawn.png)

> *The switchbacks are the interface, and the flag is where you meet.* DI55 · Canada local scene × directional (GPS cardinal guidance). In v1.1.0 the interface is drawn as the Banff slope itself: contour lines sweep down the mountain, a zigzag trail climbs through pine silhouettes, and the six trailheads are flags planted on the switchbacks. The chosen flag lights up and takes a beam; on the guide page the beam shoots out along the real cardinal direction once a position is measured; on the record page every arrival plants one more flag along the lower ridge.

## Why this exists — getting separated happens with poles in both hands

On a Banff trail you do not get separated from your companions standing still with a free hand. It happens at a junction above Johnston Canyon, on the Rockpile at Moraine Lake, in the switchbacks where the group strings out — exactly when both hands are on trekking poles and taking a phone out means stopping, unclipping, unlocking, and squinting at a map pin.

This agent reverses the order. The meeting point is not something you search for after getting separated; it is registered by GPS while you are standing at it. After that, one position check gives an 8-point cardinal direction (N/NE/E/SE/S/SW/W/NW) and a distance, spoken aloud and drawn as a beam in front of your eyes. Your hands stay on the poles.

## Why glasses — against phone, watch, and earbuds

- **Phone**: however good the map, it needs a free hand, an unlock, and a look down — on a switchback those are the three things you do not have.
- **Watch**: raising a wrist shows a distance, but a small arrow cannot point, and working it still takes the other hand.
- **Earbuds**: they can say "north-east, about 120 metres", but a spoken direction has no reference frame; north-east is still yours to find.
- **Glasses**: the display sits on the sight axis, the direction beam is drawn in the direction you are already looking, and registering and checking are a temple swipe, a tap, or a nod. Direction information appears where direction itself is — that is the whole argument of this agent.

That is also its directional philosophy: **direction is not data you read, it is a beam you look along.** The exclusivity is equally plain: no registration, no beam; no GPS fix, a bare error code — never an invented location to comfort you.

## What it does

A Banff hiker separated from companions at a trail junction registers a trailhead meeting point by GPS, then follows a cardinal direction and distance back to it and records the arrival. Pick, register, check position, record arrival — a four-step loop that can be reused all day.

## Scene

A Banff hiker separated from companions at a trail junction registers a trailhead meeting point by GPS, then follows a cardinal direction and distance back to it. Hands stay on trekking poles: a nod confirms, and no location is ever invented when GPS is missing.

## Direction mix

Canada local scene × directional (GPS cardinal guidance). The Banff trail scene is the core and the GPS cardinal guidance is the directional mechanism; both must meet for an arrival record to mean a return.

## Glasses-exclusive capability

GPS-anchored direction for hands on trekking poles: the hiker registers the meeting point without taking the phone out, then reads a cardinal direction and a distance in view and walks back. A phone app would need a free hand and a look down at the wrong moment on the trail; the exclusivity is in the posture, not the algorithm.

Wiring, as built: app.json declares GEOLOCATION; pages/index saveTap registers the point with navigator.geolocation.getCurrentPosition (existence-guarded), and pages/guide primaryTap re-measures position and runs _calc (bearing to 8 cardinal points N/NE/E/SE/S/SW/W/NW plus haversine distance rounded to 10 m). Permission denied reports E7003, other location failures E7002. The unregistered guide state says Not registered and never invents a location.

## Pages

Three pages, all canvas-drawn (480×352, monochrome green scale), each composed differently, no selection boxes and no item rows:

| Page | Picture |
|---|---|
| pages/index | Contour slope with a zigzag switchback trail and pines; the six trailheads are flags on the switchbacks, the chosen flag lit with a beam to it |
| pages/guide | The same slope; unregistered it shows only the flags, after a position check the beam shoots out along the real cardinal direction with a compass rose and the distance in metres |
| pages/record | Slope and trail, one planted flag along the lower ridge per arrival back at the meeting point |

## Content set

6 trailheads: Lake Louise Trailhead Bench, Johnston Canyon Trailhead Sign, Moraine Lake Rockpile Meeting Point, Banff Upper Hot Springs Trailhead, Sunshine Village Trailhead, Tunnel Mountain Trailhead. Arrival records are counted by their real number.

## Persistence

Cross-session storage key `canadaTrailMeetV1`. It stores the selected trailhead, the registered point name with latitude and longitude and registration time, the arrival records array, and lastError.

## Permissions

`GEOLOCATION` only (registering the meeting point and checking position). TTS needs no manifest permission and the camera is never used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused drawn label (Register / Guide / Check / Arrived, and so on) |
| Swipe up / swipe down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (index page opens the guide, guide page checks position) |
| Double tap | Backspace | Back to the previous page |

The labels are drawn on canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press does not execute twice on release, and execution is tap or nod only.

## Error codes

Failures show only the bare code on the glasses, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E7003` Location permission denied
- `E7002` Location failed or unavailable
- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed

## Judgement note

One of the multi-place meet family: the mechanism (GPS return-to-meeting-point) is shared with the other local meet agents, the place is Banff, and the six trailheads are its own content set with no verbatim overlap.

## Honest boundaries

- Distance is an estimate, rounded to 10 m; among trees and rock GPS may be weak, and the agent says so rather than inventing a position.
- Without a registered point the guide page gives no direction guidance.
- The meeting point is the hiker's own registered position, stored from a live GPS fix at registration time — no coordinates are hard-coded, and it is not a looked-up place.
- The beam is a direction indication (the flag is drawn at the end of the beam), not a map; the real route still follows the trail.
- The preview host has no GPS: registering fails honestly with E7002, and the registered-and-measured states are unreachable in preview and are not faked. An arrival recorded from the guide page in preview is shown under the generic name "Meeting point" — on device it records the registered point's name. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704):

![preview-canada-trail-meet-index.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-index.png)
![preview-canada-trail-meet-guide.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-guide.png)
![preview-canada-trail-meet-record-s2.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-record-s2.png)

## Review submission

### Feature Description

A Banff hiker separated from companions at a trail junction registers a trailhead meeting point by GPS, then follows a cardinal direction and distance back to it. Six trailheads are drawn as flags on a switchback slope; swipe moves focus, tap or nod confirms. Register at the point, check position when separated, and the beam is drawn in view with the distance spoken; arrivals are recorded across sessions. No registration, no guidance; no GPS fix, a bare error code — never an invented location.

### Opening Message

Pick a Banff trailhead, register it as your meeting point, and follow the direction and distance back when you get separated.

### Preview Media

[preview-canada-trail-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-trail-meet/preview-canada-trail-meet-video.mp4)
![preview-canada-trail-meet-index.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-index.png)
![preview-canada-trail-meet-guide.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-guide.png)
![preview-canada-trail-meet-record-s2.png](../../screenshots/canada-trail-meet/preview-canada-trail-meet-record-s2.png)

### Change Log

#### Build 1.1.0

- Features added: drawn switchback-slope interface (three canvas pages: flag picking, cardinal beam guidance, planted-flag records); mechanism drawing proposal-canada-trail-meet-drawn.png; 15-second preview video re-recorded; keyup pairing ledger, so a Simulator swipe only moves focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: first release; 6 Banff trailheads, GPS meeting-point registration, 8-point cardinal guidance with distance rounded to 10 m, arrival records saved across sessions

## Device test info

| Item | Value |
|---|---|
| Studio name | Not entered |
| Version / Build | 1.1.0 |
| App Category | Not entered |
| Intent Description | Not entered |
| Agent ID | Not entered |
| Status | Not verified on a real device |
