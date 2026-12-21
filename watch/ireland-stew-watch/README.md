# Ireland Stew Watch

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-ireland-stew-watch
```

AIX direct download（v1.1.0）：[ireland-stew-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ireland-stew-watch.aix)

![Drawn interface](../../screenshots/ireland-stew-watch/proposal-ireland-stew-watch-drawn.png)

A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward. WA21, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Irish Stew、Beef Stew、Lamb Stew、Chicken Stew、Vegetable Soup、Seafood Chowder

## Scenario

A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward

## Direction design

A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward |
| record | record |
| watch | watch |

## Content set

Irish Stew、Beef Stew、Lamb Stew、Chicken Stew、Vegetable Soup、Seafood Chowder

## Persistence

`irelandStewWatchV1`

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

![preview-ireland-stew-watch-index.png](../../screenshots/ireland-stew-watch/preview-ireland-stew-watch-index.png)
![preview-ireland-stew-watch-record.png](../../screenshots/ireland-stew-watch/preview-ireland-stew-watch-record.png)
![preview-ireland-stew-watch-watch-s2.png](../../screenshots/ireland-stew-watch/preview-ireland-stew-watch-watch-s2.png)
![preview-ireland-stew-watch-watch.png](../../screenshots/ireland-stew-watch/preview-ireland-stew-watch-watch.png)

## Review submission

Feature Description: A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Ireland Stew Watch — A stone cottage hearth with a turf fire: six cast-iron pots hang from a crane chain over the flames, each stew with its own ingredients drawn on the lid, steam curling up as remaining time, the chosen pot swung forward

Preview Media: [preview-ireland-stew-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ireland-stew-watch/preview-ireland-stew-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Ireland Stew Watch |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | WA21 |
| Status | Not yet device-verified |
