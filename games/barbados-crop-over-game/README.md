# Barbados Crop Over Game

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-barbados-crop-over-game
```

**AIX direct download** (latest v1.1.0): [barbados-crop-over-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/barbados-crop-over-game.aix)

![Mechanism drawing: sugar-cane stalks frame a parade route of feathered costume headdresses, the chosen one flaring](../../screenshots/barbados-crop-over-game/proposal-barbados-crop-over-game-drawn.png)

> *The parade route is the interface, and the headdress you face lights up.* GA91 · Barbados local scene x game x directional. The v1.1.0 interface draws Crop Over itself: sugar-cane stalks frame the scene, the eight festival events are feathered costume headdresses strung along a parade route, and the chosen headdress flares. On the play page the chosen headdress grows large against the target, ringed by the ten rounds; on the record page the headdresses parade past as finished games pile up.

## Why this exists — hands full at the gathering

At a family gathering during Crop Over, hands hold plates, drinks and children, and the music does not stop for someone to unlock a phone and open a game. A party game that needs a free hand and a downward glance never gets played.

This agent is played with head movement alone. Turn left for the previous event, right for the next, nod to join in. Ten rounds settle the score, and the best score is kept for the next gathering. Hands stay where they are.

## Why glasses — phone, watch and earbuds compared

- **Phone**: the game itself is easy to build, but it needs a hand to take out, unlock and tap. At a gathering that hand is busy.
- **Watch**: a small screen worked by the other hand still takes both hands, and eight events shrink to a list.
- **Earbuds**: voice alone turns picking into reciting "next, next", and the feathered headdresses you are matching disappear.
- **Glasses**: the headdresses sit in your line of sight and head direction is the selector. The one you face flares; a nod joins in.

## Features

At a family gathering during Crop Over, family members use only head direction to pick a festival event and nod to join in, settling the score over 10 rounds and keeping the best across sessions.

## Scene

At a family gathering during Crop Over, family members use only head direction to pick a festival event and nod to join in, settling the score over 10 rounds.

## Direction composition

Barbados local scene x game x directional (head-turn event picking). Three gates: scene (a Crop Over family gathering, playing together on one pair of glasses); loop (start, head-pick an event, nod to join in, 10 rounds, settle with a score); thickness (8 real Crop Over events + fixed 10-round sequence + best records across sessions). Game carries the play loop; directional carries the head-turn event picking.

## Glasses-only capability

Head-direction coordination + nod as the main confirm: turn the head to pick a festival event, nod to join in, no phone in hand during play. Wiring: pages/play/index.ink _startSensor (AbsoluteOrientationSensor, existence guard) + _onYaw (re-centre to re-arm, left back one / right next one, one step per turn, never spin) + onHeadGesture nod triggers primaryTap to join in; drawn labels pick an event when the sensor is off.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Sugar-cane stalks frame a parade route; the eight events are feathered headdresses along it, the chosen one flaring |
| pages/play | The target headdress sits small in a ring at left; the chosen one is large inside the ten-round ring, with Left / Centre / Right head ticks above |
| pages/record | Headdresses parade along the route between cane stalks, each carrying its score banner |

## Content set

8 real Crop Over events: Kadooment Day parade, Foreday Morning, Calypso tent, Soca competition, Craft market, Food fair, Grand Kadooment costumes, Pic-O-De-Crop finals. 10-round fixed target sequence [5, 2, 7, 0, 4, 1, 6, 3, 5, 2] written in code.

## Cross-session storage

Storage key `barbadosCropOverGameV1` (best score, settled records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration. Camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Start / Next / Join in and so on) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels; swiping never executes |
| Nod | onHeadGesture('nod') | Main confirm (start on the index page, join in on the play page) |
| Double tap | Backspace | Back to the previous page |

Labels are drawn on canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judging

Scores come only from real nods and taps; no score is invented. A round is a hit only when the picked event matches the target event. The target sequence is fixed in code, not claimed random.

## Honest limits

- One head turn changes only one event; re-centre before changing again, never spin.
- Without a sensor, drawn labels pick an event; scoring stays the same. A sensor read failure leaves E7001.
- The preview host has no head sensor or nod, so head-turn picking cannot be reached in preview; label operation walks every page. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview rendering (480x352 glasses canvas, 2x output 960x704):

![preview-barbados-crop-over-game-index.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-index.png)
![preview-barbados-crop-over-game-play.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-play.png)
![preview-barbados-crop-over-game-play-s2.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-play-s2.png)
![preview-barbados-crop-over-game-record.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-record.png)

## Review Submission

### Feature Description

At a Crop Over family gathering, play with head movement alone. The eight real festival events (Kadooment Day parade, Foreday Morning, Calypso tent, Soca competition, Craft market, Food fair, Grand Kadooment costumes, Pic-O-De-Crop finals) are feathered headdresses along a parade route between sugar-cane stalks; the one you face flares. Turn to change event, re-centre to change again, nod to join in. Ten rounds settle the score; best and records persist.

### Opening Message

Crop Over time! Match the target event, nod to join in, 10 rounds to settle the winner.

### Preview Media

[preview-barbados-crop-over-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-video.mp4)
![preview-barbados-crop-over-game-index.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-index.png)
![preview-barbados-crop-over-game-play.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-play.png)
![preview-barbados-crop-over-game-play-s2.png](../../screenshots/barbados-crop-over-game/preview-barbados-crop-over-game-play-s2.png)

### Change Log

#### Build 1.1.0

- Features added: drawn Crop Over carnival interface (three canvas pages: headdresses along the parade route, chosen headdress vignette inside the ten-round ring, record parade with score banners); mechanism drawing proposal-barbados-crop-over-game-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and long presses never execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels instead of buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; 8 Crop Over events, head-turn picking with nod to join in over 10 rounds, best score and records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on a real device |
