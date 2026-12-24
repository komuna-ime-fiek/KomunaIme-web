# Prezantimi · 15 minuta, 5 anëtarë

Secili prezanton pjesën që e ka ndërtuar vetë. Teksti më poshtë është i shkurtër dhe me fjalë të thjeshta: mos e lexoni, thuajeni me fjalët tuaja. Kolona "Ekrani" tregon çka hapet ose klikohet në atë moment.

| # | Pjesa | Kush | Koha |
| --- | --- | --- | --- |
| 1 | Problemi, tri modulet, dizajni, Termini dhe radha live | Ylli | 3 min |
| 2 | Lënda, panelet, Indeksi dhe GitHub | Rinesi | 3 min |
| 3 | Buxheti dhe Realizimi | Era | 2 min |
| 4 | Propozimet dhe harta | Gjelbrimi | 2 min |
| 5 | Votimi live me klasën, Rezultatet dhe React | Erblina | 4 min |
| 6 | Vështirësitë dhe pyetjet | Të gjithë | 1 min |

## Para prezantimit (15 minuta më herët)

1. Laptopi kryesor: VS Code → Live Server. Te paneli i drejtuesve kliko **"Rivendos të dhënat demo"**.
2. Hap këto tab-e në këtë renditje:
   1. `index.html` (ballina)
   2. `radha.html` në **dritare të veçantë**, që të shihet në projektor
   3. `paneli-zyrtarit.html` (hyr si zyrtar)
   4. `buxheti.html`
   5. `propozo.html`
   6. `voto.html?kiosk=1&lagja=qendra`
   7. `rezultatet.html?lagja=qendra`
   8. `react-voto/build/index.html?lagja=qendra`
3. Kontrollo që ora e laptopit është mes 08:00 dhe 16:00 të një dite pune (përndryshe radha tregon "Zyra është e mbyllur").
4. Llogaritë: `qytetar@komunaime.test` / `Qytetar2026`, `zyrtar@komunaime.test` / `Zyrtar2026`, `drejtues@komunaime.test` / `Drejtues2026`.
5. Në një browser mund të jetë i kyçur vetëm një përdorues. Kur duhet të shihet llogaria e qytetarit, kliko "Dil" dhe hyr si qytetar.

---

## 1. Ylli · 3 minuta

**Ekrani:** ballina, pastaj `termini.html`, `radha.html` dhe paneli i zyrtarit.

> Kur shkojmë në komunë, kemi tri probleme. Presim gjatë në sportel. Pasi e dorëzojmë kërkesën, s'dimë ku ndodhet. Dhe s'dimë ku shkojnë paratë e komunës.
>
> Komuna Ime i zgjidh me tri module: **Termini**, **Ku është lënda ime?** dhe **Zëri i Lagjes**. Këtu në ballinë shihen live: numri në sportel, sa presin, sa lëndë janë në trajtim dhe sa kanë votuar.
>
> Faqja është me HTML semantik dhe CSS mobile-first, me breakpoint-et e ligjëratës: deri në 520 piksel një kolonë, deri në 800 dy, mbi 800 tri. Punon njësoj në telefon, tablet dhe laptop, dhe përdoret edhe vetëm me tastierë.
>
> Te Termini zgjedh shërbimin dhe shoh menjëherë çka duhet të sjell. Orët e zëna dhe fundjava nuk zgjidhen. Për çdo orë, sistemi e parashikon sa zgjat shërbimi, me medianë dhe regresion linear nga shërbimet e kaluara.

**Demo:** rezervo një termin. Pastaj te paneli kliko **"Thirr numrin tjetër"**: në projektor numri ndryshon vetë, pa refresh.

> Kjo ndodh sepse faqet dëgjojnë ndryshimet në localStorage, edhe nga një tab tjetër.

## 2. Rinesi · 3 minuta

**Ekrani:** paneli i zyrtarit, `lenda.html`, paneli i drejtuesve, GitHub.

> Pas sportelit, kërkesa bëhet **lëndë** me kod gjurmimi. Kur zyrtari e përfundon një termin për leje apo kërkesë me afat, lënda hapet vetë dhe qytetari merr kodin.
>
> Lënda kalon vetëm hapat e lejuar: dorëzuar, në shqyrtim, vendim, mbyllur. Këtë e kontrollon një makinë e gjendjeve. Çdo hap ruhet me datën dhe zyrtarin.

**Demo:** kalo një lëndë "Në shqyrtim". Dil, hyr si qytetar: njoftimi del në ballinë. Gjurmo kodin: shihet afati që numëron mbrapsht.

> Drejtuesi e sheh komunën me katër numra, **Indeksin e performancës**: sa pritet, sa lëndë vendosen në afat, sa qytetarë votojnë dhe sa projekte realizohen. Numrat vijnë live nga tri modulet.
>
> Në GitHub kemi punuar me branch për çdo detyrë dhe pull-request. Askush nuk shkruan direkt në `main`; unë bëj review dhe merge. Çdo skedar ka një pronar, që të mos kemi konflikte.

## 3. Era · 2 minuta

**Ekrani:** `buxheti.html`, pastaj `realizimi.html`.

> Buxheti i Prishtinës për 2026 publikohet në raporte të gjata me tabela. Ne e bëmë të kuptueshëm për çdo qytetar.
>
> Tab-et janë me jQuery. Diagrami **Sankey** tregon nga vijnë paratë dhe ku shkojnë: sa më e gjerë vija, aq më shumë para. **Treemap**-i tregon investimet sipas drejtorive: sa më i madh katrori, aq më shumë para.

**Demo:** te Kalkulatori shkruaj 120.

> Nëse paguaj 120 euro tatim, shoh sa prej tyre shkojnë për paga, sa për investime, e kështu me radhë.
>
> Te Realizimi shihen projektet që fituan në votim dhe sa kanë përparuar.

## 4. Gjelbrimi · 2 minuta

**Ekrani:** `propozo.html`, pastaj `harta.html`.

> Çdo qytetar mund të propozojë një projekt për lagjen: titulli, përshkrimi, kostoja, një foto dhe një pikë në hartë.

**Demo:** shkruaj "Klasë në natyrë për shkollën e lagjes Dardania" dhe dërgo.

> Sistemi më tregon se ekziston një propozim i ngjashëm. E krahason tekstin me TF-IDF dhe ngjashmëri kosinus, dhe vendin në hartë. Kështu nuk kemi dhjetë propozime për të njëjtën gjë.
>
> Te harta mund t'i ngjyros lagjet sipas investimeve, sipas pjesëmarrjes në votim ose sipas propozimeve. Lagjet e çelëta janë ato ku komuna duhet të informojë më shumë.

## 5. Erblina · 4 minuta

**Ekrani:** `voto.html?kiosk=1&lagja=qendra`, `rezultatet.html`, versioni React.

> Tani klasa bëhet një lagje: **Qendra**. Secili ka 45.000 euro virtualë për projektet e lagjes.

**Demo me klasën (2 minuta):** 4–5 kolegë vijnë me radhë te laptopi. Secili zgjedh projekte, shkruan 10 shifra të çfarëdoshme si numër personal dhe një numër telefoni, merr kodin SMS në ekran, voton dhe e fotografon kodin e dëftesës.

> Numri personal nuk ruhet. Ruhet vetëm hash-i i tij, që të mos votojë dikush dy herë. Vota ruhet pa emër dhe pa orë, prandaj askush nuk di kush për çka votoi.

**Ekrani:** `rezultatet.html?lagja=qendra`.

> Rezultatet llogariten në dy mënyra. **Greedy**: projektet me më shumë vota fitojnë derisa mbarojnë paratë. **Equal Shares**: paratë ndahen barabar mes votuesve, prandaj edhe grupi më i vogël merr diçka.

**Demo:** kliko "Simulo shumicë dhe pakicë" dhe trego kolonat që ndryshojnë. Një koleg e shkruan kodin e dëftesës te "Verifiko": vota e tij gjendet në listën publike.

> E njëjta faqe Voto është bërë edhe me **React dhe Material UI**. Këtu ekrani ndryshon vetë kur ndryshon state-i, dhe çdo pjesë është komponent: shporta, shiriti i buxhetit, karta e projektit. Vota e dhënë këtu del te rezultatet e njëjta.

## 6. Të gjithë · 1 minutë

> Vështirësia më e madhe ishte që pa server të dhënat mbeten në një browser. Prandaj votimi bëhet me radhë në një laptop. Tjetra ishte puna e pesë vetave në të njëjtin kod: e zgjidhëm me një pronar për çdo skedar dhe pull-request për çdo ndryshim.
>
> Faleminderit. Pyetje?

## Pyetje që mund të vijnë

| Pyetja | Përgjigjja e shkurtër | Kush |
| --- | --- | --- |
| A mund të votojë dikush dy herë? | Jo me të njëjtin numër personal në të njëjtën lagje: kontrollohet hash-i. Por pa server, kush e fshin localStorage-in fillon nga e para; kjo është demonstrim, jo siguri reale. | Erblina |
| Pse dy metoda votimi? | Greedy është e thjeshtë, por shumica mund të marrë gjithçka. Equal Shares është proporcionale dhe përdoret në disa qytete evropiane. | Erblina |
| Si e parashikoni pritjen? | Mediana e kohës në atë orë dhe regresioni linear gjatë ditës, nga terminet e kaluara. | Ylli |
| Si lidhen modulet? | Me ngjarje: termini dërgon "u përfundua", lënda e dëgjon dhe hap lëndën. | Rinesi |
| Nga vijnë të dhënat e buxhetit? | Nga raporti zyrtar i Komunës së Prishtinës, janar–mars 2026. | Era |
| Si e gjeni propozimin e ngjashëm? | TF-IDF dhe ngjashmëri kosinus për tekstin, plus distanca në hartë. | Gjelbrimi |
