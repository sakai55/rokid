# UK Roast Watch

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-uk-roast-watch
```

**AIX direct download** (latest v1.1.0): [uk-roast-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/uk-roast-watch.aix)

![Mechanism drawing: a carving board from above, the roast joint in the middle with the carving knife across it, six portions around the board, gravy boat in the corner](../../screenshots/uk-roast-watch/proposal-uk-roast-watch-drawn.png)

> *The board is the interface.* WA15 · United Kingdom local scene x attention x directional. The v1.1.0 screen is the Sunday roast carving board itself: the joint sits in the middle with the carving knife across it, roast potatoes and Yorkshire pudding rings beside it, a gravy boat in the corner, and the six roasts are the portions around the board. The watch page becomes the oven-door window, its glow rising as the remaining time falls; the record page lines up the served plates.

## Why build it — six trays, two hands, one oven

A British Sunday roast is several trays on different clocks: beef for an hour, potatoes for half of that, vegetables for twenty minutes. The cook's hands are on the joint, the knife, the gravy — exactly when a tray needs checking. Taking out a phone means putting something down and looking away from the oven.

This agent reverses the order. Look at a tray to select it, nod to start its timer, and be told by voice when it is ready. Confirming after the time writes the roast-out record; tapping before time only tells you what is left. Select, start, be told, take out, record — a loop that runs the whole roast.

## Why glasses — against phone, watch and earbuds

- **Phone**: timers are precise, but they cost a free hand and a look down, the two things a cook mid-carve does not have.
- **Watch**: it can show a countdown, but it does not know which tray you are looking at, and greasy fingers still have to tap it.
- **Earbuds**: they can say "ready", but not which tray, nor how the glow of remaining time is falling.
- **Glasses**: head direction is the tray selector — turn left for the previous tray, right for the next, back to centre to change again — and a nod starts the timer. The oven-door window and its glow sit in the line of sight, where the oven already is. Head-direction coordination only means anything in the hands-busy posture, which is the whole point.

## Features

On a British Sunday roast, the cook with both hands busy looks at one tray, nods to start its timer, and is told when it is ready — several trays, none burnt.

## Scene

On a British Sunday roast, the cook with both hands busy looks at one tray, nods to start its timer, and is told when it is ready.

## Direction composition

United Kingdom local scene x attention (multi-tray timer watch) x directional (head-turn tray selection). Attention carries the per-tray timers; directional carries head-turn tray selection on the watch page.

## Glasses-only capability

Head-direction coordination plus a nod to start a timer while hands are busy: with both hands on the roast, the cook cannot take out a phone; looking at a tray selects it and a nod starts its timer. Wiring, exactly as coded: pages/watch _startSensor (AbsoluteOrientationSensor with an existence guard) and _onYaw (left/centre/right zones change the tray, returning to centre re-arms) plus onHeadGesture('nod') as the main confirm. The watch page onLoad reads the stored selected value to set the initial tray. Without a sensor, the drawn labels change the tray; timing itself does not depend on the sensor, and a sensor read failure leaves E7001.

## Pages

All three pages are canvas drawings (480x352, monochrome green scale), each composed differently, with no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Carving board from above: joint, knife, Yorkshire rings, gravy boat, six portions around the board with their minutes |
| pages/watch | Oven door with handle and knobs; the window glow is the remaining time, small tray bars along the bottom |
| pages/record | Served plates in a row, one per roast out, gravy boat below |

## Content set

6 roasts with suggested seconds: Roast Beef 3600, Roast Lamb 2700, Roast Pork 3000, Roast Chicken 2400, Roast Potatoes 1800, Roast Vegetables 1200. Records are counted as they are written.

## Cross-session storage

Storage key `ukRoastWatchV1` (selected tray, timers per roast, roast-out records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Start / Next / Records / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between drawn labels only; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open the watch page; start or confirm a tray) |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a Simulator swipe (keyup only) moves focus without firing, and releasing a long press does not execute twice. Execution is tap and nod only. On the watch page, turning the head changes the tray.

## Error codes

On failure the glasses show the bare code only, and the latest error is kept in storage as `lastError` (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judgement

A record exists only for a roast confirmed out after its time: tapping before time only tells the time left and writes nothing, each tray reminds once when its time is up, and the out record is written only by confirming after time. Suggested seconds are guidance, not a doneness measurement.

## Honest boundaries

- Tapping before time only tells the time left; no record is written.
- Each tray reminds only once when its time is up; the out record is written only by confirming after time.
- Without a sensor, the drawn labels change the tray; timing itself does not depend on the sensor.
- The preview has no head sensor, so head-turn tray switching can only be verified on a real device; the label route walks the same flow.
- Remaining time refreshes when the page redraws; it is not a second-by-second ticking display.
- Suggested seconds do not measure doneness; joint size and oven heat change the real time.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704), walking select, watch and record:

![preview-uk-roast-watch-index.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-index.png)
![preview-uk-roast-watch-watch.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-watch.png)
![preview-uk-roast-watch-watch-s2.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-watch-s2.png)
![preview-uk-roast-watch-record.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-record.png)

## Review Submission

### Feature Description

On a British Sunday roast, the cook with both hands busy looks at one tray, nods to start its timer, and is told when it is ready. Six roasts (beef 3600s, lamb 2700s, pork 3000s, chicken 2400s, potatoes 1800s, vegetables 1200s) are drawn as portions around a carving board with the joint, knife, Yorkshire rings and gravy boat; the watch page is the oven-door window whose glow is the remaining time. Swipe moves focus, tap and nod execute, and a record is written only when a roast is confirmed out after its time.

### Opening Message

Sunday roast, hands busy, trays on different clocks? Look at a tray, nod to start its timer, and I will tell you when it is ready to come out.

### Preview Media

[preview-uk-roast-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/uk-roast-watch/preview-uk-roast-watch-video.mp4)
![preview-uk-roast-watch-index.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-index.png)
![preview-uk-roast-watch-watch.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-watch.png)
![preview-uk-roast-watch-record.png](../../screenshots/uk-roast-watch/preview-uk-roast-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: Drawn carving-board interface (three canvas pages: portions around the board, oven-door window glow, served plates); mechanism drawing proposal-uk-roast-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and a long-press release never executes twice
- Improvements: Every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; drawn canvas labels instead of buttons; README rewritten as a narrated proposal
- Fixes: Spoken timer messages now have the missing space before Ready/Timer/Out/Still (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: First release; six roasts with suggested seconds, head-turn tray selection, nod-to-start timers, roast-out records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on a real device |
