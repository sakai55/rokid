# India Curry Watch

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-india-curry-watch
```

**AIX direct download** (latest v1.1.0): [india-curry-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/india-curry-watch.aix)

![Mechanism drawing: a curry karahi seen from above, sauce swirling and bubbling, six spice bowls around the rim and the chosen bowl tipping its spice in](../../screenshots/india-curry-watch/proposal-india-curry-watch-drawn.png)

> *The karahi is the interface, and the spice bowl you look at is the pot you watch.* WA41 · India local scene x attention (multi-pot timer watch) x directional (head-turn pot selection). The v1.1.0 screen is drawn as the karahi itself: a wide two-handled pan of swirling, bubbling sauce, the six curries as spice bowls around the rim, the chosen bowl tipping a stream of spice into the pan. On the watch page the simmer bubbles, steam and the rim arc carry the remaining time; on the record page served bowls line up on a thali tray.

## Why this exists — curry day means both hands are busy

Curry day is not one pot. It is butter chicken simmering while the dal tadka waits for its tempering and the biryani steams under its lid — and the cook's hands are in the dough, on the knife, holding the pan. Every timer on a phone costs a washed hand, an unlock and a look down, exactly when the sauce needs stirring.

This agent moves the watch into the line of sight. Look at a pot to choose it, nod to start its timer, hear the ready reminder, nod again to log it off the fire. Several pots, none overcooked, hands never leaving the stove.

## Why glasses — phone, watch and earbuds compared

- **Phone**: a kitchen timer app still needs a clean hand, an unlock and a downward glance per pot.
- **Watch**: raising a wrist shows one countdown, but starting six timers on a small crown-and-tap surface with wet hands is its own chore, and it cannot tell which pot you mean.
- **Earbuds**: can announce "ready", but cannot show which of six pots, or how long each still has.
- **Glasses**: the display sits on the sight axis, head-turn selects the pot you are looking at, a nod starts or logs it, and the karahi drawing shows bubbles, steam and remaining time where your eyes already are.

The honesty is part of it: this agent does not measure doneness, it only reminds by time, and the suggested seconds vary with heat and pot size.

## Features

While the Indian curry cooks, the cook with both hands busy looks at one pot, nods to start its timer, and is told when it is ready - several pots, none overcooked. Pick a curry, start, hear the reminder, log the pot off: a loop that repeats all through the cooking.

## Scene

While the Indian curry cooks, the cook with both hands busy looks at one pot, nods to start its timer, and is told when it is ready.

## Direction composition

India local scene x attention (multi-pot timer watch) x directional (head-turn pot selection). Three gates: scene (a cook on curry day with both hands busy at the stove); loop (pick a curry, nod to start its timer, hear the ready reminder, log the pot off); thickness (6 Indian curries with suggested seconds + multi-step flow + cross-session records). Attention carries the timing watch; directional carries the head-turn pot selection.

## Glasses-only capability

Head-direction coordination + nod to start a timer while hands are busy: with both hands busy, the cook cannot take out a phone; looking at a pot selects it and a nod starts its timer. Wiring: pages/watch/index.ink _startSensor (AbsoluteOrientationSensor, existence-guarded) + _onYaw head-turn selection + onHeadGesture nod to primaryTap to start the timer; sensor failure reports E7001. The watch page onLoad reads stored selected to set the initial pot. The same flow on a phone app costs a hand and a look down; the exclusivity is in the posture, not the algorithm.

## Pages

All three pages are canvas-drawn (480x352, monochrome green scale), each with its own composition, no selection boxes and no item rows:

| Page | Picture |
|---|---|
| pages/index | Karahi from above: sauce swirls and bubbles, six spice bowls around the rim, the chosen bowl tips spice in |
| pages/watch | The karahi larger: simmer bubbles, steam and the rim arc show remaining time; the other pots wait as small bowls at the side |
| pages/record | Served bowls in a row on a thali tray, one per curry logged off the fire |

## Content set

6 Indian curries with suggested seconds: Butter Chicken 1500, Palak Paneer 1200, Chana Masala 1800, Rogan Josh 2100, Dal Tadka 900, Biryani 2400.

## Cross-session storage

Storage key `indiaCurryWatchV1` (timers per curry, off-the-fire records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no declaration; camera and location are not used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused label (Start watch / Next / Start timer / Speak etc.) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels only; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (open the watch page; start or log the timer) |
| Double tap | Backspace | Back |

Labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering, a long press released does not execute twice, execution is tap and nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Judgement note

The six curries and their suggested seconds are this agent's own content set; other timer-watch agents cover other cuisines and dishes with no verbatim overlap, and coexist by cuisine.

## Honest boundaries

- This agent does not measure doneness; it only reminds by time. Seconds are a guide and vary with heat and pot size.
- Tapping before time only tells the time left; no record is written.
- Each curry reminds only once when its time is up; the off record is written only by confirming after time. The remaining time and the ready check refresh when the page recomputes (interaction or head-turn); there is no background tick.
- Without a sensor, the drawn labels change the curry; timing itself does not depend on the sensor.
- In preview there is no head sensor, so head-turn selection cannot be shown, and a real ready state takes the full suggested seconds; neither is faked. Real-device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704):

![preview-india-curry-watch-index.png](../../screenshots/india-curry-watch/preview-india-curry-watch-index.png)
![preview-india-curry-watch-watch.png](../../screenshots/india-curry-watch/preview-india-curry-watch-watch.png)
![preview-india-curry-watch-watch-s2.png](../../screenshots/india-curry-watch/preview-india-curry-watch-watch-s2.png)
![preview-india-curry-watch-record.png](../../screenshots/india-curry-watch/preview-india-curry-watch-record.png)

## Review Submission

### Feature Description

While the Indian curry cooks, the cook with both hands busy looks at one pot, nods to start its timer, and is told when it is ready. Six curries are drawn as spice bowls around a bubbling karahi; swipe moves focus, tap or nod confirms, head-turn switches pots. Bubbles, steam and a rim arc show the remaining time, each curry reminds once, and confirming after time logs it off the fire across sessions. It reminds by time only, never claiming to measure doneness.

### Opening Message

While the Indian curry cooks, the cook with both hands busy looks at one pot, nods to start its timer, and is told when it is ready - several pots, none overcooked.

### Preview Media

[preview-india-curry-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/india-curry-watch/preview-india-curry-watch-video.mp4)
![preview-india-curry-watch-index.png](../../screenshots/india-curry-watch/preview-india-curry-watch-index.png)
![preview-india-curry-watch-watch.png](../../screenshots/india-curry-watch/preview-india-curry-watch-watch.png)
![preview-india-curry-watch-record.png](../../screenshots/india-curry-watch/preview-india-curry-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn karahi interface (three canvas pages: spice-bowl curry choice, simmer-and-steam watch, thali-tray records); mechanism drawing proposal-india-curry-watch-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes only move focus and long presses do not execute twice
- Improvements: navigationBarTitleText in every page def (aix check clean); drawing primitives gathered into lib.js; canvas labels instead of buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: first release; six Indian curries with suggested seconds, head-turn pot selection, nod-to-start timers, ready reminder, off-the-fire records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not verified on a real device |
