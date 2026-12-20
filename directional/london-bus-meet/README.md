# London Bus Meetup

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-london-bus-meet
```

**AIX direct download** (latest v1.1.0): [london-bus-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/london-bus-meet.aix)

![Drawn mechanism: the Thames bends across the frame, six meeting points are bus-stop roundels along the north bank, and a double-decker bus stands lit at the chosen stop](../../screenshots/london-bus-meet/proposal-london-bus-meet-drawn.png)

> *The river is the interface, and the bus waits at your stop.* DI51 · United Kingdom local scene × directional GPS. In v1.1.0 the interface is drawn as the Thames bend itself: the six meeting points are bus-stop roundels along the embankment, the chosen stop lights up with a double-decker bus standing at it, windows lit; on the guide page the beam shoots out along the real compass bearing; on the record page every arrival ties one more pennant flag to the string between the stop poles.

## Why this exists — getting separated happens with both hands full

A visitor in London rarely gets separated from the group while standing still with a free hand. It happens coming out of a station with both hands full of shopping bags, in the crowd at a crossing, on the wrong side of the river. That is exactly the moment when taking out a phone, unlocking it and squinting at a map pin demands the hand and the attention you do not have.

This agent reverses the order. The meeting point is not searched for after you are lost; it is registered by GPS while you are standing at the stop. After that, wherever the crowd carries you, one measurement gives the 8-point compass direction (North / North-East / East / South-East / South / South-West / West / North-West) and the distance, spoken aloud, with the beam drawn in front of your eyes. Both hands stay on the bags.

## Why glasses — against phone, watch and earbuds

- **Phone**: however accurate the map, it needs one hand, one unlock and one look down — in a crowd with full hands, all three are the problem.
- **Watch**: raising a wrist shows a distance, but it cannot point; the little arrow still needs the other hand.
- **Earbuds**: they can say "North-East, about 120 metres", but a spoken bearing has no reference frame — finding North-East is still your job.
- **Glasses**: the display sits on the sight axis, the bearing beam is drawn in the direction you are already looking, and registering or measuring is a temple swipe, tap or nod. Direction information appears where direction itself lives — that is the whole argument of this agent.

Its directional philosophy in one line: **direction is not data you read, it is a beam you look along.** The exclusivity is just as plain: no registration, no beam; no GPS fix, a bare error code — never an invented place to comfort you.

## What it does

A visitor with both hands full returns to a registered London bus stop meeting point by GPS compass direction and distance, then records the arrival. Choose a stop, register it, measure, record arrival — a four-step loop that repeats all day.

## Scene

A visitor carrying shopping bags near London bus stops opens the agent, registers the stop where the group meets, and walks back to it by compass direction and distance without taking out a phone.

## Direction mix

United Kingdom local scene × directional. The London bus stop scene is the core, and GPS-anchored direction (cardinal bearing plus distance to a registered point) is the mechanism that carries the whole loop.

## Glasses-exclusive capability

GPS-anchored direction: registering stores the current GPS position under the stop name; measuring converts it to an 8-point compass bearing plus haversine distance (rounded to 10 m) and draws the beam along that bearing in view, while the hands stay full. Wiring: app.json declares GEOLOCATION; location calls are navigator.geolocation.getCurrentPosition in pages/index/index.ink (saveTap) and pages/guide/index.ink (primaryTap), both through the shared _geo helper with an existence guard; cardinal conversion is pages/guide/index.ink _calc (Math.atan2 bearing mapped onto the 8-point CARD array). Refusal reports E7003, other location failures E7002; without a registered point or a fix, no place is invented. The same flow on a phone app needs a free hand and a look down — the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each composition different, no selection boxes and no item rows:

| Page | Picture |
|---|---|
| pages/index | The Thames bend under the skyline: six bus-stop roundels along the embankment, the chosen stop lit with a double-decker bus standing at it |
| pages/guide | The same bend; unregistered shows only the stops, after measuring the beam shoots along the real 8-point bearing with direction and metres |
| pages/record | A string of pennant flags between two stop poles, one flag per arrival back at the stop |

## Content set

6 London bus stops: Victoria Station, Waterloo Station, King's Cross, Oxford Circus, London Bridge, Piccadilly Circus. Arrival records are counted by their real number.

## Persistence

Cross-session storage key `londonBusMeetV1`. It stores the selected stop, the registered point (latitude, longitude, registered time), the arrival records array, and lastError.

## Permissions

`GEOLOCATION` only (registering a stop and measuring). When location use is refused, the agent does not measure and shows the refusal. TTS needs no manifest permission and the camera is never called.

## Gesture mapping

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Execute the focused drawn label (Register / Guide / Records / Next / Speak, Measure / Arrived, and so on) |
| Swipe up/down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (index opens the guide, guide measures, record returns to the stops) |
| Double tap | Backspace | Back one page |

The labels are drawn on canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long press does not execute twice on release, execution is tap or nod only, and the host GlobalHook prefix is ignored.

## Error codes

Failures show only the bare code on the glasses, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E7002` Location failed (GPS unavailable or measurement error)
- `E7003` Location refused (no permission to use location)
- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed

## Judgement note

The mechanism is GPS return-to-meeting-point, shared with the other city meet agents; the place is London and the six stops do not repeat theirs, so it is built under the multi-city meet coexistence precedent.

## Honest boundaries

- Distance is an estimate, rounded to 10 m; indoors or in weak GPS areas the agent honestly shows it cannot measure, and invents nothing.
- Without a registered stop there is no directional guide at all.
- The stop position is only ever stored from a real GPS measurement at registration; no coordinates are hard-coded.
- The beam is a bearing indication (the stop is drawn at the beam's end), not a map; the real route still follows the streets.
- The preview host has no GPS: registering honestly fails with E7002, and the registered/measured states are unreachable in preview rather than faked. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704):

![preview-london-bus-meet-index.png](../../screenshots/london-bus-meet/preview-london-bus-meet-index.png)
![preview-london-bus-meet-guide.png](../../screenshots/london-bus-meet/preview-london-bus-meet-guide.png)
![preview-london-bus-meet-record.png](../../screenshots/london-bus-meet/preview-london-bus-meet-record.png)
![preview-london-bus-meet-record-s2.png](../../screenshots/london-bus-meet/preview-london-bus-meet-record-s2.png)

## Review submission

### Feature Description

A London visitor's guide back to a bus stop meeting point. Six stops are drawn as roundels along the Thames bend, a double-decker bus at the chosen one; swipe moves focus, tap or nod confirms. Register the stop by GPS, follow its 8-point compass direction and distance as a beam in view with spoken guidance, and record the arrival across sessions. No place is ever invented: unregistered stops get no guide, and a failed fix shows a bare error code.

### Opening Message

Let us get back to your bus stop. Register the stop where you meet, then follow its direction and distance.

### Preview Media

[preview-london-bus-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/london-bus-meet/preview-london-bus-meet-video.mp4)
![preview-london-bus-meet-index.png](../../screenshots/london-bus-meet/preview-london-bus-meet-index.png)
![preview-london-bus-meet-guide.png](../../screenshots/london-bus-meet/preview-london-bus-meet-guide.png)
![preview-london-bus-meet-record.png](../../screenshots/london-bus-meet/preview-london-bus-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Thames-bend interface (three canvas pages: roundel stop choice with the bus, bearing-beam guide, pennant-flag records); mechanism drawing proposal-london-bus-meet-drawn.png; 15-second preview video re-recorded; keyup pairing ledger — simulator swipe moves focus only, long press does not execute twice, GlobalHook ignored
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives collected into lib.js; drawn labels replace buttons; README rewritten as an explanatory narrative
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; 6 London bus stops, GPS registration, 8-point compass and distance guide, arrival records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | Not entered |
| Version / Build | 1.1.0 |
| App Category | Not entered |
| Intent Description | Not entered |
| Agent ID | Not entered |
| Status | Not verified on a real device |
