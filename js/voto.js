/**
 * voto.js — Faqja Voto: votimi me buxhet virtual
 * Përgjegjës: Anëtari 4 · JavaScript vanilla
 *
 * Faza 1: zgjedhja e lagjes, kartat e projekteve, filtri sipas kategorisë,
 *         shporta me totalin (reduce) dhe shiriti i buxhetit.
 * Faza 2: verifikimi me numër personal dhe kod 6-shifror (SMS i simuluar me
 *         setTimeout), hash-i SHA-256 i identitetit, vota e ndarë nga personi,
 *         dëftesa në dritare modale dhe modaliteti kiosk (?kiosk=1).
 * Faza 5: lidhja te versioni React (react-voto/build), për krahasim.
 *
 * Privatësia: numri personal dhe telefoni nuk ruhen. Ruhet vetëm
 *   identitetet_votimit → { hash_identiteti, lagje_id, ka_votuar }
 *   votat               → { lagje_id, projektet, kostoja, hash_defteses, data }
 * Vota futet në një pozitë të rastësishme të listës dhe ka vetëm datën, jo orën,
 * që të mos lidhet me identitetin sipas renditjes ose kohës.
 */
(function () {
  'use strict';

  const gjendja = {
    lagjet: [],
    kategorite: {},
    projektet: [],
    lagja: null,
    kategoria: '',
    zgjedhura: [],
    kodi: null, // kodi i verifikimit që u "dërgua"
    kodiSkadon: 0,
    perpjekjet: 0,
    kiosk: false
  };

  const $ = (id) => document.getElementById(id);
  const esc = (teksti) =>
    String(teksti).replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);

  const RE_NUMRI_PERSONAL = /^\d{10}$/;
  const SHKRONJAT = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // pa 0/O dhe 1/I që ngatërrohen

  const projektetELagjes = () =>
    gjendja.projektet.filter((p) => p.lagje_id === gjendja.lagja.id && p.statusi === 'i_pranuar');
  const projektetNeShporte = () => gjendja.projektet.filter((p) => gjendja.zgjedhura.includes(p.id));
  const totaliIShportes = () => projektetNeShporte().reduce((shuma, p) => shuma + p.kostoja, 0);

  /* ---------- Vizatimi ---------- */

  function vizatoKartat() {
    const lista = $('lista-projekteve');
    const teLagjes = projektetELagjes();
    const teDukshmit = teLagjes
      .filter((p) => !gjendja.kategoria || p.kategoria === gjendja.kategoria)
      .sort((a, b) => a.kostoja - b.kostoja);

    $('voto-numri-projekteve').textContent = teDukshmit.length;

    if (!teLagjes.length) {
      const kaFitues = gjendja.projektet.some((p) => p.lagje_id === gjendja.lagja.id && ['fitues', 'jo_fitues'].includes(p.statusi));
      lista.innerHTML = kaFitues
        ? `<p class="bosh">Votimi në këtë lagje ka përfunduar. <a href="rezultatet.html?lagja=${gjendja.lagja.id}">Shiko rezultatet</a>.</p>`
        : '<p class="bosh">Nuk ka projekte në votim për këtë lagje.</p>';
      return;
    }
    if (!teDukshmit.length) {
      lista.innerHTML = '<p class="bosh">Nuk ka projekte në këtë kategori për këtë lagje.</p>';
      return;
    }

    lista.innerHTML = teDukshmit
      .map((p) => {
        const iZgjedhur = gjendja.zgjedhura.includes(p.id);
        const kategoria = gjendja.kategorite[p.kategoria] || p.kategoria;
        return `
        <article class="karta karta-projekti${iZgjedhur ? ' e-zgjedhur' : ''}" data-id="${esc(p.id)}">
          <div class="karta-projekti__koka">
            <span class="etiketa etiketa--${esc(p.kategoria)}">${esc(kategoria)}</span>
            <span class="karta-projekti__kostoja">${KI.format.euro(p.kostoja)}</span>
          </div>
          <h3 id="titulli-${esc(p.id)}">${esc(p.titulli)}</h3>
          <p>${esc(p.pershkrimi)}</p>
          <div class="karta-projekti__zgjedhja">
            <input type="checkbox" id="zgjedh-${esc(p.id)}" value="${esc(p.id)}"
                   aria-describedby="titulli-${esc(p.id)}"${iZgjedhur ? ' checked' : ''}>
            <label for="zgjedh-${esc(p.id)}">${iZgjedhur ? 'Në shportë' : 'Shto në shportë'}</label>
          </div>
        </article>`;
      })
      .join('');
  }

  function vizatoShporten() {
    const buxheti = gjendja.lagja.buxheti_i_ndare;
    const neShporte = projektetNeShporte();
    const totali = totaliIShportes();
    const mbetja = buxheti - totali;
    const tejkalim = totali > buxheti;

    const perqindja = buxheti ? Math.min(100, (totali / buxheti) * 100) : 0;
    const shiriti = $('shiriti-buxhetit');
    shiriti.querySelector('.shiriti-buxhetit__mbushja').style.width = `${perqindja}%`;
    shiriti.classList.toggle('shiriti-buxhetit--tejkaluar', tejkalim);
    shiriti.setAttribute('aria-valuenow', String(Math.round(totali)));
    shiriti.setAttribute('aria-valuemax', String(buxheti));
    shiriti.setAttribute('aria-valuetext', `${KI.format.euro(totali)} nga ${KI.format.euro(buxheti)}`);

    $('voto-buxheti').textContent = KI.format.euro(buxheti);
    $('voto-shpenzuar').textContent = KI.format.euro(totali);
    $('voto-mbetur').textContent = KI.format.euro(Math.max(0, mbetja));

    $('shporta-lista').innerHTML = neShporte.length
      ? neShporte
          .map(
            (p) => `
          <li>
            <span class="shporta__emri">${esc(p.titulli)}</span>
            <span class="shporta__kostoja">${KI.format.euro(p.kostoja)}</span>
            <button type="button" class="butoni-hiq" data-hiq="${esc(p.id)}"
                    aria-label="Hiq ${esc(p.titulli)} nga shporta">×</button>
          </li>`
          )
          .join('')
      : '<li class="bosh">Shporta është bosh. Zgjidh projektet që do t\'i financoje.</li>';

    $('shporta-totali').textContent = KI.format.euro(totali);
    $('shporta-totali-shkurt').textContent = `${KI.format.euro(totali)} / ${KI.format.euro(buxheti)}`;
    $('shporta-numri').textContent = neShporte.length;

    const mesazhi = $('shporta-mesazhi');
    if (tejkalim) {
      mesazhi.textContent = `E ke tejkaluar buxhetin për ${KI.format.euro(totali - buxheti)}.`;
      mesazhi.className = 'shporta__mesazhi shporta__mesazhi--gabim';
    } else if (!neShporte.length) {
      mesazhi.textContent = '';
      mesazhi.className = 'shporta__mesazhi';
    } else {
      mesazhi.textContent = `Të mbeten ${KI.format.euro(mbetja)} për projekte të tjera.`;
      mesazhi.className = 'shporta__mesazhi shporta__mesazhi--sukses';
    }

    // Verifikimi shfaqet vetëm kur shporta është e vlefshme.
    $('voto-verifikimi').hidden = tejkalim || !neShporte.length;
    $('butoni-voto').disabled = tejkalim || !neShporte.length || !gjendja.kodi;
    $('voto-numri-votuesve').textContent = KI.koleksion('votat').filtro((v) => v.lagje_id === gjendja.lagja.id).length;
  }

  function vizato() {
    vizatoKartat();
    vizatoShporten();
  }

  /* ---------- Shporta dhe lagjja ---------- */

  function nderroZgjedhjen(id) {
    const ishteBrenda = gjendja.zgjedhura.includes(id);
    gjendja.zgjedhura = ishteBrenda ? gjendja.zgjedhura.filter((x) => x !== id) : [...gjendja.zgjedhura, id];
    vizato();

    if (!ishteBrenda && totaliIShportes() > gjendja.lagja.buxheti_i_ndare) {
      const shiriti = $('shiriti-buxhetit');
      shiriti.classList.remove('dridhje');
      void shiriti.offsetWidth;
      shiriti.classList.add('dridhje');
    }
    const kutia = $(`zgjedh-${id}`);
    if (kutia) kutia.focus();
  }

  function zgjidhLagjen(id) {
    const lagja = gjendja.lagjet.find((l) => l.id === id) || gjendja.lagjet[0];
    if (gjendja.zgjedhura.length && gjendja.lagja && lagja.id !== gjendja.lagja.id) {
      KI.ui.toast('Shporta u zbraz, sepse çdo lagje ka buxhetin e vet.', 'info');
    }
    gjendja.lagja = lagja;
    gjendja.zgjedhura = [];
    $('voto-lagja').value = lagja.id;
    document.querySelectorAll('[data-emri-lagjes]').forEach((e) => (e.textContent = lagja.emri));
    history.replaceState(null, '', `?lagja=${lagja.id}${gjendja.kiosk ? '&kiosk=1' : ''}`);
    // Faza 5: lidhja te versioni React i së njëjtës faqe, për të njëjtën lagje
    const lidhjaReact = $('voto-react');
    if (lidhjaReact) lidhjaReact.href = `react-voto/build/index.html?lagja=${encodeURIComponent(lagja.id)}`;
    rifilloVerifikimin();
    vizato();
  }

  /* ---------- Verifikimi (Faza 2) ---------- */

  const validoNumrin = (v) => (RE_NUMRI_PERSONAL.test(String(v).trim()) ? '' : 'Numri personal ka 10 shifra.');

  function rifilloVerifikimin() {
    gjendja.kodi = null;
    gjendja.perpjekjet = 0;
    const forma = $('forma-votimi');
    ['numri_personal', 'telefoni', 'kodi'].forEach((emri) => {
      forma.elements[emri].value = '';
      KI.forma.pastroGabimin(forma.elements[emri]);
    });
    forma.elements.kodi.disabled = true;
    $('voto-sms').hidden = true;
  }

  function dergoKodin() {
    const forma = $('forma-votimi');
    const gabimet = [
      [forma.elements.numri_personal, validoNumrin(forma.elements.numri_personal.value)],
      [forma.elements.telefoni, KI.validimi.telefoni(forma.elements.telefoni.value)]
    ];
    gabimet.forEach(([fusha, m]) => (m ? KI.forma.shfaqGabimin(fusha, m) : KI.forma.pastroGabimin(fusha)));
    const iPari = gabimet.find(([, m]) => m);
    if (iPari) {
      iPari[0].focus();
      return;
    }

    const butoni = $('voto-dergo-kodin');
    KI.forma.ngarkon(butoni, true);
    // Simulimi i SMS-it: kodi "arrin" pas një sekonde e gjysmë.
    setTimeout(() => {
      gjendja.kodi = KI.siguria.kodVerifikimi();
      gjendja.kodiSkadon = Date.now() + 5 * 60000;
      gjendja.perpjekjet = 0;
      $('voto-sms-kodi').textContent = gjendja.kodi;
      $('voto-sms').hidden = false;
      forma.elements.kodi.disabled = false;
      forma.elements.kodi.focus();
      KI.forma.ngarkon(butoni, false);
      butoni.textContent = 'Dërgo kodin përsëri';
      KI.ui.toast('SMS me kodin e verifikimit u dërgua (simulim).', 'info');
      vizatoShporten();
    }, 1500);
  }

  function validoKodin(v) {
    if (!gjendja.kodi) return 'Kërko së pari kodin e verifikimit.';
    if (!/^\d{6}$/.test(String(v).trim())) return 'Kodi i verifikimit ka 6 shifra.';
    if (Date.now() > gjendja.kodiSkadon) return 'Kodi ka skaduar. Kërko një kod të ri.';
    if (String(v).trim() !== gjendja.kodi) return 'Kodi nuk është i saktë.';
    return '';
  }

  function kodiIDefteses() {
    const bajtet = crypto.getRandomValues(new Uint8Array(8));
    const shkronjat = Array.from(bajtet, (b) => SHKRONJAT[b % SHKRONJAT.length]).join('');
    return `${shkronjat.slice(0, 4)}-${shkronjat.slice(4)}`;
  }

  async function voto(teDhenat) {
    const forma = $('forma-votimi');
    const lagja = gjendja.lagja;
    const neShporte = projektetNeShporte();
    const totali = totaliIShportes();
    if (!neShporte.length || totali > lagja.buxheti_i_ndare) return;

    // 1. Identiteti: vetëm hash-i, që të mos votohet dy herë në të njëjtën lagje.
    const hashIdentiteti = await KI.siguria.sha256(`${String(teDhenat.get('numri_personal')).trim()}:${lagja.id}`);
    const identitetet = KI.koleksion('identitetet_votimit');
    if (identitetet.gjithe().some((i) => i.hash_identiteti === hashIdentiteti)) {
      KI.forma.shfaqGabimin(forma.elements.numri_personal, 'Me këtë numër personal është votuar tashmë në këtë lagje.');
      forma.elements.numri_personal.focus();
      return;
    }
    const d = new Date(); // data lokale, pa orë
    const data = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    identitetet.shto({ hash_identiteti: hashIdentiteti, lagje_id: lagja.id, ka_votuar: true, krijuar: data });

    // 2. Vota: pa asnjë lidhje me personin, në një pozitë të rastësishme.
    const kodi = kodiIDefteses();
    const hashDefteses = await KI.siguria.sha256(kodi);
    const votat = KI.koleksion('votat').gjithe();
    const pozita = crypto.getRandomValues(new Uint32Array(1))[0] % (votat.length + 1);
    votat.splice(pozita, 0, {
      id: `vot-${KI.siguria.kripe().slice(0, 12)}`,
      lagje_id: lagja.id,
      projektet: neShporte.map((p) => p.id),
      kostoja: totali,
      hash_defteses: hashDefteses,
      data
    });
    KI.koleksion('votat').zevendeso(votat);

    shfaqDeftesen(kodi, hashDefteses, neShporte, totali);
    KI.ui.toast('Vota jote u regjistrua. Faleminderit!', 'sukses');
  }

  function shfaqDeftesen(kodi, hash, projektet, totali) {
    const dialogu = $('defteza');
    $('defteza-kodi').textContent = kodi;
    $('defteza-gjurma').textContent = hash.slice(0, 12);
    $('defteza-lagja').textContent = gjendja.lagja.emri;
    $('defteza-data').textContent = KI.format.data(new Date());
    $('defteza-totali').textContent = KI.format.euro(totali);
    $('defteza-projektet').innerHTML = projektet
      .map((p) => `<li><span>${esc(p.titulli)}</span><span>${KI.format.euro(p.kostoja)}</span></li>`)
      .join('');
    dialogu.showModal();
    if (gjendja.kiosk) setTimeout(() => dialogu.open && dialogu.close(), 45000);
  }

  /** Pas mbylljes së dëftesës: shporta dhe verifikimi pastrohen për votuesin e radhës. */
  function pergatitPerTjetrin() {
    gjendja.zgjedhura = [];
    rifilloVerifikimin();
    vizato();
    if (gjendja.kiosk) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      KI.ui.toast('Gati për votuesin e radhës.', 'info');
    }
  }

  /* ---------- Ngjarjet ---------- */

  function lidhNgjarjet() {
    $('voto-lagja').addEventListener('change', (e) => zgjidhLagjen(e.target.value));
    $('voto-kategoria').addEventListener('change', (e) => {
      gjendja.kategoria = e.target.value;
      vizatoKartat();
    });

    $('lista-projekteve').addEventListener('change', (e) => {
      if (e.target.matches('input[type="checkbox"]')) nderroZgjedhjen(e.target.value);
    });
    $('lista-projekteve').addEventListener('click', (e) => {
      const karta = e.target.closest('.karta-projekti');
      if (karta && !e.target.closest('input, label, a')) nderroZgjedhjen(karta.dataset.id);
    });
    $('shporta-lista').addEventListener('click', (e) => {
      const butoni = e.target.closest('[data-hiq]');
      if (butoni) nderroZgjedhjen(butoni.dataset.hiq);
    });
    $('butoni-shporta').addEventListener('click', () => {
      const eHapur = $('shporta').classList.toggle('shporta--hapur');
      $('butoni-shporta').setAttribute('aria-expanded', String(eHapur));
    });

    $('voto-dergo-kodin').addEventListener('click', dergoKodin);

    KI.forma.lidh(
      $('forma-votimi'),
      {
        numri_personal: validoNumrin,
        telefoni: (v) => KI.validimi.telefoni(v),
        kodi: (v) => validoKodin(v)
      },
      voto
    );

    $('defteza').addEventListener('close', pergatitPerTjetrin);
    $('defteza-printo').addEventListener('click', () => window.print());

    // Votat nga tab-et e tjera (p.sh. kioska) përditësojnë numrin e votuesve.
    window.addEventListener('ki:ndryshim', (e) => {
      if (e.detail.celesi === 'propozimet') {
        gjendja.projektet = KI.koleksion('propozimet').gjithe();
        vizato();
      }
      if (e.detail.celesi === 'votat') vizatoShporten();
    });
  }

  /* ---------- Nisja ---------- */

  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.faqja !== 'voto') return;

    try {
      await KI.gati();
      await KI.algoritmet.sigurohuVotatDemo();
      const [{ lagjet }, dataPropozimet] = await Promise.all([KI.ngarkoJSON('lagjet'), KI.ngarkoJSON('propozimet')]);

      const parametrat = new URLSearchParams(location.search);
      gjendja.kiosk = parametrat.get('kiosk') === '1';
      document.body.classList.toggle('modaliteti-kiosk', gjendja.kiosk);

      gjendja.lagjet = lagjet.slice().sort((a, b) => a.emri.localeCompare(b.emri, 'sq'));
      gjendja.kategorite = dataPropozimet.meta.kategorite;
      gjendja.projektet = KI.koleksion('propozimet').gjithe();

      const zgjedhjaLagjes = $('voto-lagja');
      gjendja.lagjet.forEach((l) => zgjedhjaLagjes.add(new Option(l.emri, l.id)));
      zgjedhjaLagjes.disabled = gjendja.kiosk;
      const zgjedhjaKategorise = $('voto-kategoria');
      Object.entries(gjendja.kategorite).forEach(([id, emri]) => zgjedhjaKategorise.add(new Option(emri, id)));

      lidhNgjarjet();

      const perdoruesi = KI.llogaria.aktual();
      zgjidhLagjen(parametrat.get('lagja') || (perdoruesi && perdoruesi.lagje_id) || gjendja.lagjet[0].id);
    } catch (gabim) {
      console.error('[KI] Faqja Voto nuk u ngarkua:', gabim);
    }
  });
})();
