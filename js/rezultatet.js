/**
 * rezultatet.js — Faqja Rezultatet e votimit
 * Përgjegjës: Anëtari 4 · JavaScript vanilla
 *
 * Faza 2: rezultatet me metodën greedy, lista publike e votave dhe
 *         verifikimi i dëftesës me kodin e votuesit.
 * Faza 3: Method of Equal Shares, krahasimi me greedy, simulimi i votuesve
 *         dhe shpallja e fituesve nga zyrtari ose drejtuesi.
 * Faqja përditësohet vetë kur votohet në një tab tjetër (p.sh. në kioskë).
 */
(function () {
  'use strict';

  const { format } = KI;
  const A = () => KI.algoritmet;
  const $ = (id) => document.getElementById(id);
  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k]);
  const RE_KODI = /^[A-Z2-9]{4}-[A-Z2-9]{4}$/;
  const dataLokale = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  let lagjet = [];
  let kategorite = {};
  let lagja = null;
  let gjurmaEGjetur = null;

  const projektetELagjes = () =>
    KI.koleksion('propozimet').filtro(
      (p) => p.lagje_id === lagja.id && ['i_pranuar', 'fitues', 'jo_fitues'].includes(p.statusi)
    );
  const votatELagjes = () => KI.koleksion('votat').filtro((v) => v.lagje_id === lagja.id);

  /* ---------- Rezultatet dhe krahasimi ---------- */

  function vizatoRezultatet() {
    const projektet = projektetELagjes();
    const votat = votatELagjes();
    const buxheti = lagja.buxheti_i_ndare;
    const g = A().greedy(projektet, votat, buxheti);
    const m = A().equalShares(projektet, votat, buxheti);
    const maks = Math.max(1, ...Object.values(g.numri));

    $('rez-votuesit').textContent = votat.length;
    $('rez-buxheti').textContent = format.euro(buxheti);
    $('rez-greedy-shpenzuar').textContent = format.euro(g.shpenzuar);
    $('rez-greedy-kenaqur').textContent = format.perqindje(A().teKenaqurit(g.fituesit, votat), 0);
    $('rez-mes-shpenzuar').textContent = format.euro(m.shpenzuar);
    $('rez-mes-kenaqur').textContent = format.perqindje(A().teKenaqurit(m.fituesit, votat), 0);
    $('rez-ndryshimet').textContent = projektet.filter((p) => g.fituesit.includes(p.id) !== m.fituesit.includes(p.id)).length;

    const shenja = (fiton, plotesim) =>
      fiton
        ? `<span class="fiton" aria-label="Fiton${plotesim ? ' (nga plotësimi)' : ''}">✓${plotesim ? '*' : ''}</span>`
        : '<span class="nuk-fiton" aria-label="Nuk fiton">–</span>';

    const renditur = projektet.slice().sort((a, b) => g.numri[b.id] - g.numri[a.id] || a.kostoja - b.kostoja);
    $('rezultatet-tabela').innerHTML = renditur.length
      ? renditur
          .map((p) => {
            const neG = g.fituesit.includes(p.id);
            const neM = m.fituesit.includes(p.id);
            return `
            <tr class="${neG !== neM ? 'rreshti-ndryshim' : ''}">
              <th scope="row">${esc(p.titulli)}<br><small>${esc(kategorite[p.kategoria] || p.kategoria)}</small></th>
              <td class="numer">
                <span class="votat">${g.numri[p.id]}<span class="votat__shtylla" style="--pjesa:${((g.numri[p.id] / maks) * 100).toFixed(1)}%" aria-hidden="true"></span></span>
              </td>
              <td class="numer">${format.euro(p.kostoja)}</td>
              <td class="qendror">${shenja(neG, false)}</td>
              <td class="qendror">${shenja(neM, m.ngaPlotesimi.includes(p.id))}</td>
              <td>${p.statusi === 'i_pranuar' ? '<span class="statusi statusi--ne-kohe">Në votim</span>' : `<span class="statusi statusi--${p.statusi === 'fitues' ? 'perfunduar' : 'planifikuar'}">${KI.makina.etiketa('projekt', p.statusi)}</span>`}</td>
            </tr>`;
          })
          .join('')
      : '<tr><td colspan="6" class="bosh">Nuk ka projekte në votim në këtë lagje.</td></tr>';

    const nevojitetShpallja = projektet.some((p) => p.statusi === 'i_pranuar');
    $('rez-shpallja').hidden = !KI.llogaria.kaRol('zyrtar', 'drejtues');
    $('rez-shpall').disabled = !nevojitetShpallja || !votat.length;
    $('rez-shpallja-gjendja').textContent = nevojitetShpallja
      ? 'Votimi është i hapur.'
      : 'Fituesit e kësaj lagjeje janë shpallur; votimi është mbyllur.';
  }

  /* ---------- Lista publike e votave dhe dëftesa ---------- */

  function vizatoListen() {
    const votat = votatELagjes();
    const emri = (id) => (KI.koleksion('propozimet').gjej(id) || {}).titulli || id;
    $('rez-numri-votave').textContent = votat.length;
    // Renditja: vota e verifikuar e para, pastaj sipas datës dhe gjurmës (jo sipas radhës së futjes).
    const renditur = votat
      .slice()
      .sort((a, b) => (b.data || '').localeCompare(a.data || '') || a.hash_defteses.localeCompare(b.hash_defteses));
    const eGjetura = renditur.find((v) => v.hash_defteses === gjurmaEGjetur);
    const teShfaqura = (eGjetura ? [eGjetura, ...renditur.filter((v) => v !== eGjetura)] : renditur).slice(0, 25);
    $('rez-lista-votave').innerHTML = votat.length
      ? teShfaqura
          .map(
            (v) => `
            <tr${v.hash_defteses === gjurmaEGjetur ? ' class="rreshti-aktiv" id="vota-e-gjetur"' : ''}>
              <th scope="row"><code>${v.hash_defteses.slice(0, 12)}</code></th>
              <td>${v.projektet.map((id) => esc(emri(id))).join('; ')}</td>
              <td class="numer">${format.euro(v.kostoja)}</td>
              <td>${v.data ? format.data(`${v.data}T12:00:00`) : '—'}</td>
            </tr>`
          )
          .join('')
      : '<tr><td colspan="4" class="bosh">Ende nuk ka vota në këtë lagje.</td></tr>';
  }

  function lidhVerifikimin() {
    KI.forma.lidh(
      $('forma-defteza'),
      {
        kodi: (v) => (RE_KODI.test(String(v).trim().toUpperCase()) ? '' : 'Kodi i dëftesës është si K7PM-3XQ9.')
      },
      async (teDhenat, forma) => {
        const hash = await KI.siguria.sha256(String(teDhenat.get('kodi')).trim().toUpperCase());
        const vota = KI.koleksion('votat').gjithe().find((v) => v.hash_defteses === hash);
        const kutia = $('defteza-rezultati');
        if (!vota) {
          KI.forma.shfaqGabimin(forma.elements.kodi, 'Nuk u gjet asnjë votë me këtë kod.');
          kutia.hidden = true;
          return;
        }
        gjurmaEGjetur = hash;
        if (vota.lagje_id !== lagja.id) zgjidhLagjen(vota.lagje_id);
        const emri = (id) => (KI.koleksion('propozimet').gjej(id) || {}).titulli || id;
        kutia.innerHTML = `
          <p><strong>Vota jote u numërua.</strong> Lagja ${esc(lagja.emri)}, ${format.data(`${vota.data}T12:00:00`)}.
          Gjurma në listën publike: <code>${hash.slice(0, 12)}</code>.</p>
          <ul>${vota.projektet.map((id) => `<li>${esc(emri(id))}</li>`).join('')}</ul>`;
        kutia.hidden = false;
        vizatoListen();
        const rreshti = $('vota-e-gjetur');
        if (rreshti) rreshti.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    );
  }

  /* ---------- Simulimi (Faza 3) ---------- */

  function simulo() {
    const projektet = projektetELagjes().filter((p) => p.statusi === 'i_pranuar');
    if (projektet.length < 3) {
      KI.ui.toast('Për simulim duhen së paku 3 projekte në votim.', 'paralajmerim');
      return;
    }
    const buxheti = lagja.buxheti_i_ndare;

    // Shumica voton projektet e mëdha që mbushin buxhetin; pakica voton vetëm ato që mbetën jashtë.
    const teMedhat = [];
    let mbetur = buxheti;
    projektet
      .slice()
      .sort((a, b) => b.kostoja - a.kostoja)
      .forEach((p) => {
        if (p.kostoja <= mbetur) {
          teMedhat.push(p.id);
          mbetur -= p.kostoja;
        }
      });
    const teVoglat = projektet.filter((p) => !teMedhat.includes(p.id)).map((p) => p.id);
    if (!teVoglat.length) {
      KI.ui.toast('Buxheti mjafton për të gjitha projektet, kështu që metodat nuk ndryshojnë.', 'info');
      return;
    }

    // Simulimi i ri zëvendëson të mëparshmin. Grupi është 3 herë sa votat reale, që të shihet efekti.
    const votat = KI.koleksion('votat').gjithe().filter((v) => !(v.simuluar && v.lagje_id === lagja.id));
    const reale = votat.filter((v) => v.lagje_id === lagja.id).length;
    const n = Math.max(20, reale * 3);
    const shumica = Math.round(n * 0.7);
    const kosto = (ids) => ids.reduce((s, id) => s + projektet.find((p) => p.id === id).kostoja, 0);

    for (let i = 0; i < n; i++) {
      const ids = i < shumica ? teMedhat : teVoglat;
      votat.push({
        id: `vot-sim-${Date.now().toString(36)}-${i}`,
        lagje_id: lagja.id,
        projektet: ids,
        kostoja: kosto(ids),
        hash_defteses: KI.siguria.kripe() + KI.siguria.kripe(),
        data: dataLokale(),
        simuluar: true
      });
    }
    KI.koleksion('votat').zevendeso(votat);
    KI.ui.toast(`U shtuan ${n} votues të simuluar: ${shumica} duan projektet e mëdha, ${n - shumica} ato të voglat.`, 'info');
  }

  function fshiSimulimet() {
    const votat = KI.koleksion('votat').gjithe();
    const mbeten = votat.filter((v) => !(v.simuluar && v.lagje_id === lagja.id));
    KI.koleksion('votat').zevendeso(mbeten);
    KI.ui.toast(`U fshinë ${votat.length - mbeten.length} vota të simuluara.`, 'info');
  }

  /* ---------- Shpallja e fituesve ---------- */

  function lidhShpalljen() {
    const butoni = $('rez-shpall');
    butoni.addEventListener('click', () => {
      if (!butoni.classList.contains('konfirmo')) {
        butoni.classList.add('konfirmo');
        butoni.dataset.teksti = butoni.textContent;
        butoni.textContent = 'Kliko sërish për ta konfirmuar';
        setTimeout(() => {
          butoni.classList.remove('konfirmo');
          butoni.textContent = butoni.dataset.teksti;
        }, 4000);
        return;
      }
      butoni.classList.remove('konfirmo');
      butoni.textContent = butoni.dataset.teksti;

      const metoda = $('rez-metoda').value;
      const projektet = projektetELagjes().filter((p) => p.statusi === 'i_pranuar');
      const rezultati = A()[metoda](projektet, votatELagjes(), lagja.buxheti_i_ndare);
      const emriMetodes = metoda === 'equalShares' ? 'Equal Shares' : 'Greedy';
      projektet.forEach((p) => {
        const fiton = rezultati.fituesit.includes(p.id);
        KI.makina.ndryshoStatusin('projekt', p.id, fiton ? 'fitues' : 'jo_fitues', {
          shenimi: `Shpallur me metodën ${emriMetodes}: ${rezultati.numri[p.id]} vota`
        });
      });
      KI.ui.toast(`U shpallën ${rezultati.fituesit.length} projekte fituese në ${lagja.emri} (${emriMetodes}).`, 'sukses');
    });
  }

  /* ---------- Lagja dhe nisja ---------- */

  function zgjidhLagjen(id) {
    lagja = lagjet.find((l) => l.id === id) || lagjet[0];
    $('rez-lagja').value = lagja.id;
    document.querySelectorAll('[data-emri-lagjes]').forEach((e) => (e.textContent = lagja.emri));
    history.replaceState(null, '', `?lagja=${lagja.id}`);
    vizatoRezultatet();
    vizatoListen();
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.faqja !== 'rezultatet') return;
    try {
      await KI.gati();
      await A().sigurohuVotatDemo();
      const [teDhenat, propozimet] = await Promise.all([KI.ngarkoJSON('lagjet'), KI.ngarkoJSON('propozimet')]);
      lagjet = teDhenat.lagjet.slice().sort((a, b) => a.emri.localeCompare(b.emri, 'sq'));
      kategorite = propozimet.meta.kategorite;

      const zgjedhja = $('rez-lagja');
      lagjet.forEach((l) => zgjedhja.add(new Option(l.emri, l.id)));
      zgjedhja.addEventListener('change', (e) => zgjidhLagjen(e.target.value));
      $('rez-simulo').addEventListener('click', simulo);
      $('rez-fshi-simulimet').addEventListener('click', fshiSimulimet);
      lidhVerifikimin();
      lidhShpalljen();

      const perdoruesi = KI.llogaria.aktual();
      zgjidhLagjen(new URLSearchParams(location.search).get('lagja') || (perdoruesi && perdoruesi.lagje_id) || 'qendra');

      window.addEventListener('ki:ndryshim', (e) => {
        if (['votat', 'propozimet', 'sesioni', '*'].includes(e.detail.celesi)) {
          vizatoRezultatet();
          vizatoListen();
        }
      });
    } catch (gabim) {
      console.error('[KI] Rezultatet nuk u ngarkuan:', gabim);
    }
  });
})();
