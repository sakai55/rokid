# Singapore Hawker Guide

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-singapore-hawker-guide
```

**Latest AIX download** (v1.1.0): [singapore-hawker-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/singapore-hawker-guide.aix)

![Mechanism drawing: a hawker centre pitched roof and ceiling fan over six stalls, each stall drawn as its dish on the counter, the chosen dish raised and glowing](../../screenshots/singapore-hawker-guide/proposal-singapore-hawker-guide-drawn.png)

> *The hawker centre is the interface, and the tray collects the stamps.* DI57 · Singapore local × curb-cut × attention × directional. The v1.1.0 screen is drawn as the centre itself: a pitched roof with a turning ceiling fan, six stalls along the counter each drawn as its dish — chicken rice plate, laksa bowl, char kway teow wok, curry plate, satay skewers, sugar cane glass — and the chosen dish raised and glowing. On the guide page each confirmed step stamps the tray in both hands; on the record page finished visits are stamps on that same tray.

## Why build it — lunch happens with both hands on the tray

At a Singapore hawker centre, the moment you most need guidance is the moment both hands are holding a tray: queue here, order there, collect, return the tray. A phone guide asks for exactly the free hand you do not have, plus an unlock and a look down, in a crowd carrying hot soup.

This agent reverses the order. The stall is picked by looking left, centre or right, each step is confirmed with a nod, and the tray in your hands collects the stamps. Your hands never leave the tray.

## Why glasses — against phone, watch and earbuds

- **Phone**: a stall list still costs one hand, one unlock and one look down, with a tray in the other hand.
- **Watch**: raising a wrist to read steps while balancing a tray is its own hazard, and the screen cannot show six stalls at once.
- **Earbuds**: a voice can say "join the laksa queue", but it cannot show which of the three stalls in front of you is the laksa stall.
- **Glasses**: the stall you look at is the stall you pick, the nod confirms, and the tray stamps sit in your line of sight. Direction information appears where the direction itself is.

The exclusivity is plain: remove head picking and nod confirm and the loop breaks, because there is no free hand left to operate anything else.

## Function

At a Singapore hawker centre, a diner with both hands on a tray picks a stall by head direction and nods through queue, order, collect, and tray return, then records one finished visit, without taking a phone out. Six stalls in two groups of three, four steps per stall, and a visit record only when all four steps are confirmed; the loop repeats at every meal.

## Scene

A hawker centre diner carrying a tray with both hands, picking a stall by looking at it and nodding through the four steps to a recorded visit.

## Direction mix

Curb-cut × attention × directional, on a Singapore local scene. Directional carries the head-direction stall picking; curb-cut carries the both-hands-busy diner; attention carries the four-step watch until the tray is returned.

## Glasses-exclusive capability

Hands-free stall picking while carrying a tray: the diner looks left, centre, or right to pick a stall in the current group and nods to confirm each step while both hands hold the tray. A phone guide needs a free hand at exactly the moment both hands are busy, so removing head picking and nod confirm breaks the loop.

Wiring evidence: pages/guide/index.ink `_startSensor` with a typeof guard on `AbsoluteOrientationSensor` maps yaw below minus 0.35, centre, and above plus 0.35 to the three stalls of the current group, with drawn labels as fallback and `E7001` on sensor failure; `primaryTap` calls `confirmTap`, which advances the 4-step check for the picked stall and writes a record only at 4 of 4. No GPS is used: direction here is head direction, not location, and no live queue time or price is claimed.

## Pages

Three canvas pages (480×352, monochrome green scale), each composed differently, with no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Pitched roof and ceiling fan over six stalls; each stall is its dish on the counter, the chosen dish raised and glowing, step lamps under each awning |
| pages/guide | One group of three stalls under the roof; a beam runs from the tray to the looked-at stall, and the four steps stamp onto the tray as they confirm |
| pages/record | The tray enlarged, finished visits stamped on it as dish medallions |

## Content set

6 stalls, each with 4 confirmation steps (queue, order, collect, return tray): Chicken Rice, Laksa, Char Kway Teow, Hainanese Curry, Satay, Sugar Cane Juice. Stalls are split into two groups of three on the guide page. Finished visits are counted by their real number.

## Persistence

Cross-session storage key `singaporeHawkerGuideV1`: picked stall, current group, steps done per stall, finished-visit records array, lastError.

## Permissions

No permissions are declared. Head direction uses the device orientation sensor and spoken feedback uses the host speech path; no location or camera is used, and no live queue time or price is claimed.

## Gesture map

| Temple touchpad gesture | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused drawn label (Guide/Record/Next/Back, Confirm step/Next group/Speak, Home/Guide/Speak/Back) |
| Swipe up / swipe down | ArrowUp / ArrowDown | Move focus between drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open guide on index, confirm step on guide) |
| Double tap | Backspace | Back to the previous page |

Labels are drawn on canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, and execution is tap or nod only.

## Error codes

Failures show only the bare code on the glasses, and the latest error is written to `lastError` in storage (bare code, this slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Spoken feedback failed
- `E8001` Page move failed
- `E7001` Head direction sensor failed

## Judgement

Direction here is head direction, not GPS: the three stalls of a group are picked by yaw, so the agent belongs with the directional family by mechanism even though no location is read. A visit counts only at 4 of 4 steps; partial steps never count as a visit, so the record is a finished-visit count, not an activity log.

## Honest boundaries

- Stall information is a built-in example. Check the stall sign on site for the real queue and price.
- This agent claims no live queue time or price.
- A visit is recorded only when all 4 steps are confirmed; partial steps never count as a visit.
- Direction here is head direction, not GPS location; no location permission is declared.
- The preview host has no head-orientation sensor: the guide page falls back to drawn labels and shows the sensor-off state honestly; head picking itself is unreachable in preview and is not faked.

## Preview screenshots

v1.1.0 local preview rendering (480×352 glasses canvas, 2× output 960×704):

![preview-singapore-hawker-guide-index.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-index.png)
![preview-singapore-hawker-guide-guide.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-guide.png)
![preview-singapore-hawker-guide-guide-s2.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-guide-s2.png)
![preview-singapore-hawker-guide-record.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-record.png)

## Review submission

### Feature Description

A Singapore hawker centre guide for a diner carrying a tray: pick a stall by head direction and nod through queue, order, collect, and tray return. Six stalls in two groups of three, four steps per stall, drawn as their dishes under a pitched roof with a ceiling fan, and a visit record only when all four steps are confirmed. No live queue time or price is claimed.

### Opening Message

Pick a stall by looking at it and nod through queue, order, collect, and tray return. All four steps done means one visit recorded.

### Preview Media

[preview-singapore-hawker-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-video.mp4)
![preview-singapore-hawker-guide-index.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-index.png)
![preview-singapore-hawker-guide-guide-s2.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-guide-s2.png)
![preview-singapore-hawker-guide-record.png](../../screenshots/singapore-hawker-guide/preview-singapore-hawker-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn hawker centre interface (three canvas pages: six dish stalls under the roof, tray-stamp guide, tray-stamp records); mechanism drawing proposal-singapore-hawker-guide-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes move focus only and long presses never execute twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas instead of buttons; README rewritten as narrative
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: 6 hawker stalls in two groups, head-direction stall picking, 4-step nod confirm per stall, and visit records only at 4 of 4
- Improvements: none in this first build
- Fixes: none in this first build

## Device test info

| Item | Value |
|---|---|
| Studio name | Not entered |
| Version / Build | 1.1.0 |
| App Category | Not entered |
| Intent Description | Not entered |
| Agent ID | Not entered |
| Status | Not device-verified |
