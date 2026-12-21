# Australia Beach Meet

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-australia-beach-meet
```

**AIX direct download** (latest v1.1.0): [australia-beach-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/australia-beach-meet.aix)

![Mechanism drawing: surf beach patrol with a shoreline curve, breaking surf lines, a lifeguard tower and patrol flags, six meeting points along the flagged swimming zone and the chosen one beaming](../../screenshots/australia-beach-meet/proposal-australia-beach-meet-drawn.png)

> *The flagged zone is the interface, and the light runs along the shore.* DI66 · Australia local scene x directional GPS x curb-cut. The v1.1.0 interface is drawn as the surf beach itself: a shoreline curve with breaking surf lines, a lifeguard tower, and six meeting points standing as patrol flags along the flagged swimming zone, the chosen one lit and beamed to. The guide page throws the bearing beam over the surf once a position is measured; the record page rows the patrol flags of past arrivals.

## Why build it — getting separated happens with both hands full

Nobody gets separated from their friends on a beach while standing still with empty hands. It happens coming out of the surf with a towel over one arm and a bag in the other, scanning a kilometre of umbrellas for the one that is yours. That is exactly when digging out a phone, unlocking it and squinting at a map pin costs the hand and the attention you do not have.

This agent reverses the order. The meeting point is not searched for after you are lost; it is registered by GPS while you are standing at it. After that, wherever the crowd pushes you, one measure gives the cardinal direction and distance back, spoken aloud, with the beam drawn in front of your eyes over the surf. Both hands stay on the towel and the bag.

## Why glasses — versus phone, watch and earbuds

- **Phone**: the map may be precise, but it needs a free hand, an unlock and a look down, on wet sand with salt on your fingers.
- **Watch**: a wrist glance can show a distance, but it cannot point, and its small arrow still wants the other hand.
- **Earbuds**: they can say "north-east, about 120 metres", but a spoken cardinal has no reference frame; you still have to find north-east yourself.
- **Glasses**: the display sits on the sight axis, the bearing beam is drawn in the direction you are already looking, and registering or measuring takes a temple swipe, a tap or a nod. Direction information appears where direction itself is.

The exclusivity is equally plain: no registration, no beam; no GPS fix, a bare error code, never an invented position to comfort you.

## Features

An Australian beach walker separated from friends registers a meeting point by GPS, then follows cardinal direction and distance back to it, and logs arrival. Pick, register, measure, log: a four-step loop that runs all day at the beach.

## Scene

An Australian beach walker, separated from friends with both hands full of bags, follows GPS cardinal direction and distance back to the registered meeting point.

## Direction composition

Australia local scene x directional (GPS-anchored) x curb-cut (hands-full walker separated from friends). Directional carries the GPS cardinal-plus-distance guidance; curb-cut carries the hands-full return-to-the-group scene.

## Glasses-only capability

GPS-anchored direction: cardinal direction plus distance to a registered point, which a phone in a pocket cannot show in view. Wiring: app.json declares GEOLOCATION, the guide page calls navigator.geolocation.getCurrentPosition behind an existence guard, and _calc converts the fix to 8 cardinals with haversine distance rounded to 10 metres; denial reports E7003, other location failures report E7002, and no position is given before registration. The same flow in a phone app costs a hand and a look down, so the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition, no selection boxes and no item rows:

| Page | Picture |
|---|---|
| pages/index | Shoreline curve and breaking surf, lifeguard tower, six meeting points as patrol flags along the flagged zone, chosen flag lit with a beam to it |
| pages/guide | The same beach; unregistered shows only the chosen flag, after measuring the beam shoots out at the true cardinal with direction and metres marked |
| pages/record | Shoreline and tower, one patrol flag rowed per arrival back at the point |

## Content set

6 meeting points, all real Australian beaches: Bondi Beach South End, Manly Beach Surf Club, Byron Bay Lighthouse Track, Noosa Main Beach, St Kilda Pier, Cottesloe Beach Groyne.

## Cross-session storage

Storage key `australiaBeachMeetV1` (picked point, registered point, arrival records, lastError).

## Permissions

GEOLOCATION declared (registering the meeting point and measuring position). Speech needs no manifest permission; no camera or media permission is used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused label (Open guide / Next / Register / Measure and so on) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open guide on the pick page, measure on the guide page) |
| Double tap | Backspace | Back one page |

Labels are drawn on the canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution recognises only tap and nod.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7002` Location unavailable
- `E7003` Location permission denied

## Judgement

Direction is computed, never guessed: _calc takes the registered coordinates and the current fix, derives the bearing, rounds it to the nearest of 8 cardinals (N, NE, E, SE, S, SW, W, NW), and rounds the haversine distance to 10 metres. Before registration the guide page gives no direction at all, and an arrival is logged only against a registered point.

## Honest boundaries

- Distance is an estimate, rounded to 10 metres; indoors or in weak GPS areas the page says so and invents no position.
- No position is given before a point is registered.
- The meeting point's coordinates exist only from the GPS fix taken at registration; none are hard-coded.
- The beam is a bearing sketch (the point drawn at the beam's end), not a map; the real route still follows the beach.
- The preview host has no GPS: registering honestly fails with E7002, and the registered and measured states are unreachable in preview rather than faked. Device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704):

![preview-australia-beach-meet-index.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-index.png)
![preview-australia-beach-meet-guide.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-guide.png)
![preview-australia-beach-meet-record.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-record.png)

## Review Submission

### Feature Description

A beach walker separated from friends registers a meeting point by GPS, then follows cardinal direction and distance back and logs arrival. Six real points (Bondi, Manly, Byron Bay, Noosa, St Kilda, Cottesloe) stand as patrol flags along a drawn flagged zone; swipe moves focus, tap or nod confirms. Register at the point, measure when lost, and the bearing beam is drawn in view with the distance spoken. No registration, no guidance; no GPS fix, a bare error code, never an invented position.

### Opening Message

Beach meeting point ready. Pick a point, register it standing there, and follow the bearing beam back if you get separated.

### Preview Media

[preview-australia-beach-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/australia-beach-meet/preview-australia-beach-meet-video.mp4)
![preview-australia-beach-meet-index.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-index.png)
![preview-australia-beach-meet-guide.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-guide.png)
![preview-australia-beach-meet-record.png](../../screenshots/australia-beach-meet/preview-australia-beach-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn surf-beach interface (three canvas pages: patrol-flag pick, bearing beam over the surf, arrival flag row); mechanism drawing proposal-australia-beach-meet-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes only move focus and long presses never execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas instead of buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six Australian beach meeting points, GPS registration, cardinal-plus-distance guidance, arrival records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not device-verified |
