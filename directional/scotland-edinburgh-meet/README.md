# Scotland Edinburgh Meet

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-scotland-edinburgh-meet
```

**AIX direct download** (latest v1.1.0): [scotland-edinburgh-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/scotland-edinburgh-meet.aix)

![Mechanism drawing: Edinburgh in section, Castle Rock and the castle high at the left, the Royal Mile sloping down past tenement fronts to Holyroodhouse low at the right, the six meeting points as lamps along the slope and a beam running to the chosen one](../../screenshots/scotland-edinburgh-meet/proposal-scotland-edinburgh-meet-drawn.png)

> *The whole Old Town is one slope, and the beam runs down it.* DI115 · Scotland local scene × directional (GPS-anchored) × curb-cut. The v1.1.0 interface is Edinburgh itself in section: Castle Rock and the castle high at the left, the Royal Mile sloping down past tenement fronts to the Palace of Holyroodhouse low at the right, Calton Hill and Arthur's Seat behind. The six meeting points are lamps along the slope; the chosen lamp lights and a beam runs along the slope to it. After a GPS measure, the beam leaves at the true cardinal direction.

## Why this exists — getting separated happens with both hands full

Nobody gets separated from their companions in Edinburgh while standing still with empty hands. It happens in the Royal Mile crowd, one hand on a shopping bag, the other on a coat sleeve, rain starting, the group already round the corner. That is exactly when taking out a phone, unlocking it and squinting at a map pin costs the hand and the attention you do not have.

This agent reverses the order. The meeting point is not searched for after you are lost; it is registered by GPS while you are standing at it, together. Later, wherever the crowd has carried you, one measure gives the cardinal direction (N / NE / E / SE / S / SW / W / NW) and the distance, spoken aloud, with the beam drawn in front of your eyes. Both hands stay on your bags.

## Why glasses — against phone, watch and earbuds

- **Phone**: the map may be precise, but it needs a hand, an unlock and a downward glance, in a crowd on a sloping street.
- **Watch**: raising a wrist shows a distance, but a small arrow still needs the other hand to work it, and it does not point where you are looking.
- **Earbuds**: they can say "north-east, about 120 metres", but a spoken cardinal has no reference frame; finding north-east is left to you.
- **Glasses**: the display sits on your line of sight, the direction beam is drawn in the direction you are facing, and registering and measuring take a temple swipe, a tap or a nod. Direction information appears where direction itself is — that is the whole argument of this agent.

That is its directional philosophy: **direction is not data you read, it is a beam you look along.** The exclusivity is just as plain: no registration, no beam; no GPS fix, a bare error code, never an invented position to comfort you.

## Features

A visitor in Edinburgh with both hands full loses her companions near the Royal Mile and returns to the registered meeting point by GPS cardinal direction and distance, and logs arrival. Pick a point, register it, measure, log arrival — a four-step loop that can be reused all day.

## Scene

A visitor in Edinburgh with both hands full loses her companions near the Royal Mile and returns to the registered meeting point by GPS bearing and distance, without taking out her phone.

## Direction composition

Scotland local scene × directional (GPS-anchored) × curb-cut (hands-full visitor separated from her companions). Three gates: scene (a visitor separated in Edinburgh, hands full, needs to get back to the meeting point); loop (pick a point, register it by GPS, follow cardinal direction and distance, log arrival); thickness (6 real Edinburgh meeting points + multi-step flow + cross-session records). Directional carries the GPS-anchored guidance; curb-cut carries the hands-full, no-phone-in-hand use.

## Glasses-only capability

GPS-anchored direction: cardinal direction plus distance to a registered point, which a phone in a pocket cannot show in view. Wiring: app.json declares GEOLOCATION, the guide page calls navigator.geolocation.getCurrentPosition with an existence guard, _calc converts the bearing to 8 cardinals and the haversine distance (R=6371000, rounded to 10 m). Permission denied reports E7003, other location failures report E7002; before registration, or when location is unavailable, no position is invented. The same flow on a phone app costs a hand and a downward glance; the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with its own composition, no selection boxes and no item rows:

| Page | Picture |
|---|---|
| pages/index | Edinburgh in section: castle on its crag, the sloping Royal Mile, tenements, Holyroodhouse, Arthur's Seat; the six points are lamps along the slope, the chosen lamp lit with a beam to it |
| pages/guide | The same slope; unregistered, only the lamps show; after a measure, the beam leaves at the true cardinal with direction and metres marked |
| pages/record | The slope with a small flag tied on the rail for every arrival back at the point |

## Content set

6 meeting points in Edinburgh, all web-verified as real, publicly accessible places on 2026-11-23: Edinburgh Castle Esplanade, Princes Street Gardens, Royal Mile, Calton Hill, Palace of Holyroodhouse, Arthur's Seat. None overlaps the scotland-highlands-meet point list, and no Loch point is used.

## Cross-session storage

Storage key `scotlandEdinburghMeetV1` (picked point, registered point, arrival records, lastError).

## Permissions

GEOLOCATION declared (registering the meeting point and measuring position). Speech needs no manifest permission; no camera or media permission is used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Open guide / Register / Measure and so on) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open the guide on the pick page, measure on the guide page) |
| Double tap | Backspace | Back one page |

Labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, releasing a long press does not execute twice, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7002` Location unavailable
- `E7003` Location permission denied

## Judgement note

The six points are real, publicly accessible Edinburgh places, verified on 2026-11-23, with no overlap against the scotland-highlands-meet list and no Loch point used. A point's position is only ever the GPS fix taken while standing there; no coordinates are hard-coded.

## Honest boundaries

- Distance is an estimate, rounded to 10 metres; indoors or in weak GPS areas the page says so and invents no position.
- No position is given before a point is registered.
- The beam is a direction indication (the point is drawn at the end of the beam), not a map; the real route still follows the streets.
- Preview cannot present live GPS: registering honestly fails with E7002, and the registered and measured states are unreachable in preview. No guide-s2 / record-s2 screenshot is delivered, because preview has no GPS. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2x output 960×704):

![preview-scotland-edinburgh-meet-index.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-index.png)
![preview-scotland-edinburgh-meet-guide.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-guide.png)
![preview-scotland-edinburgh-meet-record.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-record.png)

## Review Submission

### Feature Description

A visitor in Edinburgh with both hands full loses her companions near the Royal Mile and returns to the registered meeting point by GPS cardinal direction and distance. The interface is Edinburgh in section, with six meeting points as lamps along the slope from the castle to Holyroodhouse; swipe moves focus, tap or nod confirms. Register while standing there, measure when separated, follow the beam; arrivals are logged across sessions. No registration, no guidance; no GPS fix, a bare error code.

### Opening Message

Edinburgh meeting points are ready. Pick a point, register it while you stand there together, and follow the beam and the distance back if you get separated.

### Preview Media

[preview-scotland-edinburgh-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-video.mp4)
![preview-scotland-edinburgh-meet-index.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-index.png)
![preview-scotland-edinburgh-meet-guide.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-guide.png)
![preview-scotland-edinburgh-meet-record.png](../../screenshots/scotland-edinburgh-meet/preview-scotland-edinburgh-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Edinburgh-section interface (three canvas pages: lamps along the slope for picking, cardinal beam for guidance, flags on the rail for records); mechanism drawing proposal-scotland-edinburgh-meet-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas instead of buttons; README remade as a narrated walkthrough
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six real Edinburgh meeting points, GPS registration, cardinal-plus-distance guidance, arrival records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on device |
