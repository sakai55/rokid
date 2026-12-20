# Ireland Games Shuu

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-ireland-games-shuu
```

**AIX direct download** (latest v1.1.0): [ireland-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ireland-games-shuu.aix)

![Drawn mechanism: a woven Celtic knot ring whose 20 knots are the 20 games, the chosen knot swollen and glowing, a harp at the centre and a beam of light running to the knot](../../screenshots/ireland-games-shuu/proposal-ireland-games-shuu-drawn.png)

> *The knot ring is the hub; every game is a knot in the weave.* GA92 · Ireland local scene × game × directional (head-turn direction games) × attention (best-score keeping). In v1.1.0 the interface is drawn as a Celtic knot ring: the 20 games are the 20 knots where the woven band crosses itself, the chosen knot swells and glows, and a knot with a kept best carries a lit core. Each game page draws its own totem in line work — a hurley, the Cliffs of Moher, an Aran sweater, a stew pot, a harp — with the progress woven around it, and the record page shows how many of the 20 knots are lit.

## Why this exists — one pair of glasses, the whole family

At an Irish family gathering the games come out when hands are full of tea and plates and nobody wants to pass a phone around the table. This hub puts 20 Irish games on one pair of glasses: pick a knot on the ring, play by nodding and turning your head, settle the score, and the best is kept for the next gathering. Hurling and camogie counting, Gaelic football direction, the Cliffs of Moher, Aran sweaters, Irish stew, the Blarney Stone, bodhran and harp steps — the content is the gathering itself, not a generic quiz deck with Irish nouns pasted on.

## Why glasses — phone, watch, earbuds

- **Phone**: passing one phone around a table breaks the game; the player holding it is looking down, not at the family.
- **Watch**: a wrist screen is too small for a room to follow, and tapping it takes the other hand.
- **Earbuds**: they can read a question aloud, but the score, the target and the standing stones need to be seen.
- **Glasses**: the knot ring sits in the line of sight, a nod counts, a head turn picks a direction, and the wearer stays in the conversation. Direction games are played with the head itself — that is the point of the piece.

## Features

20 Irish games in one hub for a family gathering: counting, quiz, direction, steps and arithmetic games settled by head movement alone, with the best per game and every settled record kept across sessions.

## Scene

At an Irish family gathering, the whole family plays 20 Irish games on one pair of glasses, settling the score by head movement alone.

## Direction composition

Ireland local scene × game × directional (head-turn direction games) × attention (best-score keeping). Three gates: scene (an Irish family gathering, playing together on one pair of glasses); loop (pick a game from the hub, play by head turn and nod, settle with a score, keep the best across sessions); thickness (20 Irish games with different mechanisms + multi-step flows + cross-session best records). Game carries the play loop; directional carries the head-turn direction games.

## Glasses-only capability

Head-direction coordination + nod as the main confirm: direction games are picked by turning the head, a nod plays, no phone in hand during play. Wiring: every game page onHeadGesture nod triggers primaryTap, direction pages g02/g07/g12/g17 _startSensor + _onYaw with yaw ±0.35 and re-centre to re-arm; the hit check uses ZONES.indexOf(target). Sensor failure shows the bare code E7001, and without a sensor the Next label cycles the zone so scoring stays the same.

## Pages

21 pages, all canvas-drawn (480×352, monochrome green), each composed differently, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | The woven knot ring: 20 knots, the chosen one swollen and glowing, harp at the centre, best and settled count inside the ring |
| pages/g01 | Hurling Count — hurley and sliotar inside a progress arc, 15 small knots filling as you count |
| pages/g02 | Gaelic Football Direction — three goal mouths, a flag over the target, you standing in your zone |
| pages/g03 | Cliffs of Moher Quiz — cliff strata and watch tower, three standing stones carry the options |
| pages/g04 | Celtic Knot Steps — triquetra, five stepping stones along a woven path |
| pages/g05 | Clover Math — three-leaf clover, the sum over three standing stones |
| pages/g06 | Camogie Count — hurley with a ribbon bow, 15 knots to fill |
| pages/g07 | Tin Whistle Direction — whistle with six holes, three goal mouths |
| pages/g08 | Aran Sweater Quiz — cable-knit sweater, three standing stones |
| pages/g09 | Irish Dancing Steps — dance shoes with crossed laces, five stepping stones |
| pages/g10 | Claddagh Math — heart, crown and hands, the sum over three standing stones |
| pages/g11 | Claddagh Count — the Claddagh ring itself, 3 knots to fill |
| pages/g12 | Uilleann Pipes Direction — bag, chanter and drones, three goal mouths |
| pages/g13 | Irish Stew Quiz — steaming stew pot, three standing stones |
| pages/g14 | Bodhran Steps — drum skin and tipper, five stepping stones |
| pages/g15 | Blarney Math — castle keep with the lit stone, the sum over three standing stones |
| pages/g16 | Blarney Count — castle with a flag, 7 knots to fill |
| pages/g17 | Newgrange Direction — mound, spiral stone and light shaft, three goal mouths |
| pages/g18 | Blarney Stone Quiz — the stone set in the castle wall, three standing stones |
| pages/g19 | Harp Steps — the harp and its strings, five stepping stones |
| pages/g20 | Ireland Record — the knot ring with lit knots counted, the latest settled records beside it |

## Content set

20 tools: 19 games (counting 4, quiz 4, direction 4, steps 4, arithmetic 3) + 1 record tool. Counting targets 15/15/3/7, direction games 6 rounds each, steps games 5 steps each, arithmetic 3+4, 2+5, 9-4. Quiz answers are true Irish facts, web-verified 2026-11-22: Cliffs of Moher in County Clare, Aran sweaters from the Aran Islands, traditional Irish stew made with lamb, kissing the Blarney Stone gives the gift of eloquence.

## Cross-session persistence

Storage key `irelandGamesShuuV1` (picked game, best per game, settled records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Open / Count / Next / Back / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm: open the game, count, answer, advance a step |
| Head turn | AbsoluteOrientationSensor yaw | Direction games: turn left / centre / right to pick the zone |
| Double tap | Backspace | Back one page |

The labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without executing, a long press does not execute twice on release, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code; the latest error is written to storage as `lastError` (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## How it sits beside the other hubs

The 20 game names were checked one by one against all existing hub titles, zero overlap; the Irish content set (hurling, camogie, Claddagh, bodhran, uilleann pipes, Newgrange) is this hub's own, not a reskin of another country's games.

## Honest boundaries

- Scores come only from real nods and taps; no score is invented.
- Without a sensor, direction games use the Next label to pick a zone and scoring stays the same; sensor failure shows E7001.
- The preview host has no orientation sensor and cannot nod: head-turn and nod states are unreachable in preview screenshots, which drive the same handlers through the drawn labels. Not yet verified on a real device.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704):

![preview-ireland-games-shuu-index.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-index.png)
![preview-ireland-games-shuu-g01.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g01.png)
![preview-ireland-games-shuu-g02.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g02.png)
![preview-ireland-games-shuu-g03.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g03.png)
![preview-ireland-games-shuu-g04.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g04.png)
![preview-ireland-games-shuu-g05.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g05.png)
![preview-ireland-games-shuu-g06.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g06.png)
![preview-ireland-games-shuu-g07.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g07.png)
![preview-ireland-games-shuu-g08.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g08.png)
![preview-ireland-games-shuu-g09.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g09.png)
![preview-ireland-games-shuu-g10.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g10.png)
![preview-ireland-games-shuu-g11.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g11.png)
![preview-ireland-games-shuu-g12.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g12.png)
![preview-ireland-games-shuu-g13.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g13.png)
![preview-ireland-games-shuu-g14.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g14.png)
![preview-ireland-games-shuu-g15.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g15.png)
![preview-ireland-games-shuu-g16.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g16.png)
![preview-ireland-games-shuu-g17.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g17.png)
![preview-ireland-games-shuu-g18.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g18.png)
![preview-ireland-games-shuu-g19.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g19.png)
![preview-ireland-games-shuu-g20.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g20.png)
![preview-ireland-games-shuu-g01-s2.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g01-s2.png)

## Review Submission

### Feature Description

20 Irish games on one pair of glasses for a family gathering, drawn as a woven Celtic knot ring whose 20 knots are the games. Counting, quiz, head-turn direction, steps and arithmetic — hurling, camogie, the Cliffs of Moher, Aran sweaters, Irish stew, the Blarney Stone, bodhran and harp — played by nod and head turn alone, each page drawing its own totem. Swipe moves focus, tap or nod plays, and the best per game is kept across sessions.

### Opening Message

Irish games are here — pick a knot on the ring, nod to play, and I will keep your score.

### Preview Media

[preview-ireland-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ireland-games-shuu/preview-ireland-games-shuu-video.mp4)
![preview-ireland-games-shuu-index.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-index.png)
![preview-ireland-games-shuu-g01.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g01.png)
![preview-ireland-games-shuu-g02.png](../../screenshots/ireland-games-shuu/preview-ireland-games-shuu-g02.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Celtic-knot interface (21 canvas pages: knot-ring hub, per-game totems, standing-stone quizzes, stepping-stone steps, goal-mouth direction games, lit-knot record ring); mechanism drawing proposal-ireland-games-shuu-drawn.png; 15-second preview video re-recorded; keyup pairing ledger — Simulator swipe moves focus only, long press does not execute twice, GlobalHook ignored
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; 20 Irish games, nod and head-turn play, best per game and settled records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on a real device |
