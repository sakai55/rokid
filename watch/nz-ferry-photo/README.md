# NZ Ferry Photo

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-nz-ferry-photo
```

**AIX direct download** (latest v1.1.0): [nz-ferry-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-ferry-photo.aix)

![Drawn mechanism: a ferry in section crossing the strait with its wake, twelve photo items as lamps on the two headlands](../../screenshots/nz-ferry-photo/proposal-nz-ferry-photo-drawn.png)

> *The ferry is the interface, and every ticked spot lights a lamp on the shore.* WA13 · New Zealand local scene x directional (look-to-point photo check) x attention. In v1.1.0 the interface is drawn as the crossing itself: the ferry hull in section with funnel smoke and wake, the six spots as landmarks on the headlands, and the twelve photo items as lamps that light one by one as they are ticked. The photo page frames the current landmark in viewfinder corners; the record page draws the dashed wake route with a flag per finished walk.

## Why this exists — hands full at the ferry terminal

A Wellington ferry visitor rarely has a free hand. Luggage in one, tickets and a coffee in the other, and the harbour doing its best to be photographed. A phone checklist asks for exactly the hand that is not available, plus an unlock and a look down.

This agent reverses the order. Look at the spot, nod, and the photo is taken. Tick the twelve items as you walk them. One missing spot means the walk is not done, and no photo means no finish — the gate is honest, not decorative.

## Why glasses — versus phone, watch and earbuds

- **Phone**: a camera and a checklist in one, but both need a hand, an unlock and a downward glance while carrying luggage.
- **Watch**: can tick a list on the wrist, but cannot take the first-person photo that proves you stood there.
- **Earbuds**: can read the next spot aloud, but cannot see it, frame it or capture it.
- **Glasses**: the camera sits on the sight axis, so looking is framing; a nod is the shutter; the lamps light up in the same field of view as the harbour. Capture happens where the looking already is.

## Features

A Wellington ferry visitor with hands full of luggage looks at a photo spot, nods to take a photo, and ticks off 12 photo spots — one missing spot means the walk is not done. Pick a spot, take the photo, tick both items at each of the six spots, confirm, and the finished walk is recorded across sessions.

## Scene

A Wellington ferry visitor with hands full of luggage looks at a photo spot, nods to take a photo, and ticks off 12 photo spots.

## Direction composition

New Zealand local scene x directional (look-to-point photo check) x attention. The directional part carries the look-and-nod capture and head-turn spot switching; attention carries the twelve-lamp completion state that stays visible until the walk is finished.

## Glasses-only capability

Hands-free first-person instant capture: with both hands full of luggage, looking at a spot and nodding takes the photo, and the photo is the gate for finishing. Wiring: pages/photo/index.ink photoTap calls getUserMedia plus ImageCapture.takePhoto (wide mode), the blob is encoded to a data URL in-session, onHeadGesture nod triggers primaryTap (photoTap), the AbsoluteOrientationSensor yaw switches spots on head turns, and confirmTap refuses to finish without a photo or with unticked items. On a phone the same flow needs a hand and a downward glance; the exclusivity is in the posture, not the algorithm.

## Pages

Three pages, all canvas-drawn (480x352, monochrome green scale), each with a different composition, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | The ferry crossing the strait in section, wake astern; six landmarks on the headlands, twelve lamps, the chosen landmark drawn large above the hull |
| pages/photo | The current landmark large inside viewfinder corners, its two item lamps below, a film frame that fills once a photo is kept, head-turn arrows at the sides |
| pages/record | The dashed wake route across the strait, a flag planted per finished walk, lamps showing the current tick state |

## Content set

6 photo spots x 2 photo items = 12 photo items (Ferry Terminal: Ticket gate / Departure board; Te Papa Steps: Front steps / Harbourside sign; Cable Car Top: Cable car / City view; Oriental Bay: Beach / Fountain; Mount Victoria Lookout: City view / Harbour view; Wellington Museum: Front door / Anchor).

## Cross-session persistence

Storage key `nzFerryPhotoV1` (picked spot, ticked items, photo time and bytes, finished records, lastError). The photo itself is held only in the session, not persisted.

## Permissions

CAMERA declared (taking the check photo). No location or media permission is used. Speech needs no manifest permission.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Run the focused label (Open photo / Next / Records / Speak; on the photo page Back / Take photo / Tick / Confirm) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main confirm (index: open photo page; photo page: take the photo; record page: refresh) |
| Double tap | Backspace | Back one page |
| Head turn left / right | AbsoluteOrientationSensor yaw | On the photo page, switch to the previous / next spot |

Labels are drawn on the canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long press does not execute twice on release, and execution is tap or nod only.

## Error codes

On failure the glasses show only the bare code, and the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed
- `E8004` Camera interface missing
- `E2001` Photo capture failed
- `E2013` Photo encoding failed

## Judgement notes

The twelve items are a self-check, not a recognition task: the agent never claims to know which spot is in the photo. Finishing requires both the photo and all twelve ticks, so a record always means the whole walk was actually done.

## Honest boundaries

- Photos are only for the visitor's own check; no other person's face is recognised and no automatic spot recognition is claimed.
- Finishing is gated: no photo means no finish, and unticked spots only warn, no record is written.
- In preview without a camera the photo fails honestly (E8004) and is never faked as a success; the kept-photo state is unreachable in preview. Real-device verification is still pending.
- The photo bytes and time are stored, the image itself is not persisted across sessions.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704), scripted through spot picking, the photo page and records:

![preview-nz-ferry-photo-index.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-index.png)
![preview-nz-ferry-photo-photo.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-photo.png)
![preview-nz-ferry-photo-photo-s2.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-photo-s2.png)
![preview-nz-ferry-photo-record.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-record.png)

## Review Submission

### Feature Description

A Wellington ferry visitor with hands full of luggage looks at a photo spot, nods to take a photo, and ticks off 12 photo spots across six Wellington landmarks, drawn as lamps lighting along the strait as the ferry crosses. Swipe moves focus, tap or nod confirms, head turns switch spots. No photo means no finish, one missing spot means the walk is not done, and failures show a bare error code instead of a faked success.

### Opening Message

NZ Ferry Photo is ready. Pick a spot, look at it, nod to take the photo, and light all twelve lamps along the shore.

### Preview Media

[preview-nz-ferry-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-ferry-photo/preview-nz-ferry-photo-video.mp4)
![preview-nz-ferry-photo-index.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-index.png)
![preview-nz-ferry-photo-photo.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-photo.png)
![preview-nz-ferry-photo-record.png](../../screenshots/nz-ferry-photo/preview-nz-ferry-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: Drawn ferry-crossing interface (three canvas pages: hull and lamps, viewfinder landmark, wake-route records); mechanism drawing proposal-nz-ferry-photo-drawn.png; 15-second preview video re-recorded; keyup pairing ledger so simulator swipes only move focus and long presses do not execute twice
- Improvements: Every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; labels drawn on canvas instead of buttons; README rewritten as a narrated proposal
- Fixes: None (mechanism, content set, API wiring, storage key, error codes and permissions unchanged from v1.0.0)

#### Build 1.0.0

- Features added: First release; six Wellington photo spots, twelve items, nod-to-photograph gate, finished-walk records kept across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet verified on a real device |
