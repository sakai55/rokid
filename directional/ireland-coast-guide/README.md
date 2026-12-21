# Ireland Coast Guide

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-ireland-coast-guide
```

**AIX direct download** (latest v1.1.0): [ireland-coast-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ireland-coast-guide.aix)

![Mechanism drawing: a layered Irish cliff profile above swell-lined sea, six meeting points as landmarks along the cliff path, a beam pointing to the lighthouse](../../screenshots/ireland-coast-guide/proposal-ireland-coast-guide-drawn.png)

> *The cliff path is the interface.* DI60 · Ireland local scene × directional (GPS-anchored) × attention. In v1.1.0 the screen is the coast itself: layered strata cliffs fall to a swell-lined sea, a lighthouse stands on the headland, and the six meeting points are landmarks along the cliff path — a cairn flag, harbour steps with a boat, the lighthouse, a beach car, village cottages, a finger signpost. The chosen landmark lights and a beam points to it; on the guide page the beam is thrown over the sea at the real cardinal bearing; arrivals plant flags along the path.

## Why this exists — getting separated on a cliff path

On an Irish coast walk, a group separates exactly where hands are busy: on the cliff path with a drop on one side, at the harbour steps, in the beach car park crowd. That is the moment a phone asks for a free hand, an unlock, and eyes down on a map pin — the three things the path does not allow.

This agent reverses the order. The meeting point is not found on a map after you are lost; it is registered by GPS while you are standing at it. Afterwards, wherever the path has taken you, one measure gives the cardinal direction (N/NE/E/SE/S/SW/W/NW) and the distance, spoken aloud, with the beam drawn in front of your eyes. Your hands stay free for the path.

## Why glasses — against phone, watch, and earbuds

- **Phone**: the map is precise, but it needs a hand, an unlock, and a downward glance beside a cliff edge.
- **Watch**: a wrist can show a distance, but it cannot point; a small arrow still wants the other hand.
- **Earbuds**: they can say "northeast, about 120 metres", but a spoken bearing has no reference frame — northeast is still yours to find.
- **Glasses**: the display sits on the sight axis and the bearing beam is drawn in the direction you are already looking. Registration and measuring take a temple swipe, a tap, or a nod. Direction information appears where direction itself is — that is the whole argument of this machine.

And the exclusivity is blunt: no registration, no beam; no GPS fix, a bare error code — never an invented position to comfort you.

## Features

A walker on the Irish coast registers a meeting point by GPS, then follows cardinal direction and distance back to it, and logs arrival. Pick, register, measure, log: a four-step loop usable all day.

## Scene

A walker on the Irish coast, separated from the group, follows GPS cardinal direction and distance back to the registered meeting point.

## Direction composition

Ireland local scene × directional (GPS-anchored) × attention. The directional strand carries the GPS cardinal-plus-distance guidance; the attention strand carries the separated walker's return; the local strand roots both in the Irish coast path and its landmarks.

## Glasses-only capability

GPS-anchored direction: registering stores the current GPS position, measuring converts it to one of eight cardinals plus a haversine distance (rounded to 10 m), and the beam is drawn along that bearing in view. Wiring: app.json declares GEOLOCATION, the guide page calls navigator.geolocation.getCurrentPosition behind an existence guard, and _calc does the cardinal conversion; permission denied reports E7003, other location failures E7002; before registration or without a fix, no position is invented. The same flow in a phone app costs a hand and a downward glance, so the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with its own composition and no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Cliff profile and swell-lined sea; six landmarks on the cliff path, the chosen one lit with a beam to it |
| pages/guide | The same coast; before registration only the landmarks, after measuring a beam over the sea at the real bearing with cardinal and metres |
| pages/record | The cliff path with one planted flag per arrival back at the point |

## Content set

6 meeting points: Cliffs Meeting Point, Harbour Steps, Lighthouse Gate, Beach Car Park, Village Green, Coast Path Start.

## Cross-session persistence

Storage key `irelandCoastGuideV1` (picked point, registered point, arrival records, lastError).

## Permissions

GEOLOCATION (registering the meeting point and measuring position). Speech needs no manifest permission; the camera is not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single-finger tap | Enter | Run the focused label (open guide / next / register / measure, etc.) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open the guide on the pick page, measure on the guide page) |
| Double tap | Backspace | Back one page |

Labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7002` Location unavailable
- `E7003` Location permission denied

## Judgement note

A GPS return-to-point agent rooted in one coastline: the six landmarks are drawn from the Irish coast path scene, and the registered position is measured live rather than hard-coded, so the same mechanism serves any actual meeting point on that path.

## Honest boundaries

- Distance is an estimate, rounded to 10 metres; indoors or in weak GPS areas the page says so and invents no position.
- No direction is given before a point is registered.
- The meeting point position is stored from a live GPS fix at registration; no coordinates are hard-coded.
- The beam is a bearing indication with the point drawn at its end, not a map; the real route still follows the path.
- The preview host has no GPS: registration honestly fails with E7002, and the registered and measured states are unreachable in preview rather than faked. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview rendering (480×352 glasses canvas, 2× output 960×704):

![preview-ireland-coast-guide-index.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-index.png)
![preview-ireland-coast-guide-guide.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-guide.png)
![preview-ireland-coast-guide-record.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-record.png)

## Review Submission

### Feature Description

A walker separated on the Irish coast finds the way back by GPS cardinal direction and distance. Six meeting points are drawn as landmarks along a layered cliff path above the sea; swipe moves focus, tap or nod confirms. Register the point where you stand, measure after separation, and the bearing beam is drawn in view with the distance spoken; arrivals are recorded across sessions. No registration, no guidance; no GPS fix, a bare error code, never an invented position.

### Opening Message

Your coast meeting point is ready. Register it where you stand, and if the group separates, follow the bearing beam and distance back.

### Preview Media

[preview-ireland-coast-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ireland-coast-guide/preview-ireland-coast-guide-video.mp4)
![preview-ireland-coast-guide-index.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-index.png)
![preview-ireland-coast-guide-guide.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-guide.png)
![preview-ireland-coast-guide-record.png](../../screenshots/ireland-coast-guide/preview-ireland-coast-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn cliff-path interface (three canvas pages: landmark picking, bearing beam over the sea, arrival flags); mechanism drawing; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and long presses do not execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels replace buttons; README rewritten as explanatory narrative
- Fixes: none (mechanism, content set, API wiring, storage key, error codes, and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: first release; six Irish coast meeting points, GPS registration, cardinal-plus-distance guidance, arrival records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on a real device |
