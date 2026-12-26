/**
 * harta.js — Harta SVG e lagjeve
 * Përgjegjës: Anëtari 5 · JavaScript vanilla
 *
 * Komponenti i ripërdorshëm:
 *   const harta = KI.harta.vizato(svg, lagjet, { ngjyra, kurZgjidhet });
 *   harta.zgjidh('dardania');
 *
 * Çdo lagje është <path> me tabindex="0", role="button" dhe aria-label,
 * prandaj zgjidhet me klikim, me Enter ose me Space.
 *
 * Faza 2: KI.harta.vizatoPikat(svg, propozimet) vizaton propozimet si pika;
 * te harta.html shfaqen propozimet e lagjes së zgjedhur.
 * Faza 4: harta.html i ngjyros lagjet sipas investimeve, pjesëmarrjes në votim
 * ose propozimeve; shkalla e dy të fundit ndahet në terca nga të dhënat.
 */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';

  function krijo(etiketa, atributet = {}) {
    const elementi = document.createElementNS(NS, etiketa);
    Object.entries(atributet).forEach(([emri, vlera]) => elementi.setAttribute(emri, vlera));
    return elementi;
  }

  /**
   * @param {SVGSVGElement} svg
   * @param {{ meta: object, lagjet: object[] }} teDhenat  përmbajtja e data/lagjet.json
   * @param {{ ngjyra?: (lagja) => string, kurZgjidhet?: (lagja) => void, pershkrimi?: (lagja) => string }} opsionet
   */
  function vizato(svg, teDhenat, opsionet = {}) {
    const { ngjyra = null, kurZgjidhet = () => {}, pershkrimi = (l) => l.emri } = opsionet;
    const { lagjet, meta } = teDhenat;

    svg.setAttribute('viewBox', meta.viewBox);
    svg.replaceChildren();

    const kufiri = krijo('path', { d: meta.kufiri, class: 'harta__kufiri', 'aria-hidden': 'true' });
    const grupiLagjeve = krijo('g', { class: 'harta__lagjet' });
    const grupiEmrave = krijo('g', { class: 'harta__emrat', 'aria-hidden': 'true' });

    lagjet.forEach((lagja) => {
      const forma = krijo('path', {
        d: lagja.forma,
        class: 'lagja',
        tabindex: '0',
        role: 'button',
        'aria-pressed': 'false',
        'aria-label': pershkrimi(lagja),
        'data-id': lagja.id
      });
      if (ngjyra) forma.style.setProperty('--ngjyra-lagjes', ngjyra(lagja));
      const titulli = krijo('title');
      titulli.textContent = lagja.emri;
      forma.appendChild(titulli);
      grupiLagjeve.appendChild(forma);

      // Emrat e gjatë ndahen në dy rreshta (fusha "etiketa" te lagjet.json).
      const rreshtat = lagja.etiketa || [lagja.emri];
      const emri = krijo('text', { x: lagja.qendra.x, y: lagja.qendra.y, class: 'lagja__emri' });
      rreshtat.forEach((rreshti, i) => {
        const tspan = krijo('tspan', {
          x: lagja.qendra.x,
          dy: i === 0 ? `${-(rreshtat.length - 1) * 0.6}em` : '1.2em'
        });
        tspan.textContent = rreshti;
        emri.appendChild(tspan);
      });
      grupiEmrave.appendChild(emri);
    });

    // Konturi i lagjes së zgjedhur vizatohet mbi të gjitha, pa ndryshuar rendin e Tab-it.
    const perzgjedhja = krijo('path', { class: 'harta__perzgjedhja', 'aria-hidden': 'true', d: '' });

    svg.append(kufiri, grupiLagjeve, perzgjedhja, grupiEmrave);

    function zgjidh(id) {
      const lagja = lagjet.find((l) => l.id === id);
      if (!lagja) return null;
      grupiLagjeve.querySelectorAll('.lagja').forEach((forma) => {
        forma.setAttribute('aria-pressed', String(forma.dataset.id === id));
      });
      perzgjedhja.setAttribute('d', lagja.forma);
      kurZgjidhet(lagja);
      return lagja;
    }

    svg.addEventListener('click', (ngjarja) => {
      const forma = ngjarja.target.closest('.lagja');
      if (forma) zgjidh(forma.dataset.id);
    });

    svg.addEventListener('keydown', (ngjarja) => {
      if ((ngjarja.key === 'Enter' || ngjarja.key === ' ') && ngjarja.target.matches('.lagja')) {
        ngjarja.preventDefault();
        zgjidh(ngjarja.target.dataset.id);
        ngjarja.target.focus();
      }
    });

    return { zgjidh, lagjet };
  }

  /**
   * Vizaton propozimet si pika mbi hartë (Faza 2). Pikat e vjetra fshihen.
   * @param {{ id, titulli, kategoria, pika_ne_harte }[]} propozimet
   */
  function vizatoPikat(svg, propozimet) {
    svg.querySelectorAll('.harta__pikat').forEach((g) => g.remove());
    const grupi = krijo('g', { class: 'harta__pikat', 'aria-hidden': 'true' });
    propozimet
      .filter((p) => p.pika_ne_harte)
      .forEach((p) => {
        const rrethi = krijo('circle', {
          cx: p.pika_ne_harte.x,
          cy: p.pika_ne_harte.y,
          r: 6,
          class: `harta__pika harta__pika--${p.kategoria}`
        });
        const titulli = krijo('title');
        titulli.textContent = p.titulli;
        rrethi.appendChild(titulli);
        grupi.appendChild(rrethi);
      });
    // Pikat vizatohen nën emrat e lagjeve, që emrat të lexohen gjithmonë.
    svg.insertBefore(grupi, svg.querySelector('.harta__emrat'));
  }

  window.KI.harta = { vizato, vizatoPikat };

  /* ==========================================================
     Faqja harta.html
     ========================================================== */

  const NGJYRAT = ['var(--harta-0)', 'var(--harta-1)', 'var(--harta-2)', 'var(--harta-3)'];

  /** Shkalla e investimeve është fikse; dy të tjerat ndahen në tri pjesë të barabarta sipas të dhënave. */
  const SHKALLA_INVESTIMEVE = [
    { deri: 1, etiketa: 'Pa projekt të lidhur' },
    { deri: 500000, etiketa: 'Deri në 500.000 €' },
    { deri: 1500000, etiketa: '500.000 – 1,5 mln €' },
    { deri: Infinity, etiketa: 'Mbi 1,5 mln €' }
  ];

  function shkallaNgaTeDhenat(vlerat, formati, etiketaZero) {
    const pozitive = vlerat.filter((v) => v > 0).sort((a, b) => a - b);
    if (!pozitive.length) return [{ deri: Infinity, etiketa: etiketaZero }];
    const kuantili = (q) => pozitive[Math.min(pozitive.length - 1, Math.floor(q * pozitive.length))];
    const k1 = kuantili(1 / 3);
    const k2 = Math.max(k1, kuantili(2 / 3));
    return [
      { deri: Number.EPSILON, etiketa: etiketaZero },
      { deri: k1 + Number.EPSILON, etiketa: `Deri në ${formati(k1)}` },
      { deri: k2 + Number.EPSILON, etiketa: `${formati(k1)} – ${formati(k2)}` },
      { deri: Infinity, etiketa: `Mbi ${formati(k2)}` }
    ];
  }

  const ngjyraNeShkalle = (shkalla, vlera) => NGJYRAT[Math.max(0, shkalla.findIndex((s) => vlera < s.deri))];

  function vizatoLegjenden(elementi, shkalla) {
    elementi.innerHTML = shkalla
      .map((s, i) => `<li><span class="legjenda__ngjyra" style="background:${NGJYRAT[i]}"></span>${s.etiketa}</li>`)
      .join('');
  }

  function vizatoInfon(lagja, projektet, propozimet) {
    const { format } = KI;
    const totali = projektet.reduce((shuma, p) => shuma + p.buxheti, 0);
    const info = document.getElementById('info-lagja');

    info.querySelector('[data-fusha="emri"]').textContent = lagja.emri;
    info.querySelector('[data-fusha="popullsia"]').textContent = format.numer(lagja.popullsia);
    info.querySelector('[data-fusha="buxheti"]').textContent = format.euro(lagja.buxheti_i_ndare);
    info.querySelector('[data-fusha="propozimet"]').textContent = propozimet.length;
    const votues = KI.koleksion('votat').filtro((v) => v.lagje_id === lagja.id && !v.simuluar).length;
    const fusha = info.querySelector('[data-fusha="votuesit"]');
    if (fusha) fusha.textContent = `${format.numer(votues)} (${((votues / lagja.popullsia) * 1000).toFixed(1).replace('.', ',')} për 1.000 banorë)`;
    info.querySelector('[data-fusha="investimet"]').textContent = format.euro(totali);
    info.querySelector('[data-fusha="voto"]').href = `voto.html?lagja=${encodeURIComponent(lagja.id)}`;

    const lista = info.querySelector('[data-fusha="projektet"]');
    lista.innerHTML = projektet.length
      ? projektet
          .sort((a, b) => b.buxheti - a.buxheti)
          .map((p) => `<li><span>${p.emri}</span><strong>${format.euro(p.buxheti)}</strong></li>`)
          .join('')
      : '<li class="bosh">Asnjë projekt kapital i buxhetit 2026 nuk e përmend këtë lagje.</li>';

    info.hidden = false;
    document.getElementById('info-udhezimi').hidden = true;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const svg = document.getElementById('harta-svg');
    if (!svg || document.body.dataset.faqja !== 'harta') return;

    try {
      await KI.gati();
      // Votat demo vijnë nga algoritmet.js (Anëtari 4), për ngjyrimin sipas pjesëmarrjes.
      await KI.algoritmet?.sigurohuVotatDemo?.();
      const [teDhenat, buxheti] = await Promise.all([KI.ngarkoJSON('lagjet'), KI.ngarkoJSON('buxheti')]);
      const propozimet = KI.koleksion('propozimet').filtro((p) => !['refuzuar', 'jo_fitues'].includes(p.statusi));
      const { format } = KI;

      const projektetSipasLagjes = (id) => buxheti.projektet_kapitale.filter((p) => p.lagje_id === id);
      const investimet = (id) => projektetSipasLagjes(id).reduce((s, p) => s + p.buxheti, 0);
      const pjesemarrja = (lagja) =>
        (KI.koleksion('votat').filtro((v) => v.lagje_id === lagja.id && !v.simuluar).length / lagja.popullsia) * 1000;
      const numriIPropozimeve = (lagja) => propozimet.filter((p) => p.lagje_id === lagja.id).length;
      const njeDhjetore = (v) => v.toFixed(1).replace('.', ',');

      // Faza 4: harta bashkon të dhënat e moduleve: investimet (buxheti), votat dhe propozimet.
      const MENYRAT = {
        investimet: {
          vlera: (l) => investimet(l.id),
          shkalla: () => SHKALLA_INVESTIMEVE,
          pershkrimi: (l) => `investime kapitale 2026 ${format.euro(investimet(l.id))}`,
          shenimi: 'Ngjyra tregon investimet kapitale 2026 të projekteve që e përmendin lagjen në emër; projektet për gjithë qytetin nuk llogariten.'
        },
        pjesemarrja: {
          vlera: pjesemarrja,
          shkalla: (vlerat) => shkallaNgaTeDhenat(vlerat, (v) => `${njeDhjetore(v)} ‰`, 'Pa vota ende'),
          pershkrimi: (l) => `${njeDhjetore(pjesemarrja(l))} votues për 1.000 banorë`,
          shenimi: 'Ngjyra tregon sa banorë për 1.000 kanë votuar në buxhetin pjesëmarrës. Lagjet e çelëta kanë nevojë për më shumë informim.'
        },
        propozimet: {
          vlera: numriIPropozimeve,
          shkalla: (vlerat) => shkallaNgaTeDhenat(vlerat, (v) => format.numer(Math.round(v)), 'Pa propozime'),
          pershkrimi: (l) => `${numriIPropozimeve(l)} propozime të qytetarëve`,
          shenimi: 'Ngjyra tregon sa propozime kanë dërguar qytetarët e lagjes.'
        }
      };
      let menyra = 'investimet';

      const harta = vizato(svg, teDhenat, {
        pershkrimi: (lagja) => `${lagja.emri}: ${MENYRAT[menyra].pershkrimi(lagja)}`,
        kurZgjidhet: (lagja) => {
          vizatoInfon(
            lagja,
            projektetSipasLagjes(lagja.id),
            propozimet.filter((p) => p.lagje_id === lagja.id)
          );
          vizatoPikat(svg, propozimet.filter((p) => p.lagje_id === lagja.id));
          history.replaceState(null, '', `?lagja=${lagja.id}`);
        }
      });

      const ngjyros = () => {
        const m = MENYRAT[menyra];
        const shkalla = m.shkalla(teDhenat.lagjet.map(m.vlera));
        teDhenat.lagjet.forEach((lagja) => {
          const forma = svg.querySelector(`.lagja[data-id="${lagja.id}"]`);
          if (!forma) return;
          forma.style.setProperty('--ngjyra-lagjes', ngjyraNeShkalle(shkalla, m.vlera(lagja)));
          forma.setAttribute('aria-label', `${lagja.emri}: ${m.pershkrimi(lagja)}`);
        });
        vizatoLegjenden(document.getElementById('legjenda'), shkalla);
        const shenimi = document.getElementById('harta-shenimi');
        if (shenimi) shenimi.textContent = `Harta është skematike, jo në shkallë. ${m.shenimi} Pikat tregojnë propozimet e lagjes së zgjedhur.`;
      };
      ngjyros();

      document.querySelectorAll('input[name="ngjyrosja"]').forEach((r) =>
        r.addEventListener('change', () => {
          menyra = r.value;
          ngjyros();
        })
      );
      window.addEventListener('ki:ndryshim', (e) => {
        if (['votat', '*'].includes(e.detail.celesi)) ngjyros();
      });

      const eZgjedhura = new URLSearchParams(location.search).get('lagja');
      if (eZgjedhura) harta.zgjidh(eZgjedhura);
    } catch (gabim) {
      console.error('[KI] Harta nuk u vizatua:', gabim);
    }
  });
})();
