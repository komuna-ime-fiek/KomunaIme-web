/**
 * zeri.js — Zëri i Lagjes: buxheti dhe realizimi
 * Përgjegjës: Anëtari 3 · JavaScript vanilla, me jQuery vetëm te tab-et e buxhetit
 *
 * Faza 1: tabelat e buxhetit me shtylla dhe lista e projekteve kapitale.
 * Faza 2: tab-et e buxhetit (jQuery), diagrami Sankey dhe treemap-i me SVG,
 *         kalkulatori i tatimit, projektet e votuara te Realizimi.
 * Faza 4: projektet e ciklit 2025 me historinë e tyre, përmbledhja dhe progresi
 *         i realizimit; KI.zeri.pergatit() për Indeksin e performancës.
 * Treemap-i ndahet me squarify rekursiv (rast bazë + thirrje për pjesën që mbetet).
 *
 * Propozimet (forma Propozo, vlerësimi në panel) janë te propozimet.js (Anëtari 5).
 */
(function () {
  'use strict';

  const { format } = KI;
  const el = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
  const NS = 'http://www.w3.org/2000/svg';
  const mln = (v) => `${format.numer(v / 1e6, 1)} mln €`;
  const NGJYRAT = ['#1f4e8c', '#2e8b57', '#e08a1e', '#7d4e9c', '#c0392b', '#2a8a9c', '#8a6d1f', '#4c6a92', '#9c4e6d', '#3f8f6a', '#b85c2e', '#5d6d7e'];

  /* ==========================================================
     1. Tabelat me shtylla (Faza 1)
     ========================================================== */

  function rreshtiMeShtylle(emri, shuma, totali) {
    const pjesa = totali ? shuma / totali : 0;
    return `
      <tr>
        <th scope="row">${emri}</th>
        <td class="numer">${format.euro(shuma)}</td>
        <td class="numer">${format.perqindje(pjesa)}</td>
        <td class="shtylla-qeliza" aria-hidden="true">
          <span class="shtylla" style="--pjesa:${(pjesa * 100).toFixed(2)}%"></span>
        </td>
      </tr>`;
  }

  function mbushTabelen(celesi, rreshtat, totali) {
    const tbody = document.querySelector(`[data-tabela="${celesi}"]`);
    if (!tbody) return;
    tbody.innerHTML = rreshtat.map((r) => rreshtiMeShtylle(r.emri, r.shuma, totali)).join('');
    const tfoot = tbody.parentElement.querySelector('tfoot [data-totali]');
    if (tfoot) tfoot.textContent = format.euro(rreshtat.reduce((s, r) => s + r.shuma, 0));
  }

  /* ==========================================================
     2. Tab-et e buxhetit (jQuery)
     ========================================================== */

  function lidhTabet() {
    const jq = window.jQuery;
    const $tabet = jq('.tabet-buxheti [role="tab"]');

    function aktivizo($tabi, meFokus) {
      $tabet.attr({ 'aria-selected': 'false', tabindex: '-1' });
      $tabi.attr({ 'aria-selected': 'true', tabindex: '0' });
      jq('.paneli-buxhetit').prop('hidden', true);
      jq(`#${$tabi.attr('aria-controls')}`).prop('hidden', false).hide().fadeIn(200);
      if (meFokus) $tabi.trigger('focus');
    }

    $tabet.on('click', function () {
      aktivizo(jq(this), false);
    });
    $tabet.on('keydown', function (e) {
      const zhvendosja = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!zhvendosja) return;
      e.preventDefault();
      const i = $tabet.index(this);
      aktivizo($tabet.eq((i + zhvendosja + $tabet.length) % $tabet.length), true);
    });
  }

  /* ==========================================================
     3. Sankey: burimet → buxheti → kategoritë
     ========================================================== */

  function krijo(etiketa, atributet = {}, teksti = '') {
    const e = document.createElementNS(NS, etiketa);
    Object.entries(atributet).forEach(([k, v]) => e.setAttribute(k, v));
    if (teksti) e.textContent = teksti;
    return e;
  }

  const brezi = (x0, y0, x1, y1, h) => {
    const xm = (x0 + x1) / 2;
    return `M${x0},${y0} C${xm},${y0} ${xm},${y1} ${x1},${y1} L${x1},${y1 + h} C${xm},${y1 + h} ${xm},${y0 + h} ${x0},${y0 + h} Z`;
  };

  function vizatoSankey(svg, buxheti) {
    const W = 1000;
    const H = 520;
    const GJERESIA = 14;
    const HAPESIRA = 16;
    const LART = 36;
    const totali = buxheti.meta.totali;
    const burimet = buxheti.burimet_e_financimit.slice().sort((a, b) => b.shuma - a.shuma);
    const kategorite = buxheti.kategorite_ekonomike.slice().sort((a, b) => b.shuma - a.shuma);
    const n = Math.max(burimet.length, kategorite.length);
    const k = (H - LART - 16 - (n - 1) * HAPESIRA) / totali;
    const xMajtas = 300;
    const xMes = W / 2 - GJERESIA / 2;
    const xDjathtas = W - 300 - GJERESIA;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.replaceChildren();
    const lidhjet = krijo('g', { class: 'sankey__lidhjet' });
    const nyjet = krijo('g', { class: 'sankey__nyjet' });

    const lartesiaMes = totali * k;
    const yMes = LART + (H - LART - 16 - lartesiaMes) / 2;
    nyjet.append(
      krijo('rect', { x: xMes, y: yMes, width: GJERESIA, height: lartesiaMes, class: 'sankey__nyja', fill: '#1d232b' }),
      krijo('text', { x: W / 2, y: yMes - 18, class: 'sankey__titulli', 'text-anchor': 'middle' }, `Buxheti ${buxheti.meta.viti}`),
      krijo('text', { x: W / 2, y: yMes - 4, class: 'sankey__shuma', 'text-anchor': 'middle' }, mln(totali))
    );

    function kolona(lista, x, ana, ngjyra) {
      const lartesite = lista.map((d) => Math.max(1.5, d.shuma * k));
      let y = LART + (H - LART - 16 - lartesite.reduce((s, h) => s + h, 0) - (lista.length - 1) * HAPESIRA) / 2;
      let yNeMes = yMes;
      lista.forEach((d, i) => {
        const h = lartesite[i];
        const pjesa = format.perqindje(d.shuma / totali);
        const titulli = `${d.emri}: ${format.euro(d.shuma)} (${pjesa})`;
        const rect = krijo('rect', { x, y, width: GJERESIA, height: h, fill: ngjyra(i), class: 'sankey__nyja' });
        rect.appendChild(krijo('title', {}, titulli));
        const tekstX = ana === 'majtas' ? x - 8 : x + GJERESIA + 8;
        const teksti = krijo('text', {
          x: tekstX,
          y: y + h / 2 + 4,
          'text-anchor': ana === 'majtas' ? 'end' : 'start',
          class: 'sankey__emri'
        });
        teksti.append(d.emri, krijo('tspan', { class: 'sankey__shuma', dx: 6 }, mln(d.shuma)));
        nyjet.append(rect, teksti);

        const hLidhjes = d.shuma * k;
        const path =
          ana === 'majtas'
            ? brezi(x + GJERESIA, y + (h - hLidhjes) / 2, xMes, yNeMes, hLidhjes)
            : brezi(xMes + GJERESIA, yNeMes, x, y + (h - hLidhjes) / 2, hLidhjes);
        const lidhja = krijo('path', { d: path, fill: ngjyra(i), class: 'sankey__lidhja' });
        lidhja.appendChild(krijo('title', {}, titulli));
        lidhjet.appendChild(lidhja);
        y += h + HAPESIRA;
        yNeMes += hLidhjes;
      });
    }

    kolona(burimet, xMajtas - GJERESIA, 'majtas', (i) => ['#1f4e8c', '#3a6db0', '#5b8bcc', '#7fa6d8', '#a3c0e4', '#c0d4ee', '#d9e5f5'][i]);
    kolona(kategorite, xDjathtas, 'djathtas', (i) => NGJYRAT[(i + 1) % NGJYRAT.length]);
    svg.append(lidhjet, nyjet);
  }

  /* ==========================================================
     4. Treemap: investimet sipas drejtorive (algoritmi "squarified", rekursiv)
     ========================================================== */

  /*
   * Squarify (Bruls, Huizing dhe van Wijk), i shkruar me rekursion:
   *  - rasti bazë: s'mbeti asnjë sipërfaqe → vendoset rreshti i fundit dhe mbaron;
   *  - çdo thirrje ose e shton një sipërfaqe në rresht, ose e vendos rreshtin
   *    dhe vazhdon te drejtkëndëshi që mbeti. Lista zvogëlohet, prandaj konvergjon.
   */

  /** Raporti më i keq gjerësi/lartësi në rresht: sa më afër 1, aq më katrorë. */
  const raportiMeIKeq = (rreshti, ana) => {
    const s = rreshti.reduce((a, b) => a + b, 0);
    return Math.max((ana * ana * Math.max(...rreshti)) / (s * s), (s * s) / (ana * ana * Math.min(...rreshti)));
  };

  /** Vendos rreshtin përgjatë anës së shkurtër; kthen katrorët dhe drejtkëndëshin që mbeti. */
  function vendosRreshtin(rreshti, d) {
    const s = rreshti.reduce((a, b) => a + b, 0);
    const katroret = [];
    if (d.w >= d.h) {
      const gjeresia = s / d.h;
      let cy = d.y;
      rreshti.forEach((a) => {
        katroret.push({ x: d.x, y: cy, w: gjeresia, h: a / gjeresia });
        cy += a / gjeresia;
      });
      return { katroret, mbetja: { x: d.x + gjeresia, y: d.y, w: d.w - gjeresia, h: d.h } };
    }
    const lartesia = s / d.w;
    let cx = d.x;
    rreshti.forEach((a) => {
      katroret.push({ x: cx, y: d.y, w: a / lartesia, h: lartesia });
      cx += a / lartesia;
    });
    return { katroret, mbetja: { x: d.x, y: d.y + lartesia, w: d.w, h: d.h - lartesia } };
  }

  function ndaRekursivisht(siperfaqet, rreshti, d) {
    // Rasti bazë
    if (!siperfaqet.length) return rreshti.length ? vendosRreshtin(rreshti, d).katroret : [];

    const [eRadhes, ...teTjerat] = siperfaqet;
    const ana = Math.min(d.w, d.h);
    if (!rreshti.length || raportiMeIKeq([...rreshti, eRadhes], ana) <= raportiMeIKeq(rreshti, ana)) {
      // Sipërfaqja e radhës e mban rreshtin katror: shtoje dhe vazhdo me të tjerat.
      return ndaRekursivisht(teTjerat, [...rreshti, eRadhes], d);
    }
    // Rreshti u mbush: vendose dhe vazhdo te drejtkëndëshi që mbeti.
    const { katroret, mbetja } = vendosRreshtin(rreshti, d);
    return [...katroret, ...ndaRekursivisht(siperfaqet, [], mbetja)];
  }

  /** Ndan drejtkëndëshin në pjesë me sipërfaqe proporcionale dhe sa më katrore. */
  function squarify(vlerat, x, y, w, h) {
    const totali = vlerat.reduce((s, v) => s + v, 0);
    const siperfaqet = vlerat.map((v) => (v * w * h) / totali);
    return ndaRekursivisht(siperfaqet, [], { x, y, w, h });
  }

  const emriIShkurter = (emri) => emri.replace(/^Drejtoria e /, '').replace(/ dhe Menaxhimit të Kontratave$/, '');
  // Shkurton emrin me "…" kur nuk nxë në katror (rreth 8 px për shkronjë me 14 px font)
  const pershtat = (teksti, gjeresia) => {
    const max = Math.floor(gjeresia / 8);
    return teksti.length <= max ? teksti : `${teksti.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
  };

  function vizatoTreemap(svg, buxheti) {
    const W = 960;
    const H = 460;
    const drejtorite = buxheti.investimet_sipas_drejtorive.slice().sort((a, b) => b.shuma - a.shuma);
    const totali = drejtorite.reduce((s, d) => s + d.shuma, 0);
    const katroret = squarify(drejtorite.map((d) => d.shuma), 0, 0, W, H);

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.replaceChildren();
    drejtorite.forEach((d, i) => {
      const r = katroret[i];
      const g = krijo('g', {
        class: 'treemap__qeliza',
        tabindex: '0',
        role: 'button',
        'data-id': d.drejtoria_id,
        'aria-label': `${d.emri}: ${format.euro(d.shuma)}, ${format.perqindje(d.shuma / totali)}`
      });
      const rect = krijo('rect', { x: r.x + 1, y: r.y + 1, width: Math.max(0, r.w - 2), height: Math.max(0, r.h - 2), rx: 4, fill: NGJYRAT[i % NGJYRAT.length] });
      rect.appendChild(krijo('title', {}, `${d.emri}: ${format.euro(d.shuma)}`));
      g.appendChild(rect);
      if (r.w > 96 && r.h > 44) {
        g.append(
          krijo('text', { x: r.x + 10, y: r.y + 22, class: 'treemap__emri' }, pershtat(emriIShkurter(d.emri), r.w - 20)),
          krijo('text', { x: r.x + 10, y: r.y + 40, class: 'treemap__shuma' }, `${mln(d.shuma)} · ${format.perqindje(d.shuma / totali, 0)}`)
        );
      }
      svg.appendChild(g);
    });

    function shfaqDetajet(id) {
      const d = drejtorite.find((x) => x.drejtoria_id === id);
      const projektet = buxheti.projektet_kapitale.filter((p) => p.drejtoria_id === id).sort((a, b) => b.buxheti - a.buxheti);
      el('treemap-detajet').innerHTML = `
        <h3>${esc(d.emri)}</h3>
        <p>${format.euro(d.shuma)} për ${d.numri_i_projekteve} projekte kapitale. Më poshtë janë ato që i përfshin lista jonë:</p>
        <ul class="lista-projekteve-kapitale">
          ${projektet.map((p) => `<li><span>${esc(p.emri)}</span><strong>${format.euro(p.buxheti)}</strong></li>`).join('') || '<li class="bosh">Asnjë projekt në listë.</li>'}
        </ul>`;
      svg.querySelectorAll('.treemap__qeliza').forEach((q) => q.classList.toggle('e-zgjedhur', q.dataset.id === id));
    }

    svg.addEventListener('click', (e) => {
      const q = e.target.closest('.treemap__qeliza');
      if (q) shfaqDetajet(q.dataset.id);
    });
    svg.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.treemap__qeliza')) {
        e.preventDefault();
        shfaqDetajet(e.target.dataset.id);
      }
    });
    shfaqDetajet(drejtorite[0].drejtoria_id);
  }

  /* ==========================================================
     5. Kalkulatori i tatimit
     ========================================================== */

  function lidhKalkulatorin(buxheti) {
    const totali = buxheti.meta.totali;
    KI.forma.lidh(
      el('forma-kalkulatori'),
      {
        shuma: (v) => (Number(v) > 0 && Number(v) < 1e7 ? '' : 'Shkruaj shumën që paguan në vit.')
      },
      (teDhenat) => {
        const shuma = Number(teDhenat.get('shuma'));
        const pjeset = buxheti.kategorite_ekonomike
          .map((k) => ({ emri: k.emri, vlera: (shuma * k.shuma) / totali, pjesa: k.shuma / totali }))
          .sort((a, b) => b.vlera - a.vlera);
        el('kalkulatori-rezultati').innerHTML = `
          <p class="kalkulatori__permbledhja">Nga <strong>${format.euro(shuma, 2)}</strong> që paguan,
            pjesa më e madhe, <strong>${format.euro(pjeset[0].vlera, 2)}</strong>, shkon për ${pjeset[0].emri.toLowerCase()}.</p>
          <div class="tabela-mbajtesi">
            <table>
              <caption>Ku shkojnë paratë e tua, sipas ndarjes së buxhetit ${buxheti.meta.viti}</caption>
              <thead><tr><th scope="col">Kategoria</th><th scope="col" class="numer">Pjesa jote</th><th scope="col"><span class="sr-only">Grafiku</span></th></tr></thead>
              <tbody>
                ${pjeset
                  .map(
                    (p) => `<tr><th scope="row">${p.emri}</th><td class="numer">${format.euro(p.vlera, 2)}</td>
                    <td class="shtylla-qeliza" aria-hidden="true"><span class="shtylla" style="--pjesa:${(p.pjesa * 100).toFixed(2)}%"></span></td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <p class="fusha__ndihme">Ilustrim: tatimi në pronë hyn te të hyrat vetanake, dhe këtu ndahet sipas ndarjes së gjithë buxhetit.</p>`;
        el('kalkulatori-rezultati').hidden = false;
      }
    );
  }

  /* ==========================================================
     6. Faqja buxheti.html dhe realizimi.html
     ========================================================== */

  function faqjaBuxheti(buxheti) {
    const totali = buxheti.meta.totali;
    document.querySelectorAll('[data-buxheti]').forEach((e) => {
      const vlerat = {
        totali: format.euro(totali),
        kapitale: format.perqindje(buxheti.kategorite_ekonomike.find((k) => k.id === 'kapitale').shuma / totali),
        vetanake: format.euro(buxheti.burimet_e_financimit.find((b) => b.id === 'vetanake').shuma),
        viti: buxheti.meta.viti
      };
      e.textContent = vlerat[e.dataset.buxheti];
    });

    mbushTabelen('kategorite', buxheti.kategorite_ekonomike, totali);
    mbushTabelen('burimet', buxheti.burimet_e_financimit, totali);
    const sipasDrejtorive = buxheti.investimet_sipas_drejtorive
      .map((d) => ({ emri: d.emri, shuma: d.shuma }))
      .sort((a, b) => b.shuma - a.shuma);
    mbushTabelen('drejtorite', sipasDrejtorive, sipasDrejtorive.reduce((s, d) => s + d.shuma, 0));

    lidhTabet();
    vizatoSankey(el('sankey-svg'), buxheti);
    vizatoTreemap(el('treemap-svg'), buxheti);
    lidhKalkulatorin(buxheti);
  }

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

  /* ---------- Faza 4: projektet e ciklit 2025, që Realizimi dhe Indeksi të kenë histori ---------- */

  const REALIZIMET_2025 = [
    ['ulpiana', 'gjelberim', 'Mbjellja e 60 pemëve përgjatë rrugës kryesore të Ulpianës', 22000, 'perfunduar'],
    ['dardania', 'sport', 'Rinovimi i fushës së basketbollit pranë shkollës', 18500, 'perfunduar'],
    ['kalabria', 'siguri', 'Ndriçim LED në shtigjet e këmbësorëve', 26000, 'perfunduar'],
    ['arberia', 'arsim', 'Kënd lojërash me dysheme të butë për fëmijët', 31000, 'ne_realizim'],
    ['bregu-i-diellit', 'infrastrukture', 'Trotuar i ri dhe vendkalim i sigurt te tregu', 27500, 'ne_realizim']
  ];

  /** Shton një herë 5 projekte fituese të vitit 2025, me historinë e hapave të tyre. */
  function sigurohuRealizimetDemo(lagjet) {
    if (KI.lexo('demo_realizimet')) return;
    const hapat = [
      [null, 'propozuar', '2025-03-10'],
      ['propozuar', 'ne_vleresim', '2025-03-24'],
      ['ne_vleresim', 'i_pranuar', '2025-04-08'],
      ['i_pranuar', 'fitues', '2025-06-16'],
      ['fitues', 'ne_realizim', '2025-08-04'],
      ['ne_realizim', 'perfunduar', '2025-11-20']
    ];
    const propozimet = KI.koleksion('propozimet').gjithe();
    const historia = KI.koleksion('historia_e_statuseve').gjithe();

    REALIZIMET_2025.forEach(([lagjeId, kategoria, titulli, kostoja, statusi], i) => {
      const lagja = lagjet.find((l) => l.id === lagjeId);
      const id = `pro-2025-${i + 1}`;
      if (!lagja || propozimet.some((p) => p.id === id)) return;
      propozimet.push({
        id,
        lagje_id: lagjeId,
        user_id: i === 1 ? 'u-qytetar' : null,
        titulli,
        pershkrimi: `Projekt i votuar nga banorët e lagjes ${lagja.emri} në ciklin 2025 të buxhetit pjesëmarrës.`,
        kategoria,
        kostoja,
        pika_ne_harte: { x: lagja.qendra.x + 14, y: lagja.qendra.y - 12 },
        foto: null,
        cikli: 2025,
        statusi,
        krijuar: '2025-03-10T09:00:00.000Z'
      });
      hapat
        .filter(([, iRi]) => statusi === 'perfunduar' || iRi !== 'perfunduar')
        .forEach(([iVjeter, iRi, data], j) =>
          historia.push({
            id: `his-${id}-${j}`,
            objekti: { lloji: 'projekt', id },
            statusi_i_vjeter: iVjeter,
            statusi_i_ri: iRi,
            koha: `${data}T10:00:00.000Z`,
            zyrtar_id: iRi === 'propozuar' ? null : 'u-zyrtar',
            shenimi: '',
            krijuar: `${data}T10:00:00.000Z`
          })
        );
    });
    KI.koleksion('propozimet').zevendeso(propozimet);
    KI.koleksion('historia_e_statuseve').zevendeso(historia);
    KI.shkruaj('demo_realizimet', true);
  }

  /** Për Indeksin e performancës: siguron projektet e realizuara demo. */
  async function pergatit() {
    await KI.gati();
    sigurohuRealizimetDemo((await KI.ngarkoJSON('lagjet')).lagjet);
  }

  const HAPAT_E_REALIZIMIT = { fitues: 1, ne_realizim: 2, perfunduar: 3 };

  function faqjaRealizimi(buxheti, lagjet) {
    const emriLagjes = (id) => (lagjet.find((l) => l.id === id) || {}).emri || 'Gjithë qyteti';
    const emriDrejtorise = (id) => (buxheti.drejtorite.find((d) => d.id === id) || {}).emri || id;

    document.querySelector('[data-tabela="projektet"]').innerHTML = buxheti.projektet_kapitale
      .slice()
      .sort((a, b) => b.buxheti - a.buxheti)
      .map((p) => {
        const shpenzuar = p.shpenzuar_tm1 || 0;
        const statusi = shpenzuar > 0 ? ['ne-zbatim', 'Në zbatim'] : ['planifikuar', 'Planifikuar'];
        return `
        <tr>
          <th scope="row">${p.emri}</th>
          <td>${emriDrejtorise(p.drejtoria_id)}</td>
          <td>${emriLagjes(p.lagje_id)}</td>
          <td class="numer">${format.euro(p.buxheti)}</td>
          <td class="numer">${format.euro(shpenzuar)}</td>
          <td class="numer">${format.perqindje(p.buxheti ? shpenzuar / p.buxheti : 0)}</td>
          <td><span class="statusi statusi--${statusi[0]}">${statusi[1]}</span></td>
        </tr>`;
      })
      .join('');
    document.querySelector('[data-numri-projekteve]').textContent = buxheti.projektet_kapitale.length;

    const vizatoTeVotuarat = () => {
      const teVotuarat = KI.koleksion('propozimet')
        .filtro((p) => ['fitues', 'ne_realizim', 'perfunduar'].includes(p.statusi))
        .sort((a, b) => HAPAT_E_REALIZIMIT[a.statusi] - HAPAT_E_REALIZIMIT[b.statusi] || (b.cikli || 2026) - (a.cikli || 2026));
      const numro = (statusi) => teVotuarat.filter((p) => p.statusi === statusi).length;
      el('realizimi-fitues').textContent = teVotuarat.length;
      el('realizimi-ne-realizim').textContent = numro('ne_realizim');
      el('realizimi-perfunduar').textContent = numro('perfunduar');
      el('realizimi-shuma').textContent = format.euro(teVotuarat.reduce((s, p) => s + p.kostoja, 0));

      el('realizimi-votuara').innerHTML = teVotuarat.length
        ? teVotuarat
            .map((p) => {
              const hapat = KI.makina.historia('projekt', p.id).filter((h) => ['fitues', 'ne_realizim', 'perfunduar'].includes(h.statusi_i_ri));
              return `
              <article class="karta karta-realizimi">
                ${p.foto ? `<img src="${p.foto}" alt="Foto e vendit të projektit: ${esc(p.titulli)}">` : ''}
                <div class="karta-realizimi__trupi">
                  ${chipProjekti(p.statusi)} <span class="cikli-i-votimit">Cikli ${p.cikli || 2026}</span>
                  <h3>${esc(p.titulli)}</h3>
                  <p>${esc(emriLagjes(p.lagje_id))} · ${format.euro(p.kostoja)}</p>
                  <div class="progresi-realizimit" role="img" aria-label="Hapi ${HAPAT_E_REALIZIMIT[p.statusi]} nga 3 i realizimit">
                    <span style="--hapi:${HAPAT_E_REALIZIMIT[p.statusi]}"></span>
                  </div>
                  <ol class="hapat-e-realizimit">
                    ${hapat.map((h) => `<li>${KI.makina.etiketa('projekt', h.statusi_i_ri)}: ${format.data(h.koha)}</li>`).join('')}
                  </ol>
                </div>
              </article>`;
            })
            .join('')
        : '<p class="bosh">Ende nuk janë shpallur fituesit e votimit. Kur drejtuesi i shpall te faqja Rezultatet, projektet shfaqen këtu.</p>';
    };
    vizatoTeVotuarat();
    window.addEventListener('ki:ndryshim', (e) => {
      if (['propozimet', '*'].includes(e.detail.celesi)) vizatoTeVotuarat();
    });
  }

  /* ==========================================================
     Nisja
     ========================================================== */

  document.addEventListener('DOMContentLoaded', async () => {
    const faqja = document.body.dataset.faqja;
    if (!['buxheti', 'realizimi'].includes(faqja)) return;

    try {
      await KI.gati();
      const buxheti = await KI.ngarkoJSON('buxheti');
      if (faqja === 'buxheti') faqjaBuxheti(buxheti);
      if (faqja === 'realizimi') {
        const { lagjet } = await KI.ngarkoJSON('lagjet');
        sigurohuRealizimetDemo(lagjet);
        faqjaRealizimi(buxheti, lagjet);
      }
    } catch (gabim) {
      console.error('[KI] Buxheti nuk u ngarkua:', gabim);
    }
  });

  window.KI.zeri = { squarify, pergatit };
})();
