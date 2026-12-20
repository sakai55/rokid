# Singapore Botanic Meet

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-singapore-botanic-meet
```

**AIX direct download** (latest v1.1.0): [singapore-botanic-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/singapore-botanic-meet.aix)

![Mechanism drawing: the Swan Lake shore curve, six landmark meeting points on the path, a beam to the chosen orchid arch](../../screenshots/singapore-botanic-meet/proposal-singapore-botanic-meet-drawn.png)

> *The shore is the interface, the beam crosses the water.* DI93 · Singapore local scene x directional GPS x curb-cut. In v1.1.0 the six meeting points are landmarks on the Swan Lake shore path - Tanglin gate, the swans, orchid arch, ginger clump, eco-garden tree, Botany Centre dome - and the chosen one beams across the lake. On the guide page that beam swings to the measured cardinal; on the record page each arrival plants a flag on the shore.

## Why make it - getting separated with both hands full

Nobody gets separated from their companions in the Botanic Gardens while standing still with a free hand. It happens on the paths around Swan Lake, both hands full of bags, a child pulling one way and the group drifting another. Digging out a phone, unlocking it and squinting at a map pin takes exactly the hand and the attention you do not have.

This agent reverses the order. The meeting point is not searched for after you are lost; it is registered by GPS while you are standing there. Later, from wherever the paths have taken you, one measurement gives an eight-point cardinal (N / NE / E / SE / S / SW / W / NW) and a distance, spoken aloud, with the beam drawn across the lake in front of your eyes. Your hands stay on the bags.

## Why glasses - against phone, watch and earbuds

- **Phone**: the map is precise, but it costs a hand, an unlock and a look down, on a path full of other walkers.
- **Watch**: raising a wrist shows a distance, but the little arrow still needs the other hand and points nowhere in the scene.
- **Earbuds**: they can say "north-east, about 120 metres", but a spoken cardinal has no reference frame - north-east is still yours to find.
- **Glasses**: the display sits on the sight axis, so the bearing beam is drawn in the direction you are already looking, and registering and measuring take a temple swipe, a tap or a nod. Direction appears where direction lives - that is the whole argument of this agent.

It is also honest about the limit: no registration, no beam; no GPS fix, a bare error code instead of an invented position.

## Features

Singapore Botanic Gardens walkers separated from companions, both hands full of bags, follow GPS cardinal direction and distance back to the registered meeting point, and log arrival. Pick a point, register it, measure, walk back, log the arrival - a loop that repeats all day.

## Scene

Singapore Botanic Gardens walkers separated from companions, both hands full of bags, follow GPS cardinal direction and distance back to the registered meeting point without taking out a phone.

## Direction composition

Singapore local scene x directional (GPS-anchored) x curb-cut (hands-full walkers separated from companions). Three gates: scene (walkers separated in the gardens, hands full of bags, need to get back to the meeting point); loop (pick a point, register it by GPS, follow cardinal direction and distance, log arrival); thickness (6 real meeting points + multi-step flow + cross-session records). Directional carries the GPS-anchored guidance; curb-cut carries the hands-full, no-phone-in-hand use.

## Glasses-only capability

GPS-anchored direction: cardinal direction plus distance to a registered point, which a phone in a pocket cannot show in view. Wiring: app.json declares GEOLOCATION, the guide page calls navigator.geolocation.getCurrentPosition behind an existence guard, and _calc converts the fix to an eight-point cardinal and a haversine distance rounded to 10 metres. Denied permission reports E7003, other location failures E7002; before registration, or when no fix is available, no direction is invented.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition - no selection boxes, no item rows:

| Page | Picture |
|---|---|
| pages/index | The Swan Lake shore curve with six landmarks; the chosen one beams across the water to the walker |
| pages/guide | The same shore; unregistered shows a dotted sight line, a measured fix swings the beam to the true cardinal with distance |
| pages/record | The shore and swans, one flag planted per logged arrival |

## Content set

6 meeting points (Tanglin Gate, Swan Lake, National Orchid Garden, Ginger Garden, Eco Garden, Botany Centre), all real places in the Singapore Botanic Gardens.

## Cross-session storage

Storage key `singaporeBotanicMeetV1` (picked point, registered point, arrival records, lastError).

## Permissions

GEOLOCATION declared (registering the meeting point and measuring). No camera or media permission is used; speech needs no manifest permission.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Execute the focused drawn label (Open guide / Next / Measure / Register / Log arrival / Back / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels only; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open guide on the pick page, measure on the guide page) |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution is tap or nod only.

## Error codes

On failure the glasses show the bare code only, and the latest error is kept in storage as `lastError` (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7002` Location unavailable
- `E7003` Location permission denied

## Judgement notes

An arrival is logged only against a registered point: Log arrival before registration speaks a reminder and records nothing. Direction is given only after a real GPS fix on both ends - the registered position is measured at registration time, never hard-coded.

## Honest boundaries

- Distance is an estimate, rounded to 10 metres; indoors or in weak GPS areas the page says so and invents no position.
- No position is given before a point is registered.
- The beam is a bearing sketch (the point drawn at the beam's end), not a map; the real route still follows the garden paths.
- Preview cannot present live GPS: registration honestly fails with E7002 there, and the registered and measured states are unreachable in preview rather than faked. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview rendering (480x352 glasses canvas, 2x output 960x704):

![preview-singapore-botanic-meet-index.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-index.png)
![preview-singapore-botanic-meet-guide.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-guide.png)
![preview-singapore-botanic-meet-record.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-record.png)

## Review Submission

### Feature Description

Walkers separated in the Singapore Botanic Gardens, both hands full of bags, follow GPS cardinal direction and distance back to a registered meeting point and log arrival. Six real points (Tanglin Gate, Swan Lake, National Orchid Garden, Ginger Garden, Eco Garden, Botany Centre) are drawn as Swan Lake shore landmarks; stand at one to register it, then follow the beam and spoken distance back. No fix, a bare error code - never an invented position.

### Opening Message

Singapore Botanic Meet is ready. Pick a meeting point, stand there to register it, and follow the beam back if you get separated.

### Preview Media

[preview-singapore-botanic-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-video.mp4)
![preview-singapore-botanic-meet-index.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-index.png)
![preview-singapore-botanic-meet-guide.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-guide.png)
![preview-singapore-botanic-meet-record.png](../../screenshots/singapore-botanic-meet/preview-singapore-botanic-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Swan Lake shore interface (three canvas pages: landmark pick, bearing beam guide, shore-flag records); mechanism drawing proposal-singapore-botanic-meet-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and long-press release does not execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six Botanic Gardens meeting points, GPS registration, cardinal plus distance guidance, arrival records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on device |
