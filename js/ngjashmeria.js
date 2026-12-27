/**
 * ngjashmeria.js — Zbulimi i propozimeve të ngjashme (Faza 3)
 * Përgjegjës: Anëtari 5 · JavaScript vanilla
 *
 * Para se qytetari ta dërgojë propozimin, e krahasojmë me propozimet që
 * ekzistojnë: teksti me TF-IDF dhe ngjashmërinë kosinus, vendi me distancën
 * në hartë. Funksionet janë të pastra (pa DOM), provohen në Console:
 *   KI.ngjashmeria.kosinus(...KI.ngjashmeria.tfidf(['park i ri', 'parku i ri']))
 */
(function () {
  'use strict';

  /* ==========================================================
     Si funksionon
     Teksti ndahet në fjalë, hiqen fjalët e zakonshme dhe merret rrënja e
     përafërt (5 shkronjat e para), që "parku", "parkut" dhe "parkun" të jenë
     e njëjta fjalë. Pastaj çdo propozim bëhet vektor TF-IDF dhe krahasohet me
     ngjashmërinë kosinus. Distanca në hartë e forcon ngjashmërinë.
     ========================================================== */

  const FJALET_E_ZAKONSHME = new Set(
    ('dhe ose per ne me te se si qe nje por nga tek te ka jane eshte do mund lagjen lagjes lagjja lagje ' +
      'kete ky kjo keto ato ata i e u sa me shume pa mbi nen deri prane rreth')
      .split(' ')
  );

  function tokenizo(teksti) {
    return KI.format
      .normalizo(teksti)
      .split(/[^a-z0-9]+/)
      .filter((fjala) => fjala.length > 2 && !FJALET_E_ZAKONSHME.has(fjala))
      .map((fjala) => fjala.slice(0, 5));
  }

  /** Kthen një vektor TF-IDF (Map fjalë → peshë) për çdo dokument. */
  function tfidf(dokumentet) {
    const tokenat = dokumentet.map(tokenizo);
    const df = new Map();
    tokenat.forEach((lista) => new Set(lista).forEach((f) => df.set(f, (df.get(f) || 0) + 1)));
    const N = dokumentet.length;

    return tokenat.map((lista) => {
      const tf = new Map();
      lista.forEach((f) => tf.set(f, (tf.get(f) || 0) + 1));
      const vektori = new Map();
      tf.forEach((numri, f) => {
        const idf = Math.log((N + 1) / (df.get(f) + 1)) + 1;
        vektori.set(f, (numri / lista.length) * idf);
      });
      return vektori;
    });
  }

  function kosinus(a, b) {
    let prodhimi = 0;
    a.forEach((pesha, f) => {
      if (b.has(f)) prodhimi += pesha * b.get(f);
    });
    const gjatesia = (v) => Math.sqrt([...v.values()].reduce((s, x) => s + x * x, 0));
    const emeruesi = gjatesia(a) * gjatesia(b);
    return emeruesi ? prodhimi / emeruesi : 0;
  }

  const distanca = (p, q) => (p && q ? Math.hypot(p.x - q.x, p.y - q.y) : Infinity);

  /**
   * Propozimet që i ngjajnë propozimit të ri.
   * Rezultati = 75% ngjashmëria e tekstit + 25% afërsia në hartë (0 kur janë larg mbi 120 njësi).
   * @returns {{ propozimi, teksti, afersia, rezultati }[]} nga më i ngjashmi
   */
  function gjejTeNgjashme(iRi, propozimet, { pragu = 0.35 } = {}) {
    const krahasimi = propozimet.filter((p) => p.statusi !== 'refuzuar' && p.id !== iRi.id);
    if (!krahasimi.length) return [];

    const tekstet = [iRi, ...krahasimi].map((p) => `${p.titulli} ${p.titulli} ${p.pershkrimi}`);
    const vektoret = tfidf(tekstet);

    return krahasimi
      .map((p, i) => {
        const teksti = kosinus(vektoret[0], vektoret[i + 1]);
        const afersia = Math.max(0, 1 - distanca(iRi.pika_ne_harte, p.pika_ne_harte) / 120);
        const njejtaLagje = p.lagje_id === iRi.lagje_id ? 1 : 0.6;
        return { propozimi: p, teksti, afersia, rezultati: (0.75 * teksti + 0.25 * afersia) * njejtaLagje };
      })
      .filter((r) => r.rezultati >= pragu)
      .sort((a, b) => b.rezultati - a.rezultati)
      .slice(0, 3);
  }

  window.KI = window.KI || {};
  window.KI.ngjashmeria = { tokenizo, tfidf, kosinus, distanca, gjejTeNgjashme };
})();
