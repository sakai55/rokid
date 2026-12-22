# USA Yellowstone Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-usa-yellowstone-meet
```

AIX direct download（v1.1.0）：[usa-yellowstone-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/usa-yellowstone-meet.aix)

![Drawn interface](../../screenshots/usa-yellowstone-meet/proposal-usa-yellowstone-meet-drawn.png)

Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point. DI90, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Old Faithful、Grand Prismatic Spring、Mammoth Hot Springs、Yellowstone Lake、Lamar Valley、Canyon Village

## Scenario

Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point

## Direction design

Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point |
| record | record |

## Content set

Old Faithful、Grand Prismatic Spring、Mammoth Hot Springs、Yellowstone Lake、Lamar Valley、Canyon Village

## Persistence

`usaYellowstoneMeetV1`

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

![preview-usa-yellowstone-meet-guide.png](../../screenshots/usa-yellowstone-meet/preview-usa-yellowstone-meet-guide.png)
![preview-usa-yellowstone-meet-index.png](../../screenshots/usa-yellowstone-meet/preview-usa-yellowstone-meet-index.png)
![preview-usa-yellowstone-meet-record.png](../../screenshots/usa-yellowstone-meet/preview-usa-yellowstone-meet-record.png)

## Review submission

Feature Description: Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: USA Yellowstone Meet — Yellowstone geyser basin from above: Old Faithful erupting, Grand Prismatic rings, Mammoth terraces, the lake, Lamar bison and canyon falls; beam to the chosen meeting point

Preview Media: [preview-usa-yellowstone-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/usa-yellowstone-meet/preview-usa-yellowstone-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | USA Yellowstone Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI90 |
| Status | Not yet device-verified |
