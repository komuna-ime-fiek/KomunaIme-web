# Testimi (Faza 6)

Ky dokument mbledh listën e kontrollit të cilësisë (pika 7.1 e dokumentimit), skenarët e testimit dhe rezultatet sipas browser-ave. Çdo anëtar teston në browser-in që e ka në tabelë dhe shkruan rezultatin këtu dhe te README.

## 1. Lista e kontrollit

Kontrolli automatik u bë më 18 dhjetor 2026 në Chromium, për 13 faqet dhe për versionin React, në 9 gjerësi: 320, 375, 520, 521, 600, 800, 801, 1024 dhe 1920 px (kufijtë e breakpoint-eve të ligjëratës 5). Për aksesueshmërinë u përdor [axe-core](https://github.com/dequelabs/axe-core) me rregullat WCAG 2 A dhe AA.

| Kriteri | Chromium (automatik) | Firefox | Edge | Telefon |
| --- | --- | --- | --- | --- |
| Çdo faqe punon në desktop, tablet dhe telefon pa scroll horizontal | ✓ 13 faqe + React, 9 gjerësi | | | |
| Kartat: 1 kolonë deri në 520px, 2 deri në 800px, 3 mbi 800px; hamburger deri në 800px | ✓ | | | |
| Butonat, tab-et dhe nën-navigimi ≥ 44px në telefon | ✓ | | | |
| Printimi: pa header, menu e footer; dëftesa printohet vetëm | ✓ PDF A4 | | | |
| Navigimi është i njëjtë kudo dhe faqja aktive dallohet | ✓ | | | |
| Çdo buton, lidhje dhe kartë ka hover dhe focus të dukshëm | ✓ fokusi: vijë 3 px | | | |
| Çdo formë tregon gabimin pranë fushës dhe mesazh suksesi | ✓ 9 forma | | | |
| Çdo imazh ka `alt` përshkrues | ✓ | | | |
| Çdo faqe ka `title` dhe `meta description` unike | ✓ 14 tituj të ndryshëm | | | |
| Faqja përdoret vetëm me tastierë (Tab, Enter, Esc) | ✓ "Kalo te përmbajtja" e para; dëftesa mbyllet me Esc | | | |
| Nuk ka gabime në Console | ✓ 3 role × 2 gjerësi | | | |
| axe: asnjë gabim "serious" ose "critical" | ✓ 14/14 | | | |
| HTML i vlefshëm (html-validate) | ✓ 13/13 | | | |

## 2. Skenarët e testimit

Bëji me Live Server, në një ditë pune mes orës 08:00 dhe 16:00. Para fillimit: paneli i drejtuesve → "Rivendos të dhënat demo".

| # | Skenari | Rezultati i pritur |
| --- | --- | --- |
| 1 | Si qytetar, rezervo "Certifikatë e lindjes" për nesër | Del numri A-0xx, dokumentet dhe termini te "Terminet e mia" |
| 2 | Provo një të shtunë, ose një orë të kaluar sot | Forma i refuzon |
| 3 | Hap `radha.html` në tab tjetër; si zyrtar kliko "Thirr numrin tjetër" | Numri në radhë ndryshon pa refresh |
| 4 | Si qytetar rezervo "Informatë mbi planin" për sot; si zyrtar: Erdhi → Thirr → Përfundo | Hapet lënda me kod; kodi del te "Terminet e mia" dhe te njoftimet në ballinë |
| 5 | Gjurmo një kod demo te `lenda.html` | Statusi, afati me numërim mbrapsht, vija kohore, parashikimi |
| 6 | Si zyrtar kalo një lëndë "Në shqyrtim"; dil dhe hyr si qytetar | Njoftimi del në ballinë dhe te llogaria |
| 7 | Te `buxheti.html` kalo nëpër tab-et me shigjeta; përdor kalkulatorin | Sankey, treemap, ndarja e shumës sipas kategorive |
| 8 | Si qytetar propozo "Klasë në natyrë për shkollën e lagjes Dardania" | Del paralajmërimi për propozim të ngjashëm |
| 9 | Voto te `voto.html?lagja=qendra` me numër personal 10-shifror | Dëftesa me kod; vota e dytë me të njëjtin numër refuzohet |
| 10 | Verifiko kodin e dëftesës te `rezultatet.html`; kliko "Simulo shumicë dhe pakicë" | Vota gjendet; kolonat Greedy dhe Equal Shares ndryshojnë |
| 11 | Si drejtues shpall fituesit; hap `realizimi.html` | Fituesit dalin me progresin |
| 12 | Hap paneli-drejtuesve.html | Katër treguesit me vlera; tabela e lagjeve |
| 13 | Te `harta.html` ngjyros sipas pjesëmarrjes | Legjenda në ‰ dhe votuesit te paneli i lagjes |
| 14 | Hap versionin React nga `voto.html` dhe voto | Dëftesa verifikohet te `rezultatet.html` |
| 15 | Shkëput internetin dhe hap `index.html` | jQuery ngarkohet nga `js/jquery-4.0.0.min.js`; menyja, pyetjet dhe toast-et punojnë |
| 16 | Te `propozo.html` zgjidh një foto GIF | Gabimi pranë fushës: "Ky lloj fotoje nuk pranohet" |

Skenarët 1–16 kaluan të gjithë në Chromium me teste automatike (Playwright), më 18 dhjetor 2026.

## 3. Browser-at

| Browser-i | Pajisja | Kush teston | Data | Skenarët | Shënime |
| --- | --- | --- | --- | --- | --- |
| Google Chrome | Laptop | Ylli dhe Rinesi | | /16 | |
| Mozilla Firefox | Laptop | Era | | /16 | |
| Microsoft Edge | Laptop | Gjelbrimi | | /16 | |
| Safari ose Chrome | Telefon | Erblina | | /16 | Për telefon përdor GitHub Pages (`https://`), shih `docs/faza-1.md` |

Kur gjen gabim: hap issue me etiketën `faza-6`, me hapat për ta përsëritur dhe screenshot.

## 4. Kufizimet e njohura

- Pa server, të dhënat mbeten në browser-in ku u krijuan. Votimi në demo bëhet me radhë në një laptop (modaliteti kiosk).
- Në të njëjtin browser mund të jetë i kyçur vetëm një përdorues. Për të treguar njoftimin te qytetari, zyrtari del dhe hyn qytetari.
- Versioni React me `npm run dev` hapet në port tjetër dhe s'e sheh localStorage-in e faqes kryesore; për demo përdoret `react-voto/build` me Live Server.
- Kodi SMS është i simuluar; siguria e votimit demonstron parimet, jo siguri reale.
