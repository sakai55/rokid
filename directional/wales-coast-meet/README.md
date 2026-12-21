# Wales Coast Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-wales-coast-meet
```

AIX direct download（v1.1.0）：[wales-coast-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/wales-coast-meet.aix)

![Drawn interface](../../screenshots/wales-coast-meet/proposal-wales-coast-meet-drawn.png)

The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes. DI105, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

St Davids Head、Rhossili Bay、Three Cliffs Bay、Worms Head、Barafundle Bay、Tenby North Beach

## Scenario

The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes

## Direction design

The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes |
| record | record |

## Content set

St Davids Head、Rhossili Bay、Three Cliffs Bay、Worms Head、Barafundle Bay、Tenby North Beach

## Persistence

`walesCoastMeetV1`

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

![preview-wales-coast-meet-guide.png](../../screenshots/wales-coast-meet/preview-wales-coast-meet-guide.png)
![preview-wales-coast-meet-index.png](../../screenshots/wales-coast-meet/preview-wales-coast-meet-index.png)
![preview-wales-coast-meet-record.png](../../screenshots/wales-coast-meet/preview-wales-coast-meet-record.png)

## Review submission

Feature Description: The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Wales Coast Meet — The Welsh coast cliff profile and bay arcs with waves and a lighthouse beam; the six meeting points are headland, bay, triple rock, tidal island, beach and coloured terrace scenes

Preview Media: [preview-wales-coast-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/wales-coast-meet/preview-wales-coast-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Wales Coast Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI105 |
| Status | Not yet device-verified |
