/**
 * termini.js — Moduli Termini: rezervimi, radha live dhe parashikimi i pritjes
 * Përgjegjës: Anëtari 1 · JavaScript vanilla
 *
 * Faza 1: lista e shërbimeve dhe dokumentet e nevojshme.
 * Faza 2: orët e lira sipas shërbimit dhe datës, rezervimi me validim,
 *         "Terminet e mia", radha live (pa refresh, edhe nga tab-i tjetër),
 *         paneli i radhës për zyrtarin, lirimi i terminit pas 10 minutash.
 * Faza 3: parashikimi i kohës së shërbimit: mediana sipas shërbimit dhe orës,
 *         pastaj regresion linear mbi orën e ditës.
 * Faza 4: kur përfundon një termin për kërkesë me afat ligjor, dërgohet ngjarja
 *         "ki:termini-perfundoi" dhe lenda.js hap lëndën; koha mesatare e pritjes
 *         për Indeksin e performancës; KI.termini.pergatit() për ballinën.
 *
 * Një termin: { id, user_id, sherbim_id, data: "2026-12-14", ora: "09:15",
 *               data_ora, emri, email, telefoni, numri: "A-007", sporteli,
 *               thirrur_ne, koha_e_sherbimit (minuta), lende_kodi, statusi }
 */
(function () {
  'use strict';

  const { format } = KI;
  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
  const dy = (n) => String(n).padStart(2, '0');

  let orari = null;
  let sherbimet = [];
  const sherbimi = (id) => sherbimet.find((s) => s.id === id);

  /* ==========================================================
     1. Datat dhe orët
     ========================================================== */

  const dataISO = (d) => `${d.getFullYear()}-${dy(d.getMonth() + 1)}-${dy(d.getDate())}`;
  const sot = () => dataISO(new Date());
  const minutat = (ora) => {
    const [h, m] = ora.split(':').map(Number);
    return h * 60 + m;
  };
  const neOre = (m) => `${dy(Math.floor(m / 60))}:${dy(m % 60)}`;
  const minutatTani = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
  const ngaData = (dataStr) => new Date(`${dataStr}T00:00:00`);

  /** Të gjitha orët e punës të një dite (pa pushimin), ose [] për fundjavën. */
  function oretEDites(dataStr) {
    if (!orari.ditet_e_punes.includes(ngaData(dataStr).getDay())) return [];
    const oret = [];
    for (let m = minutat(orari.fillimi); m < minutat(orari.mbarimi); m += orari.hapi_minuta) {
      if (m >= minutat(orari.pushimi.fillimi) && m < minutat(orari.pushimi.mbarimi)) continue;
      oret.push(neOre(m));
    }
    return oret;
  }

  const terminetEDates = (dataStr) => KI.koleksion('terminet').filtro((t) => t.data === dataStr);
  const terminetESotme = () => terminetEDates(sot());

  /** Për çdo orë: a është e lirë, sa vende janë zënë dhe pse nuk lejohet. */
  function gjendjaEOreve(dataStr) {
    const zena = {};
    terminetEDates(dataStr)
      .filter((t) => t.statusi !== 'anuluar')
      .forEach((t) => (zena[t.ora] = (zena[t.ora] || 0) + 1));

    const eSot = dataStr === sot();
    return oretEDites(dataStr).map((ora) => {
      const kaKaluar = eSot && minutat(ora) < minutatTani() + 15;
      const ePlote = (zena[ora] || 0) >= orari.sportelet;
      return {
        ora,
        zena: zena[ora] || 0,
        eLire: !kaKaluar && !ePlote,
        arsyeja: kaKaluar ? 'Ora ka kaluar' : ePlote ? 'Të gjitha sportelet janë të zëna' : ''
      };
    });
  }

  function validoDaten(vlera) {
    if (!vlera) return 'Zgjidh datën.';
    const data = ngaData(vlera);
    if (Number.isNaN(data.getTime()) || vlera < sot() || !orari.ditet_e_punes.includes(data.getDay())) {
      return 'Zgjidh një ditë pune nga sot e tutje.';
    }
    if (format.diteMes(new Date(), data) > 60) return 'Mund të rezervosh deri në 60 ditë përpara.';
    return '';
  }

  /* ==========================================================
     2. Parashikimi i kohës së shërbimit (Faza 3)
     Për çdo shërbim: mediana e kohës në atë orë (kur ka së paku 3 raste)
     dhe regresioni linear koha = a + b · ora. Kur ka të dyja, merret mesatarja.
     ========================================================== */

  function mediana(vlerat) {
    if (!vlerat.length) return null;
    const v = vlerat.slice().sort((a, b) => a - b);
    const mes = Math.floor(v.length / 2);
    return v.length % 2 ? v[mes] : (v[mes - 1] + v[mes]) / 2;
  }

  /** Regresioni linear me katrorët më të vegjël: y = a + b·x, me R². */
  function regresioni(pikat) {
    const n = pikat.length;
    const mx = pikat.reduce((s, p) => s + p.x, 0) / n;
    const my = pikat.reduce((s, p) => s + p.y, 0) / n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    pikat.forEach(({ x, y }) => {
      sxy += (x - mx) * (y - my);
      sxx += (x - mx) ** 2;
      syy += (y - my) ** 2;
    });
    const b = sxx ? sxy / sxx : 0;
    const a = my - b * mx;
    const r2 = sxx && syy ? (sxy * sxy) / (sxx * syy) : 0;
    return { a, b, r2, n };
  }

  let modeli = null;

  function ndertoModelin() {
    modeli = {};
    KI.koleksion('terminet')
      .filtro((t) => t.statusi === 'perfunduar' && t.koha_e_sherbimit > 0)
      .forEach((t) => {
        (modeli[t.sherbim_id] = modeli[t.sherbim_id] || []).push({ x: minutat(t.ora) / 60, y: t.koha_e_sherbimit });
      });
  }

  /** Sa minuta zgjat shërbimi në këtë orë të ditës (ora si numër dhjetor, p.sh. 10.5). */
  function parashiko(sherbimId, oraDhjetore) {
    if (!modeli) ndertoModelin();
    const pikat = modeli[sherbimId] || [];
    const baza = sherbimi(sherbimId) ? sherbimi(sherbimId).kohezgjatja_mesatare : 15;

    const neKeteOre = pikat.filter((p) => Math.floor(p.x) === Math.floor(oraDhjetore)).map((p) => p.y);
    const med = neKeteOre.length >= 3 ? mediana(neKeteOre) : null;
    const reg = pikat.length >= 8 ? regresioni(pikat) : null;
    const ngaRegresioni = reg ? reg.a + reg.b * oraDhjetore : null;

    let minuta = baza;
    if (med !== null && ngaRegresioni !== null) minuta = (med + ngaRegresioni) / 2;
    else if (med !== null) minuta = med;
    else if (ngaRegresioni !== null) minuta = ngaRegresioni;

    return { minuta: Math.max(1, minuta), mediana: med, regresioni: reg, raste: pikat.length };
  }

  /** Pritja e parashikuar për dikë që vjen tani: puna që ka mbetur / numri i sporteleve. */
  function pritjaTani() {
    const tani = new Date();
    const oraTani = tani.getHours() + tani.getMinutes() / 60;
    let puna = 0;
    terminetESotme().forEach((t) => {
      const zgjat = parashiko(t.sherbim_id, oraTani).minuta;
      if (t.statusi === 'mberritur') puna += zgjat;
      if (t.statusi === 'ne_sherbim') {
        const kaKaluar = (tani - new Date(t.thirrur_ne || tani)) / 60000;
        puna += Math.max(0, zgjat - kaKaluar);
      }
    });
    return Math.round(puna / orari.sportelet);
  }

  /* ==========================================================
     3. Të dhënat demo (historia e 20 ditëve të fundit dhe dita e sotme)
     ========================================================== */

  function rastesi(fara) {
    let a = fara >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const EMRAT = [
    'Arta Krasniqi', 'Blerim Gashi', 'Drita Berisha', 'Ilir Hoxha', 'Vjosa Morina', 'Faton Shala',
    'Teuta Kelmendi', 'Agon Rexhepi', 'Mimoza Bytyqi', 'Driton Zeka', 'Lirie Osmani', 'Genc Ahmeti',
    'Rina Haliti', 'Besnik Sylejmani', 'Albana Mustafa', 'Leutrim Kryeziu'
  ];
  const PESHAT = {
    'certifikata-lindjes': 3, 'certifikata-vendbanimit': 2, 'tatimi-prones': 3, 'kopja-planit': 2,
    'certifikata-martese': 1, 'ankese': 1, 'licenca-biznesit': 1, 'regjistrimi-cerdhe': 1, 'ndihma-sociale': 1
  };

  function zgjidhSherbimin(rng) {
    const lista = sherbimet.map((s) => [s, PESHAT[s.id] || 0.5]);
    let r = rng() * lista.reduce((s, [, p]) => s + p, 0);
    for (const [s, p] of lista) {
      if ((r -= p) <= 0) return s;
    }
    return lista[0][0];
  }

  /** Koha e shërbimit rritet gjatë ditës (lodhja, punët më të ndërlikuara pasdite). */
  const kohaDemo = (s, ora, rng) =>
    Math.round(s.kohezgjatja_mesatare * (0.85 + 0.07 * (minutat(ora) / 60 - 8)) * (0.75 + rng() * 0.5) * 2) / 2;

  function terminDemo(s, data, ora, numri, rng, shtesa) {
    return {
      id: `ter-demo-${data}-${numri}`,
      user_id: null,
      sherbim_id: s.id,
      data,
      ora,
      data_ora: new Date(`${data}T${ora}:00`).toISOString(),
      emri: EMRAT[Math.floor(rng() * EMRAT.length)],
      email: '',
      telefoni: '',
      numri: `A-${dy(numri).padStart(3, '0')}`,
      sporteli: null,
      thirrur_ne: null,
      koha_e_sherbimit: null,
      krijuar: new Date(`${data}T07:00:00`).toISOString(),
      ...shtesa
    };
  }

  /** Minutat e pritjes pas orës së terminit: rriten gjatë ditës, me disa ditë më të ngarkuara. */
  function pritjaDemo(ora, rng) {
    const oretPasHapjes = Math.max(0, (minutat(ora) - 8 * 60) / 60);
    return Math.round(rng() * 6 + oretPasHapjes * 1.5 + (rng() < 0.12 ? 8 + rng() * 10 : 0));
  }

  /** Koha mesatare e pritjes (minuta) nga ora e terminit deri te thirrja në sportel, për ditët e fundit. */
  function pritjaMesatare(ditet = 30) {
    const kufiri = Date.now() - ditet * 24 * 60 * 60 * 1000;
    const pritjet = KI.koleksion('terminet')
      .filtro((t) => t.statusi === 'perfunduar' && t.thirrur_ne && Date.parse(t.data_ora) >= kufiri)
      .map((t) => Math.max(0, (Date.parse(t.thirrur_ne) - Date.parse(t.data_ora)) / 60000));
    return {
      minuta: pritjet.length ? pritjet.reduce((a, b) => a + b, 0) / pritjet.length : null,
      raste: pritjet.length
    };
  }

  function historiaDemo() {
    const rng = rastesi(20261214);
    const lista = [];
    const dita = ngaData(sot());
    let ditePune = 0;
    while (ditePune < 20) {
      dita.setDate(dita.getDate() - 1);
      const data = dataISO(dita);
      const oret = oretEDites(data);
      if (!oret.length) continue;
      ditePune += 1;
      const numri = 16 + Math.floor(rng() * 10);
      const zgjedhura = oret
        .flatMap((ora) => [ora, ora])
        .sort(() => rng() - 0.5)
        .slice(0, numri)
        .sort();
      zgjedhura.forEach((ora, i) => {
        const s = zgjidhSherbimin(rng);
        const erdhi = rng() > 0.08;
        lista.push(
          terminDemo(s, data, ora, i + 1, rng, {
            statusi: erdhi ? 'perfunduar' : 'nuk_u_paraqit',
            sporteli: erdhi ? 1 + Math.floor(rng() * orari.sportelet) : null,
            thirrur_ne: erdhi ? new Date(Date.parse(`${data}T${ora}:00`) + pritjaDemo(ora, rng) * 60000).toISOString() : null,
            koha_e_sherbimit: erdhi ? kohaDemo(s, ora, rng) : null,
            demo: 'historia'
          })
        );
      });
    }
    return lista;
  }

  /** Rreth 20 termine për sot, me status sipas orës: të kryera, në shërbim, në pritje, të rezervuara. */
  function sotDemo() {
    const data = sot();
    const oret = oretEDites(data);
    if (!oret.length) return [];
    const rng = rastesi(Number(data.replace(/-/g, '')));
    const tani = minutatTani();
    const sportelet = new Set();

    return oret
      .filter(() => rng() < 0.75)
      .slice(0, 22)
      .map((ora, i) => {
        const s = zgjidhSherbimin(rng);
        const fillimi = minutat(ora);
        const zgjat = Math.max(4, kohaDemo(s, ora, rng));
        let shtesa = { statusi: 'rezervuar' };
        if (fillimi + zgjat < tani) {
          shtesa = {
            statusi: 'perfunduar',
            sporteli: 1 + (i % orari.sportelet),
            thirrur_ne: new Date(`${data}T${ora}:00`).toISOString(),
            koha_e_sherbimit: zgjat
          };
        } else if (fillimi <= tani && sportelet.size < orari.sportelet) {
          const sporteli = 1 + (i % orari.sportelet);
          sportelet.add(sporteli);
          shtesa = { statusi: 'ne_sherbim', sporteli, thirrur_ne: new Date(`${data}T${ora}:00`).toISOString() };
        } else if (fillimi - 45 <= tani) {
          shtesa = { statusi: 'mberritur' };
        }
        return terminDemo(s, data, ora, i + 1, rng, { ...shtesa, demo: 'sot' });
      });
  }

  function sigurohuDemo() {
    const shenimi = KI.lexo('demo_terminet', {});
    if (shenimi.historia && shenimi.sot === sot()) return;

    let lista = KI.koleksion('terminet').gjithe();
    if (!shenimi.historia) lista = lista.concat(historiaDemo());
    if (shenimi.sot !== sot()) lista = lista.filter((t) => t.demo !== 'sot').concat(sotDemo());

    KI.koleksion('terminet').zevendeso(lista);
    KI.shkruaj('demo_terminet', { historia: true, sot: sot() });
  }

  /* ==========================================================
     4. Statuset dhe lirimi pas 10 minutash
     ========================================================== */

  const KLASAT = {
    rezervuar: 'planifikuar',
    mberritur: 'ne-radhe',
    ne_sherbim: 'ne-zbatim',
    perfunduar: 'perfunduar',
    anuluar: 'refuzuar',
    nuk_u_paraqit: 'vonese'
  };
  const chip = (statusi) =>
    `<span class="statusi statusi--${KLASAT[statusi]}">${KI.makina.etiketa('termin', statusi)}</span>`;

  function liroTeVonuarat() {
    const kufiri = orari.lirohet_pas_minutash * 60000;
    terminetESotme()
      .filter((t) => t.statusi === 'rezervuar' && new Date(t.data_ora).getTime() + kufiri < Date.now())
      .forEach((t) =>
        KI.makina.ndryshoStatusin('termin', t.id, 'nuk_u_paraqit', {
          shenimi: `Termini u lirua pas ${orari.lirohet_pas_minutash} minutash`,
          zyrtar_id: 'sistemi'
        })
      );
  }

  let kohematesiILirimit = null;

  /** Lirimi planifikohet me setTimeout për terminin e parë që skadon. */
  function planifikoLirimin() {
    liroTeVonuarat();
    clearTimeout(kohematesiILirimit);
    const kufiri = orari.lirohet_pas_minutash * 60000;
    const skadimet = terminetESotme()
      .filter((t) => t.statusi === 'rezervuar')
      .map((t) => new Date(t.data_ora).getTime() + kufiri - Date.now());
    const pritja = skadimet.length ? Math.min(...skadimet) + 1000 : 60000;
    kohematesiILirimit = setTimeout(planifikoLirimin, Math.min(Math.max(pritja, 1000), 60000));
  }

  /* ==========================================================
     5. Faqja termini.html: rezervimi
     ========================================================== */

  function mbushSherbimet(zgjedhja) {
    const sipasDrejtorise = sherbimet.reduce((grupet, s) => {
      (grupet[s.drejtoria] = grupet[s.drejtoria] || []).push(s);
      return grupet;
    }, {});
    Object.entries(sipasDrejtorise).forEach(([drejtoria, lista]) => {
      const grupi = document.createElement('optgroup');
      grupi.label = drejtoria;
      lista.forEach((s) => grupi.appendChild(new Option(s.emri, s.id)));
      zgjedhja.appendChild(grupi);
    });
  }

  function shfaqDokumentet(s) {
    const lista = $('termini-dokumentet');
    const detajet = $('termini-detajet');
    if (!s) {
      lista.innerHTML = '<li class="bosh">Zgjidh një shërbim për të parë listën.</li>';
      detajet.hidden = true;
      return;
    }
    lista.innerHTML = s.dokumentet_e_nevojshme.map((d) => `<li>${esc(d)}</li>`).join('');
    $('termini-kohezgjatja').textContent = `rreth ${s.kohezgjatja_mesatare} minuta`;
    $('termini-afati').textContent = s.krijon_lende
      ? `${s.afati_ligjor_dite} ditë ${s.afati_lloji === 'pune' ? 'pune' : 'kalendarike'}`
      : 'Shërbehet në sportel';
    detajet.hidden = false;
  }

  function vizatoOret() {
    const forma = $('forma-termini');
    const kontejneri = $('termini-oret');
    const data = forma.elements.data.value;
    const sherbimId = forma.elements.sherbim_id.value;
    forma.elements.ora.value = '';
    shfaqParashikimin();

    if (!sherbimId || !data) {
      kontejneri.innerHTML = '<p class="bosh">Orët e lira shfaqen pasi të zgjedhësh shërbimin dhe datën.</p>';
      return;
    }
    if (validoDaten(data)) {
      kontejneri.innerHTML = `<p class="bosh">${validoDaten(data)}</p>`;
      return;
    }

    const oret = gjendjaEOreve(data);
    if (!oret.some((o) => o.eLire)) {
      kontejneri.innerHTML = '<p class="bosh">Nuk ka më orë të lira në këtë ditë. Provo një ditë tjetër.</p>';
      return;
    }
    kontejneri.innerHTML = oret
      .map(
        (o) => `
        <label class="ora${o.eLire ? '' : ' ora--zene'}"${o.arsyeja ? ` title="${o.arsyeja}"` : ''}>
          <input type="radio" name="ora_zgjedhja" value="${o.ora}"${o.eLire ? '' : ' disabled'}>
          <span>${o.ora}</span>
        </label>`
      )
      .join('');
  }

  function shfaqParashikimin() {
    const forma = $('forma-termini');
    const teksti = $('termini-parashikimi');
    const ora = forma.elements.ora.value;
    const sherbimId = forma.elements.sherbim_id.value;
    if (!ora || !sherbimId) {
      teksti.textContent = '';
      return;
    }
    const p = parashiko(sherbimId, minutat(ora) / 60);
    const zena = gjendjaEOreve(forma.elements.data.value).find((o) => o.ora === ora).zena;
    teksti.textContent =
      `Koha e parashikuar në sportel: rreth ${Math.round(p.minuta)} minuta` +
      (p.raste ? ` (nga ${p.raste} shërbime të mëparshme).` : '.') +
      ` Në këtë orë janë zënë ${zena} nga ${orari.sportelet} sportele.`;
  }

  function shfaqKonfirmimin(t) {
    const s = sherbimi(t.sherbim_id);
    const seksioni = $('termini-konfirmimi');
    seksioni.querySelector('[data-fusha="numri"]').textContent = t.numri;
    seksioni.querySelector('[data-fusha="sherbimi"]').textContent = s.emri;
    seksioni.querySelector('[data-fusha="data"]').textContent = `${format.data(ngaData(t.data))}, ora ${t.ora}`;
    seksioni.querySelector('[data-fusha="dokumentet"]').innerHTML = s.dokumentet_e_nevojshme
      .map((d) => `<li>${esc(d)}</li>`)
      .join('');
    const lenda = seksioni.querySelector('[data-fusha="lenda"]');
    if (lenda) {
      lenda.hidden = !s.krijon_lende;
      lenda.textContent = s.krijon_lende
        ? `Pas takimit, kërkesa jote merr kod gjurmimi dhe e ndjek te "Ku është lënda ime?". Afati ligjor: ${s.afati_ligjor_dite} ditë.`
        : '';
    }
    seksioni.hidden = false;
    seksioni.scrollIntoView({ behavior: 'smooth', block: 'start' });
    seksioni.focus();
  }

  function vizatoTerminetEMia() {
    const lista = $('terminet-e-mia');
    if (!lista) return;
    const perdoruesi = KI.llogaria.aktual();
    if (!perdoruesi) {
      lista.innerHTML = '<li class="bosh"><a href="hyrja.html?kthehu=termini.html">Hyr</a> për të parë terminet e tua.</li>';
      return;
    }
    const terminet = KI.koleksion('terminet')
      .filtro((t) => t.user_id === perdoruesi.id)
      .sort((a, b) => b.data_ora.localeCompare(a.data_ora))
      .slice(0, 8);
    lista.innerHTML = terminet.length
      ? terminet
          .map(
            (t) => `
          <li class="termini-im">
            <div>
              <strong>${esc(t.numri)} · ${esc(sherbimi(t.sherbim_id)?.emri || t.sherbim_id)}</strong>
              <span>${format.data(ngaData(t.data))}, ora ${t.ora}</span>
              ${t.lende_kodi ? `<a href="lenda.html?kodi=${encodeURIComponent(t.lende_kodi)}">Lënda ${esc(t.lende_kodi)}</a>` : ''}
            </div>
            ${chip(t.statusi)}
            ${t.statusi === 'rezervuar' ? `<button type="button" class="butoni butoni--teksti butoni--vogel" data-anulo="${t.id}">Anulo</button>` : ''}
          </li>`
          )
          .join('')
      : '<li class="bosh">Nuk ke ende termine.</li>';
  }

  function faqjaTermini() {
    const forma = $('forma-termini');
    const zgjedhja = forma.elements.sherbim_id;
    mbushSherbimet(zgjedhja);

    const fushaData = forma.elements.data;
    fushaData.min = sot();
    const maksimumi = new Date();
    maksimumi.setDate(maksimumi.getDate() + 60);
    fushaData.max = dataISO(maksimumi);

    const perdoruesi = KI.llogaria.aktual();
    if (perdoruesi) {
      forma.elements.emri.value = perdoruesi.emri;
      forma.elements.email.value = perdoruesi.email;
    }
    const ngaUrl = new URLSearchParams(location.search).get('sherbimi');
    if (ngaUrl && sherbimi(ngaUrl)) zgjedhja.value = ngaUrl;
    shfaqDokumentet(sherbimi(zgjedhja.value));

    zgjedhja.addEventListener('change', () => {
      shfaqDokumentet(sherbimi(zgjedhja.value));
      vizatoOret();
    });
    fushaData.addEventListener('change', vizatoOret);
    $('termini-oret').addEventListener('change', (e) => {
      if (e.target.name !== 'ora_zgjedhja') return;
      forma.elements.ora.value = e.target.value;
      KI.forma.pastroGabimin(forma.elements.ora);
      shfaqParashikimin();
    });

    KI.forma.lidh(
      forma,
      {
        sherbim_id: (v) => (v ? '' : 'Zgjidh shërbimin.'),
        data: validoDaten,
        ora: (v) => (v ? '' : 'Zgjidh një orë të lirë.'),
        emri: (v) => KI.validimi.emri(v),
        email: (v) => KI.validimi.email(v),
        telefoni: (v) => KI.validimi.telefoni(v)
      },
      (teDhenat) => {
        const data = teDhenat.get('data');
        const ora = teDhenat.get('ora');
        const ende = gjendjaEOreve(data).find((o) => o.ora === ora);
        if (!ende || !ende.eLire) {
          KI.ui.toast('Kjo orë sapo u zë. Zgjidh një orë tjetër.', 'gabim');
          vizatoOret();
          return;
        }
        const aktual = KI.llogaria.aktual();
        const numri = `A-${String(terminetEDates(data).length + 1).padStart(3, '0')}`;
        const termini = KI.makina.krijo('termin', {
          user_id: aktual ? aktual.id : null,
          sherbim_id: teDhenat.get('sherbim_id'),
          data,
          ora,
          data_ora: new Date(`${data}T${ora}:00`).toISOString(),
          emri: teDhenat.get('emri').trim(),
          email: teDhenat.get('email').trim(),
          telefoni: teDhenat.get('telefoni').trim(),
          numri,
          sporteli: null,
          thirrur_ne: null,
          koha_e_sherbimit: null
        });
        if (aktual) {
          KI.njoftimet.njofto(aktual.id, `Termini ${numri} u rezervua për ${format.data(ngaData(data))}, ora ${ora}.`);
        }
        KI.ui.toast(`Termini u rezervua. Numri yt: ${numri}.`, 'sukses');
        shfaqKonfirmimin(termini);
        forma.elements.ora.value = '';
        vizatoOret();
        vizatoTerminetEMia();
      }
    );

    $('terminet-e-mia').addEventListener('click', (e) => {
      const butoni = e.target.closest('[data-anulo]');
      if (!butoni) return;
      KI.makina.ndryshoStatusin('termin', butoni.dataset.anulo, 'anuluar', { shenimi: 'U anulua nga qytetari' });
      KI.ui.toast('Termini u anulua.', 'info');
      vizatoTerminetEMia();
      vizatoOret();
    });

    vizatoTerminetEMia();
    window.addEventListener('ki:ndryshim', (e) => {
      if (e.detail.celesi === 'terminet' && e.detail.ngaTabTjeter) vizatoOret();
      if (e.detail.celesi === 'sesioni') vizatoTerminetEMia();
    });
  }

  /* ==========================================================
     6. Faqja radha.html: ekrani i sallës së pritjes
     ========================================================== */

  let numriIFundit = null;

  function zyraEHapur() {
    const tani = minutatTani();
    return (
      orari.ditet_e_punes.includes(new Date().getDay()) &&
      tani >= minutat(orari.fillimi) &&
      tani < minutat(orari.mbarimi)
    );
  }

  function vizatoRadhen() {
    const terminet = terminetESotme().sort((a, b) => a.ora.localeCompare(b.ora));
    const neSherbim = terminet
      .filter((t) => t.statusi === 'ne_sherbim')
      .sort((a, b) => (b.thirrur_ne || '').localeCompare(a.thirrur_ne || ''));
    const aktual = neSherbim[0];

    const numri = $('radha-numri');
    numri.textContent = aktual ? aktual.numri : '—';
    $('radha-sporteli').textContent = aktual ? `Sporteli ${aktual.sporteli}` : 'Asnjë numër në shërbim';
    if (aktual && aktual.numri !== numriIFundit) {
      numri.classList.remove('pulso');
      void numri.offsetWidth;
      numri.classList.add('pulso');
    }
    numriIFundit = aktual ? aktual.numri : null;

    $('radha-pritje').textContent = terminet.filter((t) => t.statusi === 'mberritur').length;
    const pritja = pritjaTani();
    $('radha-koha').textContent = pritja > 0 ? `~${pritja} min` : 'Pa pritje';

    $('radha-sportelet').innerHTML = Array.from({ length: orari.sportelet }, (_, i) => {
      const t = neSherbim.find((x) => x.sporteli === i + 1);
      return `<li class="${t ? 'i-zene' : ''}"><span>Sporteli ${i + 1}</span><strong>${t ? esc(t.numri) : 'I lirë'}</strong></li>`;
    }).join('');

    $('radha-mbyllur').hidden = zyraEHapur();

    $('radha-tabela').innerHTML = terminet.length
      ? terminet
          .map(
            (t) => `
          <tr${t.statusi === 'ne_sherbim' ? ' class="rreshti-aktiv"' : ''}>
            <th scope="row">${esc(t.numri)}</th>
            <td>${esc(sherbimi(t.sherbim_id)?.emri || t.sherbim_id)}</td>
            <td>${t.ora}</td>
            <td>${t.sporteli ? `Sporteli ${t.sporteli}` : '—'}</td>
            <td>${chip(t.statusi)}</td>
          </tr>`
          )
          .join('')
      : '<tr><td colspan="5" class="bosh">Sot nuk ka termine.</td></tr>';
  }

  /** Grafiku i Fazës 3: mediana e kohës sipas orës (shtylla) dhe vija e regresionit. */
  function vizatoGrafikun() {
    const sherbimId = $('grafiku-sherbimi').value;
    const svg = $('grafiku-pritjes');
    const pershkrimi = $('grafiku-pershkrimi');
    if (!modeli) ndertoModelin();
    const pikat = modeli[sherbimId] || [];

    const oret = [];
    for (let h = Math.floor(minutat(orari.fillimi) / 60); h < Math.ceil(minutat(orari.mbarimi) / 60); h++) oret.push(h);
    const medianat = oret.map((h) => mediana(pikat.filter((p) => Math.floor(p.x) === h).map((p) => p.y)));
    const reg = pikat.length >= 8 ? regresioni(pikat) : null;

    const W = 640;
    const H = 260;
    const m = { majtas: 44, djathtas: 12, lart: 30, poshte: 34 };
    const maks = Math.max(5, ...medianat.filter((v) => v !== null), ...(reg ? oret.map((h) => reg.a + reg.b * (h + 0.5)) : []));
    const yMaks = Math.ceil(maks / 5) * 5;
    const gjeresia = (W - m.majtas - m.djathtas) / oret.length;
    const y = (v) => m.lart + (H - m.lart - m.poshte) * (1 - v / yMaks);
    const x = (h) => m.majtas + (h - oret[0]) * gjeresia;

    const vijat = [0, yMaks / 2, yMaks]
      .map((v) => `<line class="grafiku__vija" x1="${m.majtas}" x2="${W - m.djathtas}" y1="${y(v)}" y2="${y(v)}"/>
        <text class="grafiku__teksti" x="${m.majtas - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`)
      .join('');
    const shtyllat = oret
      .map((h, i) => {
        const v = medianat[i];
        const shtylla = v === null ? '' : `<rect class="grafiku__shtylla" x="${x(h) + 6}" y="${y(v)}" width="${gjeresia - 12}" height="${y(0) - y(v)}"><title>${dy(h)}:00 – mediana ${v} min</title></rect>`;
        return `${shtylla}<text class="grafiku__teksti" x="${x(h) + gjeresia / 2}" y="${H - 12}" text-anchor="middle">${dy(h)}:00</text>`;
      })
      .join('');
    const vija = reg
      ? `<line class="grafiku__regresioni" x1="${x(oret[0])}" y1="${y(reg.a + reg.b * oret[0])}" x2="${x(oret[oret.length - 1] + 1)}" y2="${y(reg.a + reg.b * (oret[oret.length - 1] + 1))}"/>`
      : '';

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `${vijat}${shtyllat}${vija}<text class="grafiku__teksti" x="${m.majtas - 8}" y="14" text-anchor="end">min</text>`;

    const s = sherbimi(sherbimId);
    pershkrimi.textContent = reg
      ? `${s.emri}: ${pikat.length} shërbime të kryera. Regresioni: koha = ${reg.a.toFixed(1)} + ${reg.b.toFixed(2)} × ora (R² = ${reg.r2.toFixed(2)}). ` +
        `Çdo orë më vonë, shërbimi zgjat rreth ${Math.abs(reg.b).toFixed(1)} minuta ${reg.b >= 0 ? 'më shumë' : 'më pak'}.`
      : `${s.emri}: ende nuk ka mjaft shërbime të kryera për parashikim. Përdoret kohëzgjatja mesatare (${s.kohezgjatja_mesatare} min).`;
  }

  function faqjaRadha() {
    const ora = $('radha-ora');
    const rifreskoOren = () => {
      const tani = new Date();
      ora.textContent = `${dy(tani.getHours())}:${dy(tani.getMinutes())}:${dy(tani.getSeconds())}`;
      ora.dateTime = tani.toISOString();
    };
    rifreskoOren();
    setInterval(rifreskoOren, 1000);
    $('radha-data').textContent = format.data(new Date());

    vizatoRadhen();
    setInterval(vizatoRadhen, 30000);
    window.addEventListener('ki:ndryshim', (e) => {
      if (e.detail.celesi === 'terminet' || e.detail.celesi === '*') {
        ndertoModelin();
        vizatoRadhen();
      }
    });

    const zgjedhja = $('grafiku-sherbimi');
    const meTeDhena = sherbimet.filter((s) => (modeli[s.id] || []).length >= 8);
    (meTeDhena.length ? meTeDhena : sherbimet).forEach((s) => zgjedhja.add(new Option(s.emri, s.id)));
    zgjedhja.addEventListener('change', vizatoGrafikun);
    vizatoGrafikun();
  }

  /* ==========================================================
     7. Paneli i zyrtarit: radha e ditës
     ========================================================== */

  function vizatoPanelin() {
    const tbody = $('zyrtari-tabela-radha');
    const terminet = terminetESotme().sort((a, b) => a.ora.localeCompare(b.ora));
    const kpi = $('zyrtari-terminet');
    if (kpi) kpi.textContent = terminet.filter((t) => t.statusi !== 'anuluar').length;

    const aktivet = terminet.filter((t) => ['rezervuar', 'mberritur', 'ne_sherbim'].includes(t.statusi));
    const butoni = (veprimi, teksti, id, klasa = 'butoni--dyte') =>
      `<button type="button" class="butoni ${klasa} butoni--vogel" data-veprimi="${veprimi}" data-id="${id}">${teksti}</button>`;

    tbody.innerHTML = aktivet.length
      ? aktivet
          .map((t) => {
            const veprimet = {
              rezervuar: butoni('erdhi', 'Erdhi', t.id) + butoni('nuk-erdhi', 'Nuk erdhi', t.id, 'butoni--teksti'),
              mberritur: butoni('thirr', 'Thirr në sportel', t.id, ''),
              ne_sherbim: butoni('perfundo', 'Përfundo', t.id, '')
            }[t.statusi];
            return `
            <tr${t.statusi === 'ne_sherbim' ? ' class="rreshti-aktiv"' : ''}>
              <th scope="row">${esc(t.numri)}</th>
              <td>${esc(t.emri)}</td>
              <td>${esc(sherbimi(t.sherbim_id)?.emri || t.sherbim_id)}</td>
              <td>${t.ora}</td>
              <td><div class="veprimet-rreshti">${chip(t.statusi)}${t.sporteli && t.statusi === 'ne_sherbim' ? `<span>Sporteli ${t.sporteli}</span>` : ''}${veprimet}</div></td>
            </tr>`;
          })
          .join('')
      : '<tr><td colspan="5" class="bosh">Nuk ka termine aktive sot.</td></tr>';
  }

  function thirr(id) {
    const sporteli = Number($('zyrtari-sporteli')?.value || 1);
    const zene = terminetESotme().find((t) => t.statusi === 'ne_sherbim' && t.sporteli === sporteli);
    if (zene) {
      KI.ui.toast(`Sporteli ${sporteli} po shërben ${zene.numri}. Përfundoje së pari.`, 'paralajmerim');
      return;
    }
    const t = KI.makina.ndryshoStatusin('termin', id, 'ne_sherbim', { shenimi: `Sporteli ${sporteli}` });
    KI.koleksion('terminet').perditeso(id, { sporteli, thirrur_ne: new Date().toISOString() });
    KI.ui.toast(`${t.numri} u thirr në sportelin ${sporteli}.`, 'sukses');
  }

  function veproNePanel(veprimi, id) {
    if (veprimi === 'erdhi') KI.makina.ndryshoStatusin('termin', id, 'mberritur');
    if (veprimi === 'nuk-erdhi') KI.makina.ndryshoStatusin('termin', id, 'nuk_u_paraqit', { shenimi: 'Nuk u paraqit' });
    if (veprimi === 'thirr') thirr(id);
    if (veprimi === 'perfundo') {
      const t = KI.koleksion('terminet').gjej(id);
      const minuta = Math.max(1, Math.round(((Date.now() - new Date(t.thirrur_ne || Date.now())) / 60000) * 2) / 2);
      KI.makina.ndryshoStatusin('termin', id, 'perfunduar');
      KI.koleksion('terminet').perditeso(id, { koha_e_sherbimit: minuta });
      let mesazhi = `${t.numri} u shërbye për ${minuta} minuta.`;

      // Faza 4: kërkesat me afat ligjor kalojnë te moduli Lënda. lenda.js e dëgjon këtë ngjarje,
      // e krijon lëndën dhe e kthen te detail.lenda. Pa lenda.js, termini thjesht përfundon.
      const s = sherbimi(t.sherbim_id);
      if (s && s.krijon_lende) {
        const ngjarja = new CustomEvent('ki:termini-perfundoi', {
          detail: { termin: KI.koleksion('terminet').gjej(id), sherbim: s, lenda: null }
        });
        document.dispatchEvent(ngjarja);
        const lenda = ngjarja.detail.lenda;
        if (lenda) {
          KI.koleksion('terminet').perditeso(id, { lende_kodi: lenda.kodi_gjurmimit });
          mesazhi += ` U hap lënda ${lenda.kodi_gjurmimit}.`;
        }
      }
      KI.ui.toast(mesazhi, 'sukses');
    }
  }

  function panelIRadhes() {
    vizatoPanelin();
    $('zyrtari-tabela-radha').addEventListener('click', (e) => {
      const b = e.target.closest('[data-veprimi]');
      if (b) veproNePanel(b.dataset.veprimi, b.dataset.id);
    });
    // Butoni dhe zgjedhja e sportelit shtohen te paneli-zyrtarit.html nga Lead-i (Faza 2)
    $('zyrtari-thirr')?.addEventListener('click', () => {
      const tjetri = terminetESotme()
        .filter((t) => t.statusi === 'mberritur')
        .sort((a, b) => a.ora.localeCompare(b.ora))[0];
      if (!tjetri) {
        KI.ui.toast('Nuk ka askënd në pritje.', 'info');
        return;
      }
      thirr(tjetri.id);
    });
    window.addEventListener('ki:ndryshim', (e) => {
      if (['terminet', '*'].includes(e.detail.celesi)) vizatoPanelin();
    });
  }

  /* ==========================================================
     Nisja
     ========================================================== */

  document.addEventListener('DOMContentLoaded', async () => {
    const faqja = document.body.dataset.faqja;
    const kaPanel = !!$('zyrtari-tabela-radha');
    if (!['termini', 'radha'].includes(faqja) && !kaPanel) return;

    try {
      await KI.gati();
      const teDhenat = await KI.ngarkoJSON('sherbimet');
      orari = teDhenat.orari;
      sherbimet = teDhenat.sherbimet;
      sigurohuDemo();
      ndertoModelin();
      planifikoLirimin();

      if (faqja === 'termini') faqjaTermini();
      if (faqja === 'radha') faqjaRadha();
      if (kaPanel) panelIRadhes();
    } catch (gabim) {
      console.error('[KI] Moduli Termini nuk u ngarkua:', gabim);
    }
  });

  // Për Console dhe për modulet e tjera (p.sh. Indeksi i performancës në Fazën 4).
  /** Për faqet që mbledhin të dhëna nga të gjitha modulet (ballina, Indeksi): ngarkon shërbimet dhe demo-n. */
  async function pergatit() {
    if (!orari) {
      const teDhenat = await KI.ngarkoJSON('sherbimet');
      orari = teDhenat.orari;
      sherbimet = teDhenat.sherbimet;
    }
    sigurohuDemo();
  }

  window.KI.termini = { parashiko, pritjaTani, pritjaMesatare, pergatit, mediana, regresioni };
})();
