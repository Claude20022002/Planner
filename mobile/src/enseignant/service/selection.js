// Rôle : choisir plusieurs créneaux à déclarer (MOB-23) : cocher un jour, une heure, la journée, recopier les heures d'un jour, savoir ce qui est déjà déclaré. Sans écran.
import { A_CREER, comparerDeclaration } from '../../../../shared/disponibilites.js';

/** `jours` cochés, `heures` cochées (identifiants de créneaux), `manques` : { jour: créneaux du modèle qu'il n'a pas } */
export const SELECTION_VIDE = { jours: [], heures: [], manques: {} };

const idsDe = (groupe) => groupe.liste.map((c) => c.id_creneau);
const sansJour = (manques, jour) => Object.fromEntries(Object.entries(manques).filter(([cle]) => cle !== jour));
const memeHeure = (a, b) => ['heure_debut', 'heure_fin'].every((cle) => String(a[cle]).slice(0, 5) === String(b[cle]).slice(0, 5));

/**
 * Les créneaux déjà déclarés pour cette période et cet état : { id_creneau: déclaration existante }.
 * Dates absentes ou inversées : rien n'est comparable.
 */
export const dejaDeclares = (grille, declarations, form) => {
  if (!form.date_debut || !form.date_fin || form.date_fin < form.date_debut) return {};
  const pris = {};
  for (const id of grille.flatMap(idsDe)) {
    const { resultat, existante } = comparerDeclaration(form, declarations.filter((d) => (d.id_creneau ?? d.creneau?.id_creneau) === id));
    if (resultat !== A_CREER) pris[id] = existante;
  }
  return pris;
};

/** Décocher un jour oublie ses heures. */
export const basculerJour = (selection, groupe) => {
  const { jour } = groupe;
  if (!selection.jours.includes(jour)) return { ...selection, jours: [...selection.jours, jour] };
  const siennes = idsDe(groupe);
  return { jours: selection.jours.filter((j) => j !== jour), heures: selection.heures.filter((id) => !siennes.includes(id)), manques: sansJour(selection.manques, jour) };
};

export const basculerHeure = (selection, jour, id) => ({
  ...selection,
  heures: selection.heures.includes(id) ? selection.heures.filter((h) => h !== id) : [...selection.heures, id],
  manques: sansJour(selection.manques, jour),
});

const libres = (groupe, pris) => idsDe(groupe).filter((id) => !pris[id]);

/** « Toute la journée » : true, false, 'mixed' ; null quand tout est déjà déclaré. */
export const etatJournee = (selection, groupe, pris) => {
  const siens = libres(groupe, pris);
  if (!siens.length) return null;
  const coches = siens.filter((id) => selection.heures.includes(id)).length;
  if (coches === siens.length) return true;
  return coches ? 'mixed' : false;
};

/** Coche toutes les heures libres du jour, ou les décoche si elles le sont déjà. */
export const basculerJournee = (selection, groupe, pris) => {
  const siennes = idsDe(groupe);
  const autres = selection.heures.filter((id) => !siennes.includes(id));
  return {
    ...selection,
    heures: etatJournee(selection, groupe, pris) === true ? autres : [...autres, ...libres(groupe, pris)],
    manques: sansJour(selection.manques, groupe.jour),
  };
};

/** Les jours cochés, dans l'ordre de la semaine */
export const joursChoisis = (selection, grille) => grille.filter((g) => selection.jours.includes(g.jour));

/** Le jour à recopier : le premier de la semaine qui a des heures ; null s'il n'y a pas deux jours cochés. */
export const jourModele = (selection, grille) => {
  const choisis = joursChoisis(selection, grille);
  return choisis.length < 2 ? null : choisis.find((g) => idsDe(g).some((id) => selection.heures.includes(id))) ?? null;
};

/** « Mêmes heures » : seules les heures identiques, début et fin, sont cochées ; celles qui n'existent pas ce jour-là vont dans `manques`. */
export const recopierHeures = (selection, grille, pris) => {
  const modele = jourModele(selection, grille);
  if (!modele) return selection;
  const voulues = modele.liste.filter((c) => selection.heures.includes(c.id_creneau));
  const heures = voulues.map((c) => c.id_creneau);
  const manques = {};
  for (const groupe of joursChoisis(selection, grille).filter((g) => g !== modele)) {
    const absentes = voulues.filter((v) => !groupe.liste.some((c) => memeHeure(c, v)));
    if (absentes.length) manques[groupe.jour] = absentes;
    heures.push(...groupe.liste.filter((c) => !pris[c.id_creneau] && voulues.some((v) => memeHeure(c, v))).map((c) => c.id_creneau));
  }
  return { ...selection, heures, manques };
};

/** La période ou l'état a changé : une heure devenue « déjà déclarée » se décoche. */
export const retirerPris = (selection, pris) => ({ ...selection, heures: selection.heures.filter((id) => !pris[id]) });
