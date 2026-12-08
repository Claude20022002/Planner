import { byStart, toBoardSession, toLocalISODate } from '../../../shared/session.js';
import { apiPlanner } from '../config';
import { ErreurApi, biblio, entetesAuthentifies, planner } from './client';

/**
 * Données de l'application : emploi du temps, alertes, avis de stage et idées de projet (Planner),
 * documents de cours (StudyLib jusqu'à BIB-10). Les séances passent par la même normalisation que
 * le web (shared/session.js).
 */

const ajouterJours = (date, n) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

/** Séance API → ligne de panneau, avec le type CM/TD/TP et le distanciel */
export const versSeance = (a) => {
  const seance = toBoardSession(a);
  const composante = a.enseignement?.composante;
  return {
    ...seance,
    courseType: composante?.type || seance.courseType,
    distanciel: composante?.modalite === 'distanciel',
    mention: composante?.mention || null,
    // MOB-02 : le serveur calcule le droit d'appel de l'enseignant ; l'application le lit tel quel
    peutAppeler: a.peut_appeler === true,
  };
};

/**
 * Séances du compte connecté entre deux dates (annulées comprises). MOB-02 : l'enseignant a sa propre
 * route, de la même forme ; `/moi` reste réservé aux étudiants côté serveur.
 */
export const chargerSeances = async (du, au, role = 'etudiant') => {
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

export const chargerTableau = async (horizonJours, { maintenant = new Date(), role = 'etudiant' } = {}) =>
  chargerSeances(maintenant, ajouterJours(maintenant, horizonJours), role);

/** Alertes non lues (reports, annulations, changements) */
export const chargerAlertes = async (idUser, { nonLues = true } = {}) => {
  const reponse = await planner(`/notifications/user/${idUser}${nonLues ? '/non-lues' : ''}`);
  return reponse?.data || reponse || [];
};

/** Annonces reçues (R1) : { annonces: [{ id, titre, corps, cible, auteur, date, lu_le, piece_jointe }], non_lues } */
export const chargerAnnonces = async () => {
  const reponse = await planner('/annonces?limite=30');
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

// ── Documents de cours (StudyLib ; BIB-10 les fera passer à Planner) ────

/** { CODE: { module_id, documents, url } } pour les codes de modules demandés (50 au plus) */
export const chargerSupports = async (codes) => {
  const uniques = [...new Set(codes.filter(Boolean))].slice(0, 50);
  if (!uniques.length) return {};
  const requete = uniques.map((c) => `codes[]=${encodeURIComponent(c)}`).join('&');
  return (await biblio(`/modules/supports?${requete}`)).supports || {};
};

/** Un document (titre, format, taille), pour ouvrir le lecteur sans passer par la liste */
export const chargerDocument = async (id) => (await biblio(`/documents/${encodeURIComponent(id)}`))?.data;

export const chargerDocuments = async (moduleId) => (await biblio(`/documents?module_id=${encodeURIComponent(moduleId)}`)).data || [];

/** Documents publiés dont le titre ou le module contient le texte (2 caractères au moins) */
export const rechercherDocuments = async (q) => (await biblio(`/documents/search?q=${encodeURIComponent(q)}`))?.data ?? [];

/** URL signée de 5 minutes, ouverte dans le navigateur du téléphone */
export const lienTelechargement = async (idDocument) => (await biblio(`/documents/${encodeURIComponent(idDocument)}/download`, { method: 'POST' })).url;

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

/** Délai d'envoi d'une photo : une image réduite part en quelques secondes, un réseau faible prend plus */
const DELAI_PHOTO_MS = 60_000;

/**
 * Photo d'un avis, envoyée à part du JSON et en corps brut (2 Mo au plus) : le serveur ne reçoit que
 * l'image elle-même et vérifie que sa signature correspond au type annoncé. Le client partagé
 * n'envoie que du JSON ou un formulaire ; cet envoi-ci passe donc par fetch, mêmes en-têtes de session.
 */
const envoyerPhotoStage = async (id, { uri }) => {
  // Le téléphone réduit toujours la photo en JPEG avant l'envoi (stage/photo.js)
  const contenu = await (await fetch(uri)).blob();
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

// ── Appel d'une séance par l'enseignant (MOB-02, PR B) : en ligne seulement, et aucun nom d'étudiant
// ne s'écrit sur le téléphone (rien ne passe par le cache) ─────────────────────────────────────

/**
 * Liste d'appel : { seance, appel: { ouvert, ouvert_le, ferme_le } | null, presents, retards,
 * etudiants: [{ id_user, nom, prenom, present, statut, motif, source, marque_le, verifie }] }.
 * Le serveur décide (403 si la séance n'est pas la sienne).
 */
export const chargerAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}`);

/** Ouvre (ou rouvre) l'appel : le serveur refuse un autre jour que celui de la séance (409). */
export const ouvrirAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}/ouvrir`, { method: 'POST' });

/** Statut d'un étudiant attendu : { statut, present } ; un statut se retouche (rien n'est définitif). */
export const marquerEtudiant = (id, idUser, statut) =>
  planner(`/presences/seances/${encodeURIComponent(id)}/etudiants/${encodeURIComponent(idUser)}`, { method: 'PUT', body: { statut } });

/** Ferme l'appel : { presents, statut }, la séance passant à « réalisée ». */
export const fermerAppel = (id) => planner(`/presences/seances/${encodeURIComponent(id)}/fermer`, { method: 'POST' });

/** Dernière demande de changement de téléphone (R-10) : { id, statut, motif, demandee_le, decidee_le }, ou null. */
export const chargerDemandeTelephone = async () => (await planner('/presences/telephone/demande'))?.data ?? null;

/**
 * Déclare le téléphone en main comme nouveau téléphone pour l'appel : l'identifiant d'installation
 * part dans l'en-tête X-Appareil, comme pour le scan. Rend la demande enregistrée.
 */
export const demanderChangementTelephone = (motif) => planner('/presences/telephone/demande', { method: 'POST', body: motif ? { motif } : {} });

// ── Appel hors ligne (MOB-08) : le serveur rend un instantané signé, puis applique le lot scellé ─────────

const cheminHorsLigne = (id, action) => `/presences/seances/${encodeURIComponent(id)}/hors-ligne/${action}`;

/** Vrai si le serveur a configuré le secret dédié de l'appel hors ligne (l'identifiant de séance est ignoré). */
export const appelHorsLigneDisponible = () => planner(cheminHorsLigne(0, 'disponible'));

/**
 * Prépare une séance du jour ou des sept prochains jours : { repere, cle, serveur_le, repere_le,
 * session_expire_le, expire_le, fuseau, seance, attendus: [{ id_user, prenom, nom, statut }] }.
 * 409 PREPARATION_IMPOSSIBLE (séance close ou hors fenêtre) ou LIMITE_PREPARATIONS (20 séances).
 */
export const preparerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'preparer'), { method: 'POST', body });

/** Redonne le verrou d'horloge d'une préparation, droits relus : 403 DROIT_RETIRE, 410 REPERE_INDISPONIBLE. */
export const deverrouillerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'deverrouiller'), { method: 'POST', body });

/**
 * Envoie un lot scellé { lot, fin, choix } : { recu_le, termine_declare_le, provenance }, ou un refus
 * métier (APPEL_MODIFIE, HEURE_INCOHERENTE, LOT_INCOMPLET, LOT_INVALIDE, LOT_REUTILISE, DELAI_DEPASSE).
 */
export const envoyerAppelHorsLigne = (id, body) => planner(cheminHorsLigne(id, 'envoyer'), { method: 'POST', body });
