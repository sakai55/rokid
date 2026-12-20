# USA Liberty Photo

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-usa-liberty-photo
```

**AIX direct download** (latest v1.1.0): [usa-liberty-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/usa-liberty-photo.aix)

![Mechanism drawing: the Statue of Liberty in the middle, six area lights around her crown and pedestal, a beam from the visitor to the crown light](../../screenshots/usa-liberty-photo/proposal-statue-lights.png)

> *One light per point checked.* DI114 · USA local scene × directional gaze photo-check × attention. In v1.1.0 the statue stands in the middle of the interface and the six areas are lights around her crown and pedestal; on the photo page twelve small lights wait around the statue and each checked point lights up. The visit is finished when every light is on — and not before a real photo exists.

## Why this exists — the guidebook is in one hand, the tickets in the other

A Liberty Island visit is a list of viewpoints carried in two full hands: guidebook, tickets, a child's hand, a coffee going cold. The phone checklist answer means stopping on the promenade, freeing a hand, and photographing the statue through the same screen you are ticking boxes on — looking at the island through a form.

This agent turns the checklist into the statue herself. Six areas — Pedestal, Crown, Fort Wood, Statue Museum, Sculpture Garden, Island Promenade — are lights around her; twelve photo points, two per area, wait to be lit. Look at a viewpoint, nod to take the photo with the glasses camera, tick each point as you stand at it. No photo, no finish; unticked points only prompt. The record is written when all twelve lights are on.

## Why glasses — against phone, watch and earbuds

- **Phone**: camera and checklist in one rectangle, worked by the hand that is holding the tickets; the statue gets seen through a form.
- **Watch**: no camera worth the name and no room for twelve points; it can buzz, it cannot witness.
- **Earbuds**: they can read the next point aloud, but the check itself — standing there, seeing it — has no picture to land on.
- **Glasses**: the camera is where the eyes are. Looking at the viewpoint is aiming; the nod is the shutter; the lights around the statue are the progress, visible without lowering your gaze from the island.

That is the directional philosophy here: **checking a place means pointing your face at it.** The exclusivity is plain: the photo is a mandatory step on the way to finishing, the points are ticked by the visitor's own hand, and the agent claims no automatic landmark recognition and does no face recognition.

## Features

A visitor at the Statue of Liberty with both hands full of guidebook and tickets looks at each viewpoint and nods to photo-check 12 photo points across 6 areas; the visit is not complete until every point is checked. Pick an area, photograph, tick point by point, finish — a loop that closes only with a photo and twelve lights.

## Scene

A visitor at the Statue of Liberty with both hands full of guidebook and tickets looks at each viewpoint and nods to photograph-check 12 photo points, and the visit is not complete until every point is checked.

## Direction composition

USA local scene × directional (gaze photo-check) × attention. Directional carries the gaze photo-check — looking aims the camera; attention carries the point-by-point lighting of the twelve points. Each direction holds up a part of the scene the others cannot.

## Glasses-only capability

Hands-free first-person capture: the photo is a mandatory step on the way to finishing, taken by looking and nodding with both hands full. Wiring: app.json declares CAMERA, the photo page's photoTap runs getUserMedia plus ImageCapture.takePhoto, the Blob becomes a data URL via arrayBuffer and chunked btoa, and confirmTap is gated on this._photo. Head-turn area switching is wired through the orientation sensor; its failure reports E7001 and the drawn labels take over. On a phone the same checklist needs the hand that is holding the guidebook.

## Pages

All three pages are canvas-drawn (480×352, monochrome green scale), each with a different visual composition — no box-and-list face:

| Page | Picture |
|---|---|
| pages/index | The statue centre-frame, six area lights around crown and pedestal, the pick ringed and beamed from the visitor |
| pages/photo | Viewfinder corners around the statue; twelve point-lights, each checked point lit, the current point ringed |
| pages/record | The statue at the harbour edge; one torch flame per finished visit |

## Content set

6 areas × 12 photo points, all web-verified as real, publicly visitable Liberty Island / Statue of Liberty spots on 2026-11-23: Pedestal (Observation Deck / Museum exhibits), Crown (Spiral staircase / Harbour view), Fort Wood (Star walls / Ramparts view), Statue Museum (Original torch / Rooftop deck), Sculpture Garden (Bronze statues / Norwegian copper gift), Island Promenade (Flagpole Plaza / Manhattan skyline view).

## Cross-session storage

Storage key `usaLibertyPhotoV1` (selected area, ticked photo points, photo time and byte count, finish records, lastError). The photo itself is kept only in the session, not persisted.

## Permissions

CAMERA (the photo check). No location or media permission is used; speech needs no declaration.

## Gesture map

| Gesture (temple touchpad) | Key event | Role in this agent |
|---|---|---|
| Single tap | Enter | Execute the focused label (open photo / next area / take photo / tick / confirm …) |
| Swipe up / down | ArrowUp / ArrowDown | Move focus between the drawn labels — swipe never executes |
| Head turn | AbsoluteOrientationSensor yaw | Switch area on the photo page |
| Nod | onHeadGesture('nod') | Main confirm (open the photo page, take the photo) |
| Double tap | Backspace | Back one page |

The labels are drawn on the canvas, not buttons: a Simulator swipe (keyup only) moves focus without triggering anything, and execution belongs to the tap and the nod alone.

## Error codes

Failures show a bare code on the glasses and write the latest error into `lastError` in the stored data (code, this agent's slug, version, original text). Codes this agent can show:

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed
- `E8004` Camera API missing (camera interface not present)
- `E2001` Photo failed (takePhoto threw)
- `E2013` Photo encode failed (arrayBuffer / chunked btoa threw)

## Honest boundaries

- Photos are for the visitor's own checklist only; no face recognition, no claim of automatic landmark recognition.
- No photo, no finish; unticked points only prompt, nothing is recorded.
- When preview has no camera, the photo fails honestly (E2001 in the photo-error screenshot) and is never faked as a success; the finished state is unreachable in preview. Device verification is still pending.

## Preview screenshots

v1.1.0 local preview renders (480×352 glasses canvas, 2× output 960×704), scripted through pick → photo page → tick two points → photo attempt (no camera in preview, honest failure) → records:

![preview-usa-liberty-photo-index.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-index.png)
![preview-usa-liberty-photo-index-s2.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-index-s2.png)
![preview-usa-liberty-photo-photo.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-photo.png)
![preview-usa-liberty-photo-photo-s2.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-photo-s2.png)
![preview-usa-liberty-photo-photo-error.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-photo-error.png)
![preview-usa-liberty-photo-record.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-record.png)

## Review Submission

### Feature Description

A visitor at the Statue of Liberty with both hands full of guidebook and tickets photo-checks 12 points across 6 areas (Pedestal, Crown, Fort Wood, Statue Museum, Sculpture Garden, Island Promenade), drawn as lights around the statue that light up one by one. Look at a viewpoint, nod to photograph it hands-free, tick each point standing there; no photo and unticked points mean no finish, and the completed visit is recorded across sessions. No face recognition, no automatic landmark claim — the visitor's own eyes do the checking.

### Opening Message

Guidebook in hand, look at each viewpoint, nod to photograph it — all 12 lights on to finish.

### Preview Media

[preview-usa-liberty-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/usa-liberty-photo/preview-usa-liberty-photo-video.mp4)
![preview-usa-liberty-photo-index.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-index.png)
![preview-usa-liberty-photo-photo.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-photo.png)
![preview-usa-liberty-photo-photo-s2.png](../../screenshots/usa-liberty-photo/preview-usa-liberty-photo-photo-s2.png)

### Change Log

#### Build 1.1.0

- Features added: drawn statue-and-lights interface (three canvas pages: area lights around the statue, twelve point-lights in a viewfinder, torch-flame records); mechanism drawing proposal-statue-lights.png; 15-second preview video re-recorded; keyup pairing ledger so Simulator swipes move focus and a long press never executes twice
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives shared in lib.js; labels drawn on canvas instead of buttons; README remade in narrative form
- Fixes: record page read the wrong storage key since v1.0.0 (a leftover chinaForbiddenCityPhotoV1 / china-forbidden-city-photo pair), so finish records always showed 0; aligned to this agent's usaLibertyPhotoV1 / usa-liberty-photo. Mechanism, content set, API wiring, error codes and permissions otherwise unchanged

#### Build 1.0.0

- Features added: first release — six Liberty Island areas, twelve photo points, nod-to-photograph check, finish records across sessions

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | Not yet device-verified |
