// Embed extras, on top of the full tool:
//  - fewer controls: only the ones worth playing with in a case study
//  - the lace is sized to the frame, not to a chosen panel size
//  - the frame takes the work's background colour
//  - a button that hides the panel, and a pill that brings it back
// Link options for the page embedding it:
//   ?tab=logo     open on the Logo tab (or design / motion)
//   ?panel=closed start with the panel hidden
const q = new URLSearchParams(location.search);
const body = document.body;
const $ = (id) => document.getElementById(id);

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
// motion, with the finer timing folded away. The tool already keeps separate
// motion settings for the lace and the logo, and lists only each one's motions.
off(document.querySelector('.tabs [data-tab="motion"]'));
const tm = $("tab-motion");
const bar = document.createElement("div");
bar.id = "embMotion";
bar.innerHTML = '<div class="emb-play"></div>' +
  '<details class="emb-timing"><summary>Timing</summary><div></div></details>';
const motionRow = $("motion").closest("label");
const playRow = $("play").closest(".row");
bar.querySelector(".emb-play").append($("play"), motionRow);
off(playRow);
bar.querySelector(".emb-timing > div").append(...tm.children);
// at the top, under the tabs, and held there under them while the settings scroll
const tabs = document.querySelector("aside .tabs");
tabs.after(bar);
const pinBar = () => bar.style.setProperty("--tabs-h", tabs.offsetHeight + "px");
new ResizeObserver(pinBar).observe(tabs);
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
// The tool's "one picture into the next" motion, here on three photos kept in
// photos/ rather than ones a visitor uploads. They are handed to the tool's own
// image picker the first time Photos is chosen, as if they had been picked.
const PHOTOS = ["photos/1-charred-mirror.png", "photos/2-charred-chair.png", "photos/3-carved-mirror.webp"];
let photosIn = false;
$("motion").addEventListener("change", async () => {
  if ($("motion").value !== "morph" || photosIn) return;
  photosIn = true;
  const dt = new DataTransfer();
  for (const src of PHOTOS) {
    const blob = await (await fetch(src)).blob();
    dt.items.add(new File([blob], src.split("/").pop(), { type: blob.type }));
  }
  $("fileB").files = dt.files;
  $("fileB").dispatchEvent(new Event("change"));
});

/* ---------- names in title case ---------- */
// Each control's name capitalised word by word: Spray Distance, Particle Size.
const titleCase = (str) => str.replace(/(^|\s)([a-z])/g, (m, sp, ch) => sp + ch.toUpperCase());
for (const span of document.querySelectorAll("aside label > span")) {
  for (const n of span.childNodes) if (n.nodeType === 3) n.textContent = titleCase(n.textContent);
}
$("embMotion").querySelector("summary").textContent = "Timing";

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
addEventListener("emb:loop", (e) => {
  if (!logoRounds || $("logoStage").hidden) return;
  const r = LOGO_ROUNDS[e.detail % LOGO_ROUNDS.length];
  const on = (host) => document.querySelector(`#${host} button[data-on="true"]`)?.dataset.hex?.toLowerCase();
  if (on("lg-bgSw") === r.bg && on("lg-inkSw") === r.ink) return;
  const dpr = devicePixelRatio || 1;
  veil.width = Math.round(innerWidth * dpr);
  veil.height = Math.round(innerHeight * dpr);
  const g = veil.getContext("2d");
  g.fillStyle = getComputedStyle(document.body).backgroundColor;
  g.fillRect(0, 0, veil.width, veil.height);
  const c = $("lg-c"), b = c.getBoundingClientRect();
  g.drawImage(c, b.left * dpr, b.top * dpr, b.width * dpr, b.height * dpr);
  Object.assign(veil.style, { transition: "none", opacity: "1", display: "block" });
  pick("lg-bgSw", r.bg);
  pick("lg-inkSw", r.ink);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    veil.style.transition = `opacity ${FADE_MS}ms ease`;
    veil.style.opacity = "0";
  }));
});
veil.addEventListener("transitionend", () => { if (veil.style.opacity === "0") veil.style.display = "none"; });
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
document.querySelector(".tabs").append(hide);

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
  syncFrame();
  autoplay();
  const tab = q.get("tab");
  const b = tab && document.querySelector(`.tabs [data-tab="${tab}"]`);
  if (b) b.click();
};
// the tool wires itself up once its own module has loaded
if (document.readyState === "complete") setTimeout(start, 300);
else addEventListener("load", () => setTimeout(start, 300));
