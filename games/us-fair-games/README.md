# County Fair Games

**Studio Import Address** (copy into the Global AIUI Studio Import Project input):

```
https://github.com/sakai55/rokid/tree/agent-us-fair-games
```

**Download the latest AIX** (v1.1.0): [us-fair-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/us-fair-games.aix)

![Mechanism drawing: a county fair ferris wheel whose twenty gondolas are the twenty games, the chosen gondola lit and swinging](../../screenshots/us-fair-games/proposal-us-fair-games-drawn.png)

> *The wheel is the menu; every gondola is a game.* GA51 · United States × Games × Directional. In v1.1.0 the hub is drawn as the fair's ferris wheel itself — rim bulbs, spokes, A-frame legs, string lights and midway tents — with twenty gondolas, one per game. The chosen gondola lights up and swings, and games already played ride filled. Each game page keeps a small wheel in the corner with its own gondola lit and draws that booth's scene (ring-toss pegs, duck pond, pie rhythm, fireworks) with the live round, head zone and score woven in.

## Why build it — fair time is waiting time

A county fair day is half waiting: for the next livestock show, for the pie contest results, for the line at the lemonade stand to move. Hands are full of fair food, tickets and children, and a phone game pulls everyone's eyes down into separate screens.

This agent turns the wait itself into the midway. Twenty fair games live on one pair of glasses, played by turning the head and nodding, out loud, together — the player aims at the real fair while the family calls the shots. Scores persist across the day, so the wheel fills up gondola by gondola.

## Why glasses — phone, watch, earbuds

- **Phone**: a fair-game app needs a free hand and eyes down; both are spoken for, and it walls the player off from the group.
- **Watch**: too small for twenty games' scenes, and wrist taps are no way to aim at a balloon on the right.
- **Earbuds**: can call out "balloon on the right" but cannot show the booth, the zone, or the score.
- **Glasses**: the booth is drawn on the sight axis, aiming is head direction itself, confirming is a nod. Direction is not read off a screen; it is where your face points.

## Features

A family at a US county fair plays 20 fair games on one pair of glasses while waiting. The hub wheel selects a game; each game page runs its own mechanism — count, direction aim, pick, rhythm, order, quiz, sack race, hay-bale lift, apple bobbing, fireworks sequence — and every finished game writes a record that persists across sessions.

## Scene

Family wait time at a US county fair: hands busy, eyes on the fair, twenty short games played by head direction and nod.

## Direction Composition

United States locality × Games × Directional. The locality is the county fair itself — ring toss, corn hole, livestock weight guessing, pie contest, lemonade math. Games carries the twenty playable mechanisms with win states and scores. Directional carries the input: head yaw left / center / right and nod confirm, so aiming happens in the same space as looking.

## Glasses-exclusive capability

Head-direction coordination as the core loop. Wiring, stated plainly: no manifest permissions (app.json permissions is empty); every game page starts an AbsoluteOrientationSensor guarded by a `typeof` check, maps yaw below -0.35 to left and above 0.35 to right, and enforces a recenter gate — after each confirm the head must return to center before the next step counts, so choices move one deliberate step at a time. A missing or erroring sensor reports bare code E7001 and keys take over, so the game stays playable. Nod (`onHeadGesture('nod')`) confirms; speech feedback uses the host speechSynthesis (failure E3005). A phone version would replace aiming with thumb taps and lose the mechanic; the exclusivity is in the posture, not the arithmetic.

## Pages

All 21 pages are canvas-drawn (480×352, monochrome green); no selection boxes, no item rows. Game pages keep the small wheel with their gondola lit, plus a head-zone gauge where direction matters.

| Page | Scene |
|---|---|
| pages/index | The big wheel: 20 gondolas, chosen one lit and swinging, played games filled, tents and string lights |
| pages/g01 Ring Toss | Booth pegs; tossed rings land on pegs up to the target of 6 |
| pages/g02 Balloon Pop | Three balloons left / center / right; the head zone lights one |
| pages/g03 Duck Pond Pick | Duck pond; three ducks, the chosen one rears up (hat duck wears the hat) |
| pages/g04 Pie Eating Rhythm | A sliced pie eaten step by step; eight rhythm stones below |
| pages/g05 Corn Hole Aim | Three angled boards with holes; the aimed board fills |
| pages/g06 Milk Bottle Knock | Bottle pyramid; knocked bottles topple sideways |
| pages/g07 Horseshoe Toss | Three stakes; the aimed stake wears the shoe |
| pages/g08 Face Painting Pick | Three painted faces — star, flower, stripes |
| pages/g09 Ferris Wheel Order | Four gondolas at their heights, tallest first |
| pages/g10 Livestock Weight Guess | Pig silhouettes at the pen fence; three weight stalls |
| pages/g11 Pie Contest Quiz | Lattice pie with a prize ribbon; three answer stalls |
| pages/g12 Lemonade Price Calc | Pitcher and glass; three price stalls |
| pages/g13 Sack Race Steps | Racetrack with 20 hop marks, sack racer and checkered flag |
| pages/g14 Bean Bag Aim | Three boards with bean bags at their feet |
| pages/g15 Fishing Pond Count | Pond of toy fish; caught fish light up, rod at the edge |
| pages/g16 Photo Booth Poses | Three photo frames with pose figures |
| pages/g17 Hay Bale Lift | Three stacks of bales filling set by set |
| pages/g18 Apple Bobbing Timing | Bobbing tub with apples; eight timing stones below |
| pages/g19 Fireworks Sequence | Four firework bursts in sequence order |
| pages/g20 Fair Food Quiz | Corn dog, cotton candy and pretzel; three answer stalls |

## Content set

20 games. Mechanisms interleaved: count 3, direction / aim 4, pick 3, rhythm 1, step count 1, lift count 1, timing 1, order 2, quiz / guess / calculation 4. Quiz pages hold 3 questions each (12 questions), pick pages 3 rounds each (9 rounds), direction pages 3–4 rounds each (14 rounds), the order page 4 cars, the sequence page 4 bursts, sack race 20 hops of 3 feet (60 feet total), hay bale lift 3 sets × 4 lifts. Every finished game writes one record; records are counted as actually stored.

## Cross-session persistence

Storage key `usFairGamesV1` (selected game, per-game records array `records`, `lastError`).

## Permissions

None. Head-orientation sensing and TTS need no manifest permission, and this agent never calls the camera, the microphone, or GPS. Direction here is head direction at the fair, not a GPS-anchored task, so no `GEOLOCATION` declaration is made.

## Gesture Map

| Temple touchpad gesture | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused label (open game / count / answer / lock pick) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels only; a swipe never executes |
| Head turn | AbsoluteOrientationSensor yaw | Aim left / center / right, recenter between steps |
| Nod (head steady) | `onHeadGesture('nod')` | Same as main confirm |
| Double tap | Backspace | Back (game pages); on the hub it speaks the hub name |

Labels are drawn on canvas, not buttons: a simulator swipe (keyup only) moves focus without firing, a long press released does not execute twice, and execution is tap or nod only. The Move label remains as the key fallback for head direction.

## Error Codes

On failure the glasses show the bare code and the latest error is written to `lastError` in stored data (code, this agent's slug, version, original text). Codes this agent can surface:

- `E5001` record save failed (storage write threw)
- `E5002` record read failed (storage read or parse threw)
- `E3005` speech failed (TTS speak threw)
- `E8001` page switch failed (navigateTo / navigateBack threw)
- `E7001` head sensor unavailable (AbsoluteOrientationSensor creation or start failed, guarded by `typeof`)

## Judgement notes

The heavy-hub claim rests on countable content: 20 games, 12 quiz questions, 9 pick rounds, 14 direction rounds, and per-game records that the hub reads back as best scores and lit gondolas. Mechanisms are interleaved so no two neighbouring gondolas play the same way, and state changes are never counted as pages.

## Honest Boundaries

- Scores come from the player's own head moves and choices. The agent never judges real-world skill automatically.
- The head sensor only assists: when it is missing, keys move the choice or zone instead, and the game stays playable. Sensor failure is reported as E7001, never hidden.
- Game contents (weights, prices, quiz facts) are built-in game data, not live fair information.
- The wheel is a drawing of progress, not a map of any real fairground; gondola order is the game list order.
- In preview there is no head sensor, so direction pages fall back to keys and E7001 may show; nod and sensor aiming are not reachable there. Device verification is still pending.

## Preview Screenshots

Re-shot in the v1.1.0 drawing (480×352 glasses canvas, 2× output).

![preview-us-fair-games-index.png](../../screenshots/us-fair-games/preview-us-fair-games-index.png)
![preview-us-fair-games-g01.png](../../screenshots/us-fair-games/preview-us-fair-games-g01.png)
![preview-us-fair-games-g02.png](../../screenshots/us-fair-games/preview-us-fair-games-g02.png)
![preview-us-fair-games-g03.png](../../screenshots/us-fair-games/preview-us-fair-games-g03.png)
![preview-us-fair-games-g04.png](../../screenshots/us-fair-games/preview-us-fair-games-g04.png)
![preview-us-fair-games-g05.png](../../screenshots/us-fair-games/preview-us-fair-games-g05.png)
![preview-us-fair-games-g06.png](../../screenshots/us-fair-games/preview-us-fair-games-g06.png)
![preview-us-fair-games-g07.png](../../screenshots/us-fair-games/preview-us-fair-games-g07.png)
![preview-us-fair-games-g08.png](../../screenshots/us-fair-games/preview-us-fair-games-g08.png)
![preview-us-fair-games-g09.png](../../screenshots/us-fair-games/preview-us-fair-games-g09.png)
![preview-us-fair-games-g10.png](../../screenshots/us-fair-games/preview-us-fair-games-g10.png)
![preview-us-fair-games-g11.png](../../screenshots/us-fair-games/preview-us-fair-games-g11.png)
![preview-us-fair-games-g12.png](../../screenshots/us-fair-games/preview-us-fair-games-g12.png)
![preview-us-fair-games-g13.png](../../screenshots/us-fair-games/preview-us-fair-games-g13.png)
![preview-us-fair-games-g14.png](../../screenshots/us-fair-games/preview-us-fair-games-g14.png)
![preview-us-fair-games-g15.png](../../screenshots/us-fair-games/preview-us-fair-games-g15.png)
![preview-us-fair-games-g16.png](../../screenshots/us-fair-games/preview-us-fair-games-g16.png)
![preview-us-fair-games-g17.png](../../screenshots/us-fair-games/preview-us-fair-games-g17.png)
![preview-us-fair-games-g18.png](../../screenshots/us-fair-games-g18.png)
![preview-us-fair-games-g19.png](../../screenshots/us-fair-games-g19.png)
![preview-us-fair-games-g20.png](../../screenshots/us-fair-games/preview-us-fair-games-g20.png)
![preview-us-fair-games-g01-s2.png](../../screenshots/us-fair-games/preview-us-fair-games-g01-s2.png)

## Review Submission

### Feature Description

County Fair Games: 20 county fair games in one glasses agent for family wait time at a US county fair, drawn as the fair's ferris wheel with a gondola per game. Ring toss, balloon pop, duck pond, pie eating, corn hole, horseshoes, face painting, Ferris wheel order, livestock guesses, pie quiz, lemonade math, sack race, bean bag aim, fishing, photo booth, hay bale lift, apple bobbing, fireworks sequence, and food quiz. Every game is played by head direction or nod, and scores persist across sessions.

### Opening Message

At the county fair with time to spare? Let's play all 20 fair games on your glasses — turn your head to aim, nod to play.

### Preview Media

[preview-us-fair-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/us-fair-games/preview-us-fair-games-video.mp4)
![preview-us-fair-games-index.png](../../screenshots/us-fair-games/preview-us-fair-games-index.png)
![preview-us-fair-games-g01.png](../../screenshots/us-fair-games/preview-us-fair-games-g01.png)
![preview-us-fair-games-g02.png](../../screenshots/us-fair-games/preview-us-fair-games-g02.png)

### Change Log

#### Build 1.1.0

- Features added: drawn ferris-wheel interface (21 canvas pages: wheel hub with lit gondolas, per-booth game scenes, head-zone gauge); mechanism drawing proposal-us-fair-games-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes move focus only and long-press release never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, sensor wiring, storage key, error codes and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: first release. A family at a US county fair plays 20 fair games on one pair of glasses by head direction.

## Device Test Information

| Item | Content |
|---|---|
| Studio name | Not filled in |
| Version / Build | 1.1.0 |
| App Category | Not filled in |
| Intent Description | Not filled in |
| Agent ID | Not filled in |
| Status | Not verified on device |
