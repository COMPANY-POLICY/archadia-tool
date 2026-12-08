#!/bin/sh
# Copy the latest tool from the Leroy repo and add the embed layout on top.
# Run from this folder; LEROY can point somewhere else if the clone moves.
set -e
LEROY="${LEROY:-$HOME/Documents/GitHub/copo-leroy-internal}"
cd "$(dirname "$0")"

cp "$LEROY/lace.js" "$LEROY/logo.js" "$LEROY/leroy-cursor.js" "$LEROY/logo.png" .
mkdir -p fonts && cp "$LEROY"/fonts/* fonts/

# the tool's page, with the embed styles and script added just before </head>
# and </body>
# a version on the links, so browsers fetch the new embed files after a change
V=$(date +%Y%m%d%H%M)
perl -pe "s#</head>#  <link rel=\"stylesheet\" href=\"embed.css?v=$V\" />\\n</head>#; s#</body>#<script type=\"module\" src=\"embed.js?v=$V\"></script>\\n</body>#" \
    "$LEROY/pixel-lace.html" > index.html

# the embed's own starting values, where they differ from the full tool's
perl -pi -e 's/(\bscatter: )0,/${1}0.15,/; s/(id="scatter" [^>]*value=")0"/${1}0.15"/' index.html
# the lace's motion: more steps, and more of it moving
perl -pi -e 's/(motion: "branch", lag: 0, fps: 8, amount: )0\.4(, flare: 0\.6, steps: )15,/${1}0.75${2}39,/; s/(id="steps" [^>]*value=")15"/${1}39"/; s/(id="amount" [^>]*value=")0\.4"/${1}0.75"/' index.html

# names in title case, here the one the tool writes in as the motion changes
perl -pi -e 's/`Hold each /`Hold Each /' index.html

# The logo's fade plays once and stays on the logo; in the embed it goes round
# again: hold on the logo, break up and come back, hold, and so on.
# Each new round is announced (an "emb:loop" event on window, with the round's
# number), so embed.js can change the colours between rounds. Fly in already
# goes round; it only gets the announcement.
perl -pi -e 's/^(\s*)(const run = steps \+ lag, j = Math\.min\(run, Math\.max\(0, n - hold\)\);)/${1}{ const cyc = hold + steps + lag + 1; embLoop(Math.floor(n \/ cyc)); n = n % cyc; } \/\/ embed: loops\n${1}${2}/; s/^(\s*)(const cyc = D \+ PAUSE, t = .*)$/${1}${2}\n${1}embLoop(Math.floor(n \/ fps \/ cyc)); \/\/ embed: loops/' logo.js
cat >> logo.js <<'JS'

// embed: tells the page each time a looping logo motion starts a new round
let embRound = null;
function embLoop(k){
  if(k === embRound) return;
  embRound = k;
  dispatchEvent(new CustomEvent('emb:loop', {detail: k}));
}
JS
[ "$(grep -c "embed: loops" logo.js)" = 2 ] || { echo "sync.sh: the logo loop patch no longer matches logo.js" >&2; exit 1; }

# Play / Stop becomes Play / Pause: pausing holds the frame on screen, and
# playing again carries on from it. Any other stop (a tab, a new setting)
# still resets, so the motion starts again from the beginning.
perl -0pi -e 's/function stopMotion\(\) \{\n  anim\.on = false;/function stopMotion(pause) { \/\/ embed: pause\n  anim.paused = !!pause;\n  anim.on = false;/; s/(\$\("play"\)\.textContent = "Play";\n)(  if \(target === "logo"\) logoMod\?\.still\(\);)/${1}  if (pause) return; \/\/ embed: pause\n${2}/; s/(function startMotion\(\) \{\n[^\n]*\n  anim\.on = true;\n)  anim\.beat = 0;/${1}  if (!anim.paused) anim.beat = 0; \/\/ embed: pause\n  anim.paused = false;/; s/\(anim\.on \? stopMotion\(\) : startMotion\(\)\)/(anim.on ? stopMotion(true \/* embed: pause *\/) : startMotion())/' index.html
[ "$(grep -c "embed: pause" index.html)" = 4 ] || { echo "sync.sh: the pause patch no longer matches pixel-lace.html" >&2; exit 1; }

# Photos: each photo as it comes in is announced ("emb:photo" on window), so
# embed.js can change the colours photo by photo, as the logo does by round.
perl -pi -e 's/^(\s*)(const i = Math\.floor\(k \/ leg\), j = \(i \+ 1\) % seqGrids\.length;)$/${1}${2}\n${1}{ const r = Math.floor(n \/ leg); if (anim.embPhoto !== r) { anim.embPhoto = r; setTimeout(() => dispatchEvent(new CustomEvent("emb:photo", { detail: r }))); } } \/\/ embed: photo rounds/' index.html
[ "$(grep -c "embed: photo rounds" index.html)" = 1 ] || { echo "sync.sh: the photo rounds patch no longer matches pixel-lace.html" >&2; exit 1; }

echo "Synced from $LEROY ($(git -C "$LEROY" rev-parse --short HEAD))"
