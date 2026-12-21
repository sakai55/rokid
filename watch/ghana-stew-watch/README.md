# Ghana Stew Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-ghana-stew-watch
```

AIX direct download（v1.1.0）：[ghana-stew-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ghana-stew-watch.aix)

![Drawn interface](../../screenshots/ghana-stew-watch/proposal-ghana-stew-watch-drawn.png)

Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs. WA39, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Groundnut Stew、Light Soup、Palm Nut Soup、Jollof Rice、Waakye、Banku

## Scenario

Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs

## Direction design

Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs |
| record | record |
| watch | watch |

## Content set

Groundnut Stew、Light Soup、Palm Nut Soup、Jollof Rice、Waakye、Banku

## Persistence

`ghanaStewWatchV1`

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

![preview-ghana-stew-watch-index.png](../../screenshots/ghana-stew-watch/preview-ghana-stew-watch-index.png)
![preview-ghana-stew-watch-record.png](../../screenshots/ghana-stew-watch/preview-ghana-stew-watch-record.png)
![preview-ghana-stew-watch-watch-s2.png](../../screenshots/ghana-stew-watch/preview-ghana-stew-watch-watch-s2.png)
![preview-ghana-stew-watch-watch.png](../../screenshots/ghana-stew-watch/preview-ghana-stew-watch-watch.png)

## Review submission

Feature Description: Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Ghana Stew Watch — Six clay pots in two rows over a market fire, each lid pattern different; the chosen pot lid lifts, and on the watch page the big pot simmers with steam as time runs

Preview Media: [preview-ghana-stew-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ghana-stew-watch/preview-ghana-stew-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Ghana Stew Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA39 |
| Status | Not yet device-verified |
