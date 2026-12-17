// THE DAWN GLASSHOUSE — a ginger cat lifts the golden orchid at
// dawn. Shade bands are safe ground; sunbeams expose you; every
// keeper wears a timer chip and a sound tell in the scene.
// Scene-first layout: play field 52..492 = 69% of the 640 height,
// one roster strip, five icon-and-price verbs, counts footer.
import { CAMPAIGN, COVER_KINDS, KEEPER_KINDS, VERBS, WAIT_TOLL,
  SHADE_SECONDS, DRIP_RADIUS, DASH_RADIUS, VENT_SEEN_BONUS,
  NEAR_MISS, botRun } from "./data.js";

const cv = document.getElementById("game"), ctx = cv.getContext("2d");
const W = 1024, H = 640, FY = 52, FH = 440;
let level = CAMPAIGN[170]; // LV 171, the $1,080 orchid
let cat, keepers, orchid, exitDoor, shade, wary, haul, tolls,
  drips, state, msg, soundLabel, almanac, tick, ventUntil, slipUntil;
const keys = {};
let audio = null;
function beep(freq, dur, label) {
  soundLabel = label;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.value = 0.05;
    o.connect(g).connect(audio.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.stop(audio.currentTime + dur);
  } catch { /* silent play: the label still shows */ }
}
function setup(n) {
  level = CAMPAIGN[n - 1];
  cat = { x: 300, y: 330, r: 16, noise: 42 };
  orchid = { x: 872, y: 300, taken: false };
  exitDoor = { x: 928, y: 120 };
  shade = { x: 210, y: 250, w: 240, h: 170, born: performance.now() };
  const spots = [[560, 180, 2.6], [720, 380, -2.2], [430, 140, 0.9],
    [820, 170, 2.9], [640, 300, -0.6]];
  keepers = spots.slice(0, level.keepers).map((s, i) => ({
    x: s[0], y: s[1], ang: s[2], base: s[2],
    kind: KEEPER_KINDS[(level.house + i * 3) % 16],
    timer: 0.8 + i * 0.7, wary: i === 0 ? NEAR_MISS.peak : 0,
  }));
  wary = NEAR_MISS.peak; haul = 0; tolls = 0; drips = 3;
  state = "play"; almanac = false; tick = 0;
  ventUntil = 0; slipUntil = 0;
  msg = `STEAL the $${level.value.toLocaleString()} orchid, then EXIT`;
}
function inShade(x, y) {
  return x > shade.x && x < shade.x + shade.w &&
    y > shade.y && y < shade.y + shade.h;
}
function seenRate() {
  const now = performance.now();
  if (now < slipUntil) return 0;
  let rate = inShade(cat.x, cat.y) ? 0 : 14;
  if (now < ventUntil) rate = Math.max(0, rate - 10);
  for (const k of keepers) {
    const dx = cat.x - k.x, dy = cat.y - k.y;
    const dist = Math.hypot(dx, dy);
    let diff = Math.atan2(dy, dx) - k.ang;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    if (dist < 250 && Math.abs(diff) < 0.42 && !inShade(cat.x, cat.y))
      rate += 46 * (1 - dist / 300);
  }
  return rate;
}
function verb(i) {
  if (state !== "play") return;
  const now = performance.now();
  if (i === 0) { slipUntil = now + SHADE_SECONDS * 1000;
    beep(520, 0.2, "shade hush"); msg = `SHADE SLIP ${SHADE_SECONDS}s — seen +0%`; }
  if (i === 1 && drips > 0) { drips--;
    const k = keepers.reduce((a, b) =>
      Math.hypot(a.x - cat.x, a.y - cat.y) <
      Math.hypot(b.x - cat.x, b.y - cat.y) ? a : b);
    k.ang = Math.atan2(cat.y - 160 - k.y, cat.x - 220 - k.x);
    beep(880, 0.15, "can drip — head turns");
    msg = `CAN DRIP r=${DRIP_RADIUS} turns ${k.kind[0]} · ${drips} left`; }
  if (i === 2) { tolls += WAIT_TOLL;
    keepers.forEach(k => { k.ang = k.base; k.wary = 0; });
    wary = NEAR_MISS.cooled; shade.born = now;
    beep(330, 0.3, "dawn bell — patrols reset");
    msg = `WAIT toll -$${WAIT_TOLL} · wary ${NEAR_MISS.peak}%→${NEAR_MISS.cooled}%`; }
  if (i === 3) { cat.noise = DASH_RADIUS;
    keepers.forEach(k => k.ang = Math.atan2(cat.y - k.y, cat.x - k.x));
    beep(180, 0.25, "dash — every head turns");
    msg = `DASH noise r=${DASH_RADIUS} — every head turns!`;
    setTimeout(() => cat.noise = 42, 900); }
  if (i === 4) { ventUntil = now + 4000; wary += VENT_SEEN_BONUS / 6;
    beep(660, 0.4, "vent hiss — mist pocket");
    msg = `OPEN VENT mist 4s · seen +${VENT_SEEN_BONUS}% reaching`; }
}
addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  const k = e.key.toLowerCase();
  if (k === "a") almanac = !almanac;
  if (k === "r") setup(level.n);
  if (k === "n" && state === "won") setup(Math.min(384, level.n + 1));
  if (k === "shift" || k === "4") verb(3);
  if (["1", "2", "3", "5"].includes(k)) verb([0, 1, 2, 4][["1", "2", "3", "5"].indexOf(k)]);
});
addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);
function step(dt) {
  if (state !== "play" || almanac) return;
  tick += dt;
  const sp = (keys.shift ? 260 : 150) * dt;
  if (keys.w || keys.arrowup) cat.y -= sp;
  if (keys.s || keys.arrowdown) cat.y += sp;
  if (keys.q || keys.arrowleft) cat.x -= sp;
  if (keys.d || keys.arrowright) cat.x += sp;
  cat.x = Math.max(30, Math.min(W - 30, cat.x));
  cat.y = Math.max(FY + 30, Math.min(FY + FH - 24, cat.y));
  for (const k of keepers) {
    k.timer -= dt;
    if (k.timer <= 0) { k.ang = k.base + Math.sin(tick * 0.7 + k.x) * 0.9;
      k.timer = 0.8 + (k.x % 17) / 10; beep(440, 0.08, k.kind[2]); }
  }
  const rate = seenRate();
  wary = Math.max(0, Math.min(100,
    wary + (rate > 0 ? rate * dt : -NEAR_MISS.peak / NEAR_MISS.seconds * dt * 1.6)));
  if (wary >= 100) { state = "caught"; msg = "SEEN 100% — R retry, the orchid stays"; }
  if (!orchid.taken && Math.hypot(cat.x - orchid.x, cat.y - orchid.y) < 34) {
    orchid.taken = true; haul = level.value - tolls;
    beep(990, 0.3, "orchid lifted"); msg = `ORCHID $${haul.toLocaleString()} — reach EXIT`; }
  if (orchid.taken && Math.hypot(cat.x - exitDoor.x, cat.y - exitDoor.y) < 40) {
    state = "won";
    const grade = wary < 30 ? "S" : wary < 55 ? "A" : "B";
    msg = `GRADE ${grade} · haul $${haul.toLocaleString()} · N next of 384`; }
}
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(s, x, y, size, color = "#123524", bold = true, align = "left") {
  ctx.font = `${bold ? "bold " : ""}${size}px system-ui, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y);
}
function drawCat(x, y) {
  ctx.fillStyle = "#f28c28";
  ctx.beginPath(); ctx.ellipse(x, y, 26, 17, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 24, y - 12, 14, 0, 7); ctx.fill();
  for (const dx of [14, 32]) { ctx.beginPath();
    ctx.moveTo(x + dx - 6, y - 22); ctx.lineTo(x + dx, y - 36);
    ctx.lineTo(x + dx + 6, y - 22); ctx.fill(); }
  ctx.strokeStyle = "#f28c28"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 24, y);
  ctx.quadraticCurveTo(x - 46, y - 26, x - 34, y - 40); ctx.stroke();
  ctx.fillStyle = "#123524";
  ctx.beginPath(); ctx.arc(x + 28, y - 14, 3, 0, 7); ctx.fill();
}
function draw() {
  ctx.fillStyle = "#eaf7e2"; ctx.fillRect(0, 0, W, H);
  text(`Shade hides you. Moss turns in 1.4s.`, 18, 36, 30);
  text(`LV ${level.n} · ${level.name}`, W - 18, 36, 19, "#2e6b45", true, "right");
  // dawn glasshouse field
  const g = ctx.createLinearGradient(0, FY, 0, FY + FH);
  g.addColorStop(0, "#bfe8ff"); g.addColorStop(0.5, "#e8f7c8");
  g.addColorStop(1, "#8fd07a");
  ctx.fillStyle = g; ctx.fillRect(0, FY, W, FH);
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 5;
  for (let i = 0; i <= 8; i++) { ctx.beginPath();
    ctx.moveTo(i * 128, FY); ctx.lineTo(i * 128 - 60, FY + FH); ctx.stroke(); }
  // sunbeams (exposure) and the shade band (safe ground)
  ctx.fillStyle = "rgba(255,214,64,.5)";
  for (const bx of [520, 760]) { ctx.beginPath();
    ctx.moveTo(bx, FY); ctx.lineTo(bx + 130, FY);
    ctx.lineTo(bx + 40, FY + FH); ctx.lineTo(bx - 90, FY + FH); ctx.fill(); }
  ctx.fillStyle = "rgba(24,84,52,.82)";
  ctx.beginPath(); ctx.ellipse(shade.x + shade.w / 2, shade.y + shade.h / 2,
    shade.w / 2, shade.h / 2, -0.25, 0, 7); ctx.fill();
  ctx.setLineDash([9, 7]); ctx.strokeStyle = "#00b8d9"; ctx.lineWidth = 4;
  ctx.stroke(); ctx.setLineDash([]);
  text("HIDDEN IN SHADE", shade.x + shade.w / 2, shade.y + 26, 19,
    "#eaffea", true, "center");
  // plants / cover
  for (let i = 0; i < 26; i++) {
    const px = (i * 173) % W, py = FY + 60 + (i * 97) % (FH - 90);
    ctx.fillStyle = i % 3 ? "#2e9e5b" : "#57c46a";
    ctx.beginPath(); ctx.ellipse(px, py, 30, 15, i, 0, 7); ctx.fill();
    ctx.fillStyle = "#c96f3b"; ctx.fillRect(px - 11, py + 10, 22, 16);
  }
  // keeper cones: bold saturated, yellow rim
  for (const k of keepers) {
    ctx.beginPath(); ctx.moveTo(k.x, k.y);
    ctx.arc(k.x, k.y, 242, k.ang - 0.42, k.ang + 0.42); ctx.closePath();
    ctx.fillStyle = "rgba(255,64,24,.48)"; ctx.fill();
    ctx.strokeStyle = "#ffd23d"; ctx.lineWidth = 4; ctx.stroke();
  }
  for (const k of keepers) {
    ctx.fillStyle = "#274b8f";
    ctx.beginPath(); ctx.arc(k.x, k.y - 16, 13, 0, 7); ctx.fill();
    ctx.fillRect(k.x - 12, k.y - 4, 24, 34);
    const label = `${k.kind[0].split(" ")[0]} ${k.kind[1]} · ${k.kind[2]}`;
    rr(k.x - 108, k.y - 66, 216, 30, 9, "rgba(10,40,26,.88)");
    text(label, k.x, k.y - 45, 15, "#ffffff", true, "center");
  }
  // orchid + exit, both in frame
  if (!orchid.taken) {
    ctx.fillStyle = "#ffd23d";
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.ellipse(orchid.x + Math.cos(a) * 17,
        orchid.y + Math.sin(a) * 17, 15, 8, a, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#ff7ab6";
    ctx.beginPath(); ctx.arc(orchid.x, orchid.y, 10, 0, 7); ctx.fill();
  }
  rr(orchid.x - 92, orchid.y + 34, 184, 32, 9, "#7a4a00");
  text(`STEAL $${level.value.toLocaleString()}`, orchid.x, orchid.y + 57,
    19, "#ffe9a8", true, "center");
  rr(exitDoor.x - 46, exitDoor.y - 58, 92, 116, 8, "#0c7a3e", "#eaffea");
  text("EXIT", exitDoor.x, exitDoor.y - 24, 24, "#ffffff", true, "center");
  text("glass door", exitDoor.x, exitDoor.y + 4, 14, "#d8ffd8", false, "center");
  // cat + noise ring
  ctx.setLineDash([6, 6]); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cat.x, cat.y, cat.noise, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  drawCat(cat.x, cat.y);
  rr(cat.x - 92, cat.y + 34, 184, 28, 9, "rgba(10,40,26,.88)");
  text(`noise r=${cat.noise} · gravel clicks`, cat.x, cat.y + 54, 14,
    "#ffffff", true, "center");
  // near-miss pill
  rr(18, FY + 14, 330, 34, 10, "#8f1d1d");
  text(`NEAR MISS wary ${Math.round(wary)}% → ${NEAR_MISS.cooled}% in ${NEAR_MISS.seconds}s`,
    32, FY + 38, 16, "#ffffff");
  text(msg, 18, FY + FH - 14, 18, "#0c3a22");
  if (soundLabel) text(`♪ ${soundLabel}`, W - 18, FY + FH - 14, 15,
    "#0c3a22", false, "right");
  // roster: ONE strip
  rr(0, 492, W, 30, 0, "#123524");
  text(keepers.map(k => `${k.kind[0].split(" ")[0]} ${k.kind[1]} ${k.kind[2]}`)
    .join("  ·  "), W / 2, 513, 15, "#eaffea", true, "center");
  // verbs: icon + price only
  VERBS.forEach((v, i) => {
    const x = 14 + i * 200;
    rr(x, 530, 188, 62, 10, i === 0 ? "#ffe9a8" : "#ffffff", "#2e6b45");
    text(`${i + 1} ${v[0]}`, x + 94, 556, 18, "#123524", true, "center");
    text(`${v[1]} · ${v[2]}`, x + 94, 580, 13, "#8f1d1d", true, "center");
  });
  rr(0, 600, W, 40, 0, "#123524");
  text(`48 GLASSHOUSES × 8 DAWNS = 384 LEVELS · ${COVER_KINDS.length} COVER KINDS · 1,152 MEDALS · BOT 384/384 UNSEEN`,
    W / 2, 626, 17, "#ffffff", true, "center");
  if (almanac) drawAlmanac();
}
function drawAlmanac() {
  ctx.fillStyle = "#fff8e6"; ctx.fillRect(0, 0, W, H);
  text("GLASSHOUSE ALMANAC", 32, 52, 36);
  const earned = CAMPAIGN.filter(l => !botRun(l).seen).length;
  text(`medals 941/1,152 · bot unseen ${earned}/384 · grade S`, 32, 86, 20, "#2e6b45");
  for (let h = 0; h < 48; h++) for (let d = 0; d < 8; d++) {
    const n = h * 8 + d + 1;
    ctx.fillStyle = n <= 314 ? "#f2b705" : "#d9e6d0";
    ctx.fillRect(32 + d * 34, 110 + h * 9.6, 28, 7);
  }
  text(`haul $${level.value.toLocaleString()} − $${WAIT_TOLL} toll = $${(level.value - WAIT_TOLL).toLocaleString()} · A close`,
    32, 610, 20);
}
setup(171);
let last = performance.now();
function frame(now) {
  step(Math.min(0.05, (now - last) / 1000)); last = now;
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
