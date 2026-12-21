# Irish Dance Steps

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-ireland-dance-step
```

**AIX direct download** (latest v1.1.0): [ireland-dance-step.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ireland-dance-step.aix)

![Mechanism drawing: a ceilidh dance floor from above, wooden boards with four step footprints in a cross, the chosen footprint lit, a fiddle in the corner](../../screenshots/ireland-dance-step/proposal-ireland-dance-step-drawn.png)

> *The dance floor is the interface.* GA53 · Ireland local scene × game × directional. In v1.1.0 the screen is the ceilidh floor from above: worn wooden boards, four step footprints in a cross with toe and heel marks, the chosen footprint lit, and a fiddle resting in the corner. In play, the target footprint is ringed against your chosen one under a round arc of ten notes; the record page trails the danced footprints across the boards, one pair per settled game.

## Why this exists — hands belong to the dance

In a ceilidh set your hands are spoken for: held by partners, swinging, clapping. A step game that asks for a touchscreen has already left the dance. What is free is the head — it turns with the music, and a nod lands on the beat.

So the steps live on the floor in front of your eyes. Turn your head to pick a step, nod to dance it. Ten rounds, each naming one target step, then the score settles and the best is kept. The game runs while you stay in formation.

## Why glasses — against phone, watch, and earbuds

- **Phone**: a step picker on a screen needs hands and eyes down at exactly the moment of dancing.
- **Watch**: a wrist tap breaks the hold and still cannot show the floor pattern.
- **Earbuds**: they can call the step, but the footprint pattern — where the step goes — is a picture, not a sentence.
- **Glasses**: the footprints are drawn where your feet would read them, the head turn that picks is part of the dance, and the nod that dances it lands like a beat. Direction is the controller because the display rides on the direction itself.

## Features

An Irish ceilidh dance-step game. Turn your head to pick one of four steps, nod to dance it, and settle the score after 10 rounds. Your best score is kept across sessions, and the drawn labels change the step when no head sensor is present.

## Scene

An Irish ceilidh dancer in formation picks steps by head direction and dances them with a nod, hands never leaving the set.

## Direction composition

Ireland local scene × game × directional. The Irish ceilidh scene is the core, the head-direction step pick is the directional mechanism, and the 10-round settle is the game mechanism.

## Glasses-only capability

Head-direction play with no hands needed: the dancer's head turn picks the step and a nod dances it, so the game runs while the dancer is in ceilidh formation. A phone game would need hands and eyes down at the moment of dancing. Wiring: the play page's _startSensor reads AbsoluteOrientationSensor behind a typeof guard; turns past the 0.35 yaw threshold change the step only after re-centring; danceTap settles after 10 rounds and persists the best score under `irelandDanceStepV1`. The drawn labels change the step when no sensor is present, and a missing sensor reports E7001.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with its own composition and no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Dance floor from above: four footprints in a cross, the chosen one lit, fiddle in the corner, best score on the boards |
| pages/play | The same floor in play: target footprint ringed, your footprint lit, ten round notes and a round arc, hits counted |
| pages/record | A winding trail of danced footprint pairs across the boards, one per settled game with its score |

## Content set

4 steps: Sidestep Left, Sidestep Right, Forward Step, Turn Step. 10 rounds per game with the fixed target order Left, Right, Forward, Turn, Left, Forward, Right, Turn, Forward, Left. Settled games are counted by their real number.

## Cross-session persistence

Storage key `irelandDanceStepV1`. It stores the selected step, the best score out of 10, the settled-game records array, and lastError.

## Permissions

No permissions. Speech needs no manifest permission, and neither camera nor location is used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single-finger tap | Enter | Run the focused label (play / dance / change step, etc.) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Head turn left / right | AbsoluteOrientationSensor yaw | Change the picked step (after re-centring) |
| Nod | onHeadGesture('nod') | Main confirm: start play on the index page, dance the step in play |
| Double tap | Backspace | Back one page |

Labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E7001` Head sensor unavailable
- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed

## Judgement note

The ceilidh scene is not a reskin: the four steps are the content, head direction is the pick, and the nod is the dance, so removing the glasses removes the game. The fixed 10-round target order keeps every settled score comparable.

## Honest boundaries

- Head turns past the 0.35 yaw threshold change the step only after re-centring; without a sensor the drawn labels change the step, and the page says the sensor is off.
- A miss is counted as a miss, and the game settles only after 10 rounds.
- The best score is the real best of settled games, never a claimed score.
- The footprints are a step pattern diagram, not a measurement of your actual feet; nothing tracks foot position.
- In preview without a head sensor, step picking falls back to the labels; the head-turn state is not faked. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview rendering (480×352 glasses canvas, 2× output 960×704):

![preview-ireland-dance-step-index.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-index.png)
![preview-ireland-dance-step-play.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-play.png)
![preview-ireland-dance-step-play-s2.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-play-s2.png)
![preview-ireland-dance-step-record.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-record.png)

## Review Submission

### Feature Description

An Irish ceilidh dance-step game drawn as the dance floor itself: wooden boards from above, four step footprints in a cross, a fiddle in the corner. Turn your head to pick a step and nod to dance it; each of the 10 rounds names one target step, ringed against yours, and the score settles after round 10 with the best kept across sessions. Drawn labels change the step when no head sensor is present, and sensor failure shows a bare error code.

### Opening Message

Pick a step with your head, nod to dance it, and see how many of the 10 rounds you hit.

### Preview Media

[preview-ireland-dance-step-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ireland-dance-step/preview-ireland-dance-step-video.mp4)
![preview-ireland-dance-step-index.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-index.png)
![preview-ireland-dance-step-play-s2.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-play-s2.png)
![preview-ireland-dance-step-record.png](../../screenshots/ireland-dance-step/preview-ireland-dance-step-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn dance-floor interface (three canvas pages: footprint cross, target-versus-yours play with round arc, danced footprint trail); mechanism drawing; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and long presses do not execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; canvas labels replace buttons; README rewritten as explanatory narrative
- Fixes: none (mechanism, content set, API wiring, storage key, error codes, and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: first release; 4 ceilidh steps, 10-round games with head-direction picking and the re-centre rule, settled-game records, best score kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on a real device |
