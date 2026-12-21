# UK Pancake Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-uk-pancake-watch
```

AIX direct download（v1.1.0）：[uk-pancake-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/uk-pancake-watch.aix)

![Drawn interface](../../screenshots/uk-pancake-watch/proposal-uk-pancake-watch-drawn.png)

A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug). WA29, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Classic Pancake、Lemon and Sugar、Banana、Blueberry、Chocolate Chip、Buttermilk

## Scenario

A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug)

## Direction design

A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug)

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug) |
| record | record |
| watch | watch |

## Content set

Classic Pancake、Lemon and Sugar、Banana、Blueberry、Chocolate Chip、Buttermilk

## Persistence

`ukPancakeWatchV1`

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

![preview-uk-pancake-watch-index.png](../../screenshots/uk-pancake-watch/preview-uk-pancake-watch-index.png)
![preview-uk-pancake-watch-record.png](../../screenshots/uk-pancake-watch/preview-uk-pancake-watch-record.png)
![preview-uk-pancake-watch-watch-s2.png](../../screenshots/uk-pancake-watch/preview-uk-pancake-watch-watch-s2.png)
![preview-uk-pancake-watch-watch.png](../../screenshots/uk-pancake-watch/preview-uk-pancake-watch-watch.png)

## Review submission

Feature Description: A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug)。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: UK Pancake Watch — A Shrove Tuesday frying pan with one pancake mid-flip; six pancakes each carry their own topping (lemon wedge, banana slices, blueberries, choc chips, buttermilk jug)

Preview Media: [preview-uk-pancake-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/uk-pancake-watch/preview-uk-pancake-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | UK Pancake Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA29 |
| Status | Not yet device-verified |
