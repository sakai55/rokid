# NZ Hut Cook Watch

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-nz-hut-cook-watch
```

**Latest AIX download** (v1.1.0): [nz-hut-cook-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-hut-cook-watch.aix)

![Mechanism drawing: a tramping-hut interior with bunk beds, a timber wall, hanging billy pots and a wood stove; the six cookers are six pots along the stove top and the chosen pot steams](../../screenshots/nz-hut-cook-watch/proposal-nz-hut-cook-watch-drawn.png)

> *The hut is the interface, and the chosen pot steams.* WA07 · New Zealand local scene x attention x directional. In v1.1.0 the screens are drawn as the hut itself: bunk beds against a timber wall, billy pots hanging from a rail, and the six cookers standing as six pots on the wood stove. The watch page is three big stove-top pots whose steam height is the time remaining; the record page serves finished dishes as a row of steaming mugs on the hut table.

## Why this exists — dinner happens with both hands full

Hut cooking never happens with a free hand. One hand holds the billy, the other stirs, and the stove is hot, the bench is wet, and three pots are on at once. That is exactly when a phone timer wants a dry hand, an unlock, and a look down — the three things the cook does not have.

This agent reverses the order. Pick a cooker, look left, centre or right to choose one of three timer slots, and nod to start. When the minutes have passed it speaks, and Finish records the dish. The hands never leave the pots.

## Why glasses — against phone, watch and earbuds

- **Phone**: a timer app is precise, but it needs a hand, an unlock and a downward look over a hot stove.
- **Watch**: raising a wrist shows a countdown, but starting three timers still takes the other hand, and the slot you mean is a tap target, not a direction.
- **Earbuds**: they can announce that a timer is done, but they cannot show which of three pots on the stove it belongs to.
- **Glasses**: the three slots sit in the line of sight, head direction picks the slot, a nod starts it, and the spoken done alert arrives without a look at a phone. Taking a phone out with wet hands over a stove would miss the moment.

The directionality is the point: **left, centre and right are not menu items, they are where the pots are.**

## Function

A New Zealand tramping-hut cook with both hands busy looks at one cooker, nods to start its timer, hears a spoken alert when it is done, and records the finished dish. The Next slot label switches slots when no head sensor is present.

## Scene

A New Zealand tramping-hut cook with both hands busy looks at a cooker slot, nods to start its timer, hears when it is done, and records the finished dish.

## Direction mix

New Zealand local scene x attention x directional. The tramping-hut cooking scene is the core, the look-to-pick slot watch is the attention mechanism, and head direction switching slots is the directional mechanism.

## Glasses-exclusive capability

Hands-busy hut cooking: the cook looks at a slot and nods to start the timer while both hands hold pots, and the spoken done alert arrives without a look at a phone.

Wiring, as built: the watch page `_startSensor` reads `AbsoluteOrientationSensor` behind a `typeof` guard and maps head yaw to 3 slots (left / centre / right), `primaryTap` starts the timer for the index-selected cooker or finishes a done one, the done state speaks once per timer, and `finishTap` records the dish under `nzHutCookWatchV1`. No manifest permission is declared; the Next slot label switches slots when no sensor is present, and the timer itself never depends on the sensor.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition — no selection boxes, no item rows:

| Page | Picture |
|---|---|
| pages/index | Hut interior: bunk beds, timber wall, window and hanging billy pots; the 6 cookers are 6 pots along the wood-stove top, the chosen pot steams and is named above |
| pages/watch | Three big pots on the stove, one per timer slot; steam height and the arc around a pot are the remaining fraction, a done pot boils over under a DONE marker, a triangle of light marks the head-chosen slot |
| pages/record | Finished dishes served as a row of steaming mugs on the hut table, latest first, with the real total above |

## Content set

6 cooker and dish sets: Hut Stove - Soup Pot (30 min), Hut Stove - Rice Pot (25 min), Camp Burner - Kettle (5 min), Camp Burner - Pasta Pot (12 min), Fireplace Pot - Stew (40 min), Solar Cooker - Porridge (20 min). 3 timer slots. Finished dishes are counted by their real number.

## Cross-session persistence

Storage key `nzHutCookWatchV1`. It stores the selected cooker, the 3 slot timers (dish name, minutes, start time), the finished-dish records array, and `lastError`.

## Permissions

No permissions. TTS needs no manifest permission and neither camera nor location is used.

## Gesture map

| Temple touchpad gesture | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused drawn label (Watch / Start timer / Finish / Next / Record / Speak / Back) |
| Swipe up / swipe down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod (head steady) | onHeadGesture nod | Main confirm: go to the watch page on the index page, start or finish on the watch page |
| Double tap | Backspace | Back to the previous page |
| Look left / centre / right | AbsoluteOrientationSensor yaw | Pick timer slot 1 / 2 / 3 on the watch page |

The labels are drawn on the canvas, not buttons: a simulator swipe only moves focus, a long press does not execute twice on release, and execution is tap or nod only. The host `GlobalHook` prefix is ignored outright.

## Error codes

Failures always show the bare code on screen, and `lastError` keeps the code plus slug, version, and original text. This agent can show:

- `E7001` Head sensor unavailable
- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed

## Judgement notes

The whole content set is the 6 cooker and dish sets and the 3 timer slots above; nothing is padded to look bigger. A finished dish exists only when a real timer has run its minutes and Finish is pressed, and the record count is the real number of such dishes.

## Honest boundaries

- A timer is only done when its minutes have passed; Finish before that speaks the remaining time and records nothing.
- The done alert speaks once per timer; the record is written only by Finish on a done timer.
- Without a sensor the Next slot label switches slots; the timer itself never depends on the sensor.
- Remaining time and the done state refresh when the page recomputes — on head-sensor readings and on interactions. With no sensor present the page does not tick by itself, so a done alert waits for the next interaction or re-entry.
- The preview host has no head sensor and no nod: the watch page honestly shows the sensor-off state, and head-direction slot switching, nodding and a real minutes-long timer finishing are not reachable in preview. Real-device verification is still pending.

## Preview screenshots

![preview-nz-hut-cook-watch-index.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-index.png)
![preview-nz-hut-cook-watch-watch.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-watch.png)
![preview-nz-hut-cook-watch-watch-s2.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-watch-s2.png)
![preview-nz-hut-cook-watch-record.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-record.png)

## Review submission

### Feature Description

A New Zealand tramping-hut cook watch, drawn as the hut itself: bunk beds, a timber wall, hanging billy pots and a wood stove. Six cookers stand as pots on the stove top; pick one, look left, centre or right to choose one of three timer slots, nod to start, and hear a spoken alert when it is done. Steam height shows the time remaining, and finished dishes are served as mugs on the hut table and recorded across sessions.

### Opening Message

Pick a hut cooker, look at a slot, nod to start its timer, and let it tell you when dinner is done.

### Preview Media

[preview-nz-hut-cook-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-video.mp4)
![preview-nz-hut-cook-watch-index.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-index.png)
![preview-nz-hut-cook-watch-watch-s2.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-watch-s2.png)
![preview-nz-hut-cook-watch-record.png](../../screenshots/nz-hut-cook-watch/preview-nz-hut-cook-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn hut-interior interface (three canvas pages: six pots on the stove top, three slot pots with steam as remaining time, served mugs on the hut table); mechanism drawing proposal-nz-hut-cook-watch-drawn.png; keyup pairing ledger, so a simulator swipe only moves focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives collected into lib.js; drawn labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from 1.0.0)

#### Build 1.0.0

- Features added: 6 hut cooker and dish sets, 3-slot look-to-switch timer watch, spoken done alert, finished-dish records.

## Device test info

| Item | Value |
|---|---|
| Studio name | Not entered |
| Version / Build | 1.1.0 |
| App Category | Not entered |
| Intent Description | Not entered |
| Agent ID | Not entered |
| Status | Not device-verified |
