# Singapore Hawker Watch

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-singapore-hawker-watch
```

**AIX direct download** (latest v1.1.0): [singapore-hawker-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/singapore-hawker-watch.aix)

![Mechanism drawing: a row of hawker stalls under striped awnings, steam curling from each wok, the tallest steam over the dish with the most time left](../../screenshots/singapore-hawker-watch/proposal-steam-stalls.png)

> *Steam height is the time left.* WA48 · Singapore local scene × attention watch × directional head-turn. In v1.1.0 the interface is a hawker centre row: six stalls under striped awnings, a wok on every counter, and the steam curling up from each wok stands exactly as tall as the time left on that dish. No steam, no timer. When the steam is gone, the dish calls out.

## Why this exists — six dishes, two hands, both on the woks

Hawker cooking at home is a queue of hot pans. The prata is on, the oyster omelette is setting, the hokkien mee is absorbing stock, and both hands are busy — one on a spatula, one on a wok handle that is too hot to let go of. The phone timer answer means wiping a hand, unlocking a screen with a knuckle and setting six alarms you will later have to tell apart by sound alone, over the extractor fan.

This agent puts the six dishes in front of your eyes as six stalls. Look at a dish — turn your head left or right to move along the row — nod, and its timer starts. The steam over that wok is the countdown, readable at a glance without numbers. When time is up the dish speaks once; confirming after time writes the dish-out record. Nothing overcooks while you are looking the other way.

## Why glasses — against phone, watch and earbuds

- **Phone**: six timers behind a lock screen, set with greasy fingers, told apart by identical beeps.
- **Watch**: one small countdown at a time on a wrist that is holding a hot pan; the other five dishes are invisible.
- **Earbuds**: they can announce "hokkien mee ready", but they cannot show six dishes at once — the state of the whole row is a picture, not a sentence.
- **Glasses**: the whole stall row hangs in view while both hands stay on the woks; head-turn selects the dish, a nod starts it, steam height reads as time left. Attention is pointed, not tapped.

That is the philosophy of the piece: **watching is a direction.** The cook's gaze already travels along the row of pans; the interface simply makes that travelling gaze the selector, and the steam — the thing a cook actually reads — the clock. The exclusivity is equally plain: the presets are family timings, not measured doneness, and the agent never claims to know whether a dish is cooked.

## Features

While hawker dishes cook at home in Singapore, the cook with both hands busy on hot woks looks at one dish, nods to start its timer, and is told when it is ready — six dishes, none overcooked. Pick, start, watch the steam, hear the call, confirm the dish out: a loop that runs all evening.

## Scene

A Singapore family cooking hawker dishes keeps both hands busy with hot woks and watches six dishes by looking at one dish and nodding to start its timer, so nothing overcooks.

## Direction composition

- Attention (watch): the core — six dish timers watched at once, one spoken reminder per dish when its time is up, and a dish-out record only when confirmed after time.
- Directional: head-turn dish selection — looking left or right moves between the six dishes, returning to centre re-arms the switch, and a nod confirms.

## Glasses-only capability

Head-direction coordination plus nod-to-start while hands are busy: with both hands on hot woks the cook cannot take out a phone; looking at a dish selects it and a nod starts its timer. Wiring: pages/watch/index.ink `_startSensor` (AbsoluteOrientationSensor, yaw zones re-arm below 0.15 rad and switch past ±0.35 rad) plus `_onYaw` plus `onHeadGesture('nod')` into `primaryTap`. The watch page reads the stored selected dish on load. Sensor failure surfaces E7001; the drawn labels remain as a fallback, but timing itself never depends on the sensor. A phone version of this scene needs a free hand at exactly the moment both hands are on hot pans.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with a different visual composition — no box-and-list face:

| Page | Picture |
|---|---|
| pages/index | The stall row under hanging lamps; steam over each wok as tall as its preset, the picked stall lit |
| pages/watch | The same row at work; steam height is the live time left, READY over a finished dish |
| pages/record | A serving tray; one covered dish, still steaming, per dish-out record |

## Content set

6 hawker dishes with family timer presets (seconds): Roti Prata 240, Oyster Omelette 300, Hokkien Mee 420, Bak Chor Mee 360, Carrot Cake 300, Nasi Lemak 900. All six are real Singapore hawker dishes, verified by web search on 2026-11-27; none repeats a stall name from the visit guide `singapore-hawker-guide` (Chicken Rice, Laksa, Char Kway Teow, Hainanese Curry, Satay, Sugar Cane Juice) or from `singapore-laksa-watch` (Laksa).

## Cross-session storage

Storage key `singaporeHawkerWatchV1` (timers per dish, dish-out records, selected dish, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused label (start watching / next dish / start timer …) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels — swipe never executes |
| Head turn left / right | AbsoluteOrientationSensor yaw | Previous / next dish on the watch page (return to centre to change again) |
| Nod | onHeadGesture('nod') | Main confirm (open the watch page, start the timer) |
| Double tap | Backspace | Back one page |

The labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering anything, and execution belongs to the tap and the nod alone.

## Error codes

Failures show a bare code on the glasses and write the latest error into `lastError` in the stored data (code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Honest boundaries

- The seconds shown are family timer presets, not measured doneness: the agent reminds by time only and does not claim to measure whether a dish is cooked.
- Confirming before time only tells the time left; no record is written.
- Each dish reminds only once when its time is up; the out record is written only by confirming after time.
- Without a sensor, the drawn labels change the dish; timing itself does not depend on the sensor.
- The preview host has no head sensor: the watch page reports E7001 honestly (see the watch screenshot) and dish switching there runs on the labels. Device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704), scripted through pick → watch → start timer → records:

![preview-singapore-hawker-watch-index.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-index.png)
![preview-singapore-hawker-watch-index-s2.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-index-s2.png)
![preview-singapore-hawker-watch-watch.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-watch.png)
![preview-singapore-hawker-watch-watch-s2.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-watch-s2.png)
![preview-singapore-hawker-watch-record.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-record.png)

## Review Submission

### Feature Description

While hawker dishes cook at home in Singapore, the cook with both hands busy on hot woks looks at one dish, nods to start its timer, and is told when it is ready. Six real hawker dishes (Roti Prata, Oyster Omelette, Hokkien Mee, Bak Chor Mee, Carrot Cake, Nasi Lemak) stand as stalls under striped awnings; the steam over each wok is as tall as the time left. Head-turn selects, nod starts, one spoken reminder per dish, dish-out records only on confirmation after time. Presets are family timings, never a doneness claim.

### Opening Message

Hawker watch ready! Look at a dish, nod to start its timer, and watch the steam fall as time runs out.

### Preview Media

[preview-singapore-hawker-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-video.mp4)
![preview-singapore-hawker-watch-index.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-index.png)
![preview-singapore-hawker-watch-watch.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-watch.png)
![preview-singapore-hawker-watch-watch-s2.png](../../screenshots/singapore-hawker-watch/preview-singapore-hawker-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: drawn hawker-stall interface (three canvas pages: stall row with preset steam, live steam-height countdown, serving-tray records); mechanism drawing proposal-steam-stalls.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes move focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives shared in lib.js; labels drawn on canvas instead of buttons; README remade in narrative form
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release — six-dish hawker timer watch with head-turn selection, nod-to-start timers, spoken ready reminders, and dish-out records

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet device-verified |
