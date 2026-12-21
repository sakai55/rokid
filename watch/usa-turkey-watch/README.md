# USA Turkey Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-usa-turkey-watch
```

AIX direct download（v1.1.0）：[usa-turkey-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/usa-turkey-watch.aix)

![Drawn interface](../../screenshots/usa-turkey-watch/proposal-usa-turkey-watch-drawn.png)

A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc. WA31, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Roast Turkey、Honey Ham、Roast Chicken、Sweet Potato Casserole、Green Bean Casserole、Pumpkin Pie

## Scenario

A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc

## Direction design

A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc |
| record | record |
| watch | watch |

## Content set

Roast Turkey、Honey Ham、Roast Chicken、Sweet Potato Casserole、Green Bean Casserole、Pumpkin Pie

## Persistence

`usaTurkeyWatchV1`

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

![preview-usa-turkey-watch-index.png](../../screenshots/usa-turkey-watch/preview-usa-turkey-watch-index.png)
![preview-usa-turkey-watch-record.png](../../screenshots/usa-turkey-watch/preview-usa-turkey-watch-record.png)
![preview-usa-turkey-watch-watch-s2.png](../../screenshots/usa-turkey-watch/preview-usa-turkey-watch-watch-s2.png)
![preview-usa-turkey-watch-watch.png](../../screenshots/usa-turkey-watch/preview-usa-turkey-watch-watch.png)

## Review submission

Feature Description: A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: USA Turkey Watch — A Thanksgiving oven and festive table: whole turkey on a platter, honey ham, roast chicken, two casserole dishes and pumpkin pie, steam rising as remaining time, chosen dish ringed with a thermometer arc

Preview Media: [preview-usa-turkey-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/usa-turkey-watch/preview-usa-turkey-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | USA Turkey Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA31 |
| Status | Not yet device-verified |
