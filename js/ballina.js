/**
 * ballina.js — Ballina: "Komuna sot" dhe njoftimet e mia
 * Përgjegjës: Anëtari 1 · JavaScript vanilla
 *
 * Faza 4 (Integrimi): ballina tregon live të dhëna nga tri modulet —
 * numri në sportel dhe sa presin (Termini), lëndët në trajtim (Lënda),
 * sa kanë votuar (Zëri i Lagjes) — dhe njoftimet e qytetarit të kyçur.
 * Numrat ndryshojnë vetë kur ndryshon localStorage, edhe nga tab-i tjetër.
 */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);

  const sot = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  function vizatoNumrat() {
    const terminetSot = KI.koleksion('terminet').filtro((t) => t.data === sot());
    const neSherbim = terminetSot
      .filter((t) => t.statusi === 'ne_sherbim')
      .sort((a, b) => (b.thirrur_ne || '').localeCompare(a.thirrur_ne || ''))[0];
    const nePritje = terminetSot.filter((t) => t.statusi === 'mberritur').length;
    const lendet = KI.koleksion('lendet').filtro((l) => l.statusi !== 'mbyllur').length;
    const votuesit = KI.koleksion('votat').numri();

    $('ballina-numri').textContent = neSherbim ? neSherbim.numri : '—';
    $('ballina-sporteli').textContent = neSherbim ? `Sporteli ${neSherbim.sporteli}` : 'Asnjë numër në sportel tani';
    $('ballina-pritje').textContent = KI.format.numer(nePritje);
    $('ballina-lendet').textContent = KI.format.numer(lendet);
    $('ballina-votuesit').textContent = KI.format.numer(votuesit);
  }

  function vizatoNjoftimet() {
    const seksioni = $('ballina-njoftimet');
    const perdoruesi = KI.llogaria.aktual();
    seksioni.hidden = !perdoruesi;
    if (!perdoruesi) return;

    const njoftimet = KI.njoftimet
      .teMiat()
      .slice()
      .sort((a, b) => (b.krijuar || '').localeCompare(a.krijuar || ''))
      .slice(0, 5);
    const paLexuara = KI.njoftimet.tePalexuara().length;

    $('ballina-lista-njoftimeve').innerHTML = njoftimet.length
      ? njoftimet
          .map(
            (n) => `
          <li class="${n.lexuar ? '' : 'njoftimi--i-ri'}">
            ${n.lidhja ? `<a href="${esc(n.lidhja)}">${esc(n.teksti)}</a>` : esc(n.teksti)}
            <time datetime="${esc(n.krijuar)}">${KI.format.dataOra(n.krijuar)}</time>
          </li>`
          )
          .join('')
      : '<li class="bosh">Nuk ke njoftime ende.</li>';
    $('ballina-lexuar').hidden = paLexuara === 0;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.faqja !== 'ballina' || !$('ballina-numri')) return;

    try {
      await KI.gati();
      // Çdo modul krijon të dhënat e veta demo, nëse ky browser s'i ka ende.
      await KI.termini?.pergatit?.();
      await KI.lenda?.pergatit?.();
      await KI.algoritmet?.sigurohuVotatDemo?.();

      vizatoNumrat();
      vizatoNjoftimet();

      $('ballina-lexuar').addEventListener('click', () => {
        KI.njoftimet.shenoTeLexuara();
        KI.ui.toast('Njoftimet u shënuan si të lexuara.', 'info');
      });
      window.addEventListener('ki:ndryshim', (e) => {
        if (['terminet', 'lendet', 'votat', '*'].includes(e.detail.celesi)) vizatoNumrat();
        if (['njoftimet', 'sesioni', '*'].includes(e.detail.celesi)) vizatoNjoftimet();
      });
    } catch (gabim) {
      console.error('[KI] Ballina nuk u ngarkua:', gabim);
    }
  });
})();
