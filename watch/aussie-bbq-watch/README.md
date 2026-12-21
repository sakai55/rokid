# Aussie BBQ Watch

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-aussie-bbq-watch
```

**Latest AIX download** (v1.1.0): [aussie-bbq-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/aussie-bbq-watch.aix)

![Mechanism drawing: backyard barbecue side profile, shade umbrella over a hooded grill, esky beside it, six foods on the plate with flame tongues underneath](../../screenshots/aussie-bbq-watch/proposal-aussie-bbq-watch-drawn.png)

> *The barbecue is the interface; smoke tells the time.* WA09 · Australia local × attention (watch) × directional. The v1.1.0 interface is drawn as the backyard itself: a big shade umbrella over a hooded grill on legs, an esky beside it, and the six grill items lying on the plate with flame tongues underneath. On the watch page the hood thermometer needle and the smoke height carry the remaining minutes; finished items arrive on a served platter row.

## Why this exists — both hands are on the tongs

At an Australian Christmas barbecue the cook's hands are never free: tongs in one, a plate or a drink in the other, sausages spitting fat. A phone timer means putting something down, unlocking with greasy fingers, and looking away from the grill at exactly the moment things burn.

This agent removes the phone from the loop. Pick the food, look left, centre or right to choose one of three grill slots, nod to start its timer. When it is done it says so out loud, and Finish records it — tongs never leave the hand.

## Why glasses — against phone, watch and earbuds

- **Phone**: a timer app needs a free hand, an unlock and a look down; the cook has none of the three.
- **Watch**: raising a wrist shows a number, but starting three slot timers still takes the other hand.
- **Earbuds**: can announce "done", but cannot show which of the three slots, or how long the others have left.
- **Glasses**: the slots sit in the line of sight over the grill itself; head direction picks the slot, a nod starts it, smoke and the thermometer needle show what remains. Direction is the control, not a button.

The honesty rule is just as plain: Finish before the minutes are up records nothing and speaks the remaining time. A record exists only for a truly done item.

## Function

Time up to three grill items at once at a backyard barbecue, hands-free: pick a food, look at a slot, nod to start, hear the done call, finish to record. The loop repeats all afternoon.

## Scene

An Australian Christmas barbecue, the cook with both hands on the tongs, timing sausages, steak and prawns without putting anything down.

## Direction mix

Australia local × attention (watch) × directional. Attention carries the three simultaneous timers; directional carries head-yaw slot picking over the grill.

## Glasses-exclusive capability

Head-direction coordination plus hands-free timing: look left, centre or right to pick one of 3 grill slots and nod to start while both hands hold tongs. Wiring: pages/watch/index.ink _startSensor guards AbsoluteOrientationSensor with a typeof check and maps yaw below −0.35 to slot 1, above +0.35 to slot 3, centre to slot 2, with E7001 on sensor failure and drawn labels as fallback; primaryTap starts a timer or, on a done timer, finishes it; finishTap writes a record only when the timer is done. A phone version of the same flow needs a free hand and a look down — the exclusivity is in the posture, not the arithmetic.

## Pages

Three canvas-drawn pages (480×352, monochrome green scale), each composed differently, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Backyard profile: umbrella, hooded grill, esky; six foods on the plate, the chosen one ringed with rising smoke |
| pages/watch | The same grill with three slot zones; smoke height and the hood thermometer needle show remaining minutes, DONE speaks once |
| pages/record | Serving table with a steaming platter per finished item |

## Content set

6 grill items: Sausages 12 min (flip at 6 min), Steak 8 min (flip at 4 min), Prawns 4 min (flip at 2 min), Corn 10 min (flip at 5 min), Veg Skewers 8 min (flip at 4 min), Lamb Chops 10 min (flip at 5 min). 3 timer slots on the watch page. Finished items are counted by their real number.

## Cross-session persistence

Storage key `aussieBbqWatchV1` (picked grill item, 3 slot timers with item name, minutes and start time, finished-item records, lastError).

## Permissions

None declared. Head direction uses the device orientation sensor and spoken feedback uses the host speech path; no location or camera is used.

## Gesture map

| Temple touchpad gesture | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Watch / Start timer / Finish etc.) |
| Swipe up / swipe down | ArrowUp / ArrowDown | Move focus between drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (watch page: start, or finish a done timer) |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a simulator swipe only moves focus, a long-press release does not execute twice, execution is tap or nod only.

## Error codes

Failures show the bare code on screen; the latest error is kept in storage `lastError` (code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Spoken feedback failed
- `E8001` Page move failed
- `E7001` Head direction sensor failed

## Judgement note

One of the watch-family timers, separated by scene and content: the Australian backyard barbecue with its six named foods, flip points and three head-picked slots; no other watch agent carries this content set.

## Honest boundaries

- A timer is only done when its minutes have passed; Finish before that speaks the remaining time and records nothing.
- The done alert speaks once per timer; the record is written only by Finish on a done timer.
- Without a sensor the drawn labels switch slots; the timer itself never depends on the sensor. In the preview host there is no head sensor, so slot picking by looking is not reachable there and is not faked.
- Suggested minutes and flip points are starting points, not food-safety guarantees; the cook still judges the grill.
- Not yet verified on a real device.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704), scripted through pick → watch → start → records:

![preview-aussie-bbq-watch-index.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-index.png)
![preview-aussie-bbq-watch-watch.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-watch.png)
![preview-aussie-bbq-watch-watch-s2.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-watch-s2.png)
![preview-aussie-bbq-watch-record.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-record.png)

## Review submission

### Feature Description

An Australian Christmas barbecue watch drawn as the backyard itself: shade umbrella, hooded grill, esky, and six foods on the plate. The cook looks left, centre or right to pick one of 3 grill slots and nods to start its timer while both hands hold the tongs. Smoke height and the hood thermometer show remaining minutes, a done timer speaks once, and Finish records only a truly done item, served onto a platter row.

### Opening Message

Pick a grill item, look at a slot, and nod to start its timer. When it speaks done, finish it and the record is kept.

### Preview Media

[preview-aussie-bbq-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-video.mp4)
![preview-aussie-bbq-watch-index.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-index.png)
![preview-aussie-bbq-watch-watch-s2.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-watch-s2.png)
![preview-aussie-bbq-watch-record.png](../../screenshots/aussie-bbq-watch/preview-aussie-bbq-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn backyard interface (three canvas pages: foods on the grill plate, thermometer-and-smoke watch, served platter records); mechanism drawing proposal-aussie-bbq-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger, simulator swipe moves focus only and long-press does not execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas instead of buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first build; 6 grill items with minutes and flip points, 3 head-direction timer slots, nod start, done alert, finish-only-when-done records

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on device |
