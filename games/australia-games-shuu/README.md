# Australia Games

**Studio import address** (copy into the Global AIUI Studio Import Project box):

```
https://github.com/sakai55/rokid/tree/agent-australia-games-shuu
```

**Latest AIX package:** [australia-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/australia-games-shuu.aix)

GA97. An Australian family at a gathering — a barbecue going, kids
underfoot, grandparents in the good chairs — plays twenty Australian
games on one pair of glasses, passed from head to head. Nobody
fetches a phone, nobody opens a cupboard of board games: the
continent itself is the board, and the games are places on it.

![The continent board (proposal drawing): twenty games as landmarks, your head travelling between them](../../screenshots/australia-games-shuu/proposal-continent-board.png)

## Why this one — a gathering needs a board, not a menu

A list of twenty games is a menu, and a menu is what a phone does.
What a family gathering actually has is a shared surface everyone
can point at: the board in the middle. On glasses that surface can
be the country itself. The hub draws the outline of Australia with
twenty numbered landmarks — the didgeridoo up near Darwin, the
surf out off Bondi, the wombat down in Tasmania, cricket arithmetic
over in Perth. Swiping does not scroll a list; it travels the
dashed route from landmark to landmark, and your head glyph stands
where you have arrived. A nod opens the game at that place.

Four devices could hold twenty mini-games. Only one can make
choosing and playing them a matter of where your head points:

- **Phone**: a grid of icons and a thumb. The gathering looks down
  at a screen, and direction games collapse into tapping Left or
  Right buttons that mean nothing.
- **Watch**: the same menu, smaller, on one wrist. Nobody passes a
  watch around a barbecue.
- **Earbuds**: can call a direction but cannot show the board, the
  ball in your zone, or the score settling.
- **Glasses**: the board floats in front of the wearer, the whole
  family watches the wearer turn, nod and call. Direction games
  are played by actually facing Left, Centre or Right — the head
  is the controller, and everyone else can see it move.

This agent refuses to be a quiz app with Australian nouns pasted
on. Every game is drawn as its own mechanism (below), and the four
direction games cannot be played by buttons in any meaningful way:
remove the head, and the loop breaks.

## The drawn interface (v1.1.0)

v1.1.0 replaces the old band-and-list template on all 21 pages with
canvas-drawn scenes, 480x352, monochrome green (brightest `#7dff9e`,
never white). The hub is the continent board described above. Each
game page draws its own mechanism as the main visual — no two pages
share a face, a selection box or a row layout:

- **Counting** is a journey across the picture: the boomerang flies
  further along its arc, the wallaby bounds hop by hop, the wombat
  digs along its tunnel, the emu strides out its footprints, the
  record book presses city stamps onto the continent.
- **Direction** is a place with three sides: the AFL oval, the
  didgeridoo's sound rings, the stockman's fence gates, the ocean
  swell rolling in. The called side is lit; your zone is marked by
  the ball, the head glyph, the stockman hat or the buoy.
- **Quiz and arithmetic** put the question inside its scene — eleven
  fielders around the pitch, the Bondi curl, the opal in the
  strata, the koala in the gum tree, runs counted in cricket balls,
  throws hanging in the air, kilometre signs on the outback road —
  and the three answers are drawn as balls, waves, gems, leaves,
  stumps or road signs, ringed when chosen.
- **Steps** advance a drawn process: dancers round the campfire,
  smoke rising off the barbie, stops along the billabong track,
  coconut snow settling on the lamington.

Settling stamps a SETTLED seal onto the scene. Text is annotation
on the drawing, not boxes of text. Game mechanics, content,
storage, error codes and permissions are unchanged from v1.0.0;
only the interface layer was redrawn (plus the key handler now
reads `event.code`, the field the temple touchpad actually sends).

## Preview screenshots

Local preview renders (the preview host has no head sensor, so
direction pages were driven with the ZONE fallback; on device the
head sensor drives the same zones). Screenshots live in the repo
root `screenshots/australia-games-shuu/`.

### The board and the first stops

![Hub: the continent board](../../screenshots/australia-games-shuu/preview-australia-games-shuu-index.png)
![Boomerang Count](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g01.png)
![AFL Direction](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g02.png)
![Cricket Quiz](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g03.png)
![Bush Dance Steps](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g04.png)
![Wallaby Count](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g05.png)

### Coast, tube, grill, burrow, stone

![Surf Colour Match](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g06.png)
![Didgeridoo Direction](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g07.png)
![Barbie Cook Steps](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g08.png)
![Wombat Count](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g09.png)
![Opal Colour Match](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g10.png)

### Pond, gates, emu, koala, cake

![Billabong Steps](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g11.png)
![Stockman Direction](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g12.png)
![Emu Count](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g13.png)
![Koala Quiz](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g14.png)
![Lamington Steps](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g15.png)

### Sums, swell, road and the record book

![Cricket Arithmetic](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g16.png)
![Swell Direction](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g17.png)
![Boomerang Arithmetic](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g18.png)
![Outback Arithmetic](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g19.png)
![Australia Record](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g20.png)
![Boomerang Count settled, 10 / 10](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g01-s2.png)

## Scene and gates

Scene: an Australian family at a gathering, playing together on one
pair of glasses. Loop: travel the board, open a game, play it by
head turn and nod, settle with a score, keep the best across
sessions. Thickness: 20 games with distinct mechanics and content
plus cross-session best records. Australia local scene x game x
directional x attention.

## Glasses-only capability

Head-direction coordination + nod as main confirm: games are played
by turning the head and nodding, with no phone in hand. Wiring:
`onHeadGesture('nod')` to the primary action on every game page;
`_startSensor` with `AbsoluteOrientationSensor` on direction pages
g02, g07, g12, g17 (yaw beyond ±0.35 selects Left/Right, returning
to centre re-arms; sensor failure shows E7001). Removing head play
breaks the loop: direction games cannot be played by buttons alone
in any meaningful way, and every game settles by nod.

## Pages

| Page | Game | Drawn scene |
|---|---|---|
| pages/index | 20-game hub | the continent board, 20 landmarks, dashed travel route |
| pages/g01 | Boomerang Count | a boomerang flying its dotted arc to the target ring, one throw per nod |
| pages/g02 | AFL Direction | the oval from above, ball in your zone, arrow on the called side |
| pages/g03 | Cricket Quiz | the pitch, stumps and eleven fielders around the boundary |
| pages/g04 | Bush Dance Steps | eight dancers circling the campfire, five figures of the dance |
| pages/g05 | Wallaby Count | a wallaby bounding through scrub along twelve dotted hops |
| pages/g06 | Surf Colour Match | one big curling Bondi wave with a board on its face |
| pages/g07 | Didgeridoo Direction | breath down a long tube, sound rings opening to the called side |
| pages/g08 | Barbie Cook Steps | the grill, snags and rising smoke, five stages of the cook |
| pages/g09 | Wombat Count | the burrow in cross-section, eight digs along the tunnel |
| pages/g10 | Opal Colour Match | a faceted black opal in the strata, pick beside it |
| pages/g11 | Billabong Steps | gum tree, still pond and a platypus surfacing at dusk |
| pages/g12 | Stockman Direction | three fence gates with cattle behind, the called gate lit |
| pages/g13 | Emu Count | an emu striding out fifteen three-toed prints |
| pages/g14 | Koala Quiz | a koala clinging in the gum tree among leaf clusters |
| pages/g15 | Lamington Steps | sponge, chocolate and coconut snow in five stages |
| pages/g16 | Cricket Arithmetic | eight runs and six runs counted out in cricket balls |
| pages/g17 | Swell Direction | swell bands rolling in from the called side, buoy for you |
| pages/g18 | Boomerang Arithmetic | seven throws and five throws hanging in the air |
| pages/g19 | Outback Arithmetic | the desert road, 9 km done and 4 km to the horizon |
| pages/g20 | Australia Record | six city stamps pressed onto the continent |

## Content set

20 tools: 19 games (count 4, quiz 4, direction 4, steps 4,
arithmetic 3) + 1 record tool. Counting targets 10/12/8/15;
direction 6 rounds each with a fixed target sequence per game;
steps 5 steps each. Direction sequences: g02 AFL [Right, Left,
Centre, Right, Centre, Left]; g07 Didgeridoo [Centre, Right, Left,
Centre, Left, Right]; g12 Stockman [Left, Centre, Right, Centre,
Right, Left]; g17 Swell [Right, Centre, Left, Left, Right,
Centre]. Quiz answers are real Australian facts, verified against
public sources: a cricket team fields 11 players; the sea at Bondi
Beach is blue on a clear day; a black opal has a dark (black) base
stone; koalas mainly eat eucalyptus leaves.

## Cross-session storage

Storage key `australiaGamesShuuV1` (picked game, best per game,
settled records, lastError).

## Permissions

No declared permissions. Speech is host-managed and needs no
declaration.

## Gesture map

| Gesture | Key / event | Action |
|---|---|---|
| Single tap | Enter | Main confirm (open / count / lock / answer / step) |
| Swipe up / down | ArrowUp / ArrowDown | Travel the board / change zone or answer |
| Nod | onHeadGesture('nod') | Same as main confirm |
| Double tap | Backspace | Back to the board |

## Error codes

- `E5001` Storage write failed
- `E5002` Storage read failed
- `E3005` Speech failed
- `E8001` Navigation failed
- `E7001` Head sensor unavailable or read failed

## Honest boundaries

- Scores come only from real taps, nods and head turns; no score
  is invented.
- Direction games fall back to buttons when the head sensor is
  off, and sensor failure shows E7001.
- Counting targets are play targets, not claims about real animal
  numbers.
- "Barbie Cook Steps" is barbecue cooking steps ("barbie" is
  Australian slang for barbecue), not a doll.
- Quiz facts are single verified facts, not a claim of
  comprehensive knowledge about each subject.
- Colour questions name the colour in text; the glasses display is
  monochrome green, so the drawing never pretends to show blue,
  brown or pink.

## Review Submission

### Feature Description

An Australian family at a gathering plays 20 Australian games on one pair of glasses. The continent is the board: swipe to travel between 20 landmarks, nod to open a game, turn your head to play the direction games, and every score settles into a record kept across sessions.

### Opening Message

G'day! The continent is the board — swipe to travel to a landmark,
nod to open its game, and I will keep your score.

### Preview Media

[preview-australia-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/australia-games-shuu/preview-australia-games-shuu-video.mp4)
![Hub: the continent board](../../screenshots/australia-games-shuu/preview-australia-games-shuu-index.png)
![Wallaby Count](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g05.png)
![AFL Direction](../../screenshots/australia-games-shuu/preview-australia-games-shuu-g02.png)

### Change Log

- Features: v1.1.0 drawn interface — the continent-board hub and a
  drawn mechanism scene on every game page; v1.0.0 first release,
  20 Australian games (count, direction, quiz, steps, arithmetic,
  record) with cross-session best records.
- Improvements: v1.1.0 key handler reads `event.code` (temple
  touchpad field) with `event.key` fallback; button labels now name
  the action (COUNT / LOCK / ANSWER / STEP / FINISH).
- Fixes: v1.1.0 pages declare `navigationBarTitleText` alongside
  `title` (no AIX050); the old list template is gone from all
  21 pages.

## Device test info

| Field | Value |
|---|---|
| Studio name | To be filled |
| Version / Build | 1.1.0 |
| App Category | To be filled |
| Intent Description | To be filled |
| Agent ID | To be filled |
| Status | To be filled |
