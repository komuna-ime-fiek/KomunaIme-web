#!/usr/bin/env bash
# Krijon etiketat dhe issues të fazave 3–7 në GitHub, një ose më shumë për secilin anëtar.
# Kërkon GitHub CLI të kyçur:  gh auth login
# Përdorimi (Git Bash):        ./scripts/krijo-issues-faza-3-7.sh komuna-ime-fiek/KomunaIme-web
# Në fund shtyp numrat e issues; secili i vendos te PR-ja si "Closes #…".
set -euo pipefail

REPO="${1:?Përdorimi: ./scripts/krijo-issues-faza-3-7.sh komuna-ime-fiek/KomunaIme-web}"

etiketa() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force >/dev/null; echo "etiketa: $1"; }

etiketa faza-3 "d4c5f9" "Faza 3: Funksionet e avancuara"
etiketa faza-4 "fef2c0" "Faza 4: Integrimi"
etiketa faza-5 "bfe5bf" "Faza 5: Projekti React"
etiketa faza-6 "f9d0c4" "Faza 6: Testimi"
etiketa faza-7 "c2e0c6" "Faza 7: Prezantimi"

issue() {
  local titulli="$1" etiketat="$2" trupi="$3" url
  url=$(gh issue create --repo "$REPO" --title "$titulli" --label "$etiketat" --body "$trupi")
  echo "#${url##*/}  $titulli"
}

# ---------------- Anëtari 1 · Ylli
issue "Termini: parashikimi i pritjes me medianë dhe regresion" "js,faza-3" \
"**Anëtari 1** — Mediana sipas shërbimit dhe orës, regresioni linear mbi orën e ditës, grafiku SVG te radha.html."
issue "Integrimi: termini krijon lëndë dhe ballina 'Komuna sot'" "js,faza-4" \
"**Anëtari 1** — Ngjarja ki:termini-perfundoi kur përfundon një kërkesë me afat ligjor; kodi i lëndës te 'Terminet e mia'; ballina me numrat live dhe njoftimet."
issue "React: tema e Material UI, main.jsx dhe Layout" "react,faza-5" \
"**Anëtari 1** — theme.js me ngjyrat e platformës, AppBar dhe footer."
issue "Testimi: lista e kontrollit dhe browser-at" "docs,faza-6" \
"**Anëtari 1** — docs/testimi.md; Chrome, Firefox, Edge dhe telefon; tabela e testimit te README."

# ---------------- Anëtari 2 · Rinesi (Lead)
issue "Lënda: parashikimi i kohës së trajtimit" "js,faza-3" \
"**Anëtari 2** — Mediana dhe percentili 80 i lëndëve të mbyllura të të njëjtit lloj."
issue "Integrimi: Indeksi i performancës në panelin e drejtuesve" "js,faza-4" \
"**Anëtari 2** — Katër treguesit nga tri modulet, numrat e animuar, pjesëmarrja sipas lagjeve; lenda.js hap lëndën nga termini."
issue "React: projekti Vite, ura me localStorage dhe build-i" "react,faza-5" \
"**Anëtari 2** — package.json, vite.config.js, src/ki.js, src/data, react-voto/build."
issue "Raporti dhe skenari i prezantimit" "docs,faza-7" \
"**Anëtari 2** — docs/raporti.md dhe docs/prezantimi.md; prova e demo-s me të pesë anëtarët."

# ---------------- Anëtari 3 · Era
issue "Realizimi: projektet fituese dhe progresi" "js,faza-4" \
"**Anëtari 3** — Projektet e ciklit 2025, përmbledhja dhe progresi i realizimit."
issue "React: ProjectList dhe ProjectCard" "react,faza-5" \
"**Anëtari 3** — Filtri sipas kategorisë (state), karta me Checkbox dhe prop-i disabled."

# ---------------- Anëtari 4 · Erblina
issue "Rezultatet: Method of Equal Shares dhe simulimi" "js,faza-3" \
"**Anëtari 4** — Equal Shares me plotësim greedy, krahasimi me greedy, simulimi shumicë/pakicë, shpallja e fituesve."
issue "React: App, BudgetBar dhe Cart" "react,faza-5" \
"**Anëtari 4** — State-i i shportës te App, spent si vlerë e derivuar, LinearProgress, lidhja nga voto.html."

# ---------------- Anëtari 5 · Gjelbrimi
issue "Propozimet: vlerësimi në panel dhe zbulimi i propozimeve të ngjashme" "js,faza-3" \
"**Anëtari 5** — Vlerësimi i propozimeve në panelin e zyrtarit, pikat në hartë, TF-IDF + kosinus + distanca para dërgimit."
issue "Integrimi: harta sipas pjesëmarrjes dhe propozimeve" "js,faza-4" \
"**Anëtari 5** — harta.html ngjyros lagjet sipas investimeve, pjesëmarrjes në votim ose propozimeve; votuesit te paneli i lagjes."
issue "React: verifikimi me kod dhe dialogu i dëftesës" "react,faza-5" \
"**Anëtari 5** — Verification.jsx me Snackbar, ReceiptDialog.jsx, siguria.js (SHA-256 dhe kodi i dëftesës)."

echo "Gati. Caktoji issues secilit anëtar te board-i dhe jepu numrat për 'Closes #…'."
