# South Africa Capetown Meet

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-south-africa-capetown-meet
```

**AIX direct download** (latest v1.1.0): [south-africa-capetown-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/south-africa-capetown-meet.aix)

![Mechanism drawing: Table Mountain's flat top as the horizon, six meeting points along the cableway line and contour lines, a beam from the separated visitor to Kirstenbosch](../../screenshots/south-africa-capetown-meet/proposal-table-beam.png)

> *The flat top is the horizon; the beam is the way back.* DI117 · South Africa local scene × directional GPS × curb-cut. In v1.1.0 the interface is drawn as the mountain itself: the six meeting points sit along the cableway and the contour lines under the table top, the pick lights up with a beam, the guide page shoots that beam along the real eight-point bearing, and arrivals are flags planted along the harbour quay.

## Why this exists — getting separated happens with both hands full

Nobody gets separated from their companions while standing still with a free hand. It happens at the V&A Waterfront with shopping bags in both hands, in the cableway queue, on the Kirstenbosch paths where the group drifts apart between one bend and the next. The phone answer — stop, put a bag down, unlock, squint at a map pin in the glare — costs exactly the hands and attention you do not have.

This agent reverses the order. The meeting point is not found on a map after you are lost; it is registered by GPS while you are standing at it, before anyone drifts. Later, wherever you are, one measure gives the eight-point cardinal direction (N / NE / E / SE / S / SW / W / NW) and the distance back, spoken aloud, with the beam drawn along that bearing. Your hands stay on the bags.

## Why glasses — against phone, watch and earbuds

- **Phone**: the map is accurate and unreachable — it needs a free hand, an unlock and a downward gaze, in a crowd, in the sun.
- **Watch**: a wrist glance can show a distance but cannot point; the little arrow still needs the other hand to work it.
- **Earbuds**: they can say "north-east, about 120 metres", but a spoken bearing has no reference frame — north-east is still yours to find.
- **Glasses**: the display sits on the sight axis, so the bearing beam is drawn in the direction you are already looking, and registration and measuring run on temple swipes, a tap or a nod. Direction information appears where direction itself is. That is the whole argument for this device.

That is also the directional philosophy of the piece: **a direction is not data to read, it is a beam to see.** And the exclusivity is plain: no registration, no beam; no GPS fix, a bare error code — never an invented position to comfort you.

## Features

A visitor in Cape Town with both hands full of shopping bags loses her companions near the V&A Waterfront and returns to the registered meeting point by GPS cardinal direction and distance, and logs arrival. Pick a point, register it, measure, log arrival — a four-step loop that can be reused all day.

## Scene

A visitor in Cape Town with both hands full of shopping bags loses her companions near the V&A Waterfront and returns to the registered meeting point by GPS bearing and distance, without taking out her phone.

## Direction composition

South Africa local scene × directional (GPS-anchored) × curb-cut (hands-full visitor separated from her companions). Directional carries the GPS-anchored guidance; curb-cut carries the hands-full, no-phone-in-hand use. Each direction holds up a part of the scene the others cannot.

## Glasses-only capability

GPS-anchored direction: cardinal direction plus distance to a registered point, drawn as a beam in view, which a phone in a pocket cannot show. Wiring: app.json declares GEOLOCATION, the guide page calls navigator.geolocation.getCurrentPosition behind an existence guard, and _calc converts the fix to eight cardinals plus haversine distance (rounded to 10 m). Denied permission reports E7003, other location failure E7002; before registration, or when location is unavailable, no position is invented. On a phone the same flow needs a free hand and a downward gaze — the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with a different visual composition — no box-and-list face:

| Page | Picture |
|---|---|
| pages/index | Table Mountain profile: six meeting points along the cableway line and contour lines under the flat top, the pick ringed and beamed |
| pages/guide | The same mountain; unregistered, the point is an empty ring, after measuring the beam shoots along the real bearing with cardinal and metres |
| pages/record | Harbour quay with moored boats; one flag per logged arrival |

## Content set

6 meeting points in Cape Town, all web-verified as real, publicly accessible places on 2026-11-27:

- V&A Waterfront — 123-hectare working harbour precinct with over 450 shops, public walkways and the Victoria Wharf mall.
- Table Mountain Cableway — lower cableway station on Tafelberg Road; the cable car runs to the summit plateau (the agent makes no summit claim beyond the cableway itself).
- Kirstenbosch Garden — National Botanical Garden on the eastern slopes of Table Mountain, open daily, a public garden.
- Camps Bay Beach — free public Blue Flag beach on the Atlantic Seaboard, backed by the Twelve Apostles.
- Bo-Kaap — historic Cape Malay quarter above the city centre; its public streets are free to walk (a lived-in residential neighbourhood — visit respectfully).
- Greenmarket Square — historic public square in the city centre, home to a daily craft and curio market.

No overlap with the south-africa-braai-watch content (cooking watch, different domain).

## Cross-session storage

Storage key `southAfricaCapetownMeetV1` (picked point, registered point, arrival records, lastError).

## Permissions

GEOLOCATION (registering the meeting point and measuring position). Speech needs no declared permission; the camera is not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused label (open guide / next point / register / measure …) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels — swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open guide on the pick page, measure on the guide page) |
| Double tap | Backspace | Back one page |

The labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering anything, and execution belongs to the tap and the nod alone.

## Error codes

Failures show a bare code on the glasses and write the latest error into `lastError` in the stored data (code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7002` Location unavailable
- `E7003` Location permission denied

## Honest boundaries

- Distance is an estimate, rounded to 10 metres; indoors or in weak GPS areas the page says so and invents no position.
- No position is given before a point is registered.
- The meeting point's position is only ever the GPS fix taken while standing there; no coordinates are hard-coded.
- The beam is a bearing diagram (the point drawn at its end), not a map; the real route still follows streets and paths.
- The preview host has no GPS: registering fails honestly with E7002 (see the guide-error screenshot); the registered and measured states are unreachable in preview and are not faked. Device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704), scripted through pick → guide → register (no GPS in preview, honest failure) → records:

![preview-south-africa-capetown-meet-index.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-index.png)
![preview-south-africa-capetown-meet-index-s2.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-index-s2.png)
![preview-south-africa-capetown-meet-guide.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-guide.png)
![preview-south-africa-capetown-meet-guide-error.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-guide-error.png)
![preview-south-africa-capetown-meet-record.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-record.png)

## Review Submission

### Feature Description

A visitor in Cape Town with both hands full of shopping bags returns to a GPS-registered meeting point by cardinal direction and distance. Six real meeting points (V&A Waterfront, Table Mountain Cableway, Kirstenbosch Garden, Camps Bay Beach, Bo-Kaap, Greenmarket Square) sit along a drawn Table Mountain profile; swipe moves focus, tap or nod confirms. Stand at the point and register it, get separated, measure, and follow the eight-point bearing beam and spoken distance back. Arrivals are logged across sessions. No registration, no guidance; no GPS fix, an honest error code — no position is ever invented.

### Opening Message

Cape Town meeting point ready! Pick a point under Table Mountain, register it standing there, and follow the beam back if you get separated.

### Preview Media

[preview-south-africa-capetown-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-video.mp4)
![preview-south-africa-capetown-meet-index.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-index.png)
![preview-south-africa-capetown-meet-guide.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-guide.png)
![preview-south-africa-capetown-meet-record.png](../../screenshots/south-africa-capetown-meet/preview-south-africa-capetown-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Table Mountain interface (three canvas pages: contour-and-cableway pick, bearing beam guide, harbour-flag records); mechanism drawing proposal-table-beam.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes move focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives shared in lib.js; labels drawn on canvas instead of buttons; README remade in narrative form
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six Cape Town meeting points, GPS registration, eight-point bearing plus distance guidance, arrival records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet device-verified |
