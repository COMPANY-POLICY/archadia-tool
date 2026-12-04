// Embed extras: a button that folds the controls away, and a few link options
// so the page embedding it can choose how it opens.
//   ?tab=logo     open on the Logo tab (or design / motion)
//   ?panel=closed start with the controls folded away
const q = new URLSearchParams(location.search);

const btn = document.createElement("button");
btn.id = "panelToggle";
document.body.append(btn);
const label = () => {
  const closed = document.body.classList.contains("panel-closed");
  btn.textContent = closed ? "Controls" : "Hide";
  btn.setAttribute("aria-expanded", String(!closed));
};
btn.addEventListener("click", () => { document.body.classList.toggle("panel-closed"); label(); });
if (q.get("panel") === "closed") document.body.classList.add("panel-closed");
label();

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
