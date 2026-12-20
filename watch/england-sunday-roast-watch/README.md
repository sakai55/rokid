# England Sunday Roast Watch

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-england-sunday-roast-watch
```

**AIX direct download** (latest v1.1.0): [england-sunday-roast-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/england-sunday-roast-watch.aix)

![Mechanism drawing: the oven in cross-section, three racks holding six roast trays, the chosen tray lit, a temperature arc and juice drops showing time left](../../screenshots/england-sunday-roast-watch/proposal-england-sunday-roast-watch-drawn.png)

> *The oven is the interface; the arc is the timer.* WA45 · England local scene × attention × directional. In v1.1.0 the screen is the oven itself in cross-section: three racks, six dishes as trays — beef joint, whole chicken, roast potatoes, Yorkshire puddings, carrots, cauliflower cheese — each drawn as its own food. The watch page pulls the chosen tray forward under a temperature arc; juice drops under the tray thin out as the time runs down.

## Why this exists — Sunday roast, both hands busy, six clocks running

A Sunday roast is six dishes that all want to finish at the same moment and none of them agree when that is. The beef needs an hour, the chicken longer, the Yorkshires twenty minutes at the end. The cook's hands are in oven gloves, holding hot trays, basting, carving. Every phone timer means putting something down, unlocking with greasy fingers, and reading a list of countdowns while something else overcooks.

This agent keeps the six dishes where they already are — in the oven, in front of your eyes. Look at a dish, nod, its timer starts. When its time is up you are told out loud, once. Confirm it out of the oven and it is recorded. Nothing is overcooked because a timer was buried in a phone.

## Why glasses — against phone, watch and earbuds

- **Phone**: six timers in an app still need a free hand, an unlock, and reading a list with hot trays waiting.
- **Watch**: raising a wrist covered in an oven glove shows one countdown; starting six timers is tapping through menus.
- **Earbuds**: can announce "ready", but cannot show which tray, how long is left, or let you pick a dish by looking at it.
- **Glasses**: the dishes are drawn on racks in your line of sight, head turns switch dish, a nod starts the timer, and the ready call arrives while both hands stay on the trays.

Direction is the mechanism, not decoration: turning your head left and right is how you move between dishes, read from the head-orientation sensor.

## Features

Six roast dishes with suggested seconds, each with its own timer. Pick a dish, nod to start, hear one ready reminder when its time is up, confirm it out of the oven to record it. Timers and records persist across sessions; several dishes can run at once.

## Scene

While the English Sunday roast cooks, the family with both hands busy with hot trays looks at one dish, nods to start its timer, and is told when it is ready.

## Direction composition

England local scene × attention (multi-dish timer watch) × directional (head-turn dish selection). Three gates: scene (an English family on Sunday roast day with both hands busy at the oven); loop (pick a dish, nod to start its timer, hear the ready reminder, log the dish out); thickness (6 roast dishes with suggested seconds + multi-step flow + cross-session records). Attention carries the timing watch; directional carries the head-turn dish selection.

## Glasses-only capability

Head-direction coordination + nod to start a timer while hands are busy: looking at a dish selects it and a nod starts its timer. Wiring, as built: pages/watch calls _startSensor (AbsoluteOrientationSensor, yaw thresholds ±0.35 with 0.15 re-centre) plus _onYaw to switch dish, and onHeadGesture('nod') runs primaryTap to start the timer or confirm the dish out; the watch page onLoad reads the stored selected dish. Sensor failure reports E7001 and the Next label still switches dish — timing itself never depends on the sensor. No declared permissions; speech is host-managed.

## Pages

Three canvas-drawn pages (480×352, monochrome green scale), each composed differently, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Oven cross-section: three racks, six trays drawn as their dishes, chosen tray lit with name and suggested time below |
| pages/watch | Chosen dish enlarged on its rack, temperature arc = fraction of time gone, steam above, juice drops thinning below, other dishes small at the sides |
| pages/record | Plates out of the oven on two racks, each plate carrying its dish, with the total count |

## Content set

6 roast dishes with suggested seconds (presets): Roast Beef 3600, Roast Chicken 4800, Roast Potatoes 2700, Yorkshire Pudding 1200, Carrots 1500, Cauliflower Cheese 1800.

## Cross-session persistence

Storage key `englandSundayRoastWatchV1` (timers per dish, out-of-the-oven records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused label (Watch / Next / Start / Back / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels; swiping never executes |
| Nod | onHeadGesture('nod') | Main confirm (open watch page; start timer; confirm dish out) |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long press does not execute twice on release, execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code; the latest error is written to `lastError` in storage (bare code, this slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judgement notes

Against the built-in capability: a generic timer counts one thing and lives on the phone; this is a six-dish oven watch organised by head direction with per-dish state, ready reminders and out-of-the-oven records — the scene, not the countdown, is the product. Suggested seconds are presets, stated as such, never presented as measured doneness.

## Honest boundaries

- This agent does not measure doneness; it only reminds by time. Seconds are presets and vary with oven heat and dish size.
- Tapping before time only tells the time left; no record is written.
- Each dish reminds only once when its time is up; the out record is written only by confirming after time.
- Without a sensor, labels change the dish; timing itself does not depend on the sensor. In the preview host there is no head sensor, so head-turn switching is unreachable there and the Next label stands in.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704), scripted through dish pick, watch and records:

![preview-england-sunday-roast-watch-index.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-index.png)
![preview-england-sunday-roast-watch-watch.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-watch.png)
![preview-england-sunday-roast-watch-watch-s2.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-watch-s2.png)
![preview-england-sunday-roast-watch-record.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-record.png)

## Review Submission

### Feature Description

England Sunday Roast Watch: while the roast cooks and both hands are busy with hot trays, look at one of six dishes drawn on the oven racks, nod to start its timer, and be told aloud when it is ready. A temperature arc and thinning juice drops show time left; confirming a dish out of the oven records it. Six dishes, none overcooked, timers and records kept across sessions.

### Opening Message

Sunday roast on! Look at a dish, nod to start its timer, and I will call it when it is ready.

### Preview Media

[preview-england-sunday-roast-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-video.mp4)
![preview-england-sunday-roast-watch-index.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-index.png)
![preview-england-sunday-roast-watch-watch.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-watch.png)
![preview-england-sunday-roast-watch-record.png](../../screenshots/england-sunday-roast-watch/preview-england-sunday-roast-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn oven cross-section interface (three canvas pages: six trays on three racks, enlarged dish with temperature arc and juice drops, plates-out records); mechanism drawing proposal-england-sunday-roast-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes only move focus and long presses never execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives collected into lib.js; labels drawn on canvas instead of buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six roast dishes with suggested seconds, nod-to-start timers, ready reminders, out-of-the-oven records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not device-verified |
