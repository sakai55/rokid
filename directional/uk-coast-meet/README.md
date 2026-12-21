# UK Coast Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-uk-coast-meet
```

AIX direct download（v1.1.0）：[uk-coast-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/uk-coast-meet.aix)

![Drawn interface](../../screenshots/uk-coast-meet/proposal-uk-coast-meet-drawn.png)

The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes. DI63, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

St Ives Harbour、Tintagel Castle Gate、Land's End Car Park、Porthleven Beach、Mousehole Village Green、Coast Path Start

## Scenario

The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes

## Direction design

The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes |
| record | record |

## Content set

St Ives Harbour、Tintagel Castle Gate、Land's End Car Park、Porthleven Beach、Mousehole Village Green、Coast Path Start

## Persistence

`ukCoastMeetV1`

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

![preview-uk-coast-meet-guide.png](../../screenshots/uk-coast-meet/preview-uk-coast-meet-guide.png)
![preview-uk-coast-meet-index.png](../../screenshots/uk-coast-meet/preview-uk-coast-meet-index.png)
![preview-uk-coast-meet-record.png](../../screenshots/uk-coast-meet/preview-uk-coast-meet-record.png)

## Review submission

Feature Description: The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: UK Coast Meet — The Cornish coast: harbour wall curving with fishing boats and masts, castle ruin on the headland; the six meeting points are harbour, castle gate, car park sign, beach huts, village green and coast path signpost scenes

Preview Media: [preview-uk-coast-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/uk-coast-meet/preview-uk-coast-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | UK Coast Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI63 |
| Status | Not yet device-verified |
