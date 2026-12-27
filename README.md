# Komuna Ime

Platformë 3-në-1 për marrëdhënien e qytetarit me komunën, e ndërtuar vetëm me HTML, CSS dhe JavaScript (pa server):

| Moduli | Momenti | Çka zgjidh |
| --- | --- | --- |
| **Termini** | Para shërbimit | Radhët e gjata dhe dokumentet që mungojnë |
| **Ku është lënda ime?** | Pas dorëzimit | Kërkesat që humbin pa gjurmë |
| **Zëri i Lagjes** | Vendimmarrja | Buxheti i pakuptueshëm dhe pjesëmarrja e ulët |

Projekt grupor për lëndën **Programimi në Ueb nga ana e Klientit**, FIEK, Universiteti i Prishtinës (2026/27).
Mësimdhënëse: Prof. Ass. Dr. Dhuratë Hyseni dhe Ass. MSc. Ariana Kadriu.

- **Faqja live:** https://komuna-ime-fiek.github.io/KomunaIme-web/
- **Versioni React i votimit:** https://komuna-ime-fiek.github.io/KomunaIme-web/react-voto/build/index.html
- **Kodi:** https://github.com/komuna-ime-fiek/KomunaIme-web

## Ekipi

| Anëtari | Emri | GitHub | Përgjegjësia | Faqet dhe skedarët |
| --- | --- | --- | --- | --- |
| 1 | Yll Jakupi | [@ylljakup1](https://github.com/ylljakup1) | Termini, ballina dhe dizajni | `index`, `termini`, `radha`, `css/style.css`, `css/termini.css`, `img/`, `js/ui.js`, `js/termini.js`, `js/ballina.js`, `js/jquery-4.0.0.min.js`, `data/sherbimet.json`; React: `main.jsx`, `theme.js`, `Layout.jsx` |
| 2 (Lead) | Rines Kastrati | [@rineskastrati-bot](https://github.com/rineskastrati-bot) | Lënda, panelet, bërthama, React dhe organizimi i GitHub-it | `lenda`, `hyrja`, `paneli-zyrtarit`, `paneli-drejtuesve`, `css/lenda.css`, `js/storage.js`, `js/forma.js`, `js/llogaria.js`, `js/lenda.js`, `js/indeksi.js`, `data/perdoruesit.json`, `docs/`; React: projekti Vite, `ki.js` dhe `build/` |
| 3 | Era Aliu | [@eraaliu-3](https://github.com/eraaliu-3) | Zëri i Lagjes: buxheti dhe realizimi | `buxheti`, `realizimi`, `js/zeri.js`, `css/zeri.css`, `data/buxheti.json`; React: `ProjectList.jsx`, `ProjectCard.jsx` |
| 4 | Erblina Krasniqi | [@ERBLINA3](https://github.com/ERBLINA3) | Zëri i Lagjes: votimi dhe algoritmet | `voto`, `rezultatet`, `css/voto.css`, `js/voto.js`, `js/rezultatet.js`, `js/algoritmet.js`, `data/propozimet.json`; React: `App.jsx`, `BudgetBar.jsx`, `Cart.jsx` |
| 5 | Gjelbrim Morina | [@gjelbrimmorina1-sketch](https://github.com/gjelbrimmorina1-sketch) | Zëri i Lagjes: propozimet dhe harta (nga Faza 2) | `propozo`, `harta`, `js/propozimet.js`, `js/ngjashmeria.js`, `js/harta.js`, `css/propozimet.css`, `data/lagjet.json`; React: `siguria.js`, `Verification.jsx`, `ReceiptDialog.jsx` |

Në `css/style.css` secili ka seksionin e vet: 1–8, 12 dhe 13 Ylli, 9 Rinesi, 10 Era, 11 Erblina. Nga Faza 2 stilet e reja shkojnë në skedarin CSS të modulit (`css/termini.css`, `lenda.css`, `zeri.css`, `voto.css`, `propozimet.css`). Harta dhe propozimet i bëri Era në Fazën 1; nga Faza 2 i ka Gjelbrimi.

## Si hapet projekti

Skedarët JSON lexohen me `fetch`, prandaj projekti **nuk** hapet me dy klikime mbi `index.html` (faqja tregon një mesazh nëse e bën këtë).

1. **VS Code + Live Server:** instalo shtesën *Live Server*, kliko me të djathtën mbi `index.html` → *Open with Live Server*.
2. **Pa VS Code:** në dosjen e projektit ekzekuto `python -m http.server 5500` dhe hap `http://localhost:5500`.
3. **Online dhe në telefon:** https://komuna-ime-fiek.github.io/KomunaIme-web/ (GitHub Pages nga dega `main`). Faqja hapet me `https://`, prandaj punon gjithçka.

### Llogaritë demo

| Roli | Email | Fjalëkalimi | Ku shkon pas hyrjes |
| --- | --- | --- | --- |
| Qytetar | `qytetar@komunaime.test` | `Qytetar2026` | Ballina |
| Zyrtar (Urbanizmi) | `zyrtar@komunaime.test` | `Zyrtar2026` | Paneli i zyrtarit |
| Drejtues | `drejtues@komunaime.test` | `Drejtues2026` | Paneli i drejtuesve |

Në `hyrja.html` ka butona që e plotësojnë formën me këto llogari. Në `paneli-drejtuesve.html` butoni **Rivendos të dhënat demo** fshin gjithçka nga browser-i dhe i rikthen të dhënat fillestare.

## Struktura

```
komuna-ime/
├── index.html               Ballina (kërkesat e projektit grupor: h1, hr, ol/ul, 3 img, 3+ lidhje, pre/code, tabela)
├── termini.html, radha.html                          Moduli Termini
├── lenda.html                                        Moduli Ku është lënda ime?
├── buxheti.html, harta.html, propozo.html,
│   voto.html, rezultatet.html, realizimi.html        Moduli Zëri i Lagjes
├── paneli-zyrtarit.html, paneli-drejtuesve.html      Panelet (të mbrojtura sipas rolit)
├── hyrja.html                                        Hyrja, regjistrimi dhe "Llogaria ime"
├── css/
│   ├── style.css            Stili i përbashkët, mobile-first, i ndarë në seksione sipas anëtarëve
│   └── termini.css, lenda.css, zeri.css, voto.css, propozimet.css   Stilet e moduleve (nga Faza 2), një skedar për anëtar
├── js/
│   ├── storage.js           Bërthama: localStorage, JSON, llogaritë, hash, njoftimet, makina e gjendjeve
│   ├── forma.js             Validimi i formave (gabimi nën fushë, aria-describedby)
│   ├── ui.js                jQuery: menyja hamburger, toast-et, zona e llogarisë, mbrojtja e faqeve, pyetjet
│   ├── llogaria.js          Faqja hyrja.html
│   ├── termini.js           Termini, radha live, parashikimi i pritjes, radha në panelin e zyrtarit
│   ├── ballina.js           Ballina: "Komuna sot" dhe njoftimet e mia
│   ├── lenda.js             Gjurmimi i lëndës, afati, parashikimi, lëndët në panele, lënda nga termini
│   ├── indeksi.js           Indeksi i performancës në panelin e drejtuesve
│   ├── zeri.js              Buxheti (tab-et, Sankey, treemap, kalkulatori) dhe Realizimi
│   ├── propozimet.js        Forma Propozo dhe vlerësimi i propozimeve në panel
│   ├── ngjashmeria.js       Zbulimi i propozimeve të ngjashme: TF-IDF, kosinus, distanca
│   ├── harta.js             Harta SVG e lagjeve (komponent i ripërdorshëm)
│   ├── voto.js              Faqja Voto: verifikimi me kod, dëftesa, modaliteti kiosk
│   ├── rezultatet.js        Faqja Rezultatet: greedy kundër Equal Shares, lista publike, shpallja
│   ├── algoritmet.js        Greedy, Method of Equal Shares, votat demo
│   └── jquery-4.0.0.min.js  Rezervë lokale kur CDN-ja nuk arrihet (p.sh. pa internet në prezantim)
├── data/
│   ├── sherbimet.json       Shërbimet, dokumentet e nevojshme, afatet ligjore, orari i sporteleve
│   ├── lagjet.json          18 lagje: forma SVG, popullsia (vlerësim), buxheti i votimit
│   ├── buxheti.json         Buxheti 2026 i Prishtinës: kategoritë, burimet, drejtoritë, 45 projekte kapitale
│   ├── propozimet.json      90 propozime shembull (5 për lagje) për votimin
│   └── perdoruesit.json     Tri llogaritë demo (vetëm hash-i i fjalëkalimit)
├── img/                     Logo dhe ilustrimet SVG
├── docs/                    Plani, fazat, testimi, raporti dhe prezantimi
├── react-voto/              Faqja Voto me React dhe Material UI (src/ dhe build/), shih react-voto/README.md
├── scripts/                 Krijon etiketat dhe issues në GitHub me `gh` (fazat 1–2 dhe 3–7)
└── .github/                 Shabllonet e pull-request-it dhe të issue-ve
```

## Të dhënat

Pa server nuk ka databazë. Skedarët JSON mbajnë të dhënat fillestare (vetëm lexim), ndërsa localStorage mban gjithçka që krijojnë përdoruesit. Çdo lexim dhe shkrim kalon nga `storage.js`.

| Ku ruhet | Çelësi | Fushat kryesore |
| --- | --- | --- |
| JSON | `sherbimet` | id, emri, drejtoria, dokumentet_e_nevojshme, kohezgjatja_mesatare, krijon_lende, afati_ligjor_dite |
| JSON | `lagjet` | id, emri, forma (path SVG), qendra, popullsia, buxheti_i_ndare |
| JSON | `buxheti` | kategorite_ekonomike, burimet_e_financimit, investimet_sipas_drejtorive, projektet_kapitale |
| localStorage | `ki_perdoruesit` | id, emri, email, roli, lagje_id, kripa, hash_fjalekalimi |
| localStorage | `ki_njoftimet` | id, user_id, teksti, lexuar |
| localStorage | `ki_terminet` | id, user_id, sherbim_id, data, ora, numri, sporteli, koha_e_sherbimit, statusi |
| localStorage | `ki_lendet` | id, kodi_gjurmimit, user_id, lloji, drejtoria, statusi, afati |
| localStorage | `ki_historia_e_statuseve` | id, objekti {lloji, id}, statusi_i_vjeter, statusi_i_ri, koha, zyrtar_id, shenimi |
| localStorage | `ki_propozimet` | id, lagje_id, titulli, pershkrimi, pika_ne_harte, kategoria, kostoja, statusi |
| localStorage | `ki_identitetet_votimit` | hash_identiteti, lagje_id, ka_votuar |
| localStorage | `ki_votat` | id, lagje_id, projektet, kostoja, hash_defteses, data (pa orë dhe pa lidhje me identitetin) |

**Burimet:** buxheti nga [Raporti financiar buxhetor i Komunës së Prishtinës, janar–mars 2026](https://prishtina.rks-gov.net/wp-content/uploads/2026/04/1.Raporti-financiar-buxhetor-i-Komunes-se-Prishtines-janar-mars-2026-TM-1-L.pdf); dokumentet dhe afatet e shërbimeve të urbanizmit nga [Udhëzuesi për qytetarë](https://prishtinaonline.com/uploads/udhezues_per_qytetare.pdf); afati për qasje në dokumente publike nga [Instituti GAP](https://www.institutigap.org/documents/34178_QasjaDokumentePublike2.pdf). Afatet me `"afati_burimi": "demo"` janë shembuj. Harta është skematike dhe popullsia e lagjeve është vlerësim ilustrues.

## Bërthama `KI` (storage.js) shkurt

Çdo faqe ngarkon `storage.js` dhe `ui.js`. Kodi i faqes nis kështu:

```js
document.addEventListener('DOMContentLoaded', async () => {
  await KI.gati();                                   // garanton të dhënat fillestare
  const { lagjet } = await KI.ngarkoJSON('lagjet');  // JSON me cache
  const propozimet = KI.koleksion('propozimet').filtro((p) => p.lagje_id === 'dardania');
});
```

| Funksioni | Çka bën |
| --- | --- |
| `KI.koleksion(emri).gjithe() / gjej(id) / filtro(fn) / shto(obj) / perditeso(id, ndr) / fshi(id)` | CRUD mbi localStorage (instancë e `class Koleksion`) |
| `KI.koleksion(emri).madhesia`, `.emri` | Getter-a: sa elemente ka, emri i koleksionit |
| `KI.llogaria.hyr(email, fj)`, `.regjistrohu({...})`, `.dil()`, `.aktual()`, `.kaRol('zyrtar')` | Llogaritë dhe rolet |
| `KI.makina.krijo('lende', obj)` | Krijon me statusin fillestar dhe e shënon në histori |
| `KI.makina.ndryshoStatusin('lende', id, 'ne_shqyrtim')` | Kalim i kontrolluar; njofton pronarin; hedh Error për kalim të palejuar |
| `KI.makina.hapatEArdhshem('lende', statusi)`, `KI.makina.historia('lende', id)` | Për butonat e panelit dhe vijën kohore |
| `KI.kodi.gjenero()` → `"KI-2026-000001"` | Kodi i gjurmimit (padStart) |
| `KI.njoftimet.njofto(user_id, teksti)`, `.tePalexuara()` | Njoftimet (`class Njoftimet extends Koleksion`) |
| `KI.siguria.sha256(tekst)`, `.kodVerifikimi()` | Hash-i i identitetit dhe kodi 6-shifror i votimit |
| `KI.format.euro(12500)` → `"12.500 €"`, `.data(d)` → `"dd.mm.yyyy"`, `.diteMes(a, b)`, `.shtoDitePune(d, n)`, `.normalizo(t)` | Datat dhe stringjet |
| `KI.validimi.email(v)`, `.telefoni(v)`, `.kodi(v)` | Rregullat: kthejnë `''` ose mesazhin e gabimit |
| `KI.forma.lidh(forma, rregullat, kurEshteValide)` | Validim gjatë shkrimit dhe para dërgimit |
| `KI.ui.toast(mesazhi, 'sukses')` | Mesazh i shkurtër (jQuery `.animate()`) |

Ngjarja `ki:ndryshim` dërgohet në `window` sa herë ndryshon një koleksion, edhe kur ndryshimi vjen nga një tab tjetër (për radhën live).

## Rregullat e ekipit

- Asnjë commit direkt në `main`: çdo detyrë punohet në branch (`feature/termini-rezervimi`, `fix/lenda-afati`) dhe hyn me pull-request.
- Çdo PR lidhet me issue-n (`Closes #12`), ka përshkrim dhe screenshot për ndryshimet vizuale. Lead-i bën review dhe merge; PR-të e Lead-it i shqyrton një anëtar tjetër.
- Një funksionalitet shkruhet ose i tëri me jQuery, ose i tëri me JavaScript vanilla, jo i përzier.
- Në `style.css` secili punon në seksionin e vet (shih komentin në krye të skedarit). Stilet e reja nga Faza 2 shkojnë në skedarin CSS të modulit tënd, që PR-të të mos kenë konflikte.
- Para çdo merge: lista e kontrollit në shabllonin e PR-së (pa gabime në Console, pa scroll horizontal në telefon, etj.).

## Dizajni responziv (Ligjërata 5)

CSS-i është mobile-first, me breakpoint-et e ligjëratës. Stilet bazë janë për telefon; media queries shtojnë kolona kur ekrani zgjerohet.

| Kategoria | Gjerësia | Media query | Kartat | Header-i |
| --- | --- | --- | --- | --- |
| Mobile | deri në 520px | (stilet bazë) | 1 kolonë | menyja hamburger |
| Tablet | 521px – 800px | `@media (min-width: 521px)` | 2 kolona | menyja hamburger |
| Desktop | mbi 800px | `@media (min-width: 801px)` | 3 kolona, kolonë anësore | menyja në rresht |

- Kolonat shkruhen me `repeat(2, minmax(0, 1fr))`, që një tekst ose tabelë e gjatë të mos shkaktojë scroll horizontal.
- Footer-i dhe faqet me kolonë anësore (Termini, Harta, Voto) përdorin `grid-template-areas`.
- Tabelat e gjera janë brenda `.tabela-mbajtesi` me `overflow-x: auto`: në telefon rrëshqiten anash.
- Butonat dhe lidhjet e menysë janë së paku 44px në telefon dhe tablet.
- `@media print` me `@page { size: A4; margin: 1cm; }`: në letër nuk dalin header-i, menyja, butonat dhe footer-i.
- Versioni React përdor të njëjtat breakpoint-e (`theme.js`: `sm: 521`, `md: 801`).

## Testimi në browser-a

Lista e kontrollit, 16 skenarët dhe rezultatet automatike janë te [`docs/testimi.md`](docs/testimi.md). Secili shënon këtu browser-in që e testoi.

| Browser-i | Pajisja | Kush teston | Data | Rezultati |
| --- | --- | --- | --- | --- |
| Google Chrome | Laptop | Ylli dhe Rinesi | | |
| Mozilla Firefox | Laptop | Era | | |
| Safari ose Chrome | Telefon | Erblina | Chrome | Telefon | Erblina | 28.12.2026 | ✓ Punon, pa gabime |
| Microsoft Edge | Laptop | Gjelbrimi | | |

## Fazat

Plani i plotë me datat dhe portat e kontrollit është te [`docs/plani.md`](docs/plani.md). Çka u bë në fazën 1 dhe si futet në GitHub: [`docs/faza-1.md`](docs/faza-1.md). Fazat 2–7 dhe kush çka ka: [`docs/fazat-2-7.md`](docs/fazat-2-7.md). Testimi: [`docs/testimi.md`](docs/testimi.md). Raporti: [`docs/raporti.md`](docs/raporti.md). Prezantimi: [`docs/prezantimi.md`](docs/prezantimi.md).

## Kufizimet e prototipit

- Pa server, të dhënat mbeten vetëm në browser-in ku u krijuan; dy pajisje nuk i shohin të dhënat e njëra-tjetrës.
- Kushdo që hap DevTools mund t'i ndryshojë të dhënat në localStorage: siguria e votimit demonstron parimet, jo siguri reale.
- Fjalëkalimet dhe numri personal nuk ruhen kurrë të lexueshëm, vetëm si hash.
- Rezultati i votimit është këshillues; vendimin për buxhetin e merr Kuvendi Komunal.
