import { byStart, toBoardSession, toLocalISODate } from '../../../shared/session.js';
import { apiPlanner } from '../config';
import { ErreurApi, entetesAuthentifies, planner } from './client';
import { cheminDepots, cheminDocuments } from '../bibliotheque/lire';
import { cheminLiens } from '../bibliotheque/liensEcole';
import { lireFichierLocal } from '../justificatifs/lecture';

/**
 * Données de l'application : emploi du temps, alertes, avis de stage et idées de projet (Planner),
 * documents de la Bibliothèque sur Planner. Les séances passent par la même normalisation que
 * le web (shared/session.js).
 */

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

/**
 * Rôle du compte connecté, dans cette session. La disposition des onglets le pose pendant son rendu,
 * donc avant les effets de lecture des écrans : chaque lecture part sur la route de son rôle.
 */
let roleCourant = 'etudiant';

export const poserRoleDuCompte = (role) => {
  roleCourant = role === 'enseignant' ? 'enseignant' : 'etudiant';
};

export const roleDuCompte = () => roleCourant;

/** Séance API → ligne de panneau, avec le type CM/TD/TP et le distanciel */
export const versSeance = (a) => {
  const seance = toBoardSession(a);
  const composante = a.enseignement?.composante;
  return {
    ...seance,
    courseType: composante?.type || seance.courseType,
    distanciel: composante?.modalite === 'distanciel',
    mention: composante?.mention || null,
    // MOB-02 : le serveur décide du droit d'appel de l'enseignant, l'application le lit tel quel
    peutAppeler: a.peut_appeler === true,
  };
};

/**
 * Séances du compte connecté entre deux dates (annulées comprises). `/moi` reste réservé aux
 * étudiants côté serveur : l'enseignant a sa propre route, de la même forme, avec `peut_appeler`.
 */
export const chargerSeances = async (du, au, role = roleCourant) => {
  const chemin = role === 'enseignant' ? '/emplois-du-temps/enseignant/moi' : '/emplois-du-temps/moi';
  const reponse = await planner(`${chemin}?du=${toLocalISODate(du)}&au=${toLocalISODate(au)}`);
  return {
    groupes: reponse.groupes,
    seances: (reponse.seances || []).map(versSeance).sort(byStart),
    // Agenda : vacances, jours fériés… et examens publiés de l'étudiant
    evenements: reponse.evenements || [],
    examens: reponse.examens || [],
  };
};

/** Temps entre campus : { defaut_minutes, trajets: [{ minutes, campus_a, campus_b }] } */
export const chargerTrajets = async () => {
  const reponse = await planner('/campus/trajets');
  return { defaut_minutes: reponse?.defaut_minutes, trajets: reponse?.trajets ?? [] };
};

export const chargerTableau = async (horizonJours, maintenant = new Date(), role = roleCourant) => chargerSeances(maintenant, ajouterJours(maintenant, horizonJours), role);

/** Alertes non lues (reports, annulations, changements) */
export const chargerAlertes = async (idUser, { nonLues = true } = {}) => {
  const reponse = await planner(`/notifications/user/${idUser}${nonLues ? '/non-lues' : ''}`);
  return reponse?.data || reponse || [];
};

/** Toutes les alertes de l'utilisateur passent en lues (ouverture de l'écran Alertes) */
export const marquerAlertesLues = async (idUser) => planner(`/notifications/user/${idUser}/tout-lire`, { method: 'PATCH' });

/** Une alerte lue au toucher (lot 13o) ; le serveur vérifie qu'elle appartient au compte (404 sinon). */
export const marquerAlerteLue = async (id) => planner(`/notifications/${encodeURIComponent(id)}/lire`, { method: 'PATCH' });

/** Marque lues ces notifications du compte (100 au plus). Réponse `{ marquees }`. Un 404 ne dit pas que la route manque : l'appelant garde la pastille. */
export const marquerNotificationsLues = (ids) => planner('/notifications/lire', { method: 'PATCH', body: { ids } });

/** Le plus que le serveur rend en une fois */
export const ANNONCES_MAX = 200;

/** Annonces reçues (R1) : { annonces: [{ id, titre, corps, cible, auteur, date, lu_le, piece_jointe }], non_lues } */
export const chargerAnnonces = async (limite = 30) => {
  const reponse = await planner(`/annonces?limite=${limite}`);
  return { annonces: reponse?.annonces || [], non_lues: reponse?.non_lues || 0 };
};

export const chargerAnnonce = async (id) => planner(`/annonces/${encodeURIComponent(id)}`);

/** Accusé de lecture ; la notification de l'annonce passe aussi en lue */
export const marquerAnnonceLue = async (id) => planner(`/annonces/${encodeURIComponent(id)}/lue`, { method: 'POST' });

// ── Offres de stage (STA-01, espace Carrière) ─────────────────────────────

/** Offres publiées de l'école (l'étudiant ne reçoit que celles-là) */
export const chargerOffresStage = async () => (await planner('/offres-stage'))?.data ?? [];

/** Une offre : { titre, entreprise, ville, description, filiere, niveau, debut, fin, gratification, devise, lien_candidature, contact_email } */
export const chargerOffreStage = (id) => planner(`/offres-stage/${encodeURIComponent(id)}`);

// ── Bibliothèque Planner (BIB-10, docs/api/bibliotheque.md) ────

/** Liste publiée : recherche, type, filière. Le dépôt d'un document n'est pas ici. */
export const listerDocumentsBibliotheque = (filtres) => planner(cheminDocuments(filtres));

/** Liens de l'école, tels que le contrat les pagine. Pas de gestion, pas de dépôt. */
export const listerLiensEcole = () => planner(cheminLiens());

/** Dépôts du compte, tous statuts. */
export const listerMesDepots = (page = 1) => planner(cheminDepots(page));

/** Retrait définitif. L'écran ne le propose que si `mine` est vrai. */
export const retirerDocumentBibliotheque = (uid) => planner(`/bibliotheque/documents/${encodeURIComponent(uid)}`, { method: 'DELETE' });

/** Nombre de documents publiés d'un cours. Un seul élément est demandé, le total est dans la pagination. */
export const compterDocumentsCours = async (idCours) => {
  const reponse = await planner(cheminDocuments({ idCours, page: 1, limit: 1 }));
  const total = Number(reponse?.pagination?.total);
  return Number.isFinite(total) && total >= 0 ? total : 0;
};

// ── Mes cours : supports déposés par les enseignants pour ma classe (espace de cours) ─────────

/** Mes classes qui ont des supports publiés : [{ id_cours, code_cours, nom_cours, id_groupe, nom_groupe }] */
export const chargerMesCours = async () => (await planner('/etudiant/cours')) ?? [];

/** Sections et supports publiés d'une classe : { classe, sections: [{ titre, supports }] } */
export const chargerEspaceCours = async (idCours, idGroupe) => planner(`/classes/${encodeURIComponent(idCours)}/${encodeURIComponent(idGroupe)}/supports`);

/** Adresse d'un support : le lien, ou une URL signée de 5 minutes (Planner vérifie la classe) */
export const lienSupport = async (idSupport) => (await planner(`/supports-cours/${encodeURIComponent(idSupport)}/ouvrir`)).url;

/** Sondages ouverts d'une classe (lot EC-9) : { actif, sondages: [{ question, choix, a_repondu }] } */
export const chargerSondages = async (idCours, idGroupe) => planner(`/classes/${encodeURIComponent(idCours)}/${encodeURIComponent(idGroupe)}/sondages`);

/** Réponse anonyme et définitive à un sondage */
export const repondreSondage = (id, idChoix) => planner(`/sondages/${encodeURIComponent(id)}/reponse`, { method: 'POST', body: { id_choix: idChoix } });

/**
 * Documents publiés de la Bibliothèque de Planner pour un module (BIB-06, docs/api/bibliotheque.md, § 5) :
 * { data: [vue], pagination: { page, totalPages, hasNext } } ; 503 tant que l'école n'a pas ouvert la Bibliothèque.
 */
export const chargerDocumentsCours = (idCours, page = 1) =>
  planner(`/bibliotheque/documents?id_cours=${encodeURIComponent(idCours)}&limit=50&page=${encodeURIComponent(page)}`);

// ── Avis de stage et idées de projet (STA-03, espace Carrière : Planner) ──

/** Derniers avis publiés par l'école (12 par page : entreprise, poste, note, photo ou non) */
export const chargerAvisStage = async () => (await planner('/avis-stage'))?.data ?? [];

/**
 * Photo d'un avis de stage : le serveur signe un lien de 5 minutes, le fichier n'est jamais public.
 * Rend la source du composant Image, ou null quand l'avis n'a pas de photo lisible.
 */
export const sourcePhotoStage = async (id) => {
  const { url } = await planner(`/avis-stage/${encodeURIComponent(id)}/photo`);
  return url ? { uri: url } : null;
};

/** Idées de projet (12 par page), avec recherche facultative : { idees, suite } */
export const chargerIdeesProjet = async (q = '', page = 1) => {
  const reponse = await planner(`/idees-projet?q=${encodeURIComponent(q)}&page=${page}`);
  return { idees: reponse?.data ?? [], suite: Boolean(reponse?.pagination?.hasNext) };
};

/** Dépôt d'une idée : le serveur la publie tout de suite. Rend la carte. */
export const deposerIdee = async (corps) => (await planner('/idees-projet', { method: 'POST', body: corps }))?.idee;

/** Retrait de sa propre idée. La ligne reste côté serveur, elle sort des listes. */
export const retirerIdee = (id) => planner(`/idees-projet/${encodeURIComponent(id)}/retrait`, { method: 'POST' });

/** Filières de l'école, toutes les pages (100 au plus par appel), sans les responsables. */
export const chargerFilieres = async () => {
  const liste = [];
  let page = 1;
  let suite = true;
  while (suite && page <= 20) {
    const reponse = await planner(`/filieres?page=${page}&limit=100`);
    liste.push(...(reponse?.data ?? []));
    suite = Boolean(reponse?.pagination?.hasNext);
    page += 1;
  }
  return liste.map((filiere) => ({ id: filiere.id_filiere, code: filiere.code_filiere, nom: filiere.nom_filiere }));
};

/** Conventions de stage de l'étudiant. */
export const chargerConventions = async () => (await planner('/conventions-stage'))?.data ?? [];

/** Une convention, avec son tuteur. */
export const chargerConvention = (id) => planner(`/conventions-stage/${encodeURIComponent(id)}`);

/** Crée un brouillon. Le corps est déjà passé par le contrôle partagé. */
export const creerConvention = (corps) => planner('/conventions-stage', { method: 'POST', body: corps });

/** Corrige un brouillon ou une convention refusée. */
export const modifierConvention = (id, corps) => planner(`/conventions-stage/${encodeURIComponent(id)}`, { method: 'PUT', body: corps });

/** Dépose un brouillon. Il devient en lecture seule. */
export const deposerConvention = (id) => planner(`/conventions-stage/${encodeURIComponent(id)}/depot`, { method: 'POST' });

/** Supprime un brouillon ou une convention refusée. */
export const supprimerConvention = (id) => planner(`/conventions-stage/${encodeURIComponent(id)}`, { method: 'DELETE' });

/** Suivi en lecture seule : taux, jalons, demi-journées. Le lien du tuteur n'est pas dans cette réponse pour l'étudiant. */
export const chargerSuiviStage = (id) => planner(`/conventions-stage/${encodeURIComponent(id)}/suivi`);

/** Annuaire des anciens, 20 par page. */
export const chargerAnciens = async ({ recherche = '', filiere = '', promotion = '', secteur = '', page = 1 } = {}) => {
  const params = new URLSearchParams();
  if (recherche) params.set('recherche', recherche);
  if (filiere) params.set('filiere', String(filiere));
  if (promotion) params.set('promotion', String(promotion));
  if (secteur) params.set('secteur', secteur);
  params.set('page', String(page));
  const reponse = await planner(`/anciens?${params}`);
  const total = Number(reponse?.pagination?.total ?? NaN);
  return { fiches: reponse?.data ?? [], suite: Boolean(reponse?.pagination?.hasNext), total: Number.isInteger(total) ? total : null };
};

/** Sa fiche, même retirée : { fiche, retire, nom_complet }. */
export const chargerMaFiche = () => planner('/anciens/moi');

/** Publie ou reprend sa fiche. Le consentement est dans le corps. */
export const enregistrerMaFiche = (corps) => planner('/anciens/moi', { method: 'PUT', body: corps });

/** Retire sa fiche de l'annuaire. La ligne reste. */
export const retirerMaFiche = () => planner('/anciens/moi', { method: 'DELETE' });

/** Délai d'envoi d'une photo : une image réduite part en quelques secondes, un réseau faible prend plus */
const DELAI_PHOTO_MS = 60_000;

/**
 * Photo d'un avis, envoyée à part du JSON et en corps brut (2 Mo au plus) : le serveur ne reçoit que
 * l'image elle-même et vérifie que sa signature correspond au type annoncé. Le client partagé
 * n'envoie que du JSON ou un formulaire ; cet envoi-ci passe donc par fetch, mêmes en-têtes de session.
 */
const envoyerPhotoStage = async (id, { uri, octets }) => {
  // Le téléphone réduit toujours la photo en JPEG avant l'envoi (stage/photo.js) ; une lecture ratée ne part pas (VSC-03a, D-1)
  const contenu = await lireFichierLocal(uri, octets);
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), DELAI_PHOTO_MS);
  try {
    const reponse = await fetch(`${apiPlanner()}/avis-stage/${encodeURIComponent(id)}/photo?nom=stage.jpg`, {
      method: 'PUT',
      headers: { ...entetesAuthentifies(), 'Content-Type': 'image/jpeg' },
      body: contenu,
      signal: controleur.signal,
    });
    if (!reponse.ok) throw new ErreurApi(reponse.status, 'Photo refusée');
  } finally {
    clearTimeout(minuterie);
  }
};

/** Publie un avis de stage ; un second dépôt corrige le premier. La photo facultative le suit. */
export const partagerStage = async (avis, photo = null) => {
  const { avis: depose } = await planner('/avis-stage', { method: 'POST', body: avis });
  if (photo) await envoyerPhotoStage(depose.id, photo);
  return depose;
};

/** Parties ClassQuiz en cours dans les séances de l'étudiant (lien de jeu https uniquement) */
export const chargerPartiesQuiz = async () => {
  const reponse = await planner('/quiz/parties/en-cours');
  return (reponse.data || []).filter((p) => typeof p.url !== 'string' || /^https:\/\//.test(p.url));
};

/**
 * Activités par module (quiz en cours, devoirs, jeux choisis par les enseignants, avec leur but et
 * leur notion) : { profil, modules: [{ code, nom, quiz, devoirs, jeux }] } ; liens de quiz https seulement
 */
export const chargerActivites = async () => {
  const reponse = await planner('/activites');
  const https = (p) => typeof p.url !== 'string' || /^https:\/\//.test(p.url);
  return { ...reponse, modules: (reponse.modules || []).map((m) => ({ ...m, quiz: (m.quiz || []).filter(https) })) };
};

/** Adresse de ClassQuiz et droit de lancer une partie ({ actif, url, peutLancer }) */
export const chargerConfigQuiz = () => planner('/quiz/config');

/** Mes derniers scores : [{ id, titre, score, rang, nb_joueurs, module }] */
export const chargerHistoriqueQuiz = async () => (await planner('/quiz/parties/historique')).data || [];

// ── Devoirs notés (quiz ClassQuiz corrigés par Planner) ───────────────────

/** Mes devoirs : [{ id, titre, module, date_limite, ouvert, rendu: { note } | null }] */
export const chargerDevoirs = async () => (await planner('/devoirs')).data || [];

/** Devoirs « fichier » de l'étudiant (COU-02, derrière DEVOIRS_FICHIER_ACTIFS) */
export const chargerDevoirsFichier = async () => (await planner('/devoirs/fichiers')).data || [];

/** Sujet sans les réponses ; correction après la date limite : { devoir, questions, rendu } */
export const chargerDevoir = (id) => planner(`/devoirs/${encodeURIComponent(id)}`);

/** Rendre ma copie (une réponse par question) : { note, bonnes, notees } */
export const rendreDevoir = (id, reponses) => planner(`/devoirs/${encodeURIComponent(id)}/rendu`, { method: 'POST', body: { reponses } });

/** Résultats d'une partie : { partie, classement (podium), moi, equipes, nuages } */
export const chargerResultatsQuiz = (id) => planner(`/quiz/parties/${encodeURIComponent(id)}/resultats`);

// ── Jeux intégrés (terminal Linux…) ───────────────────────────────────────

/** { profil: { avatar }, jeux: [{ code, titre, resume, source, progression }], modules: [{ id_cours, code, nom, jeux }] } */
export const chargerAccueilJeux = () => planner('/jeux');

/** Choisir son personnage (shared/jeux/avatars.js) */
export const choisirAvatar = (avatar) => planner('/jeux/profil', { method: 'PUT', body: { avatar } });

/** Défis réussis dans un jeu : { reussis, total, points, defis: [{ id, points, indices }] } */
export const chargerProgressionJeu = (code) => planner(`/jeux/${encodeURIComponent(code)}/progression`);

/**
 * Enregistre une réussite : le serveur rejoue les commandes de la partie (depuis son début) et
 * calcule les points selon les indices utilisés.
 */
export const enregistrerReussite = (code, idDefi, indices, commandes) =>
  planner(`/jeux/${encodeURIComponent(code)}/defis/${encodeURIComponent(idDefi)}/reussite`, { method: 'POST', body: { indices, commandes } });

// ── Sessions de jeu lancées en classe (QR code projeté par l'enseignant) ───────

/** Rejoindre par le code du QR : { id_session_jeu, code_jeu, mode, module, … } */
export const rejoindreSessionJeu = (code) => planner('/sessions-jeu/rejoindre', { method: 'POST', body: { code } });

/** Mode collectif : le tableau de la classe { id_defi, commandes, reussi, statut, ma_proposition } */
export const chargerTableauJeu = (id) => planner(`/sessions-jeu/${encodeURIComponent(id)}/tableau`);

/** Mode collectif : envoyer ma réponse (remplace la précédente en attente) */
export const proposerAuTableau = (id, texte) => planner(`/sessions-jeu/${encodeURIComponent(id)}/propositions`, { method: 'POST', body: { texte } });

// ── Quiz du Studio rejoints par leur code, et quiz en direct (lot SC-1c) ──────

/** Rejoindre un quiz du Studio par son code : { id_session, mode, titre, … } ; mode « direct » pour un quiz en direct */
export const rejoindreQuizStudio = (code) => planner('/passations/rejoindre', { method: 'POST', body: { code } });

/** Quiz en direct : s'inscrire comme joueur, et lire l'état de la partie (même réponse que la relecture) */
export const rejoindreDirect = (id) => planner(`/quiz-direct/${encodeURIComponent(id)}/rejoindre`, { method: 'POST' });

/** Quiz en direct : l'état de la partie ; `depuis` (version déjà reçue) rend { inchange: true } s'il n'a pas changé */
export const lireDirect = (id, depuis) =>
  planner(`/quiz-direct/${encodeURIComponent(id)}/joueur${depuis === undefined ? '' : `?depuis=${encodeURIComponent(depuis)}`}`);

/** Quiz en direct : envoyer ma réponse à la question `index` (le serveur la date et la corrige) */
export const repondreDirect = (id, index, reponse) => planner(`/quiz-direct/${encodeURIComponent(id)}/reponses`, { method: 'POST', body: { index, reponse } });

/** Image d'une question du direct : source du composant Image, avec le jeton (l'adresse est protégée) */
export const sourceMediaDirect = (id, idMedia) => ({
  uri: `${apiPlanner()}/quiz-direct/${encodeURIComponent(id)}/medias/${encodeURIComponent(idMedia)}`,
  headers: entetesAuthentifies(),
});

// ── Appel d'une séance par son enseignant (MOB-02) : en ligne seulement, et aucun nom d'étudiant
// ne s'écrit sur le téléphone (rien ne passe par le cache) ──────────────────────────────────

/**
 * Liste d'appel : { seance, appel: { ouvert, ouvert_le, ferme_le } | null, presents, retards,
 * etudiants: [{ id_user, nom, prenom, present, statut, motif, source, marque_le, verifie }] }.
 * Le serveur décide (403 quand la séance n'est pas la sienne, 404 quand elle n'existe plus).
 */
export const chargerAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}`);

/** Ouvre (ou rouvre) l'appel ; un autre jour que celui de la séance, le serveur refuse (409). */
export const ouvrirAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}/ouvrir`, { method: 'POST' });

/** Code du moment : { url, expire_dans_ms, presents, attendus } ; appel pas ouvert, le serveur refuse (409). */
export const chargerCodeAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}/code`);

/** Statut d'un étudiant attendu : { statut, present } ; un statut se retouche, rien n'est définitif. */
export const marquerEtudiant = (id, idUser, statut) =>
  planner(`/presences/seances/${encodeURIComponent(id)}/etudiants/${encodeURIComponent(idUser)}`, { method: 'PUT', body: { statut } });

/** Ferme l'appel : { presents, statut }, la séance passant à « réalisé ». */
export const fermerAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}/fermer`, { method: 'POST' });

/** Dernière demande de changement de téléphone (R-10) : { id, statut, motif, demandee_le, decidee_le }, ou null. */
export const chargerDemandeTelephone = async () => (await planner('/presences/telephone/demande'))?.data ?? null;

/**
 * Déclare le téléphone en main comme nouveau téléphone pour l'appel : l'identifiant d'installation
 * part dans l'en-tête X-Appareil, comme pour le scan. Rend la demande enregistrée.
 */
export const demanderChangementTelephone = (motif) => planner('/presences/telephone/demande', { method: 'POST', body: motif ? { motif } : {} });

/** Questions de classe d'un cours et d'un groupe (COU-04) : { fils, curseur } ; filtre `sans_reponse` ou `avec_reponse` */
export const chargerFilsQuestions = (idCours, idGroupe, { filtre, curseur } = {}) => {
  // Écrit à la main : URLSearchParams de React Native ne sait pas tout faire
  const recherche = Object.entries({ filtre, curseur }).filter(([, v]) => v != null).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  const suite = recherche ? `?${recherche}` : '';
  return planner(`/questions-classe/classes/${encodeURIComponent(idCours)}/${encodeURIComponent(idGroupe)}/fils${suite}`);
};
