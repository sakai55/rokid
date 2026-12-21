# NZ Roast Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-nz-roast-watch
```

AIX direct download（v1.1.0）：[nz-roast-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-roast-watch.aix)

![Drawn interface](../../screenshots/nz-roast-watch/proposal-nz-roast-watch-drawn.png)

An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs. WA35, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Roast Lamb、Roast Beef、Roast Pork、Roast Chicken、Roast Kumara、Roast Pumpkin

## Scenario

An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs

## Direction design

An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs |
| record | record |
| watch | watch |

## Content set

Roast Lamb、Roast Beef、Roast Pork、Roast Chicken、Roast Kumara、Roast Pumpkin

## Persistence

`nzRoastWatchV1`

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

![preview-nz-roast-watch-index.png](../../screenshots/nz-roast-watch/preview-nz-roast-watch-index.png)
![preview-nz-roast-watch-record.png](../../screenshots/nz-roast-watch/preview-nz-roast-watch-record.png)
![preview-nz-roast-watch-watch-s2.png](../../screenshots/nz-roast-watch/preview-nz-roast-watch-watch-s2.png)
![preview-nz-roast-watch-watch.png](../../screenshots/nz-roast-watch/preview-nz-roast-watch-watch.png)

## Review submission

Feature Description: An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: NZ Roast Watch — An oven cross-section with rack lines and six roasting pans (lamb leg, beef joint, pork roll, whole chicken, kumara, pumpkin); the chosen pan sends up heat, and on the watch page one big roast steams as time runs

Preview Media: [preview-nz-roast-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-roast-watch/preview-nz-roast-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | NZ Roast Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA35 |
| Status | Not yet device-verified |
