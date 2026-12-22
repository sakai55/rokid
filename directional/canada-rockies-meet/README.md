# Canada Rockies Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-canada-rockies-meet
```

AIX direct download（v1.1.0）：[canada-rockies-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-rockies-meet.aix)

![Drawn interface](../../screenshots/canada-rockies-meet/proposal-canada-rockies-meet-drawn.png)

Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one. DI78, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Lake Louise、Moraine Lake、Johnston Canyon、Lake Minnewanka、Sunshine Village、Banff Upper Hot Springs

## Scenario

Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one

## Direction design

Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one |
| record | record |

## Content set

Lake Louise、Moraine Lake、Johnston Canyon、Lake Minnewanka、Sunshine Village、Banff Upper Hot Springs

## Persistence

`canadaRockiesMeetV1`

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

![preview-canada-rockies-meet-guide.png](../../screenshots/canada-rockies-meet/preview-canada-rockies-meet-guide.png)
![preview-canada-rockies-meet-index.png](../../screenshots/canada-rockies-meet/preview-canada-rockies-meet-index.png)
![preview-canada-rockies-meet-record.png](../../screenshots/canada-rockies-meet/preview-canada-rockies-meet-record.png)

## Review submission

Feature Description: Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Canada Rockies Meet — Jagged Rockies snowcaps over a turquoise glacial lake with a red canoe, pine forest and gondola cable; the six meeting points are chateau dock, moraine rockpile, canyon catwalk, big lake, ski slopes and hot springs, beam to the chosen one

Preview Media: [preview-canada-rockies-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-rockies-meet/preview-canada-rockies-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Canada Rockies Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI78 |
| Status | Not yet device-verified |
