# NZ Alps Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-nz-alps-meet
```

AIX direct download（v1.1.0）：[nz-alps-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-alps-meet.aix)

![Drawn interface](../../screenshots/nz-alps-meet/proposal-nz-alps-meet-drawn.png)

Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one. DI75, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Mount Cook Village、Hooker Valley Track、Mueller Hut Track、Tasman Glacier View、Sealy Tarns Track、Aoraki Base Camp

## Scenario

Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one

## Direction design

Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one |
| record | record |

## Content set

Mount Cook Village、Hooker Valley Track、Mueller Hut Track、Tasman Glacier View、Sealy Tarns Track、Aoraki Base Camp

## Persistence

`nzAlpsMeetV1`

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

![preview-nz-alps-meet-guide.png](../../screenshots/nz-alps-meet/preview-nz-alps-meet-guide.png)
![preview-nz-alps-meet-index.png](../../screenshots/nz-alps-meet/preview-nz-alps-meet-index.png)
![preview-nz-alps-meet-record.png](../../screenshots/nz-alps-meet/preview-nz-alps-meet-record.png)

## Review submission

Feature Description: Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: NZ Alps Meet — Aoraki / Mount Cook above a turquoise glacial lake: snow peak, Tasman glacier tongue, swing bridge and valley track; the six meeting points are village, track, hut, glacier view, tarns and base camp scenes, beam to the chosen one

Preview Media: [preview-nz-alps-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-alps-meet/preview-nz-alps-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | NZ Alps Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI75 |
| Status | Not yet device-verified |
