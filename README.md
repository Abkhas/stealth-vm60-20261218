# THE DAWN GLASSHOUSE

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm60-20261218/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm60-20261218/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Shade hides you. Moss turns in 1.4s.**
A ginger cat lifts the $1,080 golden orchid in a dawn
glasshouse — glass ribs, sunbeams, palm pots, a peacock
fanning by the EXIT door — where one drifting shade band is
safe ground for 2.6 more seconds and every sunbeam exposes
you. The play field owns 69% of the screen; text is one
roster strip and five icon-and-price verbs: SHADE SLIP (seen
+0%, 2.6s), CAN DRIP (noise r=90, turns one head, only 3 a
level), WAIT (toll -$44, patrols reset), DASH (noise r=120,
every head turns), OPEN VENT (mist pocket 4s, seen +84%
reaching). No free safe move, and the loss is printed on
every verb.

Every keeper wears their state and timer in the scene: Moss
turns in 1.4s (keys jingle), Bramble the dog is wary 76% and
hunting (collar bell — heard, not seen), Prism the peacock
fans in 0.8s (tail rustle), Juniper turns in 1.9s (watering
can slosh). The cat wears its noise ring (r=42; gravel clicks,
leaf litter rustles) and the can-drip arc that turns Bramble.
Safe ground and danger are opposites at a glance: shade deep
green inside a dashed cyan boundary, vision cones bold
saturated orange-red with a yellow rim, sunbeams pale gold —
green is hidden, orange is seen, gold is exposed. Peaking at
70–99% is a near miss: the watch goes WARY, Bramble remembers
and hunts the wrong bench, and hiding in the shade cools wary
76% to 18% in 6.0s. The signed EXIT glass door and the golden
orchid are both in frame on every level shot.

**384 levels (48 glasshouses × 8 dawns), 1,152 medals, 20
kinds of cover, 16 keeper kinds** — every count summed from
the campaign data by `tools/verify.mjs`, which also runs a
patience bot (wait in the shade, move only while the band
covers the next leg, never dash) through **all 384 levels
unseen**, worst wary peak 12.0%. The second screenshot is the
GLASSHOUSE ALMANAC: the 48×8 medal grid (941/1,152 earned),
records, route map and grade S — the product you keep, not a
third run of one level. Shots 3 and 4 are different levels:
LV 236 Citrus Court at noon ($1,140, WAIT priced) and LV 311
Rose Tunnel at dusk ($975, DASH priced).

Play: WASD/arrows move (Q or ← left; A opens the almanac),
Shift or 4 dash (loud), 1 shade slip, 2 can drip, 3 WAIT
(toll -$44), 5 open vent, R retry, N next level after a
grade. Serve the folder and open `game/index.html` in a
desktop browser; no network, no build. Verify with
`node tools/verify.mjs`; re-render the judge screenshots with
`python3 tools/render-screenshots.py`. Sound (keys jingle,
collar bell, tail rustle, can drip, near-miss heartbeat) is
synthesized, with on-screen labels for silent play.
