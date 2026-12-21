# Scotland Shortbread Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-scotland-shortbread-watch
```

AIX direct download（v1.1.0）：[scotland-shortbread-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/scotland-shortbread-watch.aix)

![Drawn interface](../../screenshots/scotland-shortbread-watch/proposal-scotland-shortbread-watch-drawn.png)

A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star). WA27, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Classic Shortbread、Petticoat Tails、Fingers、Rounds、Millionaire's、Ginger Shortbread

## Scenario

A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star)

## Direction design

A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star)

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star) |
| record | record |
| watch | watch |

## Content set

Classic Shortbread、Petticoat Tails、Fingers、Rounds、Millionaire's、Ginger Shortbread

## Persistence

`scotlandShortbreadWatchV1`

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

![preview-scotland-shortbread-watch-index.png](../../screenshots/scotland-shortbread-watch/preview-scotland-shortbread-watch-index.png)
![preview-scotland-shortbread-watch-record.png](../../screenshots/scotland-shortbread-watch/preview-scotland-shortbread-watch-record.png)
![preview-scotland-shortbread-watch-watch-s2.png](../../screenshots/scotland-shortbread-watch/preview-scotland-shortbread-watch-watch-s2.png)
![preview-scotland-shortbread-watch-watch.png](../../screenshots/scotland-shortbread-watch/preview-scotland-shortbread-watch-watch.png)

## Review submission

Feature Description: A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star)。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Scotland Shortbread Watch — A Scottish bakery brick oven behind a tartan-crossed counter; six trays each carry their own shortbread shape (round, wedge, fingers, small rounds, layered square, ginger star)

Preview Media: [preview-scotland-shortbread-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/scotland-shortbread-watch/preview-scotland-shortbread-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Scotland Shortbread Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA27 |
| Status | Not yet device-verified |
