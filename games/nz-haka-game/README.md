# NZ Haka Game

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-nz-haka-game
```

**AIX direct download** (latest v1.1.0): [nz-haka-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-haka-game.aix)

![Mechanism drawing: the haka formation from above, a semicircle of performers around the leader, four symbol places -- foot stamp, tongue, wide eyes, chest slap](../../screenshots/nz-haka-game/proposal-haka-arc.png)

> *The semicircle is the stage.* GA94 · New Zealand local scene x game x directional. In v1.1.0 the interface is drawn as the formation itself: performers stand in a semicircle seen from above, the eight elements land on four symbol places -- foot stamp, tongue, wide eyes, chest slap, two elements to a place -- and the round stones run along the ground line.

## Why this exists -- a family gathering, one pair of glasses

At a New Zealand family gathering the haka is the moment everyone stands up. The names come fast -- pukana, whetero, wiri -- and the kids who cannot tell one element from the next drift to the edge of the semicircle. Put the game on one pair of glasses and pass it around: turn your head to pick an element, nod to perform it, match the target over 10 rounds. The names stick because your head has been to each symbol place.

The eight elements are real, each term checked against public references: Pukana wide eyes, Whetero tongue out, Wiri trembling hands, Waewae takahia foot stamp, Kaea leader call, Reo chant words, Peruperu high jump, Tutu ngarahu side jump.

## Why glasses -- against phone, watch and earbuds

- **Phone**: picking an element means looking down and tapping a list; the stance, the chin, the whole posture of the haka is gone.
- **Watch**: the screen cannot hold the formation, and picking means tapping small text with the other hand.
- **Earbuds**: they can call the element names, but there is no stage to see, no symbol place to turn toward.
- **Glasses**: the head is the controller -- turn to the symbol place, nod to perform -- and the semicircle hangs in front of your eyes where the real formation would stand. Directionality here is the body itself: where your head points is the element you pick.

## Features

10 rounds of haka element matching: turn the head to pick an element, nod to perform it, hits score, the best settles across sessions.

## Scene

A New Zealand family gathering, players passing one pair of glasses around a haka game.

## Direction composition

New Zealand local scene x game x directional (head-turn element picking). Game carries the 10-round loop (start, hit or miss, settle with a score); directional carries the head-turn picking (left back one, right next one, re-centre to change again).

## Glasses-only capability

Head-direction coordination plus nod as the main confirm: turn the head to pick an element, nod to perform it, no phone in hand during play. Wiring: pages/play/index.ink _startSensor plus _onYaw (re-centre to re-arm, left back one / right next one, one step per turn, never spin) plus onHeadGesture nod triggers primaryTap to perform; labels pick an element when the sensor is off. Sensor failure shows E7001. On a phone the same picking needs a downward gaze and a free hand; the exclusivity is in the head as controller.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with a different composition -- no box-and-list face:

| Page | Picture |
|---|---|
| pages/index | Formation from above: semicircle of performers, four symbol places, the picked element lit |
| pages/play | The same semicircle, target symbol ringed, round stones along the ground line, hits and misses at the side |
| pages/record | The semicircle with finished-game lights inside the arc |

## Content set

8 real haka elements, each term web-verified on 2026-11-23 (newzealand.com, Wikipedia Haka, kapa haka references): Pukana wide eyes, Whetero tongue out, Wiri trembling hands, Waewae takahia foot stamp, Kaea leader call, Reo chant words, Peruperu high jump, Tutu ngarahu side jump. 10-round fixed target sequence [3, 6, 1, 7, 0, 4, 2, 5, 3, 6] written in code.

## Cross-session storage

Storage key `nzHakaGameV1` (best score, settled records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused label (start haka / perform / next) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels -- swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (perform on the play page) |
| Double tap | Backspace | Back one page |

The labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering anything, a long press never executes twice, and execution belongs to the tap and the nod alone. Head-turn picking is a separate channel and does not fight the swipe focus.

## Error codes

Failures show a bare code on the glasses and write the latest error into `lastError` in the stored data (code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Honest boundaries

- Scores come only from real nods and taps; no score is invented.
- One head turn changes only one element; re-centre before changing again, never spin.
- The target sequence is fixed in code, not claimed random.
- Without a sensor, labels pick an element; scoring stays the same. The preview has no sensor and honestly shows E7001.
- Performance judgement is demo judgement only, not physical recognition of the player's body.
- Haka elements are presented as a learning game only, with respect for Maori culture; this is not a claim of authentic haka teaching.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704), scripted through pick, play, one performed round, records:

![preview-nz-haka-game-index.png](../../screenshots/nz-haka-game/preview-nz-haka-game-index.png)
![preview-nz-haka-game-index-s2.png](../../screenshots/nz-haka-game/preview-nz-haka-game-index-s2.png)
![preview-nz-haka-game-play.png](../../screenshots/nz-haka-game/preview-nz-haka-game-play.png)
![preview-nz-haka-game-play-s2.png](../../screenshots/nz-haka-game/preview-nz-haka-game-play-s2.png)
![preview-nz-haka-game-record.png](../../screenshots/nz-haka-game/preview-nz-haka-game-record.png)

## Review Submission

### Feature Description

A family haka game on one pair of glasses: the formation is drawn from above as a semicircle, and eight real elements (Pukana, Whetero, Wiri, Waewae takahia, Kaea, Reo, Peruperu, Tutu ngarahu) land on four symbol places -- foot stamp, tongue, wide eyes, chest slap. Turn your head to pick an element, nod to perform it, match the target over 10 rounds and settle the best score across sessions. Swipe moves focus, tap or nod confirms.

### Opening Message

Haka time! Turn to the target element, nod to perform it, 10 rounds to settle the winner.

### Preview Media

[preview-nz-haka-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-haka-game/preview-nz-haka-game-video.mp4)
![preview-nz-haka-game-index.png](../../screenshots/nz-haka-game/preview-nz-haka-game-index.png)
![preview-nz-haka-game-play.png](../../screenshots/nz-haka-game/preview-nz-haka-game-play.png)
![preview-nz-haka-game-record.png](../../screenshots/nz-haka-game/preview-nz-haka-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn formation interface (three canvas pages: semicircle pick, symbol-place play, arc-light records); mechanism drawing proposal-haka-arc.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes move focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives shared in lib.js; labels drawn on canvas instead of buttons; README remade in narrative form
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; eight haka elements, 10-round fixed sequence, head-turn picking, nod to perform, best score across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet device-verified |
