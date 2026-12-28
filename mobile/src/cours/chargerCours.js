// Rôle : lectures de « Mes cours et supports » et leur copie sur le téléphone (conception mob-ab-c-cours-et-supports, § 4 et § 6.1), sans rendu.
import { DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirsFichier, chargerDocumentsCours, chargerEspaceCours, chargerMesCours, chargerSeances, chargerSondages } from '../api/donnees';
import { chargerAnnoncesCours, chargerEnseignantsCours } from '../api/ficheCours';
import { troisProchaines } from './ficheCours';
import { ErreurApi } from '../api/client';
import { chargerProjets } from '../projets/api';
import { projetsDuCours } from '../projets/lire';
import { ecrireCache, lireCache } from '../cache';
import { derniereNouveaute, documentsDuCours, regrouperParCours, reperesDeVisite } from './donneesCours';
import { devoirsATrier, poserEcheances } from './devoirsCours';

/**
 * Le bloc « De la Bibliothèque » reste caché tant que la fiche d'un document ne lit pas la
 * Bibliothèque de Planner (Q14, Cursor) et que l'espace ne rend pas `id_document` (S6).
 */
export const BIBLIOTHEQUE_DANS_COURS = false;

const PAGES_BIBLIOTHEQUE = 4;
const EN_PARALLELE = 3;
// Le plus que le serveur accepte : la liste des projets n'a pas encore de filtre par cours (MOB-24, lot B)
const PROJETS_LUS = 100;
const CLE_LISTE = 'cours.liste';
const CLE_VUS = 'cours.vus';
export const cleCours = (idCours) => `cours.${idCours}`;

/** Échec du réseau : la copie s'affiche avec son heure */
export const horsLigne = (erreur) => erreur instanceof ErreurApi && erreur.code === 'RESEAU';

/** Mes devoirs avec fichier ; null si la lecture échoue (la dernière copie reste alors), [] si l'interrupteur est éteint */
const lireDevoirs = () => (DEVOIRS_FICHIER_ACTIFS ? chargerDevoirsFichier().catch(() => null) : Promise.resolve([]));

/** Mes cours, une carte par cours ; en cas d'échec, la dernière copie, sinon l'erreur */
export const lireListe = async (maintenant = new Date()) => {
  try {
    const [classes, devoirs] = await Promise.all([chargerMesCours(), lireDevoirs()]);
    const cours = poserEcheances(regrouperParCours(classes), devoirs, devoirs ? null : (await lireCache(CLE_LISTE))?.donnees);
    await ecrireCache(CLE_LISTE, cours, maintenant);
    await ecrireCache(CLE_VUS, reperesDeVisite((await lireCache(CLE_VUS))?.donnees, cours, maintenant), maintenant);
    return { cours, misAJour: maintenant.toISOString(), horsLigne: false };
  } catch (erreur) {
    const copie = await lireCache(CLE_LISTE);
    if (!copie) throw erreur;
    return { cours: copie.donnees, misAJour: copie.le, horsLigne: true };
  }
};

export const lireListeEnCache = async () => {
  const copie = await lireCache(CLE_LISTE);
  return copie ? { cours: copie.donnees, misAJour: copie.le, horsLigne: false } : null;
};

/** Dates de dernière visite, par cours */
export const lireVus = async () => (await lireCache(CLE_VUS))?.donnees ?? {};

export const lireEspacesEnCache = async (idCours) => (await lireCache(cleCours(idCours)))?.donnees?.espaces ?? [];

export const marquerVu = async (idCours, maintenant = new Date()) => {
  const vus = await lireVus();
  await ecrireCache(CLE_VUS, { ...vus, [idCours]: maintenant.toISOString() }, maintenant);
};

/**
 * Les espaces des classes du cours ; une classe refusée est sautée, toutes refusées : l'erreur.
 * Chaque espace garde le nom et le code du cours rendus par le serveur (lien de notification sans nom).
 */
const lireEspaces = async (cours) => {
  const lus = await Promise.allSettled(cours.classes.map((c) => chargerEspaceCours(cours.id_cours, c.id_groupe)));
  const espaces = lus.flatMap((r, i) => (r.status === 'fulfilled' && r.value ? [{ classe: { ...cours.classes[i], nom_groupe: r.value.classe?.nom_groupe || cours.classes[i].nom_groupe }, cours: { nom_cours: r.value.classe?.nom_cours ?? null, code_cours: r.value.classe?.code_cours ?? null }, sections: r.value.sections ?? [] }] : []));
  if (!espaces.length && lus.length) throw lus[0].reason;
  return espaces;
};

/** Sondages ouverts des classes, réunis ; interrupteur éteint ou échec : aucun (le cours s'affiche quand même) */
export const lireSondages = async (cours) => {
  const lus = await Promise.all(cours.classes.map((c) => chargerSondages(cours.id_cours, c.id_groupe).catch(() => null)));
  return lus.flatMap((d) => (d?.actif ? d.sondages : []));
};

/** Documents de la Bibliothèque du module, quelques pages ; Bibliothèque fermée (503) ou en échec : aucun */
const lireDocuments = async (idCours) => {
  if (!BIBLIOTHEQUE_DANS_COURS) return [];
  const documents = [];
  try {
    for (let page = 1; page <= PAGES_BIBLIOTHEQUE; page += 1) {
      const reponse = await chargerDocumentsCours(idCours, page);
      documents.push(...(reponse?.data ?? []));
      if (!reponse?.pagination?.hasNext) break;
    }
  } catch {
    // La Bibliothèque fermée par l'école cache le bloc, sans message
  }
  return documents;
};

/**
 * Un cours : espaces de ses classes et documents de la Bibliothèque, copiés sur le téléphone
 * (titres, poids, dates ; jamais les questions ni les sondages). Échec : la dernière copie.
 */
const lireFicheCours = async (cours, maintenant) => {
  const jusqua = new Date(maintenant.getTime() + 60 * 864e5);
  const [enseignants, annonces, emploi, projets, devoirs] = await Promise.all([
    chargerEnseignantsCours(cours.id_cours).catch(() => []),
    chargerAnnoncesCours(cours.id_cours).catch(() => ({ annonces: [] })),
    chargerSeances(maintenant, jusqua).catch(() => ({ seances: [] })),
    chargerProjets(1, PROJETS_LUS).catch(() => ({ projets: [] })),
    lireDevoirs(),
  ]);
  return {
    enseignants: enseignants ?? [],
    annonces: annonces?.annonces ?? [],
    seances: troisProchaines(emploi?.seances, cours.id_cours, cours.code_cours, maintenant),
    projets: projetsDuCours(projets?.projets, cours.id_cours),
    devoirs: devoirs ? devoirsATrier(devoirs, cours.id_cours) : ((await lireCache(cleCours(cours.id_cours)))?.donnees?.devoirs ?? []),
  };
};

const copieCours = (donnees, le, horsLigne) => ({
  espaces: donnees.espaces,
  documents: donnees.documents,
  enseignants: donnees.enseignants ?? [],
  annonces: donnees.annonces ?? [],
  seances: donnees.seances ?? [],
  projets: donnees.projets ?? [],
  devoirs: donnees.devoirs ?? [],
  misAJour: le,
  horsLigne,
});

export const lireCours = async (cours, maintenant = new Date()) => {
  try {
    const [espaces, documentsBruts, fiche] = await Promise.all([lireEspaces(cours), lireDocuments(cours.id_cours), lireFicheCours(cours, maintenant)]);
    const documents = documentsDuCours(documentsBruts, espaces);
    const paquet = { espaces, documents, nouveaute: derniereNouveaute({ espaces, documents }), ...fiche };
    await ecrireCache(cleCours(cours.id_cours), paquet, maintenant);
    return copieCours(paquet, maintenant.toISOString(), false);
  } catch (erreur) {
    const copie = await lireCache(cleCours(cours.id_cours));
    if (!copie) throw erreur;
    return copieCours(copie.donnees, copie.le, true);
  }
};

export const lireCoursEnCache = async (idCours) => {
  const copie = await lireCache(cleCours(idCours));
  return copie ? copieCours(copie.donnees, copie.le, false) : null;
};

/**
 * Pour les pastilles « Nouveau » de la liste : relit en arrière-plan l'espace et les sondages de
 * chaque cours, trois à la fois, et garde la date la plus récente (la copie sert aussi hors ligne).
 * Rend { idCours: nouveauté ISO }. Un cours en échec garde sa dernière valeur. `surEspaces(idCours, espaces)`
 * est appelé dès qu'un cours est lu, pour compter ses nouveaux supports.
 */
export const lireNouveautes = async (cours, maintenant = new Date(), surEspaces) => {
  const resultat = {};
  const file = [...(cours ?? [])];
  const suivant = async () => {
    for (let c = file.shift(); c; c = file.shift()) {
      const copie = (await lireCache(cleCours(c.id_cours)))?.donnees;
      try {
        const [espaces, sondages] = await Promise.all([lireEspaces(c), lireSondages(c)]);
        const documents = copie?.documents ?? [];
        const nouveaute = derniereNouveaute({ espaces, documents, sondages });
        // Relue ici : la page du cours a pu écrire la sienne pendant l'attente, avec les enseignants et les projets
        const recente = (await lireCache(cleCours(c.id_cours)))?.donnees;
        await ecrireCache(cleCours(c.id_cours), { ...recente, espaces, documents, nouveaute }, maintenant);
        resultat[c.id_cours] = nouveaute;
        surEspaces?.(c.id_cours, espaces);
      } catch {
        resultat[c.id_cours] = copie?.nouveaute ?? null;
        if (copie?.espaces) surEspaces?.(c.id_cours, copie.espaces);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(EN_PARALLELE, file.length) }, suivant));
  return resultat;
};
