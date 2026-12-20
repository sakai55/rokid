# Aussie Market Photo

**Studio import address** (copy into the Import Project box in Global AIUI Studio):

```
https://github.com/sakai55/rokid/tree/agent-aussie-market-photo
```

**AIX direct download** (latest v1.1.0): [aussie-market-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/aussie-market-photo.aix)

![Drawn mechanism: market crates seen from above, six stall crates holding their goods as line icons, camera viewfinder corners framing the chosen crate](../../screenshots/aussie-market-photo/proposal-aussie-market-photo-drawn.png)

> *The crates are the interface, the viewfinder is where you look.* DI52 · Australia local scene x directional (look-to-aim photo check) x attention. In v1.1.0 the screen is drawn as the market itself from above: six stall crates, each holding its two goods as line drawings — sourdough and fruit buns, tomatoes and avocados, cheddar and goat cheese, prawns and salmon, native bouquet and roses, honey jar and honeycomb. Camera viewfinder corners frame the crate you are aiming at; on the check page the current good is enlarged inside the photo frame while the twelve mini crates fill in as you tick them; the record page is a row of crates stamped at checkout.

## Why this exists — both hands are already full of bags

At a farmers market the moment you most need a record is the moment you have no hand for one: bags in both hands, a queue behind you, and twelve goods across six stalls to not forget. Taking a phone out means putting a bag down, unlocking, aiming, and still typing the ticks.

This agent reverses the order. You look at the stall — the camera already points where your eyes point — nod to take the photo, and tick what you bought with swipes and taps on the temple. Checkout is gated, not suggested: no photo means no checkout, and any unticked item means a spoken missing-item reminder instead of a record. The loop only closes when the photo and all twelve ticks exist.

## Why glasses — against phone, watch, and earbuds

- **Phone**: a better camera, but it needs a free hand, an unlock, and a look down — exactly what a shopper carrying bags does not have.
- **Watch**: can show a checklist, but it cannot take the photo, and ticking twelve items on a wrist is a two-hand job.
- **Earbuds**: can read the missing items aloud, but cannot aim a camera or show which crate is still unticked.
- **Glasses**: the camera is coaxial with the view, so looking at the stall aims the shot and a nod fires it; the crate grid and viewfinder sit in the line of sight while both hands keep hold of the bags.

The directional claim is plain: **aiming is looking.** Remove the photo step and checkout refuses — the capture is a load-bearing link in the loop, not decoration.

## Features

A farmers-market shopping check for a shopper with both hands full: pick a stall, look at it, nod to take a photo as your own evidence, tick the 12 goods you bought, and check out only after the photo and all ticks, with a missing-item reminder before checkout. Checkout records are kept across sessions.

## Scene

A shopper carrying bags at an Australian farmers market wants to leave no stall good unbought. At each stall the shopper looks at the goods, nods for a photo, ticks the bought items, and gets a missing-item reminder before checkout.

## Direction mix

Australia local scene x directional (look-to-aim photo check) x attention. The market stall scene is the core, the look-aimed photo is the directional mechanism, and the tick-and-remind check is the attention mechanism. All three must meet for a checkout record to exist.

## Glasses-exclusive capability

Hands-free first-person instant capture: the camera sits where the eyes look, so looking at the stall aims the photo and a nod fires it while both hands hold bags. The photo is a mandatory link in the loop: checkout refuses without a photo, and refuses with a reminder while any item is unticked.

Wiring, as built: app.json declares `CAMERA`; pages/check `photoTap` runs `navigator.mediaDevices.getUserMedia` plus `new ImageCapture(track).takePhoto({ mode: 'wide' })`, converts the Blob with `arrayBuffer` plus chunked `btoa` into a data URL held in memory only, and persists only the photo timestamp and byte count. Checkout gating is pages/check `checkoutTap`. A missing camera interface reports E8004, a failed capture E2001, a failed encoding E2013 — a failed photo never pretends a check happened.

## Pages

Three pages, all canvas-drawn (480x352, monochrome green scale), each composed differently, no selection boxes or item rows:

| Page | Picture |
|---|---|
| pages/index | Six stall crates from above, two goods drawn in each, viewfinder corners on the chosen crate, ticked goods filled with a tick |
| pages/check | Current good enlarged inside the photo frame (PHOTO KEPT once taken), twelve mini crates at right filling in as they are ticked, n/12 count |
| pages/record | A row of six crates, one stamped per checkout, latest checkout named below |

## Content set

6 stalls x 12 goods: Fresh Bread Stall (Sourdough loaf, Fruit bun pack), Greengrocer Stall (Tomato bag, Avocado bag), Cheese Stall (Cheddar block, Goat cheese tub), Seafood Stall (Prawn pack, Salmon fillet), Flower Stall (Native bouquet, Rose bunch), Honey Stall (Raw honey jar, Honeycomb piece). Checkout records are counted by their real number.

## Cross-session persistence

Storage key `aussieMarketPhotoV1` (selected stall, tick states, photo timestamp and byte count, checkout records array, lastError). The photo itself is held in memory only during the session; its bytes are never persisted.

## Permissions

`CAMERA` only (the look-aimed check photo). TTS needs no manifest permission and location is never used.

## Gesture map

| Gesture (temple touchpad) | Key event | Role here |
|---|---|---|
| Single tap | Enter | Run the focused drawn label (Check / Photo / Tick / Checkout / Next / Speak / Records / Back) |
| Swipe up / swipe down | ArrowUp / ArrowDown | Move focus between drawn labels; a swipe never executes |
| Nod | onHeadGesture('nod') | Main action: open the check page, take the photo, back to stalls |
| Double tap | Backspace | Back one page |

Labels are drawn on canvas, not buttons: a simulator swipe (keyup only) moves focus without triggering, a long hold does not execute twice on release, and execution is tap or nod only.

## Error codes

Failures show the bare code on screen; the latest error is written to `lastError` in storage (bare code, this agent's slug, version, original text). This agent can show:

- `E8004` Camera interface missing (no camera host on this device)
- `E2001` Photo capture failed
- `E2013` Photo encoding failed (Blob to data URL conversion)
- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed

## Judgement note

The photo is the shopper's own check evidence only. It does not identify goods automatically and does not recognise any other person's face; ticking is confirmed by the shopper and the photo backs the ticks. No automatic goods recognition is claimed anywhere in the loop.

## Honest boundaries

- The photo does not identify goods or faces; an unticked good is caught by the tick count, not by image analysis.
- Checkout is gated: no photo means no checkout, and unticked items mean a reminder, not a checkout record.
- The camera looks where the wearer looks, so looking at the stall aims the photo; nodding fires it.
- In preview there is no camera host: taking a photo honestly fails with E8004, and the PHOTO KEPT state is unreachable there. Not device-verified yet.

## Preview screenshots

v1.1.0 local preview renders (480x352 glasses canvas, 2x output 960x704):

![preview-aussie-market-photo-index.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-index.png)
![preview-aussie-market-photo-check.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-check.png)
![preview-aussie-market-photo-check-s2.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-check-s2.png)
![preview-aussie-market-photo-record.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-record.png)

## Review submission

### Feature Description

A farmers market shopping check drawn as market crates seen from above. Look at a stall, nod to take a photo as your own evidence, tick the 12 goods you bought, and check out only after the photo and all ticks, with a missing-item reminder before checkout. Six stalls, twelve goods, checkout records kept across sessions. The photo never auto-identifies goods or faces.

### Opening Message

Let us check the market shop. Pick a stall, nod for a photo, and tick everything you bought before checkout.

### Preview Media

[preview-aussie-market-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/aussie-market-photo/preview-aussie-market-photo-video.mp4)
![preview-aussie-market-photo-index.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-index.png)
![preview-aussie-market-photo-check.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-check.png)
![preview-aussie-market-photo-record.png](../../screenshots/aussie-market-photo/preview-aussie-market-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: drawn crate interface (three canvas pages: crate grid with viewfinder, enlarged good in the photo frame with twelve mini crates, stamped-crate records); mechanism drawing proposal-aussie-market-photo-drawn.png; 15-second preview video re-recorded; keyup pairing ledger, simulator swipe moves focus only, long hold does not re-execute
- Improvements: every page def carries navigationBarTitleText (aix check clean); drawing primitives gathered into lib.js; drawn labels replace buttons; README rewritten as a narrated proposal
- Fixes: none (mechanism, content set, API wiring, storage key, error codes, and permissions identical to v1.0.0)

#### Build 1.0.0

- Features added: first release; 6 stalls with 12 goods, look-aimed nod photo, tick check, photo-gated checkout with missing-item reminder, checkout records

## Device test info

| Field | Value |
|---|---|
| Studio name | Not entered |
| Version / Build | 1.1.0 |
| App Category | Not entered |
| Intent Description | Not entered |
| Agent ID | Not entered |
| Status | Not device-verified |
