# Canada Hockey Games

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-canada-hockey-games
```

AIX direct download（v1.1.0）：[canada-hockey-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/canada-hockey-games.aix)

![Drawn interface](../../screenshots/canada-hockey-games/proposal-canada-hockey-games-drawn.png)

A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring. GA62, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Puck Count, Slapshot Direction, Hockey Quiz, Skate Steps, Penalty Math, Stick Count, Goalie Direction, Rink Quiz, Zamboni Steps, Score Math, Jersey Count, Faceoff Direction, Team Quiz, Warmup Steps, Ticket Math, Snow Count, Overtime Direction, Trophy Quiz, Fan Steps, Hockey Record

## Scenario

A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring

## Direction design

A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| g01 | g01 |
| g02 | g02 |
| g03 | g03 |
| g04 | g04 |
| g05 | g05 |
| g06 | g06 |
| g07 | g07 |
| g08 | g08 |
| g09 | g09 |
| g10 | g10 |
| g11 | g11 |
| g12 | g12 |
| g13 | g13 |
| g14 | g14 |
| g15 | g15 |
| g16 | g16 |
| g17 | g17 |
| g18 | g18 |
| g19 | g19 |
| g20 | g20 |
| index | A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring |

## Content set

Puck Count, Slapshot Direction, Hockey Quiz, Skate Steps, Penalty Math, Stick Count, Goalie Direction, Rink Quiz, Zamboni Steps, Score Math, Jersey Count, Faceoff Direction, Team Quiz, Warmup Steps, Ticket Math, Snow Count, Overtime Direction, Trophy Quiz, Fan Steps, Hockey Record

## Persistence

`canadaHockeyGamesV1`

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

![preview-canada-hockey-games-g01-s2.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g01-s2.png)
![preview-canada-hockey-games-g01.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g01.png)
![preview-canada-hockey-games-g02.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g02.png)
![preview-canada-hockey-games-g03.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g03.png)
![preview-canada-hockey-games-g04.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g04.png)
![preview-canada-hockey-games-g05.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g05.png)
![preview-canada-hockey-games-g06.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g06.png)
![preview-canada-hockey-games-g07.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g07.png)
![preview-canada-hockey-games-g08.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g08.png)
![preview-canada-hockey-games-g09.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g09.png)
![preview-canada-hockey-games-g10.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g10.png)
![preview-canada-hockey-games-g11.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g11.png)
![preview-canada-hockey-games-g12.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g12.png)
![preview-canada-hockey-games-g13.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g13.png)
![preview-canada-hockey-games-g14.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g14.png)
![preview-canada-hockey-games-g15.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g15.png)
![preview-canada-hockey-games-g16.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g16.png)
![preview-canada-hockey-games-g17.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g17.png)
![preview-canada-hockey-games-g18.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g18.png)
![preview-canada-hockey-games-g19.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g19.png)
![preview-canada-hockey-games-g20.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-g20.png)
![preview-canada-hockey-games-index.png](../../screenshots/canada-hockey-games/preview-canada-hockey-games-index.png)

## Review submission

Feature Description: A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: Canada Hockey Games — A Canadian ice rink from above: oval boards, blue lines and red line, face-off circles, two goals and a maple leaf at centre ice; the 20 games are glyphs on the ice — puck, stick, skate, helmet, trophy, Zamboni — the chosen one under a spotlight ring

Preview Media: [preview-canada-hockey-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/canada-hockey-games/preview-canada-hockey-games-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | Canada Hockey Games |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | GA62 |
| Status | Not yet device-verified |
