# Komuna Ime · Voto me React

Faqja Voto e ribërë me **React** (Vite) dhe **Material UI**. Është e njëjta faqe si `voto.html`: zgjedh lagjen, zgjedh projektet brenda buxhetit, verifikohesh me kod dhe merr dëftesën.

## Si hapet

**Pa instalim (për prezantim):** hape projektin kryesor me Live Server dhe shko te
`http://127.0.0.1:5500/react-voto/build/index.html`, ose kliko lidhjen "Provo të njëjtën faqe të ndërtuar me React" te `voto.html`.
Kështu React-i ndan të njëjtin localStorage me faqen kryesore: vota e dhënë këtu del te `rezultatet.html`, dhe dëftesa verifikohet atje.

**Për zhvillim:**

```bash
cd react-voto
npm install
npm run dev        # http://localhost:5173, me rifreskim të menjëhershëm
npm run build      # ndërton versionin në react-voto/build (ruhet në Git)
npm run te-dhenat  # kopjon propozimet dhe lagjet nga ../data te src/data
```

Me `npm run dev` faqja hapet në port tjetër, prandaj s'e sheh localStorage-in e faqes kryesore dhe përdor `src/data/projects.json`. Etiketa në krye të faqes tregon cilin burim po përdor.

## Komponentët

`App` mban state-in dhe ua kalon të tjerëve me props. Një komponent për skedar.

| Komponenti | Props | State | Roli | Anëtari |
| --- | --- | --- | --- | --- |
| `Layout` | `children` | — | Koka (AppBar), përmbajtja dhe fundi | 1 |
| `App` | — | `neighborhoodId`, `selectedIds`, `step`, `receipt` | Gjendja e votimit; llogarit `spent` | 4 |
| `BudgetBar` | `budget`, `spent` | — | Shiriti i buxhetit me `LinearProgress` | 4 |
| `ProjectList` | `projects`, `selectedIds`, `remaining`, `onToggle` | `filter` (kategoria) | Liston dhe filtron projektet | 3 |
| `ProjectCard` | `project`, `selected`, `disabled`, `onToggle` | — | Karta e një projekti me `Checkbox` | 3 |
| `Cart` | `items`, `total`, `onRemove`, `onSubmit`, `locked` | — | Shporta anësore me totalin | 4 |
| `Verification` | `neighborhoodId`, `onVerified`, `onCancel` | fushat, gabimet, kodi | Numri personal, kodi SMS (`Snackbar`) | 5 |
| `ReceiptDialog` | `open`, `code`, `details`, `onClose` | — | `Dialog` me kodin e dëftesës | 5 |

Skedarët e tjerë: `main.jsx` dhe `theme.js` (anëtari 1), `ki.js` dhe konfigurimi i Vite (anëtari 2), `siguria.js` (anëtari 5).

## Si rrjedhin të dhënat

```
App ──projects, selectedIds, remaining, onToggle──▶ ProjectList ──project, selected, disabled──▶ ProjectCard
 │                                                        ▲                                         │
 │                                                        └──────────── onToggle(id) ◀──────────────┘
 ├──budget, spent──▶ BudgetBar
 ├──items, total──▶ Cart ──onSubmit──▶ step = "verifikimi" ──▶ Verification ──onVerified(hash)──▶ App ruan votën
 └──open, code──▶ ReceiptDialog
```

`spent` llogaritet vetëm te `App` (`reduce` mbi projektet e zgjedhura). Karta që s'nxë më në buxhet merr `disabled`, prandaj kontrolli i buxhetit nuk ka nevojë për `if` në event handler.

## Krahasimi me versionin klasik

| Aspekti | HTML, CSS, JS dhe jQuery (`voto.html`) | React dhe Material UI |
| --- | --- | --- |
| Përditësimi i ekranit | Me dorë: `innerHTML` pas çdo ndryshimi | Automatik kur ndryshon state-i |
| Gjendja | Objekt `gjendja` dhe localStorage | `useState` te `App`, e kaluar me props |
| Ripërdorimi | Funksione që gjenerojnë HTML | Komponentë të ripërdorshëm |
| Stilet | `style.css` dhe `voto.css` të shkruara nga ekipi | Tema (`theme.js`) dhe komponentët e MUI |
| Kontrolli i buxhetit | Në event handler, para çdo klikimi | Vlerë e derivuar (`spent`) dhe prop-i `disabled` |
| Privatësia e votës | `KI.siguria.sha256` te `storage.js` | `siguria.js`, me të njëjtat rregulla dhe të njëjtin format |
