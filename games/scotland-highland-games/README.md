# Scotland Highland Games

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-scotland-highland-games
```

AIX direct download（v1.1.0）：[scotland-highland-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/scotland-highland-games.aix)

![Drawn interface](../../screenshots/scotland-highland-games/proposal-scotland-highland-games-drawn.png)

A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing. GA84, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features



## Scenario

A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing

## Direction design

A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| index | A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing |
| play | play |
| record | record |

## Content set



## Persistence

`scotlandHighlandGamesV1`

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

![preview-scotland-highland-games-index.png](../../screenshots/scotland-highland-games/preview-scotland-highland-games-index.png)
![preview-scotland-highland-games-play-s2.png](../../screenshots/scotland-highland-games/preview-scotland-highland-games-play-s2.png)
![preview-scotland-highland-games-play.png](../../screenshots/scotland-highland-games/preview-scotland-highland-games-play.png)
![preview-scotland-highland-games-record.png](../../screenshots/scotland-highland-games/preview-scotland-highland-games-record.png)

## Review submission

Feature Description: A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Scotland Highland Games — A caber log leans across the games field and the eight events are field scenes around it (hammer, rope, stone, sheaf, dancers), the chosen one glowing

Preview Media: [preview-scotland-highland-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/scotland-highland-games/preview-scotland-highland-games-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Scotland Highland Games |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | GA84 |
| Status | Not yet device-verified |
