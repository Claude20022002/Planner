/**
 * Catalogue des étapes de la recette QUA-13, lot a (profil administration, de la base neuve au
 * premier mois publié) : pour chaque étape, son identifiant, sa phase, l'action, le résultat attendu,
 * ses prérequis et, s'il y a lieu, la référence à l'étude des parcours par rôle
 * (docs/recette/parcours-par-role.md) et la fonction qui la rendra jouable. Une étape « attendue »
 * n'est pas jouée : elle figure dans la synthèse avec ce qu'elle bloque (plan, § 4.3).
 *
 * PREPARATIONS liste les exceptions à la création à l'écran (plan, § 4.2 et question 7) : étape,
 * justification, méthode, dépendance et condition de retrait.
 */

import { SESSION_ABSENTE } from "./collecte.mjs";

export const PROFIL = { id: "administration", titre: "Administration web", lot: "a" };

const ETUDE = "Étude des parcours par rôle, Administration";

export const ETAPES = [
  // Base neuve et premier compte
  { id: "ADM-A01", phase: "Base neuve et premier compte", action: "Ouvrir la page de connexion d'une base neuve et compter comptes, campus et salles", attendu: "Identité neutre « Planner », aucun compte, aucun campus, aucune salle", prerequis: [], erreursPermises: SESSION_ABSENTE },
  { id: "ADM-A02", phase: "Base neuve et premier compte", action: "Créer le premier administrateur par la commande d'exploitation (EXP-06), puis tenter d'en créer un second", attendu: "Code 0 et un lien à usage unique ; la seconde commande est refusée (code 2)", prerequis: ["ADM-A01"], sansEcran: true },
  { id: "ADM-A03", phase: "Base neuve et premier compte", action: "Ouvrir le lien et choisir son mot de passe ; rejouer le même lien", attendu: "« Votre mot de passe est enregistré » ; le lien ne sert pas deux fois (400)", prerequis: ["ADM-A02"], masquerSaisies: true, erreursPermises: [...SESSION_ABSENTE, { methode: "POST", route: "/api/auth/reset-password", code: 400 }] },
  { id: "ADM-A04", phase: "Base neuve et premier compte", action: "Se connecter avec l'identifiant et le mot de passe choisis", attendu: "La double authentification est demandée avant tout le reste (page Sécurité)", prerequis: ["ADM-A03"], masquerSaisies: true, erreursPermises: SESSION_ABSENTE },
  { id: "ADM-A05", phase: "Base neuve et premier compte", action: "Configurer la double authentification avec la clé affichée, ranger les codes de secours", attendu: "Dix codes de secours, puis le tableau de bord de l'administration", prerequis: ["ADM-A04"], masquerSaisies: true },
  { id: "ADM-A06", phase: "Base neuve et premier compte", action: "Ouvrir l'école et son premier compte depuis l'écran, sans commande d'exploitation", attendu: "Entrée d'amorçage réservée au premier compte", prerequis: [], attendue: { fonction: "PLA-05", note: "décision du chef sur le parcours d'amorçage ; la commande EXP-06 en tient lieu", bloque: [] }, etude: `${ETUDE}, premier compte d'une base neuve` },

  // Établissement
  { id: "ADM-A07", phase: "Établissement", action: "Donner son identité à l'École Alpha (nom, nom court) et enregistrer", attendu: "Après rechargement, les champs relus valent « École Alpha » et « ALPHA »", prerequis: ["ADM-A05"] },
  { id: "ADM-A08", phase: "Établissement", action: "Mettre l'école en route depuis le Tableau, par un assistant", attendu: "Assistant de mise en route", prerequis: [], attendue: { fonction: "ADM-04", note: "les écrans de gestion séparés en tiennent lieu", bloque: [] }, etude: `${ETUDE}, mise en route depuis le Tableau` },
  { id: "ADM-A09", phase: "Établissement", action: "Créer l'année universitaire active et son semestre dans le Calendrier", attendu: "Année et semestre relus après rechargement, avec leurs dates", prerequis: ["ADM-A05"] },
  { id: "ADM-A10", phase: "Établissement", action: "Saisir à la main un jour férié dans la période", attendu: "Le férié figure dans le calendrier de l'année", prerequis: ["ADM-A09"] },
  { id: "ADM-A11", phase: "Établissement", action: "Choisir la France comme pays des jours fériés dans l'identité, puis faire ajouter ses fériés depuis le Calendrier", attendu: "Fériés de France ajoutés à l'année, aucun à confirmer, le Jour de l'An compris ; aucun dans la période d'essai, dont les dates restent inchangées", prerequis: ["ADM-A07", "ADM-A10"] },
  { id: "ADM-A12", phase: "Établissement", action: "Créer le Campus Nord", attendu: "Le campus figure dans la liste, actif", prerequis: ["ADM-A05"] },
  { id: "ADM-A13", phase: "Établissement", action: "Créer la salle N-101 (40 places) au Campus Nord", attendu: "La salle figure dans la liste avec sa capacité", prerequis: ["ADM-A12"] },
  { id: "ADM-A14", phase: "Établissement", action: "Créer le créneau récurrent du lundi, 08:30 – 10:00", attendu: "Le créneau figure dans la grille du lundi", prerequis: ["ADM-A05"] },
  { id: "ADM-A15", phase: "Établissement", action: "Régler une règle de la Configuration (ADM-02), voir l'aperçu et appliquer", attendu: "Après rechargement, l'importance choisie est relue ; elle vaut pour la prochaine génération", prerequis: ["ADM-A05"] },

  // Référentiel et personnes
  { id: "ADM-A16", phase: "Référentiel et personnes", action: "Créer la filière INF · Informatique", attendu: "La filière figure dans la liste", prerequis: ["ADM-A05"] },
  { id: "ADM-A17", phase: "Référentiel et personnes", action: "Créer la promotion L1 INF (30 étudiants) dans l'année en cours", attendu: "La promotion figure dans les groupes de la filière", prerequis: ["ADM-A09", "ADM-A16"] },
  { id: "ADM-A18", phase: "Référentiel et personnes", action: "Créer le module INF-ALG · Algorithmique, avec sa composante CM de 3 heures", attendu: "Le module figure dans la maquette de la filière", prerequis: ["ADM-A16"] },
  { id: "ADM-A19", phase: "Référentiel et personnes", action: "Importer l'enseignant permanent depuis la page Enseignants (fichier CSV produit au vol)", attendu: "La fiche de l'enseignant figure dans la liste, statut Permanent", prerequis: ["ADM-A05"] },
  { id: "ADM-A20", phase: "Référentiel et personnes", action: "Ajouter un enseignant à l'unité depuis la page Enseignants, sans import", attendu: "Création du compte et de la fiche dans le même formulaire", prerequis: [], attendue: { fonction: "à rattacher (proposition sans numéro)", note: "« Ajouter un enseignant » ne propose que des comptes enseignants déjà créés, et le formulaire des comptes ne crée que des administrateurs : seul l'import crée un enseignant", bloque: [] } },
  { id: "ADM-A21", phase: "Référentiel et personnes", action: "Importer deux étudiants rattachés à la promotion (fichier CSV produit au vol)", attendu: "Import sans erreur ; les deux étudiants figurent dans la liste, rattachés à L1 INF", prerequis: ["ADM-A17"] },
  { id: "ADM-A22", phase: "Référentiel et personnes", action: "Générer les enseignements de la période depuis la maquette et proposer le CM à l'enseignant", attendu: "L'enseignement relie le module et la promotion ; l'enseignant y est proposé principal, « À accepter »", prerequis: ["ADM-A09", "ADM-A17", "ADM-A18", "ADM-A19"] },
  { id: "ADM-A23", phase: "Référentiel et personnes", action: "Importer en une fois l'équipe, les étudiants et le référentiel de mise en route", attendu: "Import global de mise en route", prerequis: [], attendue: { fonction: "ADM-03", note: "imports page par page joués aux étapes ADM-A19 et ADM-A21", bloque: [] }, etude: `${ETUDE}, mise en route et imports` },
  { id: "ADM-A24", phase: "Référentiel et personnes", action: "Donner à l'enseignant un mot de passe provisoire depuis la page Comptes", attendu: "« Utilisateur modifié. » ; il devra le changer à sa prochaine connexion", prerequis: ["ADM-A19"] },

  // Action partagée : seul l'enseignant accepte le service, et la génération ne place que les services acceptés
  { id: "ADM-A25", phase: "Action partagée de l'enseignant", profil: "enseignant", action: "L'enseignant se connecte avec le mot de passe provisoire et choisit le sien", attendu: "Page « Choisissez votre mot de passe », puis son tableau de bord", prerequis: ["ADM-A24"], masquerSaisies: true, erreursPermises: SESSION_ABSENTE },
  { id: "ADM-A26", phase: "Action partagée de l'enseignant", profil: "enseignant", action: "L'enseignant accepte le service proposé depuis « Mes services »", attendu: "Le service passe à « Accepté », relu aussi dans l'équipe de l'enseignement côté administration", prerequis: ["ADM-A22", "ADM-A25"] },

  // Génération et publication
  { id: "ADM-A27", phase: "Génération et publication", action: "Lancer la génération de la période depuis l'écran (vrai solveur) et lire le rapport", attendu: "Des séances créées, aucun conflit", prerequis: ["ADM-A10", "ADM-A13", "ADM-A14", "ADM-A15", "ADM-A26"], delai: 300_000 },
  { id: "ADM-A28", phase: "Génération et publication", action: "Vérifier chaque séance placée : groupe, enseignant, salle et créneau créés, jamais le jour férié", attendu: "Toutes les séances sont celles de la promotion, de l'enseignant, en N-101, le lundi 08:30, hors férié", prerequis: ["ADM-A27"] },
  { id: "ADM-A29", phase: "Génération et publication", action: "Ouvrir l'onglet Versions de la génération", attendu: "Une seule version active : le planning de travail", prerequis: ["ADM-A27"] },
  { id: "ADM-A30", phase: "Génération et publication", action: "Ouvrir l'EDT du mois de la promotion et choisir « Publier et envoyer »", attendu: "Le mois est publié pour la filière", prerequis: ["ADM-A28"] },
  { id: "ADM-A31", phase: "Génération et publication", action: "Relire l'EDT du mois publié de la promotion", attendu: "Publié et à jour (« Les étudiants voient la version à jour ») ; la séance générée y figure avec son module, sa salle et son enseignant", prerequis: ["ADM-A30"] },
];

export const PREPARATIONS = [
  { etape: "ADM-A02", justification: "Aucun premier compte ne peut naître depuis l'écran sur une base neuve", methode: "Commande d'exploitation `outils/premier-admin.js --json` ; le lien reste en mémoire, jamais écrit", dependance: "EXP-06", retrait: "Quand PLA-05 et la décision du chef ouvrent une entrée depuis l'écran (étape ADM-A06)" },
  { etape: "ADM-A05", justification: "Le code de l'application d'authentification est calculé par la recette", methode: "Calcul TOTP depuis la clé affichée en clair, avec l'outil du serveur (`utils/totp.js`)", dependance: "EXP-06", retrait: "Jamais : la recette n'a pas de téléphone" },
  { etape: "ADM-A19", justification: "Seul l'import crée un enseignant (voir ADM-A20)", methode: "Fichier CSV produit au vol, déposé dans la fenêtre d'import de l'écran", dependance: "—", retrait: "Quand l'ajout à l'unité crée le compte (ADM-A20) ; l'import reste joué comme chemin à part" },
  { etape: "ADM-A21", justification: "L'import est le chemin prévu pour une promotion", methode: "Fichier CSV produit au vol, déposé dans la fenêtre d'import de l'écran ; les invitations ne partent pas (courriel désactivé)", dependance: "—", retrait: "Aucun : c'est le chemin de l'écran" },
  { etape: "ADM-A24", justification: "L'enseignant doit se connecter pour accepter son service ; les invitations ne partent pas (courriel coupé en recette)", methode: "Mot de passe provisoire de test saisi par l'administration dans « Modifier l'utilisateur » (circuit existant), changé par l'enseignant à sa première connexion", dependance: "—", retrait: "Aucun : c'est le circuit de l'écran ; l'invitation par courriel relève d'une recette avec un serveur de courriel de test" },
  { etape: "Infrastructure", justification: "Base, solveur et fuseau ne se règlent pas depuis l'écran", methode: "MySQL dédié, base `*_test` créée par le lanceur et migrée au démarrage ; solveur Timefold en conteneur ; fuseau UTC ; courriel et push coupés", dependance: "PLA-03a", retrait: "Jamais" },
];

/** Étape du catalogue par identifiant. */
export const etapeDe = (id) => ETAPES.find((e) => e.id === id);
