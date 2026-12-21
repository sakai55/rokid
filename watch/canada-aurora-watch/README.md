# Canada Aurora Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-canada-aurora-watch
```

AIX direct download（v1.1.0）：[canada-aurora-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-aurora-watch.aix)

![Drawn interface](../../screenshots/canada-aurora-watch/proposal-canada-aurora-watch-drawn.png)

Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights. WA11, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Yellowknife Lake、Whitehorse Hill、Churchill Bay、Jasper Field、Dawson Ridge、Iqaluit Shore

## Scenario

Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights

## Direction design

Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights |
| record | record |
| watch | watch |

## Content set

Yellowknife Lake、Whitehorse Hill、Churchill Bay、Jasper Field、Dawson Ridge、Iqaluit Shore

## Persistence

`canadaAuroraWatchV1`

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

![preview-canada-aurora-watch-index.png](../../screenshots/canada-aurora-watch/preview-canada-aurora-watch-index.png)
![preview-canada-aurora-watch-record.png](../../screenshots/canada-aurora-watch/preview-canada-aurora-watch-record.png)
![preview-canada-aurora-watch-watch-s2.png](../../screenshots/canada-aurora-watch/preview-canada-aurora-watch-watch-s2.png)
![preview-canada-aurora-watch-watch.png](../../screenshots/canada-aurora-watch/preview-canada-aurora-watch-watch.png)

## Review submission

Feature Description: Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Canada Aurora Watch — Aurora curtains ribbon over a frozen lake and pine treeline; the six viewing points are shore scenes (cabin, hill lookout, bay dock, field tent, ridge, icy shore) and the chosen one glows under the lights

Preview Media: [preview-canada-aurora-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-aurora-watch/preview-canada-aurora-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Canada Aurora Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA11 |
| Status | Not yet device-verified |
