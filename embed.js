// Embed extras: a button that folds the controls away (and a pill that brings
// them back), and a few link options so the page embedding it can choose how
// it opens.
//   ?tab=logo     open on the Logo tab (or design / motion)
//   ?panel=closed start with the controls folded away
const q = new URLSearchParams(location.search);
const body = document.body;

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

const tab = q.get("tab");
if (tab) {
  // the tool wires its tabs up once its own module has loaded
  const open = () => {
    const b = document.querySelector(`.tabs [data-tab="${tab}"]`);
    if (b) b.click();
  };
  if (document.readyState === "complete") setTimeout(open, 300);
  else addEventListener("load", () => setTimeout(open, 300));
}
