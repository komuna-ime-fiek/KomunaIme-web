/**
 * propozimet.js — Zëri i Lagjes: propozimet e qytetarëve
 * Përgjegjës: Anëtari 5 · JavaScript vanilla
 *
 * Faza 2: forma Propozo (vetëm me hyrje, validim, pika në hartë me KI.harta,
 *         foto e zvogëluar me canvas), vlerësimi i propozimeve në panelin e
 *         zyrtarit (makina e gjendjeve 'projekt' me njoftim për qytetarin).
 * Faza 3: para dërgimit, propozimi krahasohet me të tjerët (ngjashmeria.js);
 *         nëse ka të ngjashëm, qytetari i sheh dhe vendos vetë.
 *
 * Një propozim: { id, user_id, lagje_id, titulli, pershkrimi, kategoria,
 *                 kostoja, pika_ne_harte: { x, y }, foto, statusi }
 */
(function () {
  'use strict';

  const { format } = KI;
  const el = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
  const NS = 'http://www.w3.org/2000/svg';

  const KLASAT_E_PROJEKTIT = {
    propozuar: 'planifikuar',
    ne_vleresim: 'ne-zbatim',
    i_pranuar: 'ne-kohe',
    refuzuar: 'refuzuar',
    fitues: 'perfunduar',
    jo_fitues: 'planifikuar',
    ne_realizim: 'ne-zbatim',
    perfunduar: 'perfunduar'
  };
  const chipProjekti = (statusi) =>
    `<span class="statusi statusi--${KLASAT_E_PROJEKTIT[statusi]}">${KI.makina.etiketa('projekt', statusi)}</span>`;

  /* ==========================================================
     1. Propozimet demo për vlerësim (një herë)
     ========================================================== */

  function sigurohuDemo(lagjet) {
    if (KI.lexo('demo_propozimet')) return;
    const qendra = (id) => lagjet.find((l) => l.id === id).qendra;
    const demo = [
      ['dardania', 'Pista vrapimi rreth parkut të Dardanisë', 'Pistë e butë vrapimi 600 metra rreth parkut, me ndriçim dhe stola për pushim gjatë rrugës.', 'sport', 38000, 'propozuar'],
      ['ulpiana', 'Fontanë uji të pijshëm te tregu i Ulpianës', 'Dy fontana me ujë të pijshëm pranë tregut dhe stacionit të autobusit, ku kalojnë shumë njerëz në verë.', 'gjelberim', 9000, 'propozuar'],
      ['kalabria', 'Mbulesë për stacionin e autobusit në Kalabri', 'Stacioni kryesor i autobusit në Kalabri nuk ka mbulesë; propozohet strehë me stola dhe hartë të linjave.', 'infrastrukture', 14000, 'ne_vleresim']
    ];
    const teRejat = demo.map(([lagje_id, titulli, pershkrimi, kategoria, kostoja, statusi], i) => ({
      id: `pro-demo-vleresim-${i + 1}`,
      lagje_id,
      user_id: 'u-qytetar',
      titulli,
      pershkrimi,
      kategoria,
      kostoja,
      pika_ne_harte: { x: qendra(lagje_id).x + 12, y: qendra(lagje_id).y - 10 },
      foto: null,
      statusi,
      krijuar: new Date(Date.now() - (i + 2) * 86400000).toISOString(),
      demo: true
    }));
    KI.koleksion('propozimet').zevendeso(KI.koleksion('propozimet').gjithe().concat(teRejat));
    KI.shkruaj('demo_propozimet', true);
  }

  /* ==========================================================
     2. Faqja propozo.html
     ========================================================== */

  const MADHESIA_MAKS = 2 * 1024 * 1024; // 2 MB

  /** Kontrollon foton me switch sipas llojit të skedarit; kthen tekstin e gabimit ose ''. */
  function gabimiIFotos(skedari) {
    switch (skedari.type) {
      case 'image/jpeg':
      case 'image/png':
        return skedari.size > MADHESIA_MAKS ? 'Foto duhet të jetë deri në 2 MB.' : '';
      case 'image/gif':
      case 'image/webp':
        return 'Ky lloj fotoje nuk pranohet. Ruaje si JPG ose PNG.';
      default:
        return 'Foto duhet të jetë JPG ose PNG.';
    }
  }

  function zvogeloFoton(skedari) {
    return new Promise((zgjidh, refuzo) => {
      const lexuesi = new FileReader();
      lexuesi.onerror = () => refuzo(lexuesi.error);
      lexuesi.onload = () => {
        const img = new Image();
        img.onerror = () => refuzo(new Error('Foto nuk u lexua.'));
        img.onload = () => {
          const shkalla = Math.min(1, 640 / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * shkalla);
          canvas.height = Math.round(img.height * shkalla);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          zgjidh(canvas.toDataURL('image/jpeg', 0.75));
        };
        img.src = lexuesi.result;
      };
      lexuesi.readAsDataURL(skedari);
    });
  }

  async function faqjaPropozo(teDhenatEHartes) {
    const forma = el('forma-propozo');
    const svg = el('propozo-harta');
    const butoni = forma.querySelector('[type="submit"]');
    let konfirmuar = false;

    function kontrolloHyrjen() {
      const p = KI.llogaria.aktual();
      el('propozo-hyrja').hidden = !!p;
      butoni.disabled = !p;
    }
    kontrolloHyrjen();
    window.addEventListener('ki:ndryshim', (e) => {
      if (e.detail.celesi === 'sesioni') kontrolloHyrjen();
    });

    // Pika në hartë: klikimi e vendos pikën; Enter mbi lagje e vendos në qendër të saj.
    function vendosPiken(pika, lagja) {
      let rrethi = svg.querySelector('.harta__pika--e-re');
      if (!rrethi) {
        rrethi = document.createElementNS(NS, 'circle');
        rrethi.setAttribute('class', 'harta__pika harta__pika--e-re');
        rrethi.setAttribute('r', '9');
        svg.appendChild(rrethi);
      }
      rrethi.setAttribute('cx', pika.x);
      rrethi.setAttribute('cy', pika.y);
      forma.elements.pika.value = `${pika.x},${pika.y}`;
      KI.forma.pastroGabimin(forma.elements.pika);
      el('propozo-pika-teksti').textContent = `Pika u vendos në lagjen ${lagja.emri}.`;
    }

    const harta = KI.harta.vizato(svg, teDhenatEHartes, {
      kurZgjidhet: (lagja) => {
        forma.elements.lagje_id.value = lagja.id;
        KI.forma.pastroGabimin(forma.elements.lagje_id);
        vendosPiken(lagja.qendra, lagja);
      }
    });
    svg.addEventListener('click', (e) => {
      const forme = e.target.closest('.lagja');
      if (!forme) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const lagja = teDhenatEHartes.lagjet.find((l) => l.id === forme.dataset.id);
      vendosPiken({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }, lagja);
    });
    forma.elements.lagje_id.addEventListener('change', (e) => {
      if (e.target.value) harta.zgjidh(e.target.value);
    });

    const perdoruesi = KI.llogaria.aktual();
    if (perdoruesi && perdoruesi.lagje_id) harta.zgjidh(perdoruesi.lagje_id);

    // Parapamja e fotos
    forma.elements.foto.addEventListener('change', () => {
      const skedari = forma.elements.foto.files[0];
      const parapamja = el('propozo-foto-parapamja');
      if (skedari && !gabimiIFotos(skedari)) {
        const img = new Image();
        img.src = URL.createObjectURL(skedari);
        img.alt = 'Parapamja e fotos së zgjedhur';
        parapamja.replaceChildren(img);
        parapamja.hidden = false;
      } else {
        parapamja.hidden = true;
      }
    });

    forma.addEventListener('input', () => {
      konfirmuar = false;
    });

    function shfaqTeNgjashmet(lista) {
      const kutia = el('propozo-dublikatat');
      const emriLagjes = (id) => teDhenatEHartes.lagjet.find((l) => l.id === id).emri;
      kutia.querySelector('ul').innerHTML = lista
        .map(
          (r) => `
          <li>
            <strong>${esc(r.propozimi.titulli)}</strong>
            <span>${esc(emriLagjes(r.propozimi.lagje_id))} · ${format.euro(r.propozimi.kostoja)} · ${KI.makina.etiketa('projekt', r.propozimi.statusi)}</span>
            <span class="ngjashmeria">Ngjashmëria ${format.perqindje(r.rezultati, 0)}
              (teksti ${format.perqindje(r.teksti, 0)}, afërsia në hartë ${format.perqindje(r.afersia, 0)})</span>
          </li>`
        )
        .join('');
      kutia.hidden = false;
      kutia.focus();
    }

    el('propozo-dergo-gjithsesi').addEventListener('click', () => {
      konfirmuar = true;
      el('propozo-dublikatat').hidden = true;
      forma.requestSubmit();
    });
    el('propozo-ndrysho').addEventListener('click', () => {
      el('propozo-dublikatat').hidden = true;
      forma.elements.titulli.focus();
    });

    KI.forma.lidh(
      forma,
      {
        titulli: (v) => (v.trim().length >= 10 && v.trim().length <= 80 ? '' : 'Titulli duhet të ketë 10 deri në 80 karaktere.'),
        pershkrimi: (v) => (v.trim().length >= 30 ? '' : 'Përshkrimi duhet të ketë së paku 30 karaktere.'),
        kategoria: (v) => (v ? '' : 'Zgjidh kategorinë.'),
        kostoja: (v) => (Number(v) >= 1000 && Number(v) <= 1000000 ? '' : 'Shkruaj koston mes 1.000 € dhe 1.000.000 €.'),
        lagje_id: (v) => (v ? '' : 'Zgjidh lagjen.'),
        pika: (v) => (v ? '' : 'Vendos pikën në hartë.'),
        foto: (skedaret) => {
          const f = skedaret && skedaret[0];
          return f ? gabimiIFotos(f) : '';
        }
      },
      async (teDhenat) => {
        const p = KI.llogaria.aktual();
        if (!p) {
          location.assign('hyrja.html?kthehu=propozo.html');
          return;
        }
        const [x, y] = teDhenat.get('pika').split(',').map(Number);
        const iRi = {
          lagje_id: teDhenat.get('lagje_id'),
          titulli: teDhenat.get('titulli').trim(),
          pershkrimi: teDhenat.get('pershkrimi').trim(),
          kategoria: teDhenat.get('kategoria'),
          kostoja: Number(teDhenat.get('kostoja')),
          pika_ne_harte: { x, y }
        };

        if (!konfirmuar) {
          const teNgjashme = KI.ngjashmeria.gjejTeNgjashme(iRi, KI.koleksion('propozimet').gjithe());
          if (teNgjashme.length) {
            shfaqTeNgjashmet(teNgjashme);
            return;
          }
        }

        const skedari = forma.elements.foto.files[0];
        const foto = skedari ? await zvogeloFoton(skedari) : null;
        const propozimi = KI.makina.krijo('projekt', { ...iRi, user_id: p.id, foto }, { shenimi: 'Propozim i ri nga qytetari' });
        KI.njoftimet.njofto(p.id, `Propozimi "${iRi.titulli}" u dërgua. Zyrtari i komunës do ta vlerësojë.`, 'propozo.html');

        el('propozo-sukses-titulli').textContent = propozimi.titulli;
        el('propozo-sukses-harta').href = `harta.html?lagja=${propozimi.lagje_id}`;
        el('propozo-sukses').hidden = false;
        el('propozo-sukses').focus();
        KI.ui.toast('Propozimi u dërgua për vlerësim.', 'sukses');

        forma.reset();
        konfirmuar = false;
        el('propozo-foto-parapamja').hidden = true;
        const rrethi = svg.querySelector('.harta__pika--e-re');
        if (rrethi) rrethi.remove();
        forma.elements.pika.value = '';
        el('propozo-pika-teksti').textContent = 'Kliko në hartë për ta vendosur pikën.';
      }
    );
  }

  /* ==========================================================
     3. Paneli i zyrtarit: vlerësimi i propozimeve
     ========================================================== */

  const VEPRIMET = {
    ne_vleresim: 'Fillo vlerësimin',
    i_pranuar: 'Prano për votim',
    refuzuar: 'Refuzo',
    ne_realizim: 'Nis realizimin',
    perfunduar: 'Shëno të përfunduar'
  };

  function panelIPropozimeve(lagjet) {
    const tbody = el('zyrtari-tabela-propozimet');
    const emriLagjes = (id) => (lagjet.find((l) => l.id === id) || {}).emri || id;

    const vizato = () => {
      const lista = KI.koleksion('propozimet')
        .filtro((p) => ['propozuar', 'ne_vleresim', 'fitues', 'ne_realizim'].includes(p.statusi))
        .sort((a, b) => a.krijuar.localeCompare(b.krijuar));
      el('zyrtari-propozimet').textContent = lista.filter((p) => ['propozuar', 'ne_vleresim'].includes(p.statusi)).length;

      tbody.innerHTML = lista.length
        ? lista
            .map((p) => {
              const hapat = KI.makina.hapatEArdhshem('projekt', p.statusi).filter((h) => VEPRIMET[h]);
              return `
              <tr>
                <th scope="row">${esc(p.titulli)}</th>
                <td>${esc(emriLagjes(p.lagje_id))}</td>
                <td class="numer">${format.euro(p.kostoja)}</td>
                <td>${chipProjekti(p.statusi)}</td>
                <td><div class="veprimet-rreshti">${hapat
                  .map(
                    (h) => `<button type="button" class="butoni ${h === 'refuzuar' ? 'butoni--teksti' : 'butoni--dyte'} butoni--vogel"
                      data-projekti="${p.id}" data-hapi="${h}">${VEPRIMET[h]}</button>`
                  )
                  .join('')}</div></td>
              </tr>`;
            })
            .join('')
        : '<tr><td colspan="5" class="bosh">Nuk ka propozime që presin vlerësim.</td></tr>';
    };

    tbody.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hapi]');
      if (!b) return;
      try {
        const p = KI.makina.ndryshoStatusin('projekt', b.dataset.projekti, b.dataset.hapi);
        KI.ui.toast(`"${p.titulli}": ${KI.makina.etiketa('projekt', b.dataset.hapi)}.`, 'sukses');
      } catch (gabim) {
        KI.ui.toast(gabim.message, 'gabim');
      }
    });

    vizato();
    window.addEventListener('ki:ndryshim', (e) => {
      if (['propozimet', '*'].includes(e.detail.celesi)) vizato();
    });
  }

  /* ==========================================================
     Nisja
     ========================================================== */

  document.addEventListener('DOMContentLoaded', async () => {
    const faqja = document.body.dataset.faqja;
    const kaPanel = !!el('zyrtari-tabela-propozimet');
    if (faqja !== 'propozo' && !kaPanel) return;

    try {
      await KI.gati();
      const teDhenatEHartes = await KI.ngarkoJSON('lagjet');
      sigurohuDemo(teDhenatEHartes.lagjet);

      if (faqja === 'propozo') await faqjaPropozo(teDhenatEHartes);
      if (kaPanel) panelIPropozimeve(teDhenatEHartes.lagjet);
    } catch (gabim) {
      console.error('[KI] Propozimet nuk u ngarkuan:', gabim);
    }
  });
})();
