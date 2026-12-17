// Verify every count the sheet prints, from the campaign data.
import { HOUSES, DAWNS, COVER_KINDS, KEEPER_KINDS, VERBS, CAMPAIGN,
  WAIT_TOLL, SHADE_SECONDS, DRIP_RADIUS, VENT_SEEN_BONUS, NEAR_MISS,
  botRun } from "../game/src/data.js";

const assert = (ok, label) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`);
  if (!ok) process.exitCode = 1;
};
assert(HOUSES.length === 48, `glasshouses ${HOUSES.length} = 48`);
assert(DAWNS.length === 8, `dawns ${DAWNS.length} = 8`);
assert(CAMPAIGN.length === 384, `levels ${CAMPAIGN.length} = 48x8`);
assert(CAMPAIGN.length * 3 === 1152, `medals ${CAMPAIGN.length * 3} = 1,152`);
assert(COVER_KINDS.length === 20, `cover kinds ${COVER_KINDS.length} = 20`);
assert(KEEPER_KINDS.length === 16, `keeper kinds ${KEEPER_KINDS.length} = 16`);
assert(VERBS.length === 5, `priced verbs ${VERBS.length} = 5`);
assert(new Set(CAMPAIGN.map(l => l.name)).size === 384, "level names unique");
const runs = CAMPAIGN.map(botRun);
const unseen = runs.filter(r => !r.seen).length;
const worst = Math.max(...runs.map(r => r.peak));
assert(unseen === 384, `bot unseen ${unseen}/384, worst peak ${worst}%`);
for (const n of [171, 236, 311])
  console.log(`LV${n} ${CAMPAIGN[n - 1].name} $${CAMPAIGN[n - 1].value}`);
assert(CAMPAIGN[170].value === 1080 && CAMPAIGN[235].value === 1140 &&
  CAMPAIGN[310].value === 975, "showcase values pinned 1080/1140/975");
console.log(`shade ${SHADE_SECONDS}s · drip r=${DRIP_RADIUS} · wait -$${WAIT_TOLL}` +
  ` · vent seen +${VENT_SEEN_BONUS}% · near miss ${NEAR_MISS.peak}%->` +
  `${NEAR_MISS.cooled}% in ${NEAR_MISS.seconds}s`);
console.log("verify done");
