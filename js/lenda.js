/**
 * lenda.js — Moduli "Ku është lënda ime?"
 * Përgjegjës: Anëtari 2 (Lead) · JavaScript vanilla
 *
 * Faza 2: gjurmimi me kod (regex), karta e statusit, afati ligjor si numërim
 *         mbrapsht, vija kohore, "Lëndët e mia", regjistrimi i lëndës dhe
 *         kalimet e statusit në panelin e zyrtarit (qytetari njoftohet).
 * Faza 3: parashikimi i kohës së trajtimit (mediana e lëndëve të ngjashme)
 *         dhe statistikat sipas drejtorive në panelin e drejtuesve.
 * Faza 4: termini që përfundon hap lëndën vetë (ngjarja "ki:termini-perfundoi"
 *         nga termini.js); KI.lenda.pergatit() për ballinën dhe Indeksin.
 *
 * Një lëndë: { id, kodi_gjurmimit, user_id, emri_qytetarit, lloji, lloji_emri,
 *              drejtoria_id, drejtoria, dorezuar, afati, vendosur, statusi }
 */
(function () {
  'use strict';

  const { format } = KI;
  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
  const DITA = 86400000;

  let sherbimet = [];
  const lendet = () => KI.koleksion('lendet').gjithe();
  const eMbyllur = (l) => ['vendim', 'mbyllur'].includes(l.statusi);

  /* ==========================================================
     1. Afati dhe statusi i afatit
     ========================================================== */

  function llogaritAfatin(sherbimi, dorezuar) {
    if (sherbimi.afati_lloji === 'pune') return format.shtoDitePune(dorezuar, sherbimi.afati_ligjor_dite);
    const d = new Date(dorezuar);
    d.setDate(d.getDate() + sherbimi.afati_ligjor_dite);
    return d;
  }

  /** 'ne-kohe' | 'afer-afatit' (3 ditë ose më pak) | 'vonese' | 'perfunduar' */
  function gjendjaEAfatit(l) {
    if (eMbyllur(l)) {
      return l.vendosur && new Date(l.vendosur) > new Date(l.afati) ? 'vonese-e-mbyllur' : 'perfunduar';
    }
    const mbeten = format.diteMes(new Date(), new Date(l.afati));
    if (mbeten < 0) return 'vonese';
    if (mbeten <= 3) return 'afer-afatit';
    return 'ne-kohe';
  }

  const ETIKETAT_E_AFATIT = {
    'ne-kohe': 'Në kohë',
    'afer-afatit': 'Afër afatit',
    vonese: 'Me vonesë',
    perfunduar: 'Brenda afatit',
    'vonese-e-mbyllur': 'U vendos me vonesë'
  };

  function chipAfati(l) {
    const g = gjendjaEAfatit(l);
    const klasa = g === 'vonese-e-mbyllur' ? 'vonese' : g;
    return `<span class="statusi statusi--${klasa}">${ETIKETAT_E_AFATIT[g]}</span>`;
  }

  const KLASAT_E_STATUSIT = {
    dorezuar: 'planifikuar',
    ne_shqyrtim: 'ne-shqyrtim',
    kerkohen_plotesime: 'kerkohen-plotesime',
    vendim: 'perfunduar',
    mbyllur: 'mbyllur'
  };
  const chipStatusi = (statusi) =>
    `<span class="statusi statusi--${KLASAT_E_STATUSIT[statusi]}">${KI.makina.etiketa('lende', statusi)}</span>`;

  /* ==========================================================
     2. Parashikimi i kohës së trajtimit (Faza 3)
     ========================================================== */

  function mediana(vlerat) {
    const v = vlerat.slice().sort((a, b) => a - b);
    const mes = Math.floor(v.length / 2);
    return v.length % 2 ? v[mes] : (v[mes - 1] + v[mes]) / 2;
  }

  const percentili = (vlerat, p) => {
    const v = vlerat.slice().sort((a, b) => a - b);
    return v[Math.min(v.length - 1, Math.ceil(p * v.length) - 1)];
  };

  const ditetETrajtimit = (l) => Math.max(0, Math.round((new Date(l.vendosur) - new Date(l.dorezuar)) / DITA));

  /** Mediana dhe percentili 80 i ditëve deri te vendimi, për lëndët e të njëjtit lloj. */
  function parashikimi(l) {
    const teMbyllura = lendet().filter((x) => x.vendosur && x.id !== l.id);
    let mostra = teMbyllura.filter((x) => x.lloji === l.lloji);
    let baza = 'e të njëjtit lloj';
    if (mostra.length < 3) {
      mostra = teMbyllura.filter((x) => x.drejtoria_id === l.drejtoria_id);
      baza = 'e së njëjtës drejtori';
    }
    if (mostra.length < 3) return null;
    const ditet = mostra.map(ditetETrajtimit);
    const med = Math.round(mediana(ditet));
    const data = new Date(new Date(l.dorezuar).getTime() + med * DITA);
    return { mediana: med, p80: percentili(ditet, 0.8), raste: mostra.length, baza, data };
  }

  /* ==========================================================
     3. Të dhënat demo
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
    'Teuta Kelmendi', 'Agon Rexhepi', 'Mimoza Bytyqi', 'Driton Zeka', 'Lirie Osmani', 'Genc Ahmeti'
  ];

  function sigurohuDemo() {
    if (KI.lexo('demo_lendet')) return;

    const rng = rastesi(70312);
    const llojet = sherbimet.filter((s) => s.krijon_lende);
    const urbanizmi = llojet.filter((s) => s.drejtoria_id === 'urbanizmi');
    const zgjidh = (lista) => lista[Math.floor(rng() * lista.length)];
    const tani = new Date();
    const neDite = (s) => (s.afati_lloji === 'pune' ? s.afati_ligjor_dite * 1.4 : s.afati_ligjor_dite);
    const mePas = (d, dite, ora = 9 + rng() * 6) => {
      const r = new Date(d.getTime() + dite * DITA);
      r.setHours(Math.floor(ora), Math.floor((ora % 1) * 60), 0, 0);
      return r;
    };

    const teRejat = [];
    const historia = [];

    function shto(s, dorezuar, statusi, { user_id = null, emri = zgjidh(EMRAT), kohaETrajtimit = null } = {}) {
      const id = `len-demo-${teRejat.length + 1}`;
      const zyrtari = s.drejtoria_id === 'urbanizmi' ? 'u-zyrtar' : null;
      const hapat = [['dorezuar', dorezuar, null, 'Kërkesa u pranua në sportel']];
      const fundi = kohaETrajtimit ? mePas(dorezuar, kohaETrajtimit) : tani;
      let shqyrtimi = mePas(dorezuar, 1 + rng() * 2);
      if (shqyrtimi >= fundi) shqyrtimi = new Date(dorezuar.getTime() + (fundi - dorezuar) / 3);
      if (statusi !== 'dorezuar') hapat.push(['ne_shqyrtim', shqyrtimi, zyrtari, '']);
      if ((statusi === 'kerkohen_plotesime' || (kohaETrajtimit && rng() < 0.3)) && hapat.length === 2) {
        const kerkesa = new Date(shqyrtimi.getTime() + (fundi - shqyrtimi) * 0.4);
        hapat.push(['kerkohen_plotesime', kerkesa, zyrtari, 'Mungon certifikata e pronësisë e përditësuar']);
        if (statusi !== 'kerkohen_plotesime') {
          hapat.push(['ne_shqyrtim', new Date(kerkesa.getTime() + (fundi - kerkesa) * 0.4), zyrtari, 'Dokumenti u plotësua']);
        }
      }
      let vendosur = null;
      if (['vendim', 'mbyllur'].includes(statusi)) {
        vendosur = kohaETrajtimit ? fundi : mePas(tani, -1);
        hapat.push(['vendim', vendosur, zyrtari, rng() < 0.85 ? 'Kërkesa u miratua' : 'Kërkesa u refuzua']);
      }
      if (statusi === 'mbyllur') hapat.push(['mbyllur', mePas(vendosur, 1 + rng() * 2), zyrtari, 'Vendimi u dorëzua']);

      teRejat.push({
        id,
        kodi_gjurmimit: null,
        user_id,
        emri_qytetarit: user_id ? 'Qytetari Demo' : emri,
        lloji: s.id,
        lloji_emri: s.emri,
        drejtoria_id: s.drejtoria_id,
        drejtoria: s.drejtoria,
        dorezuar: dorezuar.toISOString(),
        afati: llogaritAfatin(s, dorezuar).toISOString(),
        vendosur: vendosur ? vendosur.toISOString() : null,
        statusi,
        krijuar: dorezuar.toISOString(),
        perditesuar: hapat[hapat.length - 1][1].toISOString(),
        demo: true
      });
      hapat.forEach(([ri, koha, z, shenimi], i) => {
        historia.push({
          id: `his-${id}-${i}`,
          objekti: { lloji: 'lende', id },
          statusi_i_vjeter: i ? hapat[i - 1][0] : null,
          statusi_i_ri: ri,
          koha: koha.toISOString(),
          zyrtar_id: z,
          shenimi,
          krijuar: koha.toISOString()
        });
      });
    }

    // 45 lëndë të mbyllura në 7 muajt e fundit: shërbejnë për parashikimin dhe statistikat.
    for (let i = 0; i < 45; i++) {
      const s = i % 3 === 0 ? zgjidh(llojet) : zgjidh(urbanizmi.concat(llojet));
      const faktori = (s.drejtoria_id === 'urbanizmi' ? 0.55 : 0.35) + rng() * 0.75;
      const koha = Math.max(2, Math.round(neDite(s) * faktori));
      const dorezuar = mePas(tani, -(koha + 5 + rng() * 170));
      shto(s, dorezuar, rng() < 0.8 ? 'mbyllur' : 'vendim', {
        kohaETrajtimit: koha,
        user_id: i < 2 ? 'u-qytetar' : null
      });
    }

    // 14 lëndë aktive: disa në kohë, disa afër afatit dhe disa me vonesë.
    const progresi = [0.08, 0.25, 0.45, 0.6, 0.75, 0.9, 0.97, 1.08, 1.2, 0.35, 0.55, 0.85, 1.02, 0.15];
    progresi.forEach((p, i) => {
      const s = i < 8 ? urbanizmi[i % urbanizmi.length] : zgjidh(llojet);
      const dorezuar = mePas(tani, -Math.max(1, Math.round(neDite(s) * p)));
      let statusi = 'ne_shqyrtim';
      if (p < 0.12) statusi = 'dorezuar';
      else if (i % 4 === 1) statusi = 'kerkohen_plotesime';
      else if (p > 0.95 && i % 2 === 0) statusi = 'vendim';
      shto(s, dorezuar, statusi, { user_id: i % 3 === 0 ? 'u-qytetar' : null });
    });

    // Kodet KI-VITI-000001 sipas datës së dorëzimit, dhe numëruesi për lëndët e reja.
    const numeruesit = KI.lexo('numeruesit', {});
    teRejat
      .sort((a, b) => a.dorezuar.localeCompare(b.dorezuar))
      .forEach((l) => {
        const viti = new Date(l.dorezuar).getFullYear();
        const celesi = `lende_${viti}`;
        numeruesit[celesi] = (numeruesit[celesi] || 0) + 1;
        l.kodi_gjurmimit = `KI-${viti}-${String(numeruesit[celesi]).padStart(6, '0')}`;
      });
    KI.shkruaj('numeruesit', numeruesit);

    // Dy njoftime të palexuara për qytetarin demo, nga ndryshimet e fundit.
    const njoftimet = teRejat
      .filter((l) => l.user_id && !eMbyllur(l) && l.statusi !== 'dorezuar')
      .slice(-2)
      .map((l, i) => ({
        id: `njo-demo-${i}`,
        user_id: l.user_id,
        teksti: `Lënda ${l.kodi_gjurmimit}: statusi tani është "${KI.makina.etiketa('lende', l.statusi)}".`,
        lidhja: `lenda.html?kodi=${l.kodi_gjurmimit}`,
        lexuar: false,
        krijuar: l.perditesuar
      }));

    KI.koleksion('lendet').zevendeso(lendet().concat(teRejat));
    KI.koleksion('historia_e_statuseve').zevendeso(KI.koleksion('historia_e_statuseve').gjithe().concat(historia));
    KI.koleksion('njoftimet').zevendeso(KI.koleksion('njoftimet').gjithe().concat(njoftimet));
    KI.shkruaj('demo_lendet', true);
  }

  /* ==========================================================
     4. Faqja lenda.html
     ========================================================== */

  let numeruesi = null;

  function tekstiINumerimit(l) {
    if (eMbyllur(l)) return { vlera: format.data(l.vendosur || l.perditesuar), pershkrimi: 'data e vendimit' };
    const mbeten = new Date(l.afati).getTime() + DITA - 1 - Date.now(); // afati vlen deri në fund të ditës
    if (mbeten < 0) {
      const dite = Math.ceil(-mbeten / DITA);
      return { vlera: `${dite} ditë`, pershkrimi: 'vonesë pas afatit ligjor' };
    }
    const dite = Math.floor(mbeten / DITA);
    const ore = Math.floor((mbeten % DITA) / 3600000);
    const min = Math.floor((mbeten % 3600000) / 60000);
    const sek = Math.floor((mbeten % 60000) / 1000);
    const dy = (n) => String(n).padStart(2, '0');
    return { vlera: `${dite} ditë ${dy(ore)}:${dy(min)}:${dy(sek)}`, pershkrimi: 'deri në afatin ligjor' };
  }

  function vijaKohore(l) {
    const hapat = KI.makina.historia('lende', l.id);
    return hapat
      .map(
        (h) => `
        <li>
          <strong>${KI.makina.etiketa('lende', h.statusi_i_ri)}</strong>
          <time datetime="${h.koha}">${format.dataOra(h.koha)}</time>
          ${h.shenimi ? `<p>${esc(h.shenimi)}</p>` : ''}
        </li>`
      )
      .join('');
  }

  function shenoCiklin(statusi) {
    const rendi = ['dorezuar', 'ne_shqyrtim', 'kerkohen_plotesime', 'vendim', 'mbyllur'];
    const indeksi = rendi.indexOf(statusi);
    document.querySelectorAll('.cikli li').forEach((li, i) => {
      li.classList.toggle('kryer', statusi && i < indeksi);
      li.classList.toggle('aktual', i === indeksi);
      if (i === indeksi) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }

  function shfaqLenden(l) {
    clearInterval(numeruesi);
    const p = parashikimi(l);
    const vonesa = gjendjaEAfatit(l) === 'vonese';
    const ditetNePritje = format.diteMes(new Date(l.dorezuar), eMbyllur(l) ? new Date(l.vendosur || l.perditesuar) : new Date());
    const s = sherbimet.find((x) => x.id === l.lloji);

    $('lenda-karta').innerHTML = `
      <article class="karta karta-lenda" aria-labelledby="lenda-titulli">
        <div class="karta-lenda__koka">
          <div>
            <span class="mbikalimi">${esc(l.kodi_gjurmimit)}</span>
            <h2 id="lenda-titulli">${esc(l.lloji_emri)}</h2>
          </div>
          <div class="karta-lenda__statuset">${chipStatusi(l.statusi)}${chipAfati(l)}</div>
        </div>
        <dl class="te-dhenat">
          <dt>Drejtoria</dt><dd>${esc(l.drejtoria)}</dd>
          <dt>Dorëzuar</dt><dd>${format.data(l.dorezuar)}</dd>
          <dt>${eMbyllur(l) ? 'Ditë deri te vendimi' : 'Ditë në pritje'}</dt><dd>${ditetNePritje}</dd>
          <dt>Afati ligjor</dt><dd>${format.data(l.afati)}${s ? ` (${s.afati_ligjor_dite} ditë ${s.afati_lloji === 'pune' ? 'pune' : 'kalendarike'})` : ''}</dd>
        </dl>
        <div class="numerimi${vonesa ? ' numerimi--vonese' : ''}">
          <span class="numerimi__vlera" id="lenda-numerimi"></span>
          <span class="numerimi__pershkrimi" id="lenda-numerimi-pershkrimi"></span>
        </div>
        ${
          p && !eMbyllur(l)
            ? `<div class="parashikimi">
                <h3>Parashikimi</h3>
                <p>Lëndët ${p.baza} vendosen zakonisht brenda <strong>${p.mediana} ditësh</strong> (mediana e ${p.raste} lëndëve të mbyllura).
                ${
                  p.data > new Date()
                    ? `Data e pritshme e vendimit: <strong>${format.data(p.data)}</strong>.`
                    : 'Kjo lëndë e ka kaluar kohën e zakonshme të trajtimit.'
                } 8 nga 10 vendosen brenda ${p.p80} ditësh.</p>
              </div>`
            : ''
        }
        <h3>Vija kohore</h3>
        <ol class="vija-kohore">${vijaKohore(l)}</ol>
      </article>`;

    const rifresko = () => {
      const t = tekstiINumerimit(l);
      $('lenda-numerimi').textContent = t.vlera;
      $('lenda-numerimi-pershkrimi').textContent = t.pershkrimi;
    };
    rifresko();
    if (!eMbyllur(l)) numeruesi = setInterval(rifresko, 1000);

    shenoCiklin(l.statusi);
    $('lenda-rezultati').hidden = false;
  }

  function kerko(kodi) {
    const iPastruar = String(kodi || '').trim().toUpperCase();
    return lendet().find((l) => l.kodi_gjurmimit === iPastruar) || null;
  }

  function vizatoLendetEMia() {
    const lista = $('lendet-e-mia');
    const perdoruesi = KI.llogaria.aktual();
    $('seksioni-lendet-e-mia').hidden = !perdoruesi;
    if (!perdoruesi) return;
    const teMiat = lendet()
      .filter((l) => l.user_id === perdoruesi.id)
      .sort((a, b) => b.dorezuar.localeCompare(a.dorezuar));
    lista.innerHTML = teMiat.length
      ? teMiat
          .map(
            (l) => `
          <li>
            <a href="lenda.html?kodi=${l.kodi_gjurmimit}" data-kodi="${l.kodi_gjurmimit}">${l.kodi_gjurmimit}</a>
            <span>${esc(l.lloji_emri)}</span>
            ${chipStatusi(l.statusi)}
            ${chipAfati(l)}
          </li>`
          )
          .join('')
      : '<li class="bosh">Nuk ke kërkesa të regjistruara.</li>';
  }

  function faqjaLenda() {
    const forma = $('forma-lenda');

    // Kodet demo për prezantim (lëndë aktive në gjendje të ndryshme)
    const shembujt = ['vonese', 'afer-afatit', 'ne-kohe']
      .map((g) => lendet().find((l) => !eMbyllur(l) && gjendjaEAfatit(l) === g))
      .filter(Boolean);
    $('lenda-shembuj').innerHTML = shembujt
      .map((l) => `<button type="button" class="butoni butoni--teksti butoni--vogel" data-kodi="${l.kodi_gjurmimit}">${l.kodi_gjurmimit}</button>`)
      .join('');

    function gjurmo(kodi) {
      const l = kerko(kodi);
      if (!l) {
        KI.forma.shfaqGabimin(forma.elements.kodi, 'Nuk u gjet asnjë lëndë me këtë kod. Kontrolloje kodin në dëftesë.');
        $('lenda-rezultati').hidden = true;
        shenoCiklin(null);
        return;
      }
      KI.forma.pastroGabimin(forma.elements.kodi);
      history.replaceState(null, '', `?kodi=${l.kodi_gjurmimit}`);
      shfaqLenden(l);
    }

    KI.forma.lidh(forma, { kodi: (v) => KI.validimi.kodi(v) }, (teDhenat) => gjurmo(teDhenat.get('kodi')));

    document.addEventListener('click', (e) => {
      const lidhja = e.target.closest('[data-kodi]');
      if (!lidhja) return;
      e.preventDefault();
      forma.elements.kodi.value = lidhja.dataset.kodi;
      gjurmo(lidhja.dataset.kodi);
      $('lenda-rezultati').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const ngaUrl = new URLSearchParams(location.search).get('kodi');
    if (ngaUrl) {
      forma.elements.kodi.value = ngaUrl;
      gjurmo(ngaUrl);
    }
    vizatoLendetEMia();

    // Kur zyrtari e ndryshon statusin në një tab tjetër, karta përditësohet vetë.
    window.addEventListener('ki:ndryshim', (e) => {
      if (['lendet', 'historia_e_statuseve'].includes(e.detail.celesi)) {
        const kodi = new URLSearchParams(location.search).get('kodi');
        const l = kodi && kerko(kodi);
        if (l && !$('lenda-rezultati').hidden) shfaqLenden(l);
        vizatoLendetEMia();
      }
      if (e.detail.celesi === 'sesioni') vizatoLendetEMia();
    });
  }

  /* ==========================================================
     5. Paneli i zyrtarit: regjistrimi dhe kalimet e statusit
     ========================================================== */

  function lendetEZyrtarit() {
    const p = KI.llogaria.aktual();
    if (!p) return [];
    return lendet().filter((l) => p.roli === 'drejtues' || l.drejtoria_id === p.drejtoria_id);
  }

  function vizatoTabelenELendeve() {
    const tbody = $('zyrtari-tabela-lendet');
    const vetemAktive = $('lendet-filtri').value === 'aktive';
    const lista = lendetEZyrtarit()
      .filter((l) => !vetemAktive || !eMbyllur(l))
      .sort((a, b) => a.afati.localeCompare(b.afati));
    $('zyrtari-lendet').textContent = lendetEZyrtarit().filter((l) => !eMbyllur(l)).length;

    tbody.innerHTML = lista.length
      ? lista
          .map((l) => {
            const hapat = KI.makina.hapatEArdhshem('lende', l.statusi);
            const forma = hapat.length
              ? `<form class="veprimi-lendes" data-id="${l.id}">
                  <label class="sr-only" for="hapi-${l.id}">Hapi tjetër për ${l.kodi_gjurmimit}</label>
                  <select id="hapi-${l.id}" name="statusi">
                    ${hapat.map((h) => `<option value="${h}">${KI.makina.etiketa('lende', h)}</option>`).join('')}
                  </select>
                  <label class="sr-only" for="shenimi-${l.id}">Shënim</label>
                  <input id="shenimi-${l.id}" name="shenimi" type="text" placeholder="Shënim (opsional)" maxlength="120">
                  <button type="submit" class="butoni butoni--vogel">Ruaj</button>
                </form>`
              : '<span class="bosh">E mbyllur</span>';
            return `
            <tr>
              <th scope="row"><a href="lenda.html?kodi=${l.kodi_gjurmimit}">${l.kodi_gjurmimit}</a><br><small>${esc(l.emri_qytetarit)}</small></th>
              <td>${esc(l.lloji_emri)}</td>
              <td>${format.data(l.dorezuar)}</td>
              <td>${format.data(l.afati)}<br>${chipAfati(l)}</td>
              <td>${chipStatusi(l.statusi)}</td>
              <td>${forma}</td>
            </tr>`;
          })
          .join('')
      : '<tr><td colspan="6" class="bosh">Nuk ka lëndë për drejtorinë tënde.</td></tr>';
  }

  /**
   * Hap një lëndë të re me kod gjurmimi dhe afat ligjor. Përdoret nga forma në panel
   * dhe nga termini që përfundon (Faza 4). Nëse qytetari ka llogari, njoftohet.
   */
  function regjistroLenden({ sherbim: s, emri, email = '', user_id = null, shenimi = 'Kërkesa u pranua në sportel' }) {
    email = String(email || '').trim().toLowerCase();
    const qytetari = user_id
      ? KI.koleksion('perdoruesit').gjej(user_id)
      : email
        ? KI.koleksion('perdoruesit').gjithe().find((u) => u.email === email)
        : null;
    const tani = new Date();
    const kodi = KI.kodi.gjenero(tani.getFullYear());
    const lenda = KI.makina.krijo(
      'lende',
      {
        kodi_gjurmimit: kodi,
        user_id: qytetari ? qytetari.id : null,
        emri_qytetarit: emri,
        email,
        lloji: s.id,
        lloji_emri: s.emri,
        drejtoria_id: s.drejtoria_id,
        drejtoria: s.drejtoria,
        dorezuar: tani.toISOString(),
        afati: llogaritAfatin(s, tani).toISOString(),
        vendosur: null
      },
      { shenimi }
    );
    if (qytetari) {
      KI.njoftimet.njofto(qytetari.id, `Kërkesa jote "${s.emri}" u regjistrua me kodin ${kodi}.`, `lenda.html?kodi=${kodi}`);
    }
    return lenda;
  }

  // Faza 4: kur zyrtari përfundon një termin për kërkesë me afat ligjor (termini.js),
  // këtu hapet lënda dhe kodi i kthehet terminit përmes e.detail.lenda.
  document.addEventListener('ki:termini-perfundoi', (e) => {
    const { termin, sherbim } = e.detail;
    if (!sherbim || !sherbim.krijon_lende || termin.lende_kodi) return;
    e.detail.lenda = regjistroLenden({
      sherbim,
      emri: termin.emri,
      email: termin.email,
      user_id: termin.user_id,
      shenimi: `Kërkesa u dorëzua në sportel me terminin ${termin.numri}`
    });
  });

  function panelILendeve() {
    const p = KI.llogaria.aktual();
    const zgjedhja = $('lende-e-re-lloji');
    sherbimet
      .filter((s) => s.krijon_lende && (!p || p.roli === 'drejtues' || s.drejtoria_id === p.drejtoria_id))
      .forEach((s) => zgjedhja.add(new Option(s.emri, s.id)));

    KI.forma.lidh(
      $('forma-lende-e-re'),
      {
        lloji: (v) => (v ? '' : 'Zgjidh llojin e kërkesës.'),
        emri: (v) => KI.validimi.emri(v),
        email: (v) => (!v || !KI.validimi.email(v) ? '' : KI.validimi.email(v))
      },
      (teDhenat, forma) => {
        const l = regjistroLenden({
          sherbim: sherbimet.find((x) => x.id === teDhenat.get('lloji')),
          emri: teDhenat.get('emri').trim(),
          email: teDhenat.get('email')
        });
        const kodi = l.kodi_gjurmimit;
        $('lende-e-re-kodi').innerHTML = `Kodi i gjurmimit: <strong>${kodi}</strong>. Jepjani qytetarit në dëftesë.`;
        $('lende-e-re-kodi').hidden = false;
        KI.ui.toast(`Lënda u regjistrua: ${kodi}.`, 'sukses');
        forma.reset();
      }
    );

    $('zyrtari-tabela-lendet').addEventListener('submit', (e) => {
      const forma = e.target.closest('.veprimi-lendes');
      if (!forma) return;
      e.preventDefault();
      const id = forma.dataset.id;
      const statusi = forma.elements.statusi.value;
      try {
        const l = KI.makina.ndryshoStatusin('lende', id, statusi, { shenimi: forma.elements.shenimi.value.trim() });
        if (statusi === 'vendim') KI.koleksion('lendet').perditeso(id, { vendosur: new Date().toISOString() });
        KI.ui.toast(
          `${l.kodi_gjurmimit}: tani "${KI.makina.etiketa('lende', statusi)}".${l.user_id ? ' Qytetari u njoftua.' : ''}`,
          'sukses'
        );
      } catch (gabim) {
        KI.ui.toast(gabim.message, 'gabim');
      }
    });

    $('lendet-filtri').addEventListener('change', vizatoTabelenELendeve);
    vizatoTabelenELendeve();
    window.addEventListener('ki:ndryshim', (e) => {
      if (['lendet', '*'].includes(e.detail.celesi)) vizatoTabelenELendeve();
    });
  }

  /* ==========================================================
     6. Paneli i drejtuesve: statistikat sipas drejtorive (Faza 3)
     ========================================================== */

  function statistikat() {
    const sipasDrejtorise = {};
    lendet().forEach((l) => {
      const d = (sipasDrejtorise[l.drejtoria_id] = sipasDrejtorise[l.drejtoria_id] || {
        emri: l.drejtoria,
        aktive: 0,
        meVonese: 0,
        ditetEVonesave: [],
        kohet: [],
        brendaAfatit: 0,
        teMbyllura: 0
      });
      if (eMbyllur(l) && l.vendosur) {
        d.teMbyllura += 1;
        d.kohet.push(ditetETrajtimit(l));
        if (new Date(l.vendosur) <= new Date(new Date(l.afati).getTime() + DITA)) d.brendaAfatit += 1;
      } else if (!eMbyllur(l)) {
        d.aktive += 1;
        const mbeten = format.diteMes(new Date(), new Date(l.afati));
        if (mbeten < 0) {
          d.meVonese += 1;
          d.ditetEVonesave.push(-mbeten);
        }
      }
    });
    return Object.values(sipasDrejtorise).sort((a, b) => b.meVonese - a.meVonese || b.aktive - a.aktive);
  }

  function panelIDrejtuesve() {
    const mesatarja = (v) => (v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null);
    const vizato = () => {
      $('drejtuesi-tabela-vonesat').innerHTML = statistikat()
        .map((d) => {
          const vonesa = mesatarja(d.ditetEVonesave);
          const koha = mesatarja(d.kohet);
          return `
          <tr>
            <th scope="row">${esc(d.emri)}</th>
            <td class="numer">${d.aktive}</td>
            <td class="numer">${d.meVonese ? `<span class="statusi statusi--vonese">${d.meVonese}</span>` : 0}</td>
            <td class="numer">${vonesa === null ? '—' : `${vonesa} ditë`}</td>
            <td class="numer">${koha === null ? '—' : `${koha} ditë`}</td>
            <td class="numer">${d.teMbyllura ? format.perqindje(d.brendaAfatit / d.teMbyllura, 0) : '—'}</td>
          </tr>`;
        })
        .join('');
    };
    vizato();
    window.addEventListener('ki:ndryshim', (e) => {
      if (['lendet', '*'].includes(e.detail.celesi)) vizato();
    });
  }

  /* ==========================================================
     Nisja
     ========================================================== */

  document.addEventListener('DOMContentLoaded', async () => {
    const faqja = document.body.dataset.faqja;
    const kaPanel = !!$('zyrtari-tabela-lendet');
    const kaStatistika = !!$('drejtuesi-tabela-vonesat');
    if (faqja !== 'lenda' && !kaPanel && !kaStatistika) return;

    try {
      await KI.gati();
      sherbimet = (await KI.ngarkoJSON('sherbimet')).sherbimet;
      sigurohuDemo();
      if (faqja === 'lenda') faqjaLenda();
      if (kaPanel) panelILendeve();
      if (kaStatistika) panelIDrejtuesve();
    } catch (gabim) {
      console.error('[KI] Moduli Lënda nuk u ngarkua:', gabim);
    }
  });

  /** Për ballinën dhe Indeksin: ngarkon shërbimet dhe krijon lëndët demo nëse mungojnë. */
  async function pergatit() {
    if (!sherbimet.length) sherbimet = (await KI.ngarkoJSON('sherbimet')).sherbimet;
    sigurohuDemo();
  }

  window.KI.lenda = { parashikimi, gjendjaEAfatit, statistikat, pergatit, regjistroLenden };
})();
