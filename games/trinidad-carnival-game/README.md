# Trinidad Carnival Game

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-trinidad-carnival-game
```

**Latest AIX download (v1.1.0):** [trinidad-carnival-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/trinidad-carnival-game.aix)

![Mechanism drawing: a feathered mas headdress arcs over the street parade route, eight carnival events stand along the road as costume pieces — steelpan, guitar, whistle, limbo bar, masks, fighting sticks, panorama flag — and the chosen piece rises off the road](../../screenshots/trinidad-carnival-game/proposal-trinidad-carnival-game-drawn.png)

> *The band is the board, your head is the hand.* GA88 · Trinidad and Tobago local scene x game x directional (head-turn event picking). The v1.1.0 interface is drawn as the mas band itself: a feathered headdress arcs over the parade route and the eight carnival events stand along the road as costume pieces; the chosen piece rises, the target piece is ringed, and on the play page the plume sways with your head while ten round pips string under the headband.

## Why this exists — carnival is played with the whole body

At a Trinidad Carnival family gathering, nobody wants to pass a phone around a circle and tap through a quiz. The events themselves are physical — limbo under the bar, sticks crossed, pan sticks flying — and the fun is in calling them, matching them, and arguing about the score. A list on a screen kills that in one round.

This game keeps the band in front of your eyes and the phone out of the circle. The target event is called, you turn your head along the parade route to pick your event, and a nod competes. Ten rounds, a settled score, and a best that survives to the next gathering.

## Why glasses — phone, watch, earbuds

- **Phone**: one person holds it, everyone else watches a screen; the head-turn picking that makes it feel like carnival disappears.
- **Watch**: too small for the whole band, and picking eight events on a wrist is a chore, not a game.
- **Earbuds**: can call the target event but cannot show the route, the pieces, or where your pick stands.
- **Glasses**: the headdress and route sit in the sight line, turning your head moves along the band, and a nod is the compete button. Direction is the controller, which is the whole point of the piece.

Scores come only from real nods and taps; no score is invented, and the target sequence is fixed in code rather than claimed random.

## Features

At a Trinidad Carnival family gathering, the family plays 10 rounds by head turn alone — turn to pick a carnival event, nod to compete, settle with a score and keep the best across sessions.

## Scene

A Carnival family gathering, playing together on one pair of glasses.

## Direction composition

Trinidad and Tobago local scene x game x directional (head-turn event picking). Game carries the play loop (start, head-pick, nod to compete, 10 rounds, settle); directional carries the head-turn event picking.

## Glasses-only capability

Head-direction coordination plus a nod as the main confirm: turn the head to pick a carnival event, nod to compete, no phone in hand during play. Wiring: pages/play/index.ink `_startSensor` + `_onYaw` (AbsoluteOrientationSensor; re-centre to re-arm, left back one event / right next one, one step per turn, never spin) + `onHeadGesture('nod')` triggers `primaryTap` to compete. The drawn labels pick an event when the sensor is off, and scoring stays the same. A phone version would be a tapping quiz; here the picking motion is the carnival motion.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition — no selection boxes, no item rows:

| Page | Picture |
|---|---|
| pages/index | Feathered headdress over the parade route; eight events as costume pieces along the road, the chosen piece risen and ringed, best score in the title |
| pages/play | The plume sways and shifts with head zone (left / centre / right); target piece double-ringed with a marker, your piece risen, ten round pips under the headband, hits and misses in the title |
| pages/record | Costume rack under a mini headdress, one hanging piece per settled game with its score, best score in the title |

## Content set

8 real Trinidad Carnival events: Steelpan, Calypso, Soca, Limbo, J'ouvert, Masquerade, Stick Fighting, Panorama. The 10-round fixed target sequence [3, 0, 6, 1, 4, 7, 2, 5, 3, 0] is written in code.

## Cross-session storage

Storage key `trinidadCarnivalGameV1` (best score, settled records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; the head-orientation sensor needs no manifest permission.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused label (Start band / Next / Compete / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Head turn left / right | AbsoluteOrientationSensor yaw | Previous / next event on the play page, re-centre to change again, one step per turn |
| Nod | onHeadGesture('nod') | Main confirm (start the band; compete in a round) |
| Double tap | Backspace | Back one page |

Labels are drawn on the canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long-press release does not execute twice, execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code; the latest error is written to storage as `lastError` (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judgement note

The eight events are real Trinidad Carnival events and the target sequence is a fixed written sequence, stated as fixed rather than dressed up as randomness; the costume-piece drawing maps each event to its own piece (pan, guitar, whistle, limbo bar, paint mask, mas mask, sticks, flag) so the board reads as the band, not as a renamed list.

## Honest boundaries

- Scores come only from real nods and taps; no score is invented.
- One head turn changes only one event; re-centre before changing again, never spin.
- The target sequence is fixed in code, not claimed random.
- Without a sensor, the drawn labels pick an event; scoring stays the same. Sensor failure shows E7001.
- The preview host has no head-orientation sensor, so head-turn picking and plume sway cannot be exercised in preview screenshots; the drawn labels drive the same handlers. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704), scripted through the band, into play, competing rounds, and records:

![preview-trinidad-carnival-game-index.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-index.png)
![preview-trinidad-carnival-game-play.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-play.png)
![preview-trinidad-carnival-game-play-s2.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-play-s2.png)
![preview-trinidad-carnival-game-record.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-record.png)

## Review Submission

### Feature Description

A Trinidad Carnival mas band drawn across your glasses: a feathered headdress arcs over the parade route and eight real carnival events (steelpan, calypso, soca, limbo, J'ouvert, masquerade, stick fighting, panorama) stand along the road as costume pieces. Turn your head to pick your event, nod to compete against the called target, ten rounds to settle a score that keeps its best across sessions. One turn changes one event, re-centre to change again, and no score is ever invented.

### Opening Message

Carnival time! Match the target event, nod to compete, 10 rounds to settle the winner.

### Preview Media

[preview-trinidad-carnival-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-video.mp4)
![preview-trinidad-carnival-game-index.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-index.png)
![preview-trinidad-carnival-game-play.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-play.png)
![preview-trinidad-carnival-game-record.png](../../screenshots/trinidad-carnival-game/preview-trinidad-carnival-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: Drawn mas-band interface (three canvas pages: headdress and costume-piece route, plume-sway play with round pips, costume-rack records); mechanism drawing proposal-trinidad-carnival-game-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes only move focus and long-press releases do not execute twice
- Improvements: Every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; drawn labels replace buttons; README rewritten as a narrated proposal
- Fixes: None (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: First release; eight carnival events, head-turn picking, nod to compete, fixed 10-round sequence, best score and records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on a real device |
