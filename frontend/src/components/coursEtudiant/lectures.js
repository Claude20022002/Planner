/**
 * Lectures du cours de l'étudiant (COU-16, lot 3), sans rendu. Une partie qui échoue n'empêche pas les autres :
 * elle garde ce qui était affiché, et `partiel` le dit. Une partie fermée par l'école est absente, sans message.
 */
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../shared/fonctions.js';
import { devoirsDuCours, lireDevoir, projetsDuCours, regrouperParCours } from './donneesCours.js';

// Le plus que le serveur accepte : la liste des projets n'a pas de filtre par cours
const PROJETS_LUS = 100;
const EN_PARALLELE = 3;
const ETEINTS = { actif: false, devoirs: [], echec: false };

const estFermee = (erreur) => [403, 404, 503].includes(erreur?.status);

/** Mes devoirs de tous les cours : `{ actif, devoirs, echec }`, sans jamais rejeter. En échec, `devoirs` vaut null. */
export const lireMesDevoirs = async (api) => {
  if (!DEVOIRS_FICHIER_ACTIFS) return ETEINTS;
  try {
    return { actif: true, devoirs: ((await api.devoirs())?.data ?? []).map(lireDevoir), echec: false };
  } catch (erreur) {
    return estFermee(erreur) ? ETEINTS : { actif: true, devoirs: null, echec: true };
  }
};

/** « Mes cours » : `{ cours, aFaire }` ; rejette si les cours ne se lisent pas. */
export const lireListe = async (api) => {
  const [classes, aFaire] = await Promise.all([api.mesCours(), lireMesDevoirs(api)]);
  return { cours: regrouperParCours(classes), aFaire };
};

/** Les espaces des classes du cours : `{ espaces, partiel }`. Une classe fermée est sautée ; aucune lisible : l'erreur. */
const lireEspaces = async (api, cours) => {
  const lus = await Promise.allSettled(cours.classes.map((c) => api.espace(cours.id_cours, c.id_groupe)));
  const espaces = lus.flatMap(({ status, value }, i) => (status === 'fulfilled' && value ? [{ classe: { ...value.classe, mes_classes: cours.classes[i].mes_classes }, sections: value.sections ?? [] }] : []));
  const refus = lus.filter((r) => r.status === 'rejected').map((r) => r.reason);
  if (!espaces.length && refus.length) throw refus.find((e) => !estFermee(e)) ?? refus[0];
  return { espaces, partiel: refus.some((e) => !estFermee(e)) };
};

/** Tout ce que montrent les deux onglets d'un cours, sondages à part. `avant` : la lecture précédente, gardée là où celle-ci échoue. */
export const lireCours = async (api, cours, avant = null) => {
  let partiel = false;
  const partie = (cle, promesse) => promesse.catch((erreur) => {
    if (estFermee(erreur)) return [];
    partiel = true;
    return avant?.[cle] ?? [];
  });
  const [lus, enseignants, annonces, projets, mesDevoirs] = await Promise.all([
    lireEspaces(api, cours),
    partie('enseignants', api.enseignants(cours.id_cours).then((e) => e ?? [])),
    partie('annonces', api.annonces(cours.id_cours).then((a) => a?.annonces ?? [])),
    partie('projets', api.projets(PROJETS_LUS).then((p) => projetsDuCours(p?.projets, cours.id_cours))),
    lireMesDevoirs(api),
  ]);
  const devoirs = mesDevoirs.echec ? avant?.devoirs ?? [] : devoirsDuCours(mesDevoirs.devoirs, cours.id_cours);
  return { espaces: lus.espaces, enseignants, annonces, projets, devoirs, partiel: partiel || lus.partiel || mesDevoirs.echec };
};

/** Sondages ouverts des classes du cours ; éteints ou illisibles : aucun, le cours s'affiche quand même. */
export const lireSondages = async (api, cours) => {
  const lus = await Promise.all(cours.classes.map((c) => api.sondages(cours.id_cours, c.id_groupe).catch(() => null)));
  return lus.flatMap((s) => (s?.actif ? s.sondages : []));
};

/** Questionnaires ouverts du cours (QJE-14c) ; éteints ou illisibles : aucun, le cours s'affiche quand même. */
export const lireQuestionnaires = async (api, cours) => (await api.questionnaires(cours.id_cours).catch(() => null))?.questionnaires ?? [];

/** Relit en arrière-plan les supports de chaque cours, trois cours à la fois ; `surCours(idCours, espaces)` à chaque réponse. Un échec est sauté. */
export const parcourirEspaces = async (api, cours, surCours) => {
  const file = [...cours];
  const suivre = async () => {
    for (let c = file.shift(); c; c = file.shift()) {
      const lus = await lireEspaces(api, c).catch(() => null);
      if (lus) surCours(c.id_cours, lus.espaces);
    }
  };
  await Promise.all(Array.from({ length: EN_PARALLELE }, suivre));
};
