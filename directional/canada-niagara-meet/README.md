# Canada Niagara Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-canada-niagara-meet
```

AIX direct download（v1.1.0）：[canada-niagara-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-niagara-meet.aix)

![Drawn interface](../../screenshots/canada-niagara-meet/proposal-canada-niagara-meet-drawn.png)

The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one. DI111, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Table Rock Welcome Centre、Journey Behind the Falls、Clifton Hill、Skylon Tower、Queen Victoria Park、Niagara Parks Butterfly Conservatory

## Scenario

The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one

## Direction design

The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one |
| record | record |

## Content set

Table Rock Welcome Centre、Journey Behind the Falls、Clifton Hill、Skylon Tower、Queen Victoria Park、Niagara Parks Butterfly Conservatory

## Persistence

`canadaNiagaraMeetV1`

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

![preview-canada-niagara-meet-guide.png](../../screenshots/canada-niagara-meet/preview-canada-niagara-meet-guide.png)
![preview-canada-niagara-meet-index.png](../../screenshots/canada-niagara-meet/preview-canada-niagara-meet-index.png)
![preview-canada-niagara-meet-record.png](../../screenshots/canada-niagara-meet/preview-canada-niagara-meet-record.png)

## Review submission

Feature Description: The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Canada Niagara Meet — The Horseshoe Falls arc across the frame with curtain lines of falling water and mist; the six meeting points are cliff-edge scenes (welcome centre, tunnel mouth, wheel, tower, park, butterfly house) and a beam crosses the mist to the chosen one

Preview Media: [preview-canada-niagara-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-niagara-meet/preview-canada-niagara-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Canada Niagara Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI111 |
| Status | Not yet device-verified |
