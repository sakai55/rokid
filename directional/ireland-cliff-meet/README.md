# Ireland Cliff Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-ireland-cliff-meet
```

AIX direct download（v1.1.0）：[ireland-cliff-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ireland-cliff-meet.aix)

![Drawn interface](../../screenshots/ireland-cliff-meet/proposal-ireland-cliff-meet-drawn.png)

Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one. DI72, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Cliffs Main Viewpoint、O Brien Tower、Visitor Centre、South Cliff Walk、North Cliff Lookout、Cliff Path Start

## Scenario

Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one

## Direction design

Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one |
| record | record |

## Content set

Cliffs Main Viewpoint、O Brien Tower、Visitor Centre、South Cliff Walk、North Cliff Lookout、Cliff Path Start

## Persistence

`irelandCliffMeetV1`

## Permissions

GEOLOCATION

## Gesture mapping

| gesture | action |
|---|---|
| Swipe | Move focus only, never execute |
| Tap | Execute focused item |
| Double-tap | Back one layer only |
| Nod | Primary confirm |

## Error codes

E3005, E5001, E5002, E7002, E7003, E8001

## Judgement notes

Judgement uses only on-device records and sensor readings; no invented positions, times or results. States unreachable in preview (location, orientation, device gestures) are labelled as such.

## Honest limits

Preview shots are simulator frames; location, orientation sensing and device gestures are not yet device-verified. Monochrome green, designed for 480x352.

## Preview screenshots

![preview-ireland-cliff-meet-guide.png](../../screenshots/ireland-cliff-meet/preview-ireland-cliff-meet-guide.png)
![preview-ireland-cliff-meet-index.png](../../screenshots/ireland-cliff-meet/preview-ireland-cliff-meet-index.png)
![preview-ireland-cliff-meet-record.png](../../screenshots/ireland-cliff-meet/preview-ireland-cliff-meet-record.png)

## Review submission

Feature Description: Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Ireland Cliff Meet — Layered cliff strata step diagonally down to the sea, the tower on the headland and a cliff-top path with walkers; six meeting scenes along the path, beam to the chosen one

Preview Media: [preview-ireland-cliff-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ireland-cliff-meet/preview-ireland-cliff-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Ireland Cliff Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI72 |
| Status | Not yet device-verified |
