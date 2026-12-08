# Archadia tool — embed

The Archadia lace and logo tool, laid out to sit inside an iframe on a case
study page: the work fills the frame, the controls float on the right and fold
away. There are no save or record buttons.

It's a copy of the tool in `copo-leroy-internal`, hosted with GitHub Pages.

## Embed it

```html
<div style="position:relative; aspect-ratio:16/9; width:100%;">
  <iframe src="https://YOUR-PAGES-URL/" title="Archadia tool" loading="lazy"
          style="position:absolute; inset:0; width:100%; height:100%; border:0;"></iframe>
</div>
```

It opens on the Design tab (the lace), which fills the frame at any size. The panel has only the main controls; the full set is in copo-leroy-internal. Link options:

- `?tab=logo` opens on the Logo tab (or `design`, `photos`). Three pictures under the work switch between them (the panel has no tabs of its own).
- `?panel=closed` starts with the controls folded away

Below 720px wide the controls are hidden and only the work shows.

## Update it

When the tool changes in `copo-leroy-internal`, run `./sync.sh` here, then
commit and push. It copies the latest files across and adds `embed.css` and
`embed.js` to the page. Don't edit `index.html`, `lace.js` or `logo.js` here:
the next sync overwrites them.

## Photos

The **Photos** tab morphs the lace through the pictures in `photos/`, in
file-name order. To change them, swap the files and
update the `PHOTOS` list in `embed.js`.
