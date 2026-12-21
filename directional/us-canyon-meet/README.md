# US Canyon Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-us-canyon-meet
```

AIX direct download（v1.1.0）：[us-canyon-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/us-canyon-meet.aix)

![Drawn interface](../../screenshots/us-canyon-meet/proposal-us-canyon-meet-drawn.png)

Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes. DI81, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

South Kaibab Trailhead、Bright Angel Trailhead、Grand Canyon Village、Yavapai Point、Mather Point、Hermit Road

## Scenario

Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes

## Direction design

Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes |
| record | record |

## Content set

South Kaibab Trailhead、Bright Angel Trailhead、Grand Canyon Village、Yavapai Point、Mather Point、Hermit Road

## Persistence

`usCanyonMeetV1`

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

![preview-us-canyon-meet-guide.png](../../screenshots/us-canyon-meet/preview-us-canyon-meet-guide.png)
![preview-us-canyon-meet-index.png](../../screenshots/us-canyon-meet/preview-us-canyon-meet-index.png)
![preview-us-canyon-meet-record.png](../../screenshots/us-canyon-meet/preview-us-canyon-meet-record.png)

## Review submission

Feature Description: Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: US Canyon Meet — Grand Canyon strata terraces step down both sides to the river bend, a switchback trail zigzags the wall; six rim meeting points are trailhead, mule, lodge, museum, viewpoint and road scenes

Preview Media: [preview-us-canyon-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/us-canyon-meet/preview-us-canyon-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | US Canyon Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI81 |
| Status | Not yet device-verified |
