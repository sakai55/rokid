# USA Thanksgiving Games

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-usa-thanksgiving-games
```

AIX direct download（v1.1.0）：[usa-thanksgiving-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/usa-thanksgiving-games.aix)

![Drawn interface](../../screenshots/usa-thanksgiving-games/proposal-usa-thanksgiving-games-drawn.png)

A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing. GA80, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Turkey Count, Parade Direction, Thanksgiving Quiz, Pumpkin Pie Steps, Cranberry Math, Cornucopia Count, Football Direction, Harvest Quiz, Stuffing Steps, Turkey Math, Acorn Count, Macy Direction, Pilgrim Quiz, Gravy Steps, Pumpkin Math, Leaf Count, Turkey Direction, Autumn Quiz, Pie Steps, Thanksgiving Record

## Scenario

A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing

## Direction design

A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing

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
| index | A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing |

## Content set

Turkey Count, Parade Direction, Thanksgiving Quiz, Pumpkin Pie Steps, Cranberry Math, Cornucopia Count, Football Direction, Harvest Quiz, Stuffing Steps, Turkey Math, Acorn Count, Macy Direction, Pilgrim Quiz, Gravy Steps, Pumpkin Math, Leaf Count, Turkey Direction, Autumn Quiz, Pie Steps, Thanksgiving Record

## Persistence

`usaThanksgivingGamesV1`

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

![preview-usa-thanksgiving-games-g01-s2.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g01-s2.png)
![preview-usa-thanksgiving-games-g01.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g01.png)
![preview-usa-thanksgiving-games-g02.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g02.png)
![preview-usa-thanksgiving-games-g03.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g03.png)
![preview-usa-thanksgiving-games-g04.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g04.png)
![preview-usa-thanksgiving-games-g05.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g05.png)
![preview-usa-thanksgiving-games-g06.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g06.png)
![preview-usa-thanksgiving-games-g07.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g07.png)
![preview-usa-thanksgiving-games-g08.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g08.png)
![preview-usa-thanksgiving-games-g09.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g09.png)
![preview-usa-thanksgiving-games-g10.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g10.png)
![preview-usa-thanksgiving-games-g11.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g11.png)
![preview-usa-thanksgiving-games-g12.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g12.png)
![preview-usa-thanksgiving-games-g13.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g13.png)
![preview-usa-thanksgiving-games-g14.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g14.png)
![preview-usa-thanksgiving-games-g15.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g15.png)
![preview-usa-thanksgiving-games-g16.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g16.png)
![preview-usa-thanksgiving-games-g17.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g17.png)
![preview-usa-thanksgiving-games-g18.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g18.png)
![preview-usa-thanksgiving-games-g19.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g19.png)
![preview-usa-thanksgiving-games-g20.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-g20.png)
![preview-usa-thanksgiving-games-index.png](../../screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-index.png)

## Review submission

Feature Description: A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: USA Thanksgiving Games — A long Thanksgiving table seen from above: roast turkey in the middle, pies, pumpkins, cornucopia and parade balloons beyond; the 20 games sit at the place settings around the table, the chosen one glowing

Preview Media: [preview-usa-thanksgiving-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/usa-thanksgiving-games/preview-usa-thanksgiving-games-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | USA Thanksgiving Games |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | GA80 |
| Status | Not yet device-verified |
