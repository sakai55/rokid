# Fiji Lovo Watch

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-fiji-lovo-watch
```

**Latest AIX download (v1.1.0):** [fiji-lovo-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/fiji-lovo-watch.aix)

![Mechanism drawing: a lovo earth oven in cross-section, hot stones at the pit floor, six banana-leaf parcels buried in layers under the earth mound, the chosen parcel glowing up through the mound](../../screenshots/fiji-lovo-watch/proposal-fiji-lovo-watch-drawn.png)

> *The pit is the interface, the steam is the clock.* WA43 · Fiji local scene x attention (multi-dish timer watch) x directional (head-turn dish selection). The v1.1.0 interface is drawn as the lovo itself in cross-section: six dishes are leaf parcels buried at different depths over the hot stones, the chosen one glows up through the earth mound; on the watch page steam wisps through the leaves as its time runs down; the record page is the uncovered feast mat.

## Why this exists — lovo day keeps both hands busy

A lovo is not cooked by standing back and watching a timer. Stones are heated, leaves are laid, parcels are buried, earth is heaped — and while all that is happening, six different dishes are underground on six different clocks. The palusami needs its hour, the kokoda is only marinating, the pork wants ninety minutes. The person who knows the timings is the same person with both hands in the pit, and a phone timer means washing hands, unlocking a screen, and scrolling a list of alarms with wet fingers.

This agent keeps the whole pit in view. Look at a parcel, nod, and its timer starts. Steam rises through the drawn leaves as the time runs down, and the glasses speak when a dish is ready to check. Confirming a dish out of the pit writes the record; tapping early only tells you the time left.

## Why glasses — phone, watch, earbuds

- **Phone**: six kitchen timers still mean a free hand, an unlock, and eyes down on a list — exactly what lovo day does not offer.
- **Watch**: one small countdown at a time, and starting the next one takes the other hand.
- **Earbuds**: can announce "pork ready", but cannot show which parcel, how deep it sits, or how the other five are doing.
- **Glasses**: the whole pit cross-section sits in the sight line, head turns pick the parcel, a nod starts or confirms, and the ready call arrives by voice. The state of the buried food is drawn where the food actually is.

The honesty is built in: this agent does not measure doneness, it only reminds by time, and it says so.

## Features

While the Fijian lovo cooks, the family with both hands busy looks at one dish, nods to start its timer, and is told when it is ready — several dishes, none overcooked. Pick, start, hear the reminder, log the dish out: a loop that repeats all through lovo day.

## Scene

A family on lovo day, both hands busy with hot stones and leaves at the earth oven.

## Direction composition

Fiji local scene x attention (multi-dish timer watch) x directional (head-turn dish selection). Attention carries the timing watch; directional carries the head-turn dish selection.

## Glasses-only capability

Head-direction coordination plus a nod to start a timer while hands are busy: looking at a dish selects it and a nod starts its timer. Wiring: pages/watch/index.ink `_startSensor` + `_onYaw` (AbsoluteOrientationSensor, re-centre to re-arm, one dish per turn) + `onHeadGesture('nod')` to `primaryTap`; the watch page onLoad reads the stored `selected` to set the initial dish. Timers are stored per dish, so several run at once and survive leaving the page. A phone app would need a free hand at exactly the moments the pit does not allow one.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition — no selection boxes, no item rows:

| Page | Picture |
|---|---|
| pages/index | Lovo cross-section: mound, pit walls, hot stones, six leaf parcels at different depths; the chosen parcel glows up through the mound with its suggested seconds |
| pages/watch | The same pit; running dishes steam through the leaves, taller and denser as time runs out, ready dishes steam bright with a marker |
| pages/record | The uncovered feast mat, one steaming leaf plate per dish confirmed out of the pit |

## Content set

6 lovo dishes with suggested seconds: Palusami 3600, Kokoda 1800, Lovo pork 5400, Lovo chicken 4800, Taro 3600, Cassava 3000.

## Cross-session storage

Storage key `fijiLovoWatchV1` (selected dish, timers per dish, out-of-the-pit records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; the head-orientation sensor needs no manifest permission.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused label (Start watch / Next / Start timer / Speak) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Head turn left / right | AbsoluteOrientationSensor yaw | Previous / next dish on the watch page, re-centre to change again |
| Nod | onHeadGesture('nod') | Main confirm (open the watch page; start a timer / confirm a dish out) |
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

The six dishes and their seconds are a suggested guide set for one lovo, written in code; kokoda marinates rather than cooking in the pit, so its timer is a marinating guide and is labelled as part of the same watch loop rather than claimed as pit cooking.

## Honest boundaries

- This agent does not measure doneness; it only reminds by time. Seconds are a guide and vary with the stones and pit size.
- Kokoda marinates rather than cooking in the pit; its timer is a marinating guide.
- Tapping before time only tells the time left; no record is written.
- Each dish reminds only once when its time is up; the out record is written only by confirming after time.
- Without a sensor, the drawn labels change the dish; timing itself does not depend on the sensor. Sensor failure shows E7001.
- The preview host has no head-orientation sensor, so head-turn selection cannot be exercised in preview screenshots; the drawn labels drive the same handlers. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704), scripted through pick a dish, watch page, start a timer, records:

![preview-fiji-lovo-watch-index.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-index.png)
![preview-fiji-lovo-watch-watch.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-watch.png)
![preview-fiji-lovo-watch-watch-s2.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-watch-s2.png)
![preview-fiji-lovo-watch-record.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-record.png)

## Review Submission

### Feature Description

A lovo earth oven drawn in cross-section on your glasses: six dishes (palusami, kokoda, lovo pork, lovo chicken, taro, cassava) sit as leaf parcels buried over hot stones under the earth mound. With both hands busy at the pit, turn your head to pick a parcel and nod to start its timer; steam rises through the leaves as time runs down and the glasses speak when a dish is ready. Confirm it out and the feast mat records it across sessions. It reminds by time only, never claiming doneness.

### Opening Message

The lovo is buried! Look at a parcel, nod to start its timer, and I will call out when each dish is ready.

### Preview Media

[preview-fiji-lovo-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-video.mp4)
![preview-fiji-lovo-watch-index.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-index.png)
![preview-fiji-lovo-watch-watch.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-watch.png)
![preview-fiji-lovo-watch-record.png](../../screenshots/fiji-lovo-watch/preview-fiji-lovo-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: Drawn lovo cross-section interface (three canvas pages: parcel picking in the pit, steam-through-leaves watch, feast-mat records); mechanism drawing proposal-fiji-lovo-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes only move focus and long-press releases do not execute twice
- Improvements: Every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; drawn labels replace buttons; README rewritten as a narrated proposal
- Fixes: None (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: First release; six lovo dishes with suggested seconds, head-turn selection, nod-to-start timers, ready reminders, out-of-the-pit records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on a real device |
