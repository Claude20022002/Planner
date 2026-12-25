/**
 * Verdicts du tableau du jour (EDT-09 P1, pas 3), purs. La séance choisie est posée sur chaque case cible : toute
 * la vue dans Salles (créneau et salle de la ligne), ailleurs les seules lignes de la séance (question 3) ; les
 * autres cases disent « Pas sur cette ligne », sans calcul. Les rangées passent de celle du pointeur vers
 * l'extérieur, la case atteinte d'abord, par tranches de 50 ms de l'évaluateur unique, et chaque tranche est
 * publiée (question 7) : rapide, tout paraît d'un coup ; lent, le tableau se remplit par rangées.
 */
import { evaluerGrille, evaluerPose } from '../../../../../shared/planning/verdict/index.js';
import { cederAuNavigateur, creneauDeLaPose, estLaCaseDeLaSeance } from '../verdictsGrille.js';
import { cleDeCase } from './modeleTableau.js';
import { CLE_SANS_SALLE, regleDe } from './regroupements.js';

/** Verdicts dont la bulle dit quelque chose de plus que la teinte et le mot de la case. */
export const AVEC_BULLE = ['possible_mais', 'impossible', 'horsLigne'];

/** Texte de la bulle et de la pastille : le mot du verdict, puis sa raison courte s'il en a une (« Impossible · … »). */
export const texteDuVerdict = (verdict, mots, raisonCourte = () => '') => {
  if (!verdict) return null;
  const raison = raisonCourte(verdict);
  return [mots.verdict[verdict.verdict], raison].filter(Boolean).join(' · ') || null;
};

/** Lignes où la séance peut aller : toutes dans Salles, sinon celles qu'elle occupe. */
export const lignesCibles = (modele, seance) => (modele.regroupement === 'salles'
  ? new Set(modele.lignes.map((l) => l.cle))
  : new Set(regleDe(modele.regroupement).placement(seance, modele.contexte).lignes));

/** Clés des lignes, de `depuis` vers l'extérieur : depuis, au-dessus, au-dessous, puis de plus en plus loin. */
export const ordreDesLignes = (cles, depuis) => {
  if (!cles.length) return [];
  const i = Math.max(0, cles.indexOf(depuis));
  const ordre = [cles[i]];
  for (let d = 1; ordre.length < cles.length; d += 1) {
    if (i - d >= 0) ordre.push(cles[i - d]);
    if (i + d < cles.length) ordre.push(cles[i + d]);
  }
  return ordre;
};

/** La séance telle qu'elle serait posée, sans les marques du tableau. */
const seancePosee = (seance) => {
  const pose = { ...seance };
  delete pose.horsPortee;
  return pose;
};

/**
 * Poses à évaluer, dans l'ordre, et verdicts connus sans calcul (« actuel », « horsLigne »).
 * @param {object} jeu le jeu de la semaine
 * @param {object} modele le modèle du tableau (`modeleTableau`)
 * @param {object} seance la séance choisie
 * @param {string|null} premiere clé de la case atteinte
 * @returns {{ poses: {cle, cleLigne, pose}[], fixes: {cle, cleLigne, resultat}[] }}
 */
export const posesDuTableau = (jeu, modele, seance, premiere = null) => {
  const cibles = lignesCibles(modele, seance);
  const base = seancePosee(seance);
  const creneaux = new Map(modele.colonnes.map((col) => [col.cle,
    creneauDeLaPose(jeu, seance, { jour: modele.jour, ligne: col.cle, id_creneau: col.id_creneaux[0] })]));
  const parCle = new Map(modele.lignes.map((l) => [l.cle, l]));
  const actuelle = [...modele.cases.values()].find((c) => estLaCaseDeLaSeance(seance, c));
  const depuis = modele.cases.get(premiere)?.cleLigne ?? actuelle?.cleLigne ?? null;
  const poses = [];
  const fixes = [];
  for (const cleLigne of ordreDesLignes(modele.lignes.map((l) => l.cle), depuis)) {
    const ligne = parCle.get(cleLigne);
    const cases = modele.colonnes.map((col) => modele.cases.get(cleDeCase(cleLigne, modele.date, col.cle)));
    const i = cases.findIndex((c) => c.cle === premiere);
    for (const laCase of i > 0 ? [cases[i], ...cases.slice(0, i), ...cases.slice(i + 1)] : cases) {
      const cle = laCase.cle;
      if (estLaCaseDeLaSeance(seance, laCase)) fixes.push({ cle, cleLigne, resultat: { verdict: 'actuel', violations: [] } });
      else if (!cibles.has(cleLigne)) fixes.push({ cle, cleLigne, resultat: { verdict: 'horsLigne', violations: [] } });
      else {
        const id_salle = modele.regroupement === 'salles' ? (cleLigne === CLE_SANS_SALLE ? null : ligne.id) : base.id_salle;
        poses.push({ cle, cleLigne, pose: { ...base, date_seance: laCase.date, id_creneau: creneaux.get(laCase.bande), id_salle } });
      }
    }
  }
  return { poses, fixes };
};

/**
 * La pose d'une séance vers une case, telle que `onDeposer` la donne à la piste S : date et créneau de la case (celui du
 * régime du groupe), et dans Salles la salle de la ligne (`null` sur la ligne « Sans salle »). Null hors du modèle.
 */
export const poseVers = (jeu, modele, seance, cle) => {
  const laCase = modele.cases.get(cle);
  if (!laCase) return null;
  const pose = {
    date_seance: laCase.date,
    id_creneau: creneauDeLaPose(jeu, seance, { jour: modele.jour, ligne: laCase.bande, id_creneau: laCase.id_creneaux[0] }),
  };
  if (modele.regroupement === 'salles') {
    pose.id_salle = laCase.cleLigne === CLE_SANS_SALLE ? null : modele.lignes.find((l) => l.cle === laCase.cleLigne)?.id ?? null;
  }
  return pose;
};

/**
 * Range des verdicts arrivés dans la table par ligne : seules les lignes touchées changent d'objet, les autres
 * gardent le leur (leurs rangées mémorisées ne se rendent pas à nouveau).
 */
export const fusionnerVerdicts = (parLigne, arrivees) => {
  const suivant = new Map(parLigne);
  const copiees = new Set();
  for (const { cle, cleLigne, resultat } of arrivees) {
    if (!copiees.has(cleLigne)) {
      suivant.set(cleLigne, new Map(parLigne.get(cleLigne)));
      copiees.add(cleLigne);
    }
    suivant.get(cleLigne).set(cle, resultat);
  }
  return suivant;
};

/**
 * @param {object} index jeu indexé (`indexerJeu`)
 * @param {object} jeu le jeu de la semaine
 * @param {object} modele le modèle du tableau
 * @param {object} seance la séance choisie
 * @param {object} options premiere, signal, surTranche(arrivees), ceder, budgetMs, evaluer (remplaçable dans les tests)
 * @returns {Promise<Map<string, {verdict, violations}> | null>} tous les verdicts par clé de case ; null si annulé
 */
export const calculerVerdictsTableau = async (index, jeu, modele, seance, options = {}) => {
  const { premiere = null, signal = null, surTranche = () => {}, ceder = cederAuNavigateur, budgetMs, evaluer = evaluerPose } = options;
  const { poses, fixes } = posesDuTableau(jeu, modele, seance, premiere);
  const recus = [];
  let publies = 0;
  const publier = () => {
    const arrivees = poses.slice(publies, recus.length).map((p, i) => ({ cle: p.cle, cleLigne: p.cleLigne, resultat: recus[publies + i] }));
    publies = recus.length;
    if (arrivees.length) surTranche(arrivees);
  };
  if (fixes.length) surTranche(fixes);
  const sortie = await evaluerGrille(index, poses.map((p) => p.pose), {
    budgetMs,
    signal,
    evaluerPose: (i, pose) => {
      const resultat = evaluer(i, pose);
      recus.push(resultat);
      return resultat;
    },
    ceder: async () => {
      if (!signal?.aborted) publier();
      await ceder();
    },
  });
  if (!sortie) return null;
  publier();
  return new Map([...fixes.map((f) => [f.cle, f.resultat]), ...poses.map((p, i) => [p.cle, sortie.resultats[i]])]);
};
