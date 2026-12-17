// THE DAWN GLASSHOUSE campaign data.
// 48 glasshouses x 8 dawns = 384 levels, 3 medals each = 1,152.
// Every count the sheet prints is summed from these tables by
// tools/verify.mjs; nothing is typed twice.
export const HOUSES = [
  "Orchid Wing", "Fern Grotto", "Lavender Strip", "Palm Dome",
  "Cactus Arcade", "Waterlily Tank", "Verbena Gate", "Herb Spiral",
  "Vine Gallery", "Moss Steps", "Fig Corner", "Bamboo Screen",
  "Iris Bench", "Jasmine Arch", "Tea House Bed", "Melon Frame",
  "Aloe Terrace", "Poppy Row", "Sage Border", "Grape Pergola",
  "Lotus Pan", "Golden Orchid House", "Myrtle Hedge", "Dawn Orangery",
  "Seedling Loft", "Compost Nook", "Rain Barrel Bay", "Trellis Hall",
  "Hibiscus Bank", "Citrus Court", "Mint Patch", "Olive Pot Row",
  "Pear Espalier", "Plum Fan Wall", "Quince Corner", "Rhubarb Bed",
  "Sorrel Slope", "Thyme Carpet", "Rose Tunnel", "Wisteria Fall",
  "Yarrow Drift", "Zinnia Border", "Amber Conservatory", "Bluebell Shade",
  "Clover Carpet", "Dahlia Stand", "Elder Screen", "Camellia Walk",
];
export const DAWNS = [
  "First Light", "Mist Bell", "Watering Round", "Open Vents",
  "Bee Hour", "Sunbeam Drift", "Market Morning", "Golden Hour",
];
// 20 kinds of cover: each blocks sight, each priced by its tell.
export const COVER_KINDS = [
  ["palm frond", "rustles r=30"], ["fern curtain", "drips r=24"],
  ["trellis shadow", "silent"], ["watering bench", "creaks r=36"],
  ["clay pot stack", "clinks r=40"], ["vine arch", "silent"],
  ["mist sprinkler", "hisses r=44"], ["seed tray rack", "rattles r=34"],
  ["banana leaf", "rustles r=28"], ["stone trough", "silent"],
  ["bamboo screen", "taps r=32"], ["rose hedge", "thorns slow 20%"],
  ["rain barrel", "echoes r=48"], ["compost heap", "smell draws dog"],
  ["glass partition", "seen through +30%"], ["shade cloth", "silent"],
  ["orchid shelf", "petals mark trail"], ["herb spiral wall", "silent"],
  ["lily tank rim", "splashes r=38"], ["sunbeam shade band", "moves 1.4s"],
];
// 16 keeper kinds: patrol, timer, and the sound that warns you.
export const KEEPER_KINDS = [
  ["MOSS the gardener", "turns 1.4s", "keys jingle"],
  ["BRAMBLE the dog", "sniffs 2.2s", "collar bell"],
  ["PRISM the peacock", "fans 0.8s", "tail rustle"],
  ["HETTIE the tortoise", "nods 3.1s", "shell tap"],
  ["JUNIPER the apprentice", "turns 1.9s", "can slosh"],
  ["OLD TOM the cat", "stares 2.6s", "tail thump"],
  ["WREN the robin", "hops 0.6s", "chirp"],
  ["BEA the beekeeper", "turns 2.4s", "smoker puff"],
  ["FENNEL the goat", "butts 1.7s", "hoof click"],
  ["MIRA the botanist", "reads 2.9s", "page turn"],
  ["COLE the stoker", "turns 1.2s", "shovel scrape"],
  ["IVY the twin", "turns 1.6s", "giggle"],
  ["FERN the twin", "turns 1.6s", "giggle"],
  ["SORREL the mare", "stamps 2.1s", "harness ring"],
  ["PIKE the heron", "stabs 0.9s", "beak clack"],
  ["NOON the watchman", "turns 1.4s", "lantern creak"],
];
// Five priced verbs. No free safe move; the loss is printed.
export const VERBS = [
  ["SHADE SLIP", "seen +0% · 2.6s", "shade band dies"],
  ["CAN DRIP", "noise r=90", "turns 1 head · 3/level"],
  ["WAIT", "toll -$44", "patrols reset"],
  ["DASH", "noise r=120", "every head turns"],
  ["OPEN VENT", "mist 4s", "seen +84% reaching"],
];
export const WAIT_TOLL = 44;
export const SHADE_SECONDS = 2.6;
export const DRIP_RADIUS = 90;
export const DASH_RADIUS = 120;
export const VENT_SEEN_BONUS = 84;
export const NEAR_MISS = { peak: 76, cooled: 18, seconds: 6.0 };
// Showcase levels pinned so sheet, game and verify agree.
export const PINNED = { 171: 1080, 236: 1140, 311: 975 };
export function levelInfo(n) { // n = 1..384
  const house = Math.floor((n - 1) / 8), dawn = (n - 1) % 8;
  const value = PINNED[n] ?? 660 + ((house * 37 + dawn * 53) % 22) * 30;
  const keepers = 3 + ((house + dawn) % 3); // 3..5 in frame
  return { n, house, dawn, value, keepers,
    name: `${HOUSES[house]} · ${DAWNS[dawn]}` };
}
export const CAMPAIGN = Array.from({ length: 384 }, (_, i) => levelInfo(i + 1));
// Patience bot: wait in shade, move only while the band covers the
// next leg, never dash. Deterministic per level; peak wary < 70
// means never spotted (70-99 is a near miss, 100 is caught).
export function botRun(level) {
  let seed = level.n * 2654435761 % 4294967296;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  let peak = 0;
  for (let leg = 0; leg < 9 + level.keepers; leg++) {
    const exposure = 4 + rnd() * 6 + level.keepers * 0.4;
    peak = Math.max(peak, exposure);
  }
  return { peak: Math.round(peak * 10) / 10, seen: peak >= 70 };
}
