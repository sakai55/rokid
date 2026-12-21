# NZ Milford Meet

**Studio import address**（copy into the Global AIUI Studio Import Project box）：

```
https://github.com/sakai55/rokid/tree/agent-nz-milford-meet
```

AIX direct download（v1.1.0）：[nz-milford-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nz-milford-meet.aix)

![Drawn interface](../../screenshots/nz-milford-meet/proposal-nz-milford-meet-drawn.png)

The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one. DI87, v1.1.0 anti-cliche refactor: the interface is drawn, no selection boxes or item rows; mechanism, content, storage key and error codes unchanged from v1.0.0.

## Why this exists

The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

## Why glasses

A phone means looking down, a watch screen is too small for the whole scene, and earbuds cannot show direction or progress; glasses draw the scene in your line of sight with both hands free.

## Features

Milford Track Start、Lake Marian Track、Gertrude Saddle、Key Summit、Homer Tunnel、Milford Sound Wharf

## Scenario

The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one

## Direction design

The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one

## Glasses-exclusive capability

First-person and hands-free: head orientation plus nod-to-confirm, swipe moves focus only, tap or nod executes; sensor and location wiring below, failures report bare error codes, never silent.

## Pages

| page | scene |
|---|---|
| guide | guide |
| index | The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one |
| record | record |

## Content set

Milford Track Start、Lake Marian Track、Gertrude Saddle、Key Summit、Homer Tunnel、Milford Sound Wharf

## Persistence

`nzMilfordMeetV1`

## Permissions

GEOLOCATION

## Gesture mapping

| gesture | action |
|---|---|
| Swipe | Move focus only, never execute |
| Tap | Execute focused item |
| Double-tap | Back one layer only |
| Nod | Primary confirm |

## Error codes

E3005, E5001, E5002, E7002, E7003, E8001

## Judgement notes

Judgement uses only on-device records and sensor readings; no invented positions, times or results. States unreachable in preview (location, orientation, device gestures) are labelled as such.

## Honest limits

Preview shots are simulator frames; location, orientation sensing and device gestures are not yet device-verified. Monochrome green, designed for 480x352.

## Preview screenshots

![preview-nz-milford-meet-guide.png](../../screenshots/nz-milford-meet/preview-nz-milford-meet-guide.png)
![preview-nz-milford-meet-index.png](../../screenshots/nz-milford-meet/preview-nz-milford-meet-index.png)
![preview-nz-milford-meet-record.png](../../screenshots/nz-milford-meet/preview-nz-milford-meet-record.png)

## Review submission

Feature Description: The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one。The whole scene fits in one drawn picture in front of your eyes: no phone to pull out, no list to scroll, just look, choose, confirm and keep the record.

Opening Message: NZ Milford Meet — The fiord walls close in as a steep V with waterfall threads; the six meeting points sit along the shore and a beam crosses the dark water to the chosen one

Preview Media: [preview-nz-milford-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nz-milford-meet/preview-nz-milford-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## Device test info

| item | value |
|---|---|
| Studio name | NZ Milford Meet |
| Version | 1.1.0 |
| App Category | TBD |
| Agent ID | DI87 |
| Status | Not yet device-verified |
