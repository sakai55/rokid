# Singapore Laksa Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-singapore-laksa-watch
```

AIX direct download（v1.1.0）：[singapore-laksa-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/singapore-laksa-watch.aix)

![Drawn interface](../../screenshots/singapore-laksa-watch/proposal-singapore-laksa-watch-drawn.png)

A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam. WA23, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Laksa、Char Kway Teow、Hokkien Mee、Bak Chor Mee、Fish Head Curry、Chicken Rice

## Scenario

A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam

## Direction design

A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam |
| record | record |
| watch | watch |

## Content set

Laksa、Char Kway Teow、Hokkien Mee、Bak Chor Mee、Fish Head Curry、Chicken Rice

## Persistence

`singaporeLaksaWatchV1`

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

![preview-singapore-laksa-watch-index.png](../../screenshots/singapore-laksa-watch/preview-singapore-laksa-watch-index.png)
![preview-singapore-laksa-watch-record.png](../../screenshots/singapore-laksa-watch/preview-singapore-laksa-watch-record.png)
![preview-singapore-laksa-watch-watch-s2.png](../../screenshots/singapore-laksa-watch/preview-singapore-laksa-watch-watch-s2.png)
![preview-singapore-laksa-watch-watch.png](../../screenshots/singapore-laksa-watch/preview-singapore-laksa-watch-watch.png)

## Review submission

Feature Description: A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Singapore Laksa Watch — A hawker stall front with striped awning and hanging sign; six steaming bowls on the counter each carry their own topping, the chosen bowl glowing with rising steam

Preview Media: [preview-singapore-laksa-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/singapore-laksa-watch/preview-singapore-laksa-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Singapore Laksa Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA23 |
| Status | Not yet device-verified |
