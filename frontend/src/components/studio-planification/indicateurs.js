/**
 * Quatre indicateurs du studio (EDT-09 E3b, avenant § 4.4), calcul pur sur le jeu, le lot et `GET /indicateurs`.
 * Premier indicateur : heures placées (chef, 24 déc. 00 h 06), point d'entrée `seancesPlacees`.
 * En E3, « Changements non publiés » compte les cartes du lot seulement.
 */
import { evaluerPose, indexerJeu } from '../../../../shared/planning/verdict/index.js';
import { duree } from '../../../../shared/planning/verdict/jeu.js';
import { appliquerAuJeu } from './lotStudio.js';

const jeuDuLot = (jeu, lot) => appliquerAuJeu(jeu, lot ?? { cartes: [] });

const heuresDe = (seances) => seances.reduce((n, s) => n + (s.heure_debut && s.heure_fin ? duree(s) : 0), 0) / 60;

/**
 * Point d'entrée unique du premier indicateur. Heures placées : durée des séances du jeu plus le lot
 * sans bloquant. `heures_prevues` vient de `GET /indicateurs` (`suiviModules`).
 */
export const seancesPlacees = (jeu, lot, indicateurs, evaluer = evaluerPose) => {
  const jeuLot = jeuDuLot(jeu, lot);
  const index = indexerJeu(jeuLot);
  const sansBloquant = jeuLot.seances.filter((s) => evaluer(index, s).verdict !== 'impossible');
  return {
    pret: true,
    heures_placees: heuresDe(sansBloquant),
    heures_prevues: indicateurs?.heures_prevues ?? null,
  };
};

/** Vue salle : les heures prévues n'ont pas d'objet (`heures_prevues` vaut `null`). */
export const placeesSansObjet = (vue) => vue === 'salle';

/** Séances du jeu plus lot avec au moins un bloquant. */
export const conflits = (jeu, lot, evaluer = evaluerPose) => {
  const jeuLot = jeuDuLot(jeu, lot);
  const index = indexerJeu(jeuLot);
  return jeuLot.seances.filter((s) => evaluer(index, s).verdict === 'impossible').length;
};

/** Enseignants sous leur plafond de semaine et de jour (« 31 sur 32 »). */
export const enseignantsDansLeurCharge = (jeu, lot, indicateurs) => {
  const jeuLot = jeuDuLot(jeu, lot);
  const plafonds = new Map((indicateurs?.plafonds ?? []).map((p) => [p.id_user_enseignant, p]));
  const ids = [...new Set(jeuLot.seances.map((s) => s.id_user_enseignant).filter(Boolean))];
  let dans = 0;
  for (const id of ids) {
    const siennes = jeuLot.seances.filter((s) => s.id_user_enseignant === id);
    const plafond = plafonds.get(id);
    const semaine = plafond?.heures_semaine ?? jeuLot.enseignants?.find((e) => e.id_user === id)?.plafond
      ?? jeuLot.maxHeures?.enseignant ?? Infinity;
    const jourMax = plafond?.heures_jour ?? jeuLot.maxHeures?.enseignant ?? Infinity;
    const parJour = new Map();
    for (const s of siennes) parJour.set(s.date_seance, (parJour.get(s.date_seance) ?? 0) + (s.heure_debut && s.heure_fin ? duree(s) / 60 : 0));
    const jourOk = [...parJour.values()].every((h) => h <= jourMax);
    if (heuresDe(siennes) <= semaine && jourOk) dans += 1;
  }
  return { dans, total: ids.length };
};

/** Cartes du lot seulement (l'écart au publié vient en E6). */
export const changementsNonPublies = (_jeu, lot) => lot?.cartes?.length ?? 0;

export const calculerIndicateurs = (jeu, lot, indicateurs, evaluer) => ({
  seancesPlacees: seancesPlacees(jeu, lot, indicateurs, evaluer),
  conflits: conflits(jeu, lot, evaluer),
  charge: enseignantsDansLeurCharge(jeu, lot, indicateurs),
  changements: changementsNonPublies(jeu, lot),
});
