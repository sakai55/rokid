# Canada Maple Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-canada-maple-watch
```

AIX direct download（v1.1.0）：[canada-maple-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-maple-watch.aix)

![Drawn interface](../../screenshots/canada-maple-watch/proposal-canada-maple-watch-drawn.png)

A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming. WA17, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Light Syrup、Medium Syrup、Amber Syrup、Dark Syrup、Golden Syrup、Maple Candy

## Scenario

A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming

## Direction design

A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming |
| record | record |
| watch | watch |

## Content set

Light Syrup、Medium Syrup、Amber Syrup、Dark Syrup、Golden Syrup、Maple Candy

## Persistence

`canadaMapleWatchV1`

## Permissions

None

## Gesture mapping

| gesture | action |
|---|---|
| Swipe | Move focus only, never execute |
| Tap | Execute focused item |
| Double-tap | Back one layer only |
| Nod | Primary confirm |

## Error codes

E3005, E5001, E5002, E7001, E8001

## Judgement notes

Judgement uses only on-device records and sensor readings; no invented positions, times or results. States unreachable in preview (location, orientation, device gestures) are labelled as such.

## Honest limits

Preview shots are simulator frames; location, orientation sensing and device gestures are not yet device-verified. Monochrome green, designed for 480x352.

## Preview screenshots

![preview-canada-maple-watch-index.png](../../screenshots/canada-maple-watch/preview-canada-maple-watch-index.png)
![preview-canada-maple-watch-record.png](../../screenshots/canada-maple-watch/preview-canada-maple-watch-record.png)
![preview-canada-maple-watch-watch-s2.png](../../screenshots/canada-maple-watch/preview-canada-maple-watch-watch-s2.png)
![preview-canada-maple-watch-watch.png](../../screenshots/canada-maple-watch/preview-canada-maple-watch-watch.png)

## Review submission

Feature Description: A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Canada Maple Watch — A maple sugar shack among tapped maple trees with buckets on the trunks; six syrup vessels stand on the bench, each filled to its own shade, the chosen one steaming

Preview Media: [preview-canada-maple-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-maple-watch/preview-canada-maple-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Canada Maple Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA17 |
| Status | Not yet device-verified |
