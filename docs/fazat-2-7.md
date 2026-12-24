# Fazat 2–7: nga modulet te prezantimi

Faza 1 (themelet) është në `main`. Ky dokument përshkruan çka u ndërtua në fazat 2–7, kush çka ka, dhe si testohet. Secili anëtar ka skedarët e vet, që pull-request-et të mos kenë konflikte.

## Kush çka ka

Ekipi ka 5 anëtarë: Gjelbrim Morina u bashkua në Fazën 2 dhe mori propozimet dhe hartën, që Era i kishte në Fazën 1.

| Anëtari | Projekti kryesor | Projekti React | Dokumentet |
| --- | --- | --- | --- |
| 1 · Ylli | `index.html`, `termini.html`, `radha.html`, `js/termini.js`, `js/ballina.js`, `css/termini.css`, `css/style.css` | `main.jsx`, `theme.js`, `Layout.jsx` | `docs/testimi.md` |
| 2 · Rinesi (Lead) | `lenda.html`, `paneli-zyrtarit.html`, `paneli-drejtuesve.html`, `js/lenda.js`, `js/indeksi.js`, `js/storage.js`, `css/lenda.css` | konfigurimi i Vite, `ki.js`, `src/data`, `build/`, `README.md` | `README.md`, `docs/`, `scripts/` |
| 3 · Era | `buxheti.html`, `realizimi.html`, `js/zeri.js`, `css/zeri.css` | `ProjectList.jsx`, `ProjectCard.jsx` | — |
| 4 · Erblina | `voto.html`, `rezultatet.html`, `js/voto.js`, `js/rezultatet.js`, `js/algoritmet.js`, `css/voto.css` | `App.jsx`, `BudgetBar.jsx`, `Cart.jsx` | — |
| 5 · Gjelbrimi | `propozo.html`, `harta.html`, `js/propozimet.js`, `js/ngjashmeria.js`, `js/harta.js`, `css/propozimet.css` | `Verification.jsx`, `ReceiptDialog.jsx`, `siguria.js` | — |

Faqet që mbledhin të dhëna nga shumë module (ballina, paneli i zyrtarit, paneli i drejtuesve, harta) ngarkojnë skriptet e moduleve të tjera, por nuk i ndryshojnë ato.

**Rendi i merge-it:** PR-të e Yllit, Erës, Erblinës dhe Gjelbrimit mund të hyjnë në çfarëdo rendi. **PR-ja e Rinesit hyn e fundit**, sepse panelet dhe `react-voto/build` varen nga skedarët e të tjerëve. Kodi i çdo moduli e kontrollon nëse moduli tjetër është ngarkuar (`KI.lenda?.pergatit?.()`), prandaj asgjë nuk prishet gjatë merge-ave.

## Faza 2: Modulet bazë

- **Termini:** orët e lira sipas orarit dhe sporteleve, rezervimi me validim, "Terminet e mia" me anulim, lirimi pas 10 minutash, radha live (edhe nga tab-i tjetër), paneli i radhës.
- **Lënda:** gjurmimi me kod (edhe `lenda.html?kodi=…`), afati ligjor me numërim mbrapsht, vija kohore, regjistrimi dhe kalimet e statusit në panel, njoftimi i qytetarit.
- **Buxheti:** tab-et me jQuery, diagrami Sankey, treemap-i (squarify rekursiv), kalkulatori i tatimit.
- **Propozimet:** forma vetëm me hyrje, pika në hartë, foto e zvogëluar, vlerësimi në panel.
- **Voto dhe Rezultatet:** kodi SMS i simuluar, hash-i SHA-256 i identitetit, vota anonime, dëftesa, kioska, greedy, lista publike, shpallja e fituesve.

## Faza 3: Funksionet e avancuara

- Parashikimi i kohës në sportel: mediana sipas orës dhe regresioni linear (Termini).
- Parashikimi i kohës së trajtimit: mediana dhe percentili 80 (Lënda).
- Zbulimi i propozimeve të ngjashme: TF-IDF, ngjashmëria kosinus dhe distanca në hartë (Propozimet).
- Method of Equal Shares, krahasimi me greedy dhe simulimi shumicë/pakicë (Rezultatet).

## Faza 4: Integrimi

- **Termini → Lënda:** kur zyrtari përfundon një termin për kërkesë me afat ligjor, `termini.js` dërgon ngjarjen `ki:termini-perfundoi`; `lenda.js` e hap lëndën me kod, qytetari njoftohet dhe kodi del te "Terminet e mia".
- **Indeksi i performancës** (paneli i drejtuesve): koha mesatare e pritjes, lëndët brenda afatit, pjesëmarrja në votim, projektet e realizuara, me numra të animuar dhe tabelën sipas lagjeve.
- **Ballina "Komuna sot":** numri në sportel, sa presin, lëndët në trajtim, sa kanë votuar, dhe njoftimet e qytetarit të kyçur.
- **Harta:** lagjet ngjyrosen sipas investimeve, pjesëmarrjes në votim ose propozimeve.
- **Realizimi:** projektet fituese të ciklit 2025 dhe 2026, me progresin e realizimit.

## Faza 5: Voto me React

Dosja `react-voto/`: React me Vite dhe Material UI, me komponentët e dokumentimit (`App`, `BudgetBar`, `ProjectList`, `ProjectCard`, `Cart`, `ReceiptDialog`) dhe `Verification`. Versioni i ndërtuar (`react-voto/build`) hapet me Live Server dhe ndan localStorage-in me faqen kryesore: vota e dhënë në React del te Rezultatet. Hollësitë te [`react-voto/README.md`](../react-voto/README.md).

## Faza 6: Testimi

Lista e kontrollit, rezultatet e testeve dhe tabela e browser-ave: [`docs/testimi.md`](testimi.md).

Dizajni responziv u përshtat me ligjëratën 5: breakpoint-et 521px (tablet) dhe 801px (desktop), kartat 1 → 2 → 3 kolona me `repeat()` dhe `minmax(0, 1fr)`, `grid-template-areas` për footer-in dhe faqet me kolonë anësore, `@media print` me `@page` A4. Përmbledhja është te README, "Dizajni responziv".

## Faza 7: Prezantimi

Raporti: [`docs/raporti.md`](raporti.md). Skenari i prezantimit 15-minutësh, me tekstin e secilit: [`docs/prezantimi.md`](prezantimi.md).

## Të dhënat demo

Çdo modul krijon një herë të dhënat e veta demo: 20 ditë histori terminesh dhe radhën e sotme, 59 lëndë, 3 propozime për vlerësim, 5 projekte fituese të vitit 2025 dhe vota për të gjitha lagjet përveç Qendrës. Qendra mbetet bosh, që klasa të votojë aty gjatë prezantimit. "Rivendos të dhënat demo" në panelin e drejtuesve i rikthen të gjitha.
