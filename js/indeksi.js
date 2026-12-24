/**
 * indeksi.js — Indeksi i performancës së komunës (paneli i drejtuesve)
 * Përgjegjës: Anëtari 2 (Lead) · JavaScript vanilla
 *
 * Faza 4 (Integrimi): katër treguesit e dokumentimit, të llogaritur live nga
 * të dhënat e tri moduleve:
 *   1. Koha mesatare e pritjes   ← Termini  (ora e terminit → thirrja në sportel)
 *   2. Lëndë brenda afatit       ← Lënda    (vendosur para afatit ligjor)
 *   3. Pjesëmarrja në votim      ← Zëri     (votues / banorë)
 *   4. Projekte të realizuara    ← Zëri     (përfunduar / fitues)
 * Numrat animohen kur hapet faqja (pa animim nëse përdoruesi e ka çaktivizuar).
 */
(function () {
  'use strict';

  const { format } = KI;
  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);

  let lagjet = [];
  const dyDhjetore = (v) => v.toFixed(2).replace('.', ',');
  const pakLevizje = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Llogarit katër treguesit. Çdo tregues: { vlera, formati, shenimi } ose vlera null kur s'ka të dhëna. */
  function treguesit() {
    const pritja = KI.termini?.pritjaMesatare ? KI.termini.pritjaMesatare(30) : { minuta: null, raste: 0 };

    const drejtorite = KI.lenda?.statistikat ? KI.lenda.statistikat() : [];
    const teMbyllura = drejtorite.reduce((s, d) => s + d.teMbyllura, 0);
    const brendaAfatit = drejtorite.reduce((s, d) => s + d.brendaAfatit, 0);

    const votat = KI.koleksion('votat').filtro((v) => !v.simuluar);
    const banoret = lagjet.reduce((s, l) => s + l.popullsia, 0);

    const fituesit = KI.koleksion('propozimet').filtro((p) => ['fitues', 'ne_realizim', 'perfunduar'].includes(p.statusi));
    const perfunduar = fituesit.filter((p) => p.statusi === 'perfunduar').length;

    return {
      pritja: {
        vlera: pritja.minuta,
        formati: (v) => `${format.numer(Math.round(v))} min`,
        shenimi: pritja.raste ? `nga ${format.numer(pritja.raste)} termine në 30 ditët e fundit` : 'Ende pa termine të kryera'
      },
      afati: {
        vlera: teMbyllura ? (brendaAfatit / teMbyllura) * 100 : null,
        formati: (v) => `${format.numer(Math.round(v))}%`,
        shenimi: teMbyllura ? `${format.numer(brendaAfatit)} nga ${format.numer(teMbyllura)} lëndë të vendosura` : 'Ende pa lëndë të vendosura'
      },
      pjesemarrja: {
        vlera: banoret ? (votat.length / banoret) * 100 : null,
        formati: (v) => `${dyDhjetore(v)}%`,
        shenimi: `${format.numer(votat.length)} votues nga ${format.numer(banoret)} banorë`
      },
      realizuara: {
        vlera: fituesit.length ? (perfunduar / fituesit.length) * 100 : null,
        formati: (v) => `${format.numer(Math.round(v))}%`,
        shenimi: fituesit.length ? `${perfunduar} nga ${fituesit.length} projekte fituese` : 'Ende pa projekte fituese'
      }
    };
  }

  /** Numri rritet nga 0 te vlera për rreth një sekondë. */
  function animo(elementi, vlera, formati) {
    if (vlera === null || vlera === undefined) {
      elementi.textContent = '—';
      return;
    }
    if (pakLevizje() || elementi.dataset.animuar) {
      elementi.textContent = formati(vlera);
      return;
    }
    elementi.dataset.animuar = '1';
    const fillimi = performance.now();
    const kohezgjatja = 900;
    const hapi = (tani) => {
      const t = Math.min(1, (tani - fillimi) / kohezgjatja);
      const lehtesuar = 1 - (1 - t) ** 3;
      elementi.textContent = formati(vlera * lehtesuar);
      if (t < 1) requestAnimationFrame(hapi);
    };
    requestAnimationFrame(hapi);
  }

  function vizatoTreguesit() {
    const t = treguesit();
    Object.entries(t).forEach(([celesi, { vlera, formati, shenimi }]) => {
      animo($(`indeksi-${celesi}`), vlera, formati);
      $(`indeksi-${celesi}-shenimi`).textContent = shenimi;
    });
  }

  function vizatoLagjet() {
    const votat = KI.koleksion('votat').filtro((v) => !v.simuluar);
    const propozimet = KI.koleksion('propozimet').gjithe();
    const rreshtat = lagjet
      .map((l) => {
        const votues = votat.filter((v) => v.lagje_id === l.id).length;
        return {
          ...l,
          votues,
          pjesa: l.popullsia ? (votues / l.popullsia) * 100 : 0,
          propozime: propozimet.filter((p) => p.lagje_id === l.id && p.statusi !== 'refuzuar').length
        };
      })
      .sort((a, b) => b.pjesa - a.pjesa);
    const maks = Math.max(0.0001, ...rreshtat.map((r) => r.pjesa));

    $('indeksi-tabela-lagjet').innerHTML = rreshtat
      .map(
        (r) => `
      <tr>
        <th scope="row">${esc(r.emri)}</th>
        <td class="numer">${format.numer(r.popullsia)}</td>
        <td class="numer">${format.numer(r.votues)}</td>
        <td class="numer">
          <span class="pjesemarrja">${dyDhjetore(r.pjesa)}%<span class="pjesemarrja__shtylla" style="--pjesa:${((r.pjesa / maks) * 100).toFixed(1)}%" aria-hidden="true"></span></span>
        </td>
        <td class="numer">${format.numer(r.propozime)}</td>
      </tr>`
      )
      .join('');
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('indeksi-pritja')) return;
    try {
      await KI.gati();
      lagjet = (await KI.ngarkoJSON('lagjet')).lagjet;
      // Çdo modul siguron të dhënat e veta demo, nëse ky browser s'i ka ende.
      await KI.termini?.pergatit?.();
      await KI.lenda?.pergatit?.();
      await KI.zeri?.pergatit?.();
      await KI.algoritmet?.sigurohuVotatDemo?.();

      vizatoTreguesit();
      vizatoLagjet();
      window.addEventListener('ki:ndryshim', (e) => {
        if (['terminet', 'lendet', 'votat', 'propozimet', '*'].includes(e.detail.celesi)) {
          vizatoTreguesit();
          vizatoLagjet();
        }
      });
    } catch (gabim) {
      console.error('[KI] Indeksi i performancës nuk u ngarkua:', gabim);
    }
  });

  window.KI.indeksi = { treguesit };
})();
