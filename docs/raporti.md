# Komuna Ime · Raporti i projektit

**Lënda:** Programimi në Ueb nga ana e Klientit · FIEK, Universiteti i Prishtinës
**Mësimdhënëse:** Prof. Ass. Dr. Dhuratë Hyseni, Ass. MSc. Ariana Kadriu
**Ekipi:** Yll Jakupi, Rines Kastrati (Lead), Era Aliu, Erblina Krasniqi, Gjelbrim Morina
**Repository:** https://github.com/komuna-ime-fiek/KomunaIme-web
**Data:** dhjetor 2026

---

## 1. Problemi dhe zgjidhja

Marrëdhënia e qytetarit me komunën është e ngadaltë dhe e paqartë:

1. **Para shërbimit** qytetari pret orë të tëra në sportel dhe shpesh mëson aty se i mungon një dokument.
2. **Pas dorëzimit** kërkesa humbet në procedurë dhe qytetari s'di ku ndodhet.
3. **Në vendimmarrje** marrin pjesë pak qytetarë dhe shumica s'e dinë ku shkojnë paratë.

Komuna Ime është një website me tri module që i zgjidhin këto tri probleme:

| Moduli | Çka bën |
| --- | --- |
| **Termini** | Rezervimi i orës në sportel, lista e dokumenteve, radha live dhe parashikimi i pritjes |
| **Ku është lënda ime?** | Gjurmimi i kërkesës me kod, statusi, afati ligjor dhe njoftimet |
| **Zëri i Lagjes** | Buxheti i kuptueshëm, propozimet e qytetarëve, votimi për lagjen dhe realizimi |

Të tria ndajnë një bërthamë të përbashkët (llogaritë, njoftimet, harta, makina e gjendjeve, hash-i) dhe ushqejnë **Indeksin e performancës** së komunës. Platforma punon vetëm me HTML, CSS dhe JavaScript, pa server.

## 2. Ekipi dhe ndarja e punës

| Anëtari | Pjesa kryesore | Në React |
| --- | --- | --- |
| Yll Jakupi | Dizajni, ballina, Termini dhe radha live, testimi | Tema e Material UI dhe Layout |
| Rines Kastrati (Lead) | Bërthama (`storage.js`), Lënda, panelet, Indeksi, GitHub | Konfigurimi, ura me localStorage, build-i |
| Era Aliu | Buxheti (tab-et, Sankey, treemap, kalkulatori), Realizimi | ProjectList, ProjectCard |
| Erblina Krasniqi | Voto, Rezultatet, algoritmet greedy dhe Equal Shares | App, BudgetBar, Cart |
| Gjelbrim Morina | Propozimet, harta, zbulimi i propozimeve të ngjashme | Verification, ReceiptDialog |

Gjelbrimi u bashkua në Fazën 2. Pjesa e Erës u nda në dy (buxheti dhe propozimet), dhe secili mori skedarët e vet.

## 3. Teknologjitë

- **HTML5 semantik:** 13 faqe me `header`, `nav`, `main`, `section`, `article`, `aside`, `figure`, `dialog`; forma me `label`, `fieldset`, `legend`; tabela me `caption` dhe `scope`; `title` dhe `meta description` unike.
- **CSS3:** mobile-first me breakpoint-et e ligjëratës 5 (tablet `min-width: 521px`, desktop `min-width: 801px`), Grid me `repeat()`, `minmax(0, 1fr)` dhe `grid-template-areas`, Flexbox me `flex-wrap`, CSS variables për ngjyrat, pseudo-klasat (`:hover`, `:focus-visible`, `:checked`, `:has()`), animacione, `prefers-reduced-motion` dhe `@media print` me `@page` A4. Një skedar CSS për çdo modul.
- **JavaScript:** vanilla për modulet; `fetch` për JSON-at, `localStorage` për të dhënat, `map/filter/reduce`, `switch` (lloji i fotos te propozimi), datat, `CustomEvent`, `setInterval`, **Web Crypto** (SHA-256), SVG i vizatuar me DOM.
- **Klasat (ES6):** `class Koleksion` me fushë private `#emri`, getter-a (`emri`, `madhesia`) dhe metoda në prototip; `class Njoftimet extends Koleksion` me `super('njoftimet')`.
- **Rekursioni:** treemap-i i buxhetit ndahet me `squarify` rekursiv (rast bazë + thirrje për pjesën që mbetet).
- **jQuery 4.0.0** për header-in, toast-et (`.animate()`) dhe tab-et e buxhetit; ngarkohet nga CDN-ja dhe, nëse nuk arrihet, nga kopja lokale `js/jquery-4.0.0.min.js`.
- **React 18 me Vite** dhe **Material UI 6** për faqen Voto.
- **Git dhe GitHub:** organizatë, branch për çdo detyrë, pull-request me review, `main` i mbrojtur, issues dhe Projects board.

## 4. Arkitektura

```
            data/*.json (vetëm lexim)            localStorage "ki_*" (të dhënat e përdoruesve)
                       \                           /
                        js/storage.js  →  objekti global KI
       (llogaritë, koleksionet, makina e gjendjeve, njoftimet, hash-i, validimet)
            /              |                 |                    \
   termini.js         lenda.js       zeri.js · propozimet.js      voto.js · rezultatet.js
   ballina.js         indeksi.js     harta.js · ngjashmeria.js    algoritmet.js
```

- **Koleksionet** (`KI.koleksion('lendet')`) japin `gjithe`, `gjej`, `filtro`, `shto`, `perditeso` mbi localStorage.
- **Makina e gjendjeve** (`KI.makina`) lejon vetëm kalimet e sakta. P.sh. lënda: Dorëzuar → Në shqyrtim → (Kërkohen plotësime) → Vendim → Mbyllur. Çdo kalim ruhet me kohën dhe zyrtarin, dhe qytetari njoftohet.
- **Ngjarjet:** çdo ndryshim në localStorage njofton faqen me `ki:ndryshim`; browser-i e dërgon edhe te tab-et e tjera me ngjarjen `storage`. Kështu radha live ndryshon pa refresh.
- **Integrimi mes moduleve** bëhet me ngjarje, jo me thirrje direkte: kur zyrtari përfundon një termin për kërkesë me afat ligjor, `termini.js` dërgon `ki:termini-perfundoi` dhe `lenda.js` hap lëndën. Nëse `lenda.js` s'është në faqe, termini thjesht përfundon.

## 5. Modulet

**Termini.** Orët e lira llogariten nga orari (08:00–16:00, pushim 12:00–12:30) dhe nga 4 sportelet. Rezervimi jep numrin e radhës dhe listën e dokumenteve. Termini lirohet vetë pas 10 minutash nëse qytetari s'vjen. Radha live tregon numrin në sportel, sa presin dhe kohën e parashikuar.

**Ku është lënda ime?** Kodi `KI-2026-000123` kontrollohet me regex. Karta tregon drejtorinë, statusin, numërimin mbrapsht deri te afati ligjor dhe vijën kohore. Zyrtari i kalon lëndët në panel; drejtuesi sheh vonesat sipas drejtorive.

**Zëri i Lagjes.** Buxheti 2026 i Prishtinës (nga raporti TM1) shfaqet në tabela, diagram Sankey, treemap dhe kalkulator tatimi. Qytetari propozon projekt me pikë në hartë. Zyrtari e vlerëson dhe e pranon për votim. Qytetarët votojnë me buxhet virtual të lagjes, verifikohen me kod dhe marrin dëftesë. Rezultatet llogariten me dy metoda, dhe fituesit ndiqen deri në realizim.

**Indeksi i performancës.** Katër tregues nga tri modulet: koha mesatare e pritjes, lëndët e vendosura brenda afatit, pjesëmarrja në votim dhe projektet fituese të realizuara.

## 6. Algoritmet

| Algoritmi | Ku | Si punon |
| --- | --- | --- |
| Mediana + regresioni linear | Termini | Për çdo shërbim: mediana e kohës në çdo orë, dhe vija `koha = a + b × ora` me katroret më të vegjël. Parashikimi është mesatarja e të dyjave. |
| Mediana dhe percentili 80 | Lënda | Nga lëndët e mbyllura të të njëjtit lloj: koha tipike dhe kufiri ku vendosen 8 nga 10. |
| TF-IDF + kosinus + distanca | Propozimet | Teksti kthehet në fjalë me pesha (fjalët e rralla peshojnë më shumë). Ngjashmëria kosinus krahasohet me 75%, afërsia në hartë me 25%. Mbi 35% qytetari paralajmërohet. |
| Squarify (rekursiv) | Buxheti | Ndan sipërfaqen e treemap-it në katrorë sa më afër formës katrore. |
| Greedy | Rezultatet | Projektet renditen sipas votave dhe financohen me radhë derisa mbaron buxheti. |
| Method of Equal Shares | Rezultatet | Buxheti ndahet barabar mes votuesve; një projekt fiton kur mbështetësit e tij mund ta paguajnë. Paratë që mbesin plotësohen me greedy. |
| SHA-256 | Voto, hyrja | Numri personal ruhet vetëm si hash (që të mos votohet dy herë); kodi i dëftesës ruhet vetëm si hash; fjalëkalimet me PBKDF2. |

**Pse dy metoda?** Me greedy, një shumicë mund ta marrë gjithë buxhetin. Butoni "Simulo shumicë dhe pakicë" shton 70% votues që duan projektet e mëdha dhe 30% që duan të voglat. Me greedy fitojnë vetëm projektet e shumicës; me Equal Shares edhe pakica merr pjesën e saj, dhe pothuajse çdo votues ka së paku një projekt fitues.

## 7. React

Faqja Voto u ribë në `react-voto/` me komponentët e planifikuar: `App` mban state-in (`selectedIds`, `receipt`) dhe ua kalon me props `BudgetBar`, `ProjectList`, `ProjectCard`, `Cart`, `Verification` dhe `ReceiptDialog`. Totali (`spent`) llogaritet vetëm te `App`; karta që s'nxë më në buxhet merr `disabled`.

Versioni i ndërtuar hapet nga i njëjti server si faqja kryesore, prandaj ndan të njëjtin localStorage: vota e dhënë në React del te Rezultatet dhe dëftesa verifikohet atje.

| Aspekti | HTML, CSS, JS dhe jQuery | React dhe Material UI |
| --- | --- | --- |
| Përditësimi i ekranit | Me dorë: `innerHTML` pas çdo ndryshimi | Automatik kur ndryshon state-i |
| Gjendja | Variabla dhe localStorage | `useState` te `App`, e kaluar me props |
| Ripërdorimi | Funksione që gjenerojnë HTML | Komponentë të ripërdorshëm |
| Stilet | CSS i shkruar nga ekipi | Tema dhe komponentët e gatshëm të MUI |
| Kontrolli i buxhetit | Në event handler | Vlerë e derivuar dhe prop-i `disabled` |

## 8. Cilësia dhe testimi

- 13 faqet dhe versioni React u testuan në desktop, tablet dhe telefon: pa scroll horizontal dhe pa gabime në Console.
- HTML i vlefshëm (html-validate) dhe asnjë gabim serioz aksesueshmërie (axe-core, WCAG 2 AA).
- Çdo faqe përdoret vetëm me tastierë; fokusi është i dukshëm; harta, tab-et dhe dialogët kanë role ARIA.
- 14 skenarë funksionalë (nga rezervimi te React-i) kaluan të gjithë. Hollësitë dhe tabela e browser-ave: `docs/testimi.md`.

## 9. GitHub

- Organizata `komuna-ime-fiek`, repository publik `KomunaIme-web`.
- `main` i mbrojtur: çdo ndryshim hyn me pull-request dhe 1 aprovim. Lead-i bën review dhe merge; PR-të e Lead-it i shqyrton Ylli.
- Issues me etiketa sipas fazës dhe llojit (`html`, `css`, `js`, `react`, `docs`), të lidhura me PR-të me `Closes #…`.
- Projects board: To Do → In Progress → Review → Done.
- Që PR-të të mos kenë konflikte, çdo skedar ka një pronar, dhe stilet e reja shkojnë në skedarin CSS të modulit.

## 10. Vështirësitë dhe zgjidhjet

| Vështirësia | Zgjidhja |
| --- | --- |
| Pa server, të dhënat nuk ndahen mes pajisjeve | Votimi në demo bëhet me radhë në një laptop (modaliteti kiosk) |
| `fetch` nuk punon kur faqja hapet me dy klikime | Live Server në VS Code |
| Konflikte në Git kur dy veta ndryshojnë të njëjtin skedar | Një pronar për skedar; CSS i veçantë për çdo modul |
| Një anëtar i ri u bashkua në mes të projektit | Pjesa e Zërit të Lagjes u nda në dy skedarë: `zeri.js` dhe `propozimet.js` |
| Modulet duhej të lidheshin pa u varur nga njëri-tjetri | Ngjarje (`ki:termini-perfundoi`) dhe kontrolle si `KI.lenda?.pergatit?.()` |
| React-i në port tjetër s'e sheh localStorage-in | Versioni i ndërtuar (`react-voto/build`) hapet me Live Server |
| Equal Shares ishte algoritëm i ri | Shembuj të vegjël me dorë, pastaj simulimi shumicë/pakicë |

## 11. Kufizimet dhe puna e ardhshme

- Të dhënat mbeten në një browser; një version real do të kishte server dhe bazë të dhënash.
- Kodi SMS është i simuluar; siguria e votimit demonstron parimet, jo siguri reale.
- Të dhënat e termineve dhe lëndëve janë fiktive; buxheti është nga burime publike.
- Rezultati i votimit është këshillues; vendimin final e merr Kuvendi Komunal.

## 12. Burimet

- Komuna e Prishtinës, [Raporti financiar buxhetor janar–mars 2026 (TM1)](https://prishtina.rks-gov.net/wp-content/uploads/2026/04/1.Raporti-financiar-buxhetor-i-Komunes-se-Prishtines-janar-mars-2026-TM-1-L.pdf)
- [Method of Equal Shares](https://equalshares.net/), Peters dhe Skowron
- [MDN Web Docs](https://developer.mozilla.org/): HTML, CSS, Web Crypto, localStorage
- [React](https://react.dev/), [Vite](https://vite.dev/), [Material UI](https://mui.com/material-ui/)
- [jQuery](https://jquery.com/), [axe-core](https://github.com/dequelabs/axe-core)
