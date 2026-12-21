# Australia Coast Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-australia-coast-meet
```

AIX direct download（v1.1.0）：[australia-coast-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/australia-coast-meet.aix)

![Drawn interface](../../screenshots/australia-coast-meet/proposal-australia-coast-meet-drawn.png)

Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc. DI99, v1.1.0 anti-cliche refactor: drawn interface, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Apostles、Bells Beach、Lighthouse、Wineglass、Whitehaven、Cable Beach

## Scenario

Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc

## Direction design

Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc |
| record | record |

## Content set

Apostles、Bells Beach、Lighthouse、Wineglass、Whitehaven、Cable Beach

## Persistence

`australiaCoastMeetV1`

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

![preview-australia-coast-meet-guide.png](../../screenshots/australia-coast-meet/preview-australia-coast-meet-guide.png)
![preview-australia-coast-meet-index.png](../../screenshots/australia-coast-meet/preview-australia-coast-meet-index.png)
![preview-australia-coast-meet-record.png](../../screenshots/australia-coast-meet/preview-australia-coast-meet-record.png)

## Review submission

Feature Description: Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Australia Coast Meet — Surf-coast headland profile: curved bay shoreline, lighthouse on the headland, six meet points as beach landmarks along the sand arc

Preview Media: [preview-australia-coast-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/australia-coast-meet/preview-australia-coast-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Australia Coast Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI99 |
| Status | Not yet device-verified |
