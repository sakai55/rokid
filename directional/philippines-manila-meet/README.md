# Philippines Manila Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-philippines-manila-meet
```

AIX direct download（v1.1.0）：[philippines-manila-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/philippines-manila-meet.aix)

![Drawn interface](../../screenshots/philippines-manila-meet/proposal-philippines-manila-meet-drawn.png)

Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point. DI108, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Rizal Park、Intramuros Gate、Manila Cathedral、Quiapo Church、Binondo Arch、Manila Baywalk

## Scenario

Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point

## Direction design

Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point |
| record | record |

## Content set

Rizal Park、Intramuros Gate、Manila Cathedral、Quiapo Church、Binondo Arch、Manila Baywalk

## Persistence

`philippinesManilaMeetV1`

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

![preview-philippines-manila-meet-guide.png](../../screenshots/philippines-manila-meet/preview-philippines-manila-meet-guide.png)
![preview-philippines-manila-meet-index.png](../../screenshots/philippines-manila-meet/preview-philippines-manila-meet-index.png)
![preview-philippines-manila-meet-record.png](../../screenshots/philippines-manila-meet/preview-philippines-manila-meet-record.png)

## Review submission

Feature Description: Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Philippines Manila Meet — Manila Bay waterfront: bay waves and promenade lamps in front, Rizal monument, Intramuros gate, cathedral towers, Quiapo dome and Binondo arch along the shore, beam to the chosen point

Preview Media: [preview-philippines-manila-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/philippines-manila-meet/preview-philippines-manila-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Philippines Manila Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI108 |
| Status | Not yet device-verified |
