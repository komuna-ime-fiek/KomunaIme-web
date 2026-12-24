// Kopjon propozimet dhe lagjet nga projekti kryesor (../data) te src/data,
// që versioni React të ketë të njëjtat të dhëna. Thirret me: npm run te-dhenat
import { readFileSync, writeFileSync } from 'node:fs';

const lexo = (rruga) => JSON.parse(readFileSync(new URL(rruga, import.meta.url), 'utf8'));
const propozimet = lexo('../../data/propozimet.json');
const lagjet = lexo('../../data/lagjet.json');

const projects = {
  kategorite: propozimet.meta.kategorite,
  propozimet: propozimet.propozimet.map(({ id, lagje_id, titulli, pershkrimi, kategoria, kostoja, statusi }) => ({
    id,
    lagje_id,
    titulli,
    pershkrimi,
    kategoria,
    kostoja,
    statusi
  }))
};
const lagjetEShkurtra = lagjet.lagjet.map(({ id, emri, popullsia, buxheti_i_ndare }) => ({
  id,
  emri,
  popullsia,
  buxheti_i_ndare
}));

writeFileSync(new URL('../src/data/projects.json', import.meta.url), `${JSON.stringify(projects, null, 2)}\n`);
writeFileSync(new URL('../src/data/lagjet.json', import.meta.url), `${JSON.stringify(lagjetEShkurtra, null, 2)}\n`);
console.log(`U kopjuan ${projects.propozimet.length} propozime dhe ${lagjetEShkurtra.length} lagje.`);
