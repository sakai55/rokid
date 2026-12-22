# Scotland Highlands Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-scotland-highlands-meet
```

AIX direct download（v1.1.0）：[scotland-highlands-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/scotland-highlands-meet.aix)

![Drawn interface](../../screenshots/scotland-highlands-meet/proposal-scotland-highlands-meet-drawn.png)

Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point. DI84, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Ben Nevis Base、Glen Coe Visitor Centre、Loch Ness Shore、Eilean Donan Castle、Isle of Skye Ferry Port、Cairngorms Car Park

## Scenario

Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point

## Direction design

Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point |
| record | record |

## Content set

Ben Nevis Base、Glen Coe Visitor Centre、Loch Ness Shore、Eilean Donan Castle、Isle of Skye Ferry Port、Cairngorms Car Park

## Persistence

`scotlandHighlandsMeetV1`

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

![preview-scotland-highlands-meet-guide.png](../../screenshots/scotland-highlands-meet/preview-scotland-highlands-meet-guide.png)
![preview-scotland-highlands-meet-index.png](../../screenshots/scotland-highlands-meet/preview-scotland-highlands-meet-index.png)
![preview-scotland-highlands-meet-record.png](../../screenshots/scotland-highlands-meet/preview-scotland-highlands-meet-record.png)

## Review submission

Feature Description: Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Scotland Highlands Meet — Highland glen and long loch: Ben Nevis, Glen Coe, Loch Ness with its monster, Eilean Donan Castle, Skye ferry and Cairngorms; beam to the chosen meeting point

Preview Media: [preview-scotland-highlands-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/scotland-highlands-meet/preview-scotland-highlands-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Scotland Highlands Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI84 |
| Status | Not yet device-verified |
