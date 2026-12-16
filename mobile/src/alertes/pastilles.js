// Rôle : nombres de notifications non lues par module (tuiles, onglet Planning, cloche) ; « 9+ » à l'œil, nombre entier lu.
import { apparenceDe } from './apparence';
import { textesAlertes } from './liste';

/** Au-delà, la pastille petite écrit « 9+ ». La cloche, elle, reste à « 99+ ». */
const PLAFOND_PASTILLE = 9;

/** Un envoi de la route qui marque un module. Au-delà, l'application renvoie le reste. */
export const TAILLE_LOT = 100;

const PAR_TUILE = { cours: 'cours', examens: 'evaluations', absences: 'presences', documents: 'documents' };
const PAR_ONGLET = { semaine: 'planning' };

/**
 * Écran ouvert → module dont les alertes se marquent. Le premier préfixe l'emporte.
 * `/annonces` (la liste) n'est pas `/annonce` (une annonce). `/etudes/resultats` n'est pas `/resultats`.
 */
const RACINES = [
  ['/cours', 'cours'],
  ['/etudes/examens', 'evaluations'],
  ['/etudes/absences', 'presences'],
  ['/documents', 'documents'],
  ['/demandes', 'documents'],
  ['/semaine', 'planning'],
  ['/partie', 'activites'],
  ['/resultats', 'activites'],
  ['/jeux', 'activites'],
  ['/quiz', 'activites'],
  ['/annonce', 'annonces'],
];

const sous = (chemin, racine) => chemin === racine || chemin.startsWith(`${racine}/`);

/** Module de la tuile, ou null (Planning, Annonces et Activités n'ont pas de pastille de tuile). */
export const moduleDeTuile = (cle) => PAR_TUILE[cle] ?? null;

/** Module de l'onglet, ou null. Seul Planning porte une pastille. */
export const moduleDOnglet = (nom) => PAR_ONGLET[nom] ?? null;

/** Chiffre montré : rien à 0, le chiffre jusqu'à 9, « 9+ » au-delà. */
export const textePastille = (nombre) => {
  const n = Number(nombre) || 0;
  if (n < 1) return '';
  return n > PLAFOND_PASTILLE ? '9+' : String(n);
};

/** Phrase lue : le nombre entier, accordé. Rien à zéro, jamais « 9+ ». */
export const suiteNonLues = (langue, nombre) => {
  const n = Number(nombre) || 0;
  if (n < 1) return '';
  const tx = textesAlertes(langue);
  return `${n} ${n > 1 ? tx.nonLues : tx.nonLue}`;
};

/** Libellé du bouton : le texte d'aujourd'hui, puis le nombre entier s'il y en a un. */
export const libelleAvecNonLues = (langue, libelle, nombre) => {
  const suite = suiteNonLues(langue, nombre);
  return suite ? `${libelle}, ${suite}` : libelle;
};

/** Nombres par module. Une alerte sans module n'entre dans aucun : elle reste dans la cloche. */
export const nombresParModule = (alertes) => {
  const nombres = {};
  for (const alerte of Array.isArray(alertes) ? alertes : []) {
    if (!alerte || alerte.lue) continue;
    const module = apparenceDe(alerte).module;
    if (!module) continue;
    nombres[module] = (nombres[module] ?? 0) + 1;
  }
  return nombres;
};

/** Total de la cloche et de l'icône, alerte sans module comprise. */
export const totalNonLues = (alertes) => (Array.isArray(alertes) ? alertes : []).filter((a) => a && !a.lue).length;

/** Chemin d'écran (groupe d'onglets et requête retirés) → module, ou null. */
export const moduleDuChemin = (chemin) => {
  const nu = String(chemin ?? '').split('?')[0].replace(/\/\([^/]+\)/g, '').replace(/\/+$/, '') || '/';
  return RACINES.find(([racine]) => sous(nu, racine))?.[1] ?? null;
};

const idDe = (alerte) => {
  const id = Number(alerte?.id_notification);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** Identifiants non lus d'un seul module, entiers, sans doublon. */
export const identifiantsDuModule = (alertes, module) => {
  const ids = [];
  const vus = new Set();
  for (const alerte of Array.isArray(alertes) ? alertes : []) {
    if (!alerte || alerte.lue || apparenceDe(alerte).module !== module) continue;
    const id = idDe(alerte);
    if (id == null || vus.has(id)) continue;
    vus.add(id);
    ids.push(id);
  }
  return ids;
};

/** Découpe en lots de 100, l'ordre conservé. */
export const lotsIdentifiants = (ids) => {
  const lots = [];
  for (let i = 0; i < ids.length; i += TAILLE_LOT) lots.push(ids.slice(i, i + TAILLE_LOT));
  return lots;
};
