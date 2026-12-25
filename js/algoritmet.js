/**
 * algoritmet.js — Algoritmet e Zërit të Lagjes
 * Përgjegjës: Anëtari 4 · JavaScript vanilla
 *
 * Funksionet këtu janë të pastra (pa DOM), që të testohen lehtë në Console:
 *   KI.algoritmet.greedy(projektet, votat, 50000)
 *
 *   1. Numërimi i votave
 *   2. Greedy: projektet sipas votave derisa mbaron buxheti            (Faza 2)
 *   3. Method of Equal Shares: buxheti ndahet barabar mes votuesve      (Faza 3)
 *   4. Treguesit e krahasimit (sa votues kanë së paku një fitues)
 *   5. Gjenerimi i votuesve për demo dhe simulime
 *
 * Zbulimi i propozimeve të ngjashme (TF-IDF) është te ngjashmeria.js (Anëtari 5).
 *
 * Një "votë" është { lagje_id, projektet: [id, ...] }: votuesi zgjedh projekte
 * derisa të harxhojë buxhetin virtual të lagjes (knapsack voting).
 */
(function () {
  'use strict';

  const EPS = 1e-6;

  /* ==========================================================
     1. Numërimi i votave
     ========================================================== */

  /** Kthen { idProjekti: numriIVotave } për projektet e dhëna. */
  function numeroVotat(projektet, votat) {
    const numri = Object.fromEntries(projektet.map((p) => [p.id, 0]));
    votat.forEach((vota) => {
      vota.projektet.forEach((id) => {
        if (id in numri) numri[id] += 1;
      });
    });
    return numri;
  }

  /** Renditja sipas votave; kur votat janë baras, fiton projekti më i lirë. */
  function rendit(projektet, numri) {
    return projektet.slice().sort((a, b) => numri[b.id] - numri[a.id] || a.kostoja - b.kostoja);
  }

  /* ==========================================================
     2. Greedy
     Merr projektet nga më i votuari. Nëse një projekt nuk nxë në buxhetin
     që ka mbetur, kalon te i radhës (nuk ndalet).
     ========================================================== */

  function greedy(projektet, votat, buxheti) {
    const numri = numeroVotat(projektet, votat);
    let mbetur = buxheti;
    const fituesit = [];

    rendit(projektet, numri).forEach((p) => {
      if (numri[p.id] > 0 && p.kostoja <= mbetur + EPS) {
        fituesit.push(p.id);
        mbetur -= p.kostoja;
      }
    });

    return { fituesit, shpenzuar: buxheti - mbetur, numri };
  }

  /* ==========================================================
     3. Method of Equal Shares (MES)
     Çdo votues merr pjesën e vet të buxhetit: buxheti / numri i votuesve.
     Një projekt fiton kur ata që e votuan mund ta paguajnë bashkë.
     Në çdo hap zgjidhet projekti ku mbështetësit paguajnë më pak secili (ρ).
     Kush ka më pak para se ρ paguan sa ka; të tjerët paguajnë ρ.
     Në fund, paratë që mbeten përdoren me greedy (plotësimi).
     ========================================================== */

  /** Sa duhet të paguajë secili mbështetës (ρ), ose Infinity nëse s'mjaftojnë paratë. */
  function pagesaPerMbeshtetes(kostoja, parateEMbeshtetesve) {
    const totali = parateEMbeshtetesve.reduce((s, x) => s + x, 0);
    if (totali + EPS < kostoja) return Infinity;

    const renditur = parateEMbeshtetesve.slice().sort((a, b) => a - b);
    let paguar = 0;
    for (let i = 0; i < renditur.length; i++) {
      const rho = (kostoja - paguar) / (renditur.length - i);
      if (rho <= renditur[i] + EPS) return rho;
      paguar += renditur[i]; // ky votues paguan gjithë sa i ka mbetur
    }
    return Infinity;
  }

  function equalShares(projektet, votat, buxheti) {
    const numri = numeroVotat(projektet, votat);
    const n = votat.length;
    if (!n) return { fituesit: [], shpenzuar: 0, numri, ngaPlotesimi: [] };

    const parate = new Array(n).fill(buxheti / n);
    const mbeshtetesit = Object.fromEntries(projektet.map((p) => [p.id, []]));
    votat.forEach((vota, i) => {
      vota.projektet.forEach((id) => {
        if (mbeshtetesit[id]) mbeshtetesit[id].push(i);
      });
    });

    const fituesit = [];
    let teMbetura = projektet.filter((p) => mbeshtetesit[p.id].length > 0);

    while (teMbetura.length) {
      let iMiri = null;
      let rhoIMire = Infinity;

      teMbetura.forEach((p) => {
        const rho = pagesaPerMbeshtetes(p.kostoja, mbeshtetesit[p.id].map((i) => parate[i]));
        const meIMire =
          rho < rhoIMire - EPS ||
          (Math.abs(rho - rhoIMire) <= EPS && iMiri && numri[p.id] > numri[iMiri.id]);
        if (rho < Infinity && meIMire) {
          iMiri = p;
          rhoIMire = rho;
        }
      });

      if (!iMiri) break;
      mbeshtetesit[iMiri.id].forEach((i) => {
        parate[i] -= Math.min(parate[i], rhoIMire);
      });
      fituesit.push(iMiri.id);
      teMbetura = teMbetura.filter((p) => p.id !== iMiri.id);
    }

    // Plotësimi: paratë që mbetën (të të gjithëve bashkë) shkojnë me greedy.
    let shpenzuar = projektet.filter((p) => fituesit.includes(p.id)).reduce((s, p) => s + p.kostoja, 0);
    const ngaPlotesimi = [];
    rendit(teMbetura, numri).forEach((p) => {
      if (numri[p.id] > 0 && p.kostoja <= buxheti - shpenzuar + EPS) {
        fituesit.push(p.id);
        ngaPlotesimi.push(p.id);
        shpenzuar += p.kostoja;
      }
    });

    return { fituesit, shpenzuar, numri, ngaPlotesimi };
  }

  /* ==========================================================
     4. Treguesit e krahasimit
     ========================================================== */

  /** Pjesa e votuesve që kanë së paku një projekt fitues nga ata që votuan. */
  function teKenaqurit(fituesit, votat) {
    if (!votat.length) return 0;
    const bashkesia = new Set(fituesit);
    return votat.filter((v) => v.projektet.some((id) => bashkesia.has(id))).length / votat.length;
  }

  /* ==========================================================
     5. Gjenerimi i votuesve (demo dhe simulime)
     ========================================================== */

  /** Gjenerues numrash të rastësishëm me farë (i njëjti rezultat çdo herë). */
  function rastesi(fara) {
    let a = fara >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const faraNgaTeksti = (teksti) => [...teksti].reduce((h, k) => Math.imul(h ^ k.charCodeAt(0), 16777619), 2166136261);

  /**
   * Gjeneron n vota për një lagje. Çdo projekt ka një "popullaritet"; votuesi
   * merr projektet sipas shijes së vet derisa t'i mbarojë buxheti.
   * @param {object} opsionet.preferencat  { idProjekti: popullariteti 0–1 }
   */
  function gjeneroVotues(projektet, buxheti, n, rng, { preferencat = null } = {}) {
    const popullariteti = preferencat || Object.fromEntries(projektet.map((p) => [p.id, 0.25 + rng() * 0.75]));
    const votat = [];

    for (let i = 0; i < n; i++) {
      const sipasShijes = projektet
        .map((p) => ({ p, piket: popullariteti[p.id] * (0.4 + rng()) }))
        .sort((a, b) => b.piket - a.piket);

      let mbetur = buxheti;
      const zgjedhura = [];
      sipasShijes.forEach(({ p, piket }) => {
        if (piket > 0.45 && p.kostoja <= mbetur) {
          zgjedhura.push(p.id);
          mbetur -= p.kostoja;
        }
      });
      if (!zgjedhura.length && sipasShijes.length && sipasShijes[0].p.kostoja <= buxheti) {
        zgjedhura.push(sipasShijes[0].p.id);
      }
      if (zgjedhura.length) votat.push(zgjedhura);
    }
    return votat;
  }

  /**
   * Votat demo: krijohen një herë për çdo lagje, përveç Qendrës, që mbetet
   * pa vota që klasa të votojë aty nga zero gjatë prezantimit.
   */
  async function sigurohuVotatDemo() {
    if (KI.lexo('demo_votat')) return;

    const { lagjet } = await KI.ngarkoJSON('lagjet');
    const propozimet = KI.koleksion('propozimet').filtro((p) => p.statusi === 'i_pranuar');
    const votat = KI.koleksion('votat').gjithe();
    const sot = new Date();

    lagjet
      .filter((l) => l.id !== 'qendra')
      .forEach((lagja) => {
        const rng = rastesi(faraNgaTeksti(lagja.id));
        const projektet = propozimet.filter((p) => p.lagje_id === lagja.id);
        const n = Math.round(lagja.popullsia / 400 + rng() * 15);
        gjeneroVotues(projektet, lagja.buxheti_i_ndare, n, rng).forEach((lista, i) => {
          const data = new Date(sot.getFullYear(), sot.getMonth(), sot.getDate() - 1 - Math.floor(rng() * 6));
          votat.push({
            id: `vot-demo-${lagja.id}-${i}`,
            lagje_id: lagja.id,
            projektet: lista,
            kostoja: lista.reduce((s, id) => s + projektet.find((p) => p.id === id).kostoja, 0),
            hash_defteses: Array.from({ length: 64 }, () => Math.floor(rng() * 16).toString(16)).join(''),
            data: `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`,
            demo: true
          });
        });
      });

    KI.koleksion('votat').zevendeso(votat);
    KI.shkruaj('demo_votat', true);
  }

  window.KI.algoritmet = {
    numeroVotat,
    greedy,
    equalShares,
    pagesaPerMbeshtetes,
    teKenaqurit,
    rastesi,
    gjeneroVotues,
    sigurohuVotatDemo
  };
})();
