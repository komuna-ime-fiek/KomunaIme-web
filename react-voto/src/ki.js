/**
 * ki.js — Ura mes versionit React dhe të dhënave të Komuna Ime
 * Përgjegjës: Anëtari 2 (Lead)
 *
 * Faqja kryesore i ruan të dhënat në localStorage me prefiksin "ki_".
 * Kur versioni React hapet nga i njëjti server (Live Server), lexon dhe shkruan
 * të njëjtat çelësa: votat e dhëna këtu dalin te rezultatet.html, dhe anasjelltas.
 * Kur hapet vetëm (npm run dev), përdor src/data/projects.json.
 */
import projectsJson from './data/projects.json';
import lagjetJson from './data/lagjet.json';

const PREFIX = 'ki_';

export const CATEGORIES = projectsJson.kategorite;

function read(key, fallback) {
  try {
    const text = localStorage.getItem(PREFIX + key);
    return text === null ? fallback : JSON.parse(text);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value));
}

/** A po i lexojmë propozimet nga faqja kryesore (true) apo nga projects.json (false)? */
export function isShared() {
  const stored = read('propozimet', null);
  return Array.isArray(stored) && stored.length > 0;
}

/** Fushat shqip të projektit kryesor → emra anglisht për komponentët React. */
const toProject = (p) => ({
  id: p.id,
  neighborhoodId: p.lagje_id,
  title: p.titulli,
  description: p.pershkrimi,
  category: p.kategoria,
  categoryLabel: CATEGORIES[p.kategoria] || p.kategoria,
  cost: p.kostoja
});

export function loadNeighborhoods() {
  return lagjetJson.map((l) => ({ id: l.id, name: l.emri, population: l.popullsia, budget: l.buxheti_i_ndare }));
}

/** Projektet në votim (statusi "i_pranuar") të një lagjeje. */
export function loadProjects(neighborhoodId) {
  const source = isShared() ? read('propozimet', []) : projectsJson.propozimet;
  return source.filter((p) => p.lagje_id === neighborhoodId && p.statusi === 'i_pranuar').map(toProject);
}

export function countVoters(neighborhoodId) {
  return read('votat', []).filter((v) => v.lagje_id === neighborhoodId).length;
}

export function hasVoted(identityHash) {
  return read('identitetet_votimit', []).some((i) => i.hash_identiteti === identityHash);
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const randomId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Ruan votën me të njëjtat rregulla si voto.js:
 * identiteti vetëm si hash, vota pa emër dhe pa orë, në pozitë të rastësishme.
 */
export function saveVote({ neighborhoodId, projectIds, total, identityHash, receiptHash }) {
  const date = today();
  const identities = read('identitetet_votimit', []);
  identities.push({ id: randomId('ide'), krijuar: date, hash_identiteti: identityHash, lagje_id: neighborhoodId, ka_votuar: true });
  write('identitetet_votimit', identities);

  const votes = read('votat', []);
  const position = crypto.getRandomValues(new Uint32Array(1))[0] % (votes.length + 1);
  votes.splice(position, 0, {
    id: randomId('vot'),
    lagje_id: neighborhoodId,
    projektet: projectIds,
    kostoja: total,
    hash_defteses: receiptHash,
    data: date
  });
  write('votat', votes);
}

/** Thërret callback-un kur faqja kryesore ndryshon votat ose propozimet në një tab tjetër. */
export function onExternalChange(callback) {
  const handler = (e) => {
    if (e.key && e.key.startsWith(PREFIX)) callback(e.key.slice(PREFIX.length));
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}
