// Embed extras, on top of the full tool:
//  - fewer controls: only the ones worth playing with in a case study
//  - the lace is sized to the frame, not to a chosen panel size
//  - the frame takes the work's background colour
//  - a button that hides the panel, and a pill that brings it back
// Link options for the page embedding it:
//   ?tab=logo     open on the Logo tab (or design / photos)
//   ?panel=closed start with the panel hidden
const q = new URLSearchParams(location.search);
const body = document.body;
const $ = (id) => document.getElementById(id);

/* ---------- a Photos tab, made here before anything else wires up the tabs ---------- */
// The tool has no such tab: Photos is the lace with its Photos motion (see
// further down). The empty panel is only there because the tool, switching
// tabs, hides each tab's panel by its name.
const photosTab = document.createElement("button");
photosTab.setAttribute("role", "tab");
photosTab.dataset.tab = "photos";
photosTab.setAttribute("aria-selected", "false");
photosTab.textContent = "Photos";
document.querySelector('.tabs [data-tab="logo"]').before(photosTab); // same order as the switcher
const photosPanel = document.createElement("div");
photosPanel.id = "tab-photos";
photosPanel.className = "tabpanel";
photosPanel.hidden = true;
$("tab-logo").after(photosPanel);

/* ---------- fewer controls ---------- */
const off = (el) => el && el.classList.add("emb-off");
// a control's whole row
const offRow = (...ids) => ids.forEach((id) => {
  const el = $(id);
  off(el && (el.closest(".mini") || el.closest("label") || el));
});
// a heading and everything under it, up to the next heading
const offSection = (panel, title) => {
  const h = [...document.querySelectorAll(`#${panel} > h2`)]
    .find((h) => h.textContent.trim().startsWith(title));
  // stops at the next heading, or at a block that starts one (the logo's Type)
  const starts = (el) => el.tagName === "H2" || el.querySelector(":scope > h2");
  for (let el = h; el && (el === h || !starts(el)); el = el.nextElementSibling) off(el);
};
const rename = (panel, from, to) => {
  const h = [...document.querySelectorAll(`#${panel} > h2`)].find((h) => h.textContent.trim() === from);
  if (h) h.textContent = to;
};

// Design: colours, the grid, the motif and its parts
// the two colour rows open the tab with no heading over them
off([...document.querySelectorAll("#tab-design > h2")].find((h) => h.textContent.trim() === "Panel"));
offRow("preset", "pw");                                   // size follows the frame
offRow("vary", "offset", "swell", "soft", "dither");
offSection("tab-design", "Ink");
offRow("source", "upload", "read", "zoom");               // image input is for the full tool
["seedDown", "seed", "seedUp"].forEach((id) => off($(id)));
offSection("tab-design", "Border");
offSection("tab-design", "Riso");

// Motion: what moves, how, and Play
offRow("lag", "fps");
off($("morphRow")); off($("seqList"));
off(document.querySelector('#motion option[value="gather"]'));

// Logo: its colours and the few sliders that change it most
offSection("tab-logo", "Source");
// "Particle size (px)" is just Particle Size here
{
  const t = [...$("lg-vDotpx").parentElement.childNodes].find((n) => n.nodeType === 3 && n.textContent.includes("Particle size"));
  if (t) t.textContent = "Particle size ";
}
// only the one look (Variant 1), so neither its menu nor the Look heading
offRow("lg-preset");
off([...document.querySelectorAll("#tab-logo > h2")].find((h) => h.textContent.trim() === "Look"));
offRow("lg-wide", "lg-track", "lg-n", "lg-scale", "lg-dy", "lg-core",
       "lg-ink", "lg-grain", "lg-outw", "lg-solid", "lg-graddir");
["lg-seedDown", "lg-seed", "lg-seedUp"].forEach((id) => off($(id)));
// the word is always "Archadia" in Garara Italic, the tool's defaults
off(document.querySelector('#tab-logo [data-for="text"]'));

/* ---------- motion: a play bar at the foot of the panel ---------- */
// The tool keeps Motion as its own tab, which plays whichever piece was open
// last. Motion isn't another part of the design, it plays the piece on
// screen, so here it is a bar of its own at the top of the panel: Play and which
// motion, with the Move menu under them. The tool already keeps separate
// motion settings for the lace and the logo, and lists only each one's motions.
off(document.querySelector('.tabs [data-tab="motion"]'));
const tm = $("tab-motion");
const bar = document.createElement("div");
bar.id = "embMotion";
bar.innerHTML = '<div class="emb-play"></div>' +
  '<div class="emb-timing"><div></div></div>';
const motionRow = $("motion").closest("label");
const playRow = $("play").closest(".row");
bar.querySelector(".emb-play").append(motionRow);
{ // the motion menu gets a name, like the Move menu under it
  const name = document.createElement("span");
  name.textContent = "Motion";
  motionRow.prepend(name);
}
off(playRow);
bar.querySelector(".emb-timing > div").append(...tm.children);
// at the top of the panel (the tabs are hidden), held there while the settings scroll
document.querySelector("aside .tabs").after(bar);
// It plays by itself: on opening, and again on each tab, since the tool stops
// the motion when it swaps the piece. Stop still stops it until the next tab.
// The piece may not be drawn yet (the logo loads the first time it is asked
// for), and Play does nothing until it is, so this keeps trying for a moment.
let autoTry;
const autoplay = () => {
  clearInterval(autoTry);
  let tries = 0;
  autoTry = setInterval(() => {
    if ($("play").dataset.on === "true" || ++tries > 40) return clearInterval(autoTry);
    $("play").click();
  }, 150);
};
for (const t of document.querySelectorAll(".tabs [role=tab]")) t.addEventListener("click", autoplay);
$("play").addEventListener("click", (e) => { if (e.isTrusted) clearInterval(autoTry); });

// A section heading that opens its tab has no rule above it.
for (const p of document.querySelectorAll("aside .tabpanel")) {
  const first = [...p.children].find((el) => !el.classList.contains("emb-off") && !el.hidden);
  const h = first?.tagName === "H2" ? first : first?.querySelector(":scope > h2:first-child");
  h?.classList.add("emb-first");
}

/* ---------- shorter symmetry names ---------- */
const SYMMETRY = { mirror4: "Mirror", mirrorX: "Half Mirror", rot4: "Rotate",
  kaleido8: "Kaleidoscope", tile: "Repeat", none: "None" };
for (const o of $("symmetry").options) if (SYMMETRY[o.value]) o.textContent = SYMMETRY[o.value];
$("symmetry").append($("symmetry").querySelector('option[value="none"]')); // None last

/* ---------- shorter motion names ---------- */
const MOTIONS = { branch: "Grow", gather: "Gather", weight: "Fade In", breathe: "Twinkle",
  morph: "Photos", breakup: "Break Up", converge: "Fly In" };
const MOVES = { contract: "Nearest First", corner: "Across", fall: "Drop", edges: "From Sides",
  settle: "Settle", swap: "Swap" };
for (const o of $("motion").options) if (MOTIONS[o.value]) o.textContent = MOTIONS[o.value];
for (const o of $("transition").options) if (MOVES[o.value]) o.textContent = MOVES[o.value];

/* ---------- Photos: the lace morphing through the studio's photos ---------- */
// The tool's "one picture into the next" motion, on three photos kept in
// photos/ rather than ones a visitor uploads. They are handed to the tool's own
// image picker the first time the tab is opened, as if they had been picked.
// The tab is the Design tab's lace with that motion: the colours and grid stay,
// the motif's controls and the motion menu go, as they don't apply to photos.
const PHOTOS = ["photos/1-charred-mirror.png", "photos/2-charred-chair.png", "photos/3-carved-mirror.webp"];
// While the photos are loaded the tool draws the first of them in place of the
// lace's own pattern, so they go in on opening this tab and come out on leaving.
let photoFiles = null; // fetched once, kept for the next time
const loadPhotos = async () => {
  photoFiles ??= await Promise.all(PHOTOS.map(async (src) => {
    const blob = await (await fetch(src)).blob();
    return new File([blob], src.split("/").pop(), { type: blob.type });
  }));
  if (!body.classList.contains("emb-photos")) return; // left again while fetching
  const dt = new DataTransfer();
  for (const f of photoFiles) dt.items.add(f);
  $("fileB").files = dt.files;
  $("fileB").dispatchEvent(new Event("change")); // the tool switches to morph and plays
};
const unloadPhotos = () => $("clearMorphImg").click(); // back to the lace's pattern
// what belongs to the motif in the Design tab, from its heading on
{
  const motif = [...document.querySelectorAll("#tab-design > h2")].find((h) => h.textContent.trim() === "Motif");
  for (let el = motif; el; el = el.nextElementSibling) el.classList.add("emb-motif");
}
const morphOpt = document.querySelector('#motion option[value="morph"]');
off(morphOpt); // chosen by the tab, not the menu
let laceMotion = "branch"; // the Design tab's motion, kept while Photos has the lace
// how the stitches move (the Move menu): each tab keeps its own, and the
// photos start on Swap
let laceMove = "contract", photosMove = "swap";
let laceColours = null; // the lace colours, kept while Photos cycles its own
const setMove = (v) => {
  if ($("transition").value === v) return;
  $("transition").value = v;
  $("transition").dispatchEvent(new Event("change", { bubbles: true }));
};
// the lace's frame: always on in the Design tab here (its switch is hidden)
const setBorder = (on) => {
  const b = $("borderSw");
  if (b.checked === on) return;
  b.checked = on;
  b.dispatchEvent(new Event("change"));
};
const setMotion = (v) => {
  $("motion").value = v;
  $("motion").dispatchEvent(new Event("change", { bubbles: true }));
};
photosTab.addEventListener("click", () => {
  if (body.classList.contains("emb-photos")) return;
  document.querySelector('.tabs [data-tab="design"]').click(); // the tool puts up the lace
  body.classList.add("emb-photos");
  setBorder(false); // the photos on their own, without the lace's frame
  if ($("motion").value !== "morph") laceMotion = $("motion").value;
  laceMove = $("transition").value;
  laceColours = { bg: onHex("bgSw"), ink: onHex("inkSw") };
  setMove(photosMove);
  loadPhotos();
  // The tool wires its tabs after this file has run, so it takes this tab for
  // one of its own and, after this, shows its (empty) panel in place of the
  // Design one. A moment later, the Design panel goes back up under this tab.
  setTimeout(() => {
    $("tab-design").hidden = false;
    photosPanel.hidden = true;
    for (const t of document.querySelectorAll(".tabs [role=tab]")) t.setAttribute("aria-selected", t === photosTab);
    markSwitch();
  });
});
for (const t of document.querySelectorAll('.tabs [data-tab="design"], .tabs [data-tab="logo"]')) {
  t.addEventListener("click", () => {
    if (!body.classList.contains("emb-photos")) return;
    body.classList.remove("emb-photos");
    photosTab.setAttribute("aria-selected", "false");
    unloadPhotos();
    setBorder(true);
    photosMove = $("transition").value;
    setMove(laceMove);
    if (laceColours) { pick("bgSw", laceColours.bg); pick("inkSw", laceColours.ink); }
    if (t.dataset.tab === "design" && $("motion").value === "morph") setMotion(laceMotion);
  });
}
// the logo, coming back to the lace, brings back what the lace was doing: if
// that was Photos, the Design tab goes back to its own motion
// (a moment later: the tool puts the lace's settings back after this click)
document.querySelector('.tabs [data-tab="design"]').addEventListener("click", () => {
  setTimeout(() => {
    if (!body.classList.contains("emb-photos") && $("motion").value === "morph") setMotion(laceMotion);
  });
});

/* ---------- a switcher of three pictures under the work ---------- */
// The chair, the lace and the logo, each opening its tab. The lace's picture
// is cut from the lace itself once it has been drawn.
const switcher = document.createElement("nav");
switcher.id = "embSwitch";
switcher.setAttribute("aria-label", "Pieces");
const SWITCH = [
  { tab: "photos", name: "Chair", img: "photos/2-charred-chair.png" },
  { tab: "design", name: "Lace" },
  { tab: "logo", name: "Logo", img: "logo.png" },
];
for (const it of SWITCH) {
  const b = document.createElement("button");
  b.dataset.tab = it.tab;
  b.title = it.name;
  b.setAttribute("aria-label", it.name);
  if (it.img) b.style.backgroundImage = `url("${it.img}")`;
  b.addEventListener("click", () => document.querySelector(`.tabs [data-tab="${it.tab}"]`).click());
  switcher.append(b);
}
// Play / Stop sits first in the switcher, out under the work with the pieces
const sep = document.createElement("span");
sep.className = "emb-sep";
switcher.prepend($("play"), sep);
$("stageWrap").append(switcher);
const markSwitch = () => {
  const on = document.querySelector('.tabs [role=tab][aria-selected="true"]')?.dataset.tab;
  for (const b of switcher.children) b.setAttribute("aria-current", b.dataset.tab === on);
};
for (const t of document.querySelectorAll(".tabs [role=tab]")) t.addEventListener("click", () => setTimeout(markSwitch));
const laceIcon = () => {
  const c = $("stage"), s = Math.min(c.width, c.height) * 0.42;
  const t = document.createElement("canvas");
  t.width = t.height = 96;
  t.getContext("2d").drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 0, 0, 96, 96);
  switcher.querySelector("[data-tab=design]").style.backgroundImage = `url(${t.toDataURL()})`;
};

// The move menu gets a name, so it reads as a row like the rest.
{
  const name = document.createElement("span");
  name.textContent = "Move";
  $("transition").closest("label").prepend(name);
}

/* ---------- names in title case ---------- */
// Each control's name capitalised word by word: Spray Distance, Particle Size.
const titleCase = (str) => str.replace(/(^|\s)([a-z])/g, (m, sp, ch) => sp + ch.toUpperCase());
for (const span of document.querySelectorAll("aside label > span")) {
  for (const n of span.childNodes) if (n.nodeType === 3) n.textContent = titleCase(n.textContent);
}

/* ---------- a caret either side of each slider, for one step at a time ---------- */
// Spans, not buttons: a click on a label goes to the first button inside it,
// so a button here would step every time the slider's name was clicked.
const nudge = (input, dir) => {
  const before = input.value;
  dir < 0 ? input.stepDown() : input.stepUp();
  if (input.value === before) return;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
};
const caret = (input, dir) => {
  const c = document.createElement("span");
  c.className = "emb-caret";
  c.setAttribute("role", "button");
  c.setAttribute("aria-label", dir < 0 ? "Less" : "More");
  c.textContent = dir < 0 ? "‹" : "›";
  // held down, it keeps stepping
  let hold;
  const stop = () => clearTimeout(hold);
  c.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    nudge(input, dir);
    const again = (wait) => { hold = setTimeout(() => { nudge(input, dir); again(60); }, wait); };
    again(400);
  });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) c.addEventListener(ev, stop);
  c.addEventListener("click", (e) => e.preventDefault()); // not passed on to the label
  return c;
};
for (const input of document.querySelectorAll("aside input[type=range]")) {
  const box = document.createElement("div");
  box.className = "emb-slider";
  input.before(box);
  box.append(caret(input, -1), input, caret(input, 1));
}

/* ---------- the logo's colours change each round ---------- */
// Round by round the looping logo goes through three of the palette's
// pairings: olive on cream, yellow on olive, olive on dark olive. Picking a
// colour by hand stops the cycle, so the choice stays.
const LOGO_ROUNDS = [
  { bg: "#fbf4dd", ink: "#86842d" }, // cream, medium green particles
  { bg: "#86842d", ink: "#fff278" }, // medium green, yellow particles
  { bg: "#403b12", ink: "#86842d" }, // dark green, medium green particles
];
let logoRounds = true;
const pick = (host, hex) => {
  const b = document.querySelector(`#${host} button[data-hex="${hex}" i]`);
  if (b && b.dataset.on !== "true") b.click();
};
// The change is a cross-fade over the whole frame: a picture of the frame in
// the old colours (its background, and the logo's last frame where it sits) is
// laid over everything but the panel, and fades out once the logo has redrawn
// in the new colours under it. One layer for all of it, so the logo and the
// frame around it can't drift apart. Each round starts on the still logo, so
// the picture lines up with what comes in under it.
const FADE_MS = 700;
const veil = document.createElement("canvas");
veil.id = "embVeil";
$("wrap").append(veil); // in with the panel, so it can sit under it
const onHex = (host) => document.querySelector(`#${host} button[data-on="true"]`)?.dataset.hex?.toLowerCase();
const cycle = (round, bgHost, inkHost, canvas) => {
  const r = LOGO_ROUNDS[round % LOGO_ROUNDS.length];
  if (onHex(bgHost) === r.bg && onHex(inkHost) === r.ink) return;
  const dpr = devicePixelRatio || 1;
  veil.width = Math.round(innerWidth * dpr);
  veil.height = Math.round(innerHeight * dpr);
  const g = veil.getContext("2d");
  g.fillStyle = getComputedStyle(document.body).backgroundColor;
  g.fillRect(0, 0, veil.width, veil.height);
  const b = canvas.getBoundingClientRect();
  g.drawImage(canvas, b.left * dpr, b.top * dpr, b.width * dpr, b.height * dpr);
  Object.assign(veil.style, { transition: "none", opacity: "1", display: "block" });
  pick(bgHost, r.bg);
  pick(inkHost, r.ink);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    veil.style.transition = `opacity ${FADE_MS}ms ease`;
    veil.style.opacity = "0";
  }));
};
addEventListener("emb:loop", (e) => {
  if (logoRounds && !$("logoStage").hidden) cycle(e.detail, "lg-bgSw", "lg-inkSw", $("lg-c"));
});
// The photos go through the same three, one per photo as it comes in (an
// "emb:photo" event added by sync.sh); the lace colours come back on leaving.
let photoRounds = true;
addEventListener("emb:photo", (e) => {
  if (photoRounds && body.classList.contains("emb-photos")) cycle(e.detail, "bgSw", "inkSw", $("stage"));
});
veil.addEventListener("transitionend", () => { if (veil.style.opacity === "0") veil.style.display = "none"; });
for (const id of ["bgSw", "inkSw"]) {
  $(id).addEventListener("click", (e) => { if (e.isTrusted && body.classList.contains("emb-photos")) photoRounds = false; });
}
for (const id of ["lg-bgSw", "lg-inkSw"]) {
  $(id).addEventListener("click", (e) => { if (e.isTrusted) logoRounds = false; });
}

/* ---------- the lace fills the frame ---------- */
// The tool draws the lace at a set size; here that size is the frame's.
const wrap = $("stageWrap");
let sizeTimer;
const fitLace = () => {
  const r = wrap.getBoundingClientRect();
  const w = Math.round(r.width - 32), h = Math.round(r.height - 32); // the tool keeps 16px each side
  if (w < 200 || h < 200) return;
  if (+$("pw").value === w && +$("ph").value === h) return;
  $("pw").value = w;
  $("ph").value = h;
  $("pw").dispatchEvent(new Event("change"));
};
new ResizeObserver(() => { clearTimeout(sizeTimer); sizeTimer = setTimeout(fitLace, 200); })
  .observe(wrap);

/* ---------- the frame takes the work's background ---------- */
const syncFrame = () => {
  const logo = !$("logoStage").hidden;
  const v = ($(logo ? "lg-vBgC" : "v-bg")?.textContent || "").trim();
  body.style.setProperty("--frame", /^#[0-9a-f]{6}$/i.test(v) ? v : "#fbf4dd");
};
new MutationObserver(syncFrame).observe($("v-bg"), { childList: true, characterData: true, subtree: true });
new MutationObserver(syncFrame).observe($("lg-vBgC"), { childList: true, characterData: true, subtree: true });
new MutationObserver(syncFrame).observe($("logoStage"), { attributes: true, attributeFilter: ["hidden"] });

/* ---------- hide and show the panel ---------- */
const hide = document.createElement("button");
hide.id = "panelToggle";
hide.type = "button";
hide.textContent = "×";
hide.title = "Hide controls";
hide.setAttribute("aria-label", "Hide controls");
// in the play bar at the top: the tabs themselves are hidden, the switcher
// under the work does their job
document.querySelector("#embMotion .emb-play").append(hide);

const show = document.createElement("button");
show.id = "panelOpen";
show.type = "button";
show.textContent = "Controls";
body.append(show);

const setOpen = (open) => {
  body.classList.toggle("panel-closed", !open);
  show.setAttribute("aria-expanded", String(open));
};
hide.addEventListener("click", () => setOpen(false));
show.addEventListener("click", () => setOpen(true));
setOpen(q.get("panel") !== "closed");

/* ---------- start ---------- */
const start = () => {
  fitLace();
  laceIcon(); // the whole lace, before the motion starts growing it from nothing
  syncFrame();
  autoplay();
  markSwitch();
  const tab = q.get("tab");
  const b = tab && document.querySelector(`.tabs [data-tab="${tab}"]`);
  if (b) b.click();
};
// the tool wires itself up once its own module has loaded
if (document.readyState === "complete") setTimeout(start, 300);
else addEventListener("load", () => setTimeout(start, 300));
