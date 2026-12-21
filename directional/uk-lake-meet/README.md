# UK Lake Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-uk-lake-meet
```

AIX direct download（v1.1.0）：[uk-lake-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/uk-lake-meet.aix)

![Drawn interface](../../screenshots/uk-lake-meet/proposal-uk-lake-meet-drawn.png)

Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water. DI69, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Windermere Shore、Grasmere Village、Ambleside Pier、Keswick Market、Coniston Jetty、Ullswater Bridge

## Scenario

Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water

## Direction design

Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water |
| record | record |

## Content set

Windermere Shore、Grasmere Village、Ambleside Pier、Keswick Market、Coniston Jetty、Ullswater Bridge

## Persistence

`ukLakeMeetV1`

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

![preview-uk-lake-meet-guide.png](../../screenshots/uk-lake-meet/preview-uk-lake-meet-guide.png)
![preview-uk-lake-meet-index.png](../../screenshots/uk-lake-meet/preview-uk-lake-meet-index.png)
![preview-uk-lake-meet-record.png](../../screenshots/uk-lake-meet/preview-uk-lake-meet-record.png)

## Review submission

Feature Description: Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: UK Lake Meet — Lake District fells layer behind a lake with a sailboat; the six meeting points are shore scenes (jetty, village cottages, pier, market cross, rowboat jetty, stone bridge) along the water

Preview Media: [preview-uk-lake-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/uk-lake-meet/preview-uk-lake-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | UK Lake Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI69 |
| Status | Not yet device-verified |
