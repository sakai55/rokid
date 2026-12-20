# South Africa Braai Watch

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-south-africa-braai-watch
```

**AIX direct download** (latest v1.1.0): [south-africa-braai-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/south-africa-braai-watch.aix)

![Mechanism drawing: braai grill from above, round grate over glowing coals, the six cuts on the grate and the chosen one sizzling](../../screenshots/south-africa-braai-watch/proposal-south-africa-braai-watch-drawn.png)

> *The grill is the interface; the chosen cut sizzles.* WA37 · South Africa local scene x attention x directional. In v1.1.0 the screen is the braai itself, seen from above: a round grate over glowing coals, and the six items are the cuts lying on it - boerewors coil, sosatie skewer, lamb chops, chicken pieces, mielies, snoek. The chosen cut steams and sparks. On the watch page each running timer draws an arc around its cut and the coal glow and smoke stand for the time left; the record page is the served platter.

## Why this exists - both hands are already at the fire

A braai does not cook one thing at a time. The boerewors went on first, the sosaties later, the snoek needs watching, and the cook's hands are holding tongs and a grid, not a phone. What burns is never the item you are looking at; it is the one you forgot.

This agent turns looking into the control. Turn your head to the item, nod to start its timer, and be told when it is ready. Several items, none burnt, hands never leaving the fire.

## Why glasses - phone, watch, earbuds

- **Phone**: a timer app is precise, but it needs a clean hand, an unlock, and eyes down while the fire is in front of you.
- **Watch**: a wrist timer works for one item; six items with different seconds become six alarms to set with the other hand.
- **Earbuds**: they can announce "ready", but they cannot show which cut on the grate the announcement belongs to.
- **Glasses**: the grate is drawn in your line of sight, head direction picks the cut, a nod starts its timer. The direction you look is the selection itself.

Directionality here is the input, not decoration: left for the previous item, right for the next, back to centre to change again.

## Features

While the braai cooks, the cook with both hands busy looks at one braai item, nods to start its timer, and is told when it is ready - several items, none burnt. Pick an item, nod to start its timer, hear the ready reminder, confirm it off the braai and the record is kept across sessions.

## Scene

While the braai cooks, the cook with both hands busy looks at one braai item, nods to start its timer, and is told when it is ready.

## Direction composition

South Africa local scene x attention (multi-item timer watch) x directional (head-turn item selection). Three gates: scene (a cook on braai day with both hands busy at the fire); loop (pick an item, nod to start its timer, hear the ready reminder, log the item off); thickness (6 braai items with suggested seconds + multi-step flow + cross-session records). Attention carries the timing watch; directional carries the head-turn item selection.

## Glasses-only capability

Head-direction coordination + nod to start a timer while hands are busy: with both hands busy, the cook cannot take out a phone; looking at an item selects it and a nod starts its timer. Wiring: pages/watch/index.ink _startSensor (AbsoluteOrientationSensor, existence-guarded) + _onYaw (turn past +/-0.35 to change item, back to centre to re-arm) + onHeadGesture nod to primaryTap to start the timer. The watch page onLoad reads stored selected to set the initial item. Sensor read failure reports E7001; without a sensor the drawn labels still change the item. No declared permissions; speech is host-managed.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Grill from above: six cuts on the grate over coals, chosen cut sizzling, name and suggested seconds above |
| pages/watch | Same grill with a timer arc around each running cut; coal glow, smoke and a seconds ring show the chosen item's time left, READY when done |
| pages/record | Served platter: items confirmed off the braai, with steam |

## Content set

6 braai items with suggested seconds: Boerewors 900, Sosaties 720, Lamb Chops 600, Chicken Pieces 1500, Mielies 900, Snoek 600.

## Cross-session storage

Storage key `southAfricaBraaiWatchV1` (timers per item, off-the-fire records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Watch / Next / Start timer / Back / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open the watch page; start a timer; confirm off the braai) |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a simulator swipe only moves focus, a long press released does not execute twice, execution is tap and nod only. On the watch page, head turns also change the item.

## Error codes

On failure the glasses show only the bare code, and the latest failure is kept in storage `lastError` (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judgement note

The six cuts and their suggested seconds are specific to a South African braai; the multi-item watch loop does not duplicate a single-item kitchen timer.

## Honest boundaries

- This agent does not measure doneness; it only reminds by time. Seconds are a guide and vary with fire heat and item size.
- Tapping before time only tells the time left; no record is written.
- Each item reminds only once when its time is up; the off record is written only by confirming after time.
- Without a sensor, labels change the item; timing itself does not depend on the sensor.
- The remaining-time arc refreshes when the page recomputes (tap, nod, head turn); there is no per-second tick, and the preview host has no head sensor, so head-turn selection is not reachable in preview. Real-device verification is still to come.

## Preview screenshots

v1.1.0 local preview rendering (480x352 glasses canvas, 2x output 960x704):

![preview-south-africa-braai-watch-index.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-index.png)
![preview-south-africa-braai-watch-watch.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-watch.png)
![preview-south-africa-braai-watch-watch-s2.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-watch-s2.png)
![preview-south-africa-braai-watch-record.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-record.png)

## Review Submission

### Feature Description

South Africa Braai Watch: while the braai cooks, the cook with both hands busy looks at one of six cuts drawn on a grill from above - boerewors, sosaties, lamb chops, chicken pieces, mielies, snoek - nods to start its timer, and is told when it is ready. Coal glow, smoke and timer arcs show the time left; confirming an item off the braai keeps a cross-session record. Several items, none burnt.

### Opening Message

Braai time. Look at a cut, nod to start its timer, and I will tell you when it is ready.

### Preview Media

[preview-south-africa-braai-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-video.mp4)
![preview-south-africa-braai-watch-index.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-index.png)
![preview-south-africa-braai-watch-watch.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-watch.png)
![preview-south-africa-braai-watch-watch-s2.png](../../screenshots/south-africa-braai-watch/preview-south-africa-braai-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: drawn grill interface (three canvas pages: cuts on the grate, timer arcs with coal glow and smoke, served platter); mechanism drawing proposal-south-africa-braai-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so swipes only move focus and long presses do not execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives collected into lib.js; drawn labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six braai items with suggested seconds, head-turn selection, nod-started timers, ready reminders, off-the-braai records

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on device |
