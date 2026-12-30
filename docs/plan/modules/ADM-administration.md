# ADM · Administration selon les rôles

**Objet** : qui peut faire quoi, et les outils de l'administration de l'école. Cela couvre :
- comptes, rôles et droits ;
- configuration de l'école ;
- import des données ;
- assistant de démarrage ;
- années et passage d'année ;
- statistiques et journal de sécurité.

**Hors module** :
- l'élève et sa famille comme personnes : VSC ;
- l'équipe Planner qui gère les écoles : PLA.

**Tables possédées** : `Enseignant`, `CompetenceEnseignant` (Personnes, réponse 18 du chef, 4 déc. ; aucun module ne les déclarait), `Users`, `AuthSession`, `MfaDefi`, `MfaCodeSecours`, `PasswordResetToken`, `JournalSecurite`, `Desactivation`, `AnneeUniversitaire`, `Periode`, `ResponsableFiliere`.

## Les rôles

| Rôle | Aujourd'hui | Ce qui change |
|---|---|---|
| **Équipe Planner** | n'existe pas dans l'application ; les commandes sont lancées sur le serveur | PLA-05, puis la console PLA-08 |
| **Administration de l'école** (scolarité, direction) | rôle `admin` : tout le référentiel, la planification, les comptes, l'identité, les statistiques ; double authentification | habilitations à portée (ADM-01) ; configuration et import (ADM-02 à ADM-04) |
| **Responsable** (filière, niveau, cycle) | un enseignant inscrit dans `ResponsableFiliere`, avec des droits sur ses filières | portée par niveau ou par cycle pour le scolaire (ADM-01) |
| **Enseignant** | rôle `enseignant` : ses séances, l'appel, ses classes, l'espace de cours, le Studio quiz, ses disponibilités, ses reports | saisie déléguée et notes (VSC), rien de nouveau sans retirer une tâche (EP-6) |
| **Élève ou étudiant** | rôle `etudiant` : emploi du temps, appel par QR, cours, quiz, jeux, bibliothèque | compte de l'élève créé par l'établissement, connexion sans adresse électronique (VSC-01, Q-20) |
| **Parent** | **n'existe pas** | ADM-05 avec VSC-02 et MOB-05 |

## Ce qui existe

- **Serveur** : `authRoutes`, `userRoutes`, `services/comptes.js`, `services/mfa.js`, `services/desactivation/*` (ME-17), `services/annees` (ME-18), `journalSecuriteRoutes`, `statistiquesRoutes`, `etablissementRoutes`. Champs affichés d'un compte joint à une réponse : listes de `utils/champsCompte.js`, tenues par `tests/architecture/champsCompte.test.js`.
- **Fournisseur d'identité** : Planner fournit l'identité à ClassQuiz (OIDC) et à StudyLib (JWKS).
- **Configuration de l'école (ADM-02a)** : `GET /api/moteur/reglages` (cinq réglages et règles réglables avec leur choix), `POST /api/moteur/versions/apercu` (à blanc), `POST /api/moteur/versions` avec `regles`, `appliquer` et `base` (409 `VERSION_DEPASSEE`), `GET /api/moteur/versions` allégée et `GET /api/moteur/versions/:id` ; événements `parametres_version_appliquee`, `_abandonnee`, `_annulee` au journal de sécurité ; services `backend/services/moteur/valeurs/` (`reglagesEcole`, `valeursDeLEcole`, `apercu`, `concurrence`, `historique`, `annulation`). Migration **0088** : reprise, dans une version appliquée du jour, des écarts entre l'ancienne table `ParametresPlanning` et MP-1 (une version seulement s'il y a un écart).
- **Page « Configuration » (ADM-02b)** : `/gestion/configuration` (l'ancienne adresse `/gestion/parametres-planning` y mène), entrée « Configuration » du menu (clé `nav.planningSettings`) ; onglets « Réglages » (les cinq réglages, refus sous le champ, valeur de départ, effet) et « Historique » (versions, détail, annuler, abandonner) ; brouillon tenu par l'écran, aperçu avec date d'effet, « Appliquer » avec la base (409 et « Recharger », brouillon gardé). Fichiers : `pages/gestion/ParametresPlanning.jsx`, `components/configuration/`, textes `i18n/ressources/configuration.{fr,en}.js` enregistrés avec la page (hors du premier chargement). **Limite connue** : quitter la page par le menu perd le brouillon sans question ; seuls le rechargement et la fermeture de l'onglet du navigateur demandent confirmation (le routeur du site, `BrowserRouter`, ne permet pas de bloquer une navigation).
- **Onglet « Règles de génération » (ADM-02c, MOT-13c)**, premier et par défaut de `/gestion/configuration` : profil affiché sans pouvoir le changer ; liste « Déjà pris en compte » (`GET /api/moteur/contraintes/profil`, avec `modifiable` depuis 02c) : état de chaque règle, raison si elle est sans effet, choix proposés (Coupée, Peu, Normal, Beaucoup selon la règle) pour les règles réglables, « Se règle dans Réglages » pour les plafonds, « Réglée par chaque enseignant » pour les vœux ; contraintes de l'école en vigueur, « Retirer » ; assistant « Ajouter une contrainte » (six modèles, cibles du référentiel, vérification à blanc, ajout permis après une vérification sans refus) ; contrôle de place pour la période proposée (en cours, sinon la suivante, parmi les années actives), en avertissement, jamais en refus. Les phrases des contraintes sont composées par le site dans la langue de la personne (`components/configuration/phrases.js`, mot pour mot celles du serveur en français) ; textes dans `i18n/ressources/configuration.regles.{fr,en}.js`. Côté serveur : `matieres` et `par_disponibilites` sur chaque manque de place (`contraintes/place.js`), `choix` dans le détail d'une version pour les lignes de règle souple à la portée de l'école (`valeurs/historique.js`). **Limite connue** : une contrainte d'une version datée du futur n'est pas dans la liste de l'onglet ; seul l'historique la montre (« Prévue le … »).
- **Site** : `gestion/Utilisateurs`, `gestion/JournalSecurite`, `gestion/IdentiteEcole`, `Statistiques`, et l'import CSV (`components/common/ImportCsvDialog.jsx`) sur cinq pages.
- **Jours fériés selon le pays (ADM-11)** : `ConfigurationEtablissement.pays_feries` (migration **0098**, vide par défaut) ; choix « Pays des jours fériés » dans `/gestion/identite` (Aucun pays, France, Maroc), lu seulement par l'administration ; `POST /calendrier/annees/:id/feries` prend le générateur de ce pays, refuse sans pays ou hors couverture 2026-2028, et verrouille l'année avant la recherche. Le bouton du Calendrier n'apparaît que pour un pays pris en charge ; sinon un lien mène au réglage.
- **Modèles d'import fictifs** : `docs/modeles/`.
- **Rôles et habilitations, socle serveur (ADM-01, lot a)** : tables `RolesComptes` et `PorteesRoles` (migration **0108**, reprise : `admin` → six rôles du personnel avec portée école, responsable de filière → rôle 4 à portée filière, étudiant et enseignant à l'identique ; descente refusée après une attribution hors migration). `services/habilitations/` : `codes.js` (rôles, types de portée), `roles.js` (rôles chargés, cumul, valeur de compatibilité `Users.role`, avec la valeur nouvelle `personnel`), `matrice.js` (droits nommés, seule source), `portee.js` (portée, couples filière et niveau, filtre des listes), `attribution.js` (remplacer les rôles d'un compte, dernier administrateur système, journal `role_attribue`, `role_retire`, `portee_modifiee`), `synchro.js` (miroir de l'ancien chemin `Users.role` et `ResponsablesFilieres`). `middleware/habilitationMiddleware.js` : `exigerDroit` (403), `exigerPortee` (404), employés par les routes à partir des lots c. Rôles et portées lus avec la session à chaque requête ; `/api/auth/me` renvoie `roles`, `portees`, `droits` ; double authentification obligatoire pour les six rôles du personnel. Les intergiciels d'avant (`requireAdmin`…) lisent toujours la valeur de compatibilité : aucun droit ne change avant les lots c.
- **Navigation du site par application, garde par droit (ADM-01, lot d, [plan](../../conception/administration/adm-01d-navigation.md))** : le site lit `roles` et `droits` de `/api/auth/me`, plus jamais la valeur `role`, pour décider. `components/layouts/navigation/droitsPages.js` : la table page → règle (des droits, des rôles, ou une liste de règles dont une suffit), lue par `PrivateRoute` (une page fermée montre « Vous n'avez pas accès à cette page » et le retour, sans monter la page), par le menu et par `backend/tests/unit/droitsDuSite.test.js`, qui la confronte à la matrice. Les routes sont rangées par application dans `frontend/src/routes/`. La grille montre douze applications (`applications/catalogue.js`, `layouts/navigation/rubriques.js`), celles du rôle propriétaire d'abord, une adresse une seule fois. Le menu d'une page est celui de son application. Le compte `admin` repris voit neuf tuiles. Parcours `navigationRoles.spec.cjs` : un compte fictif par rôle, avec les droits calculés par la matrice, et le compte `admin` réel. Le serveur décide toujours.
- **Import des enseignants** (correctif du 5 décembre 2026) : une ligne sans spécialité ou sans département est refusée avant toute écriture, avec un message qui nomme le champ ; le compte, le changement de rôle et la fiche d'une ligne passent dans une transaction, et l'invitation part ensuite (`backend/services/enseignants/ligneImport.js`). Le passage au rôle enseignant d'un compte d'un autre rôle reste posé au chef.
- **Identifiant collé avec un caractère invisible** (correctif du 28 décembre 2026, [plan](../../conception/administration/fix-identifiant-invisible-serveur.md)) : une règle partagée avec l'application (`shared/identifiant.js`) le retire. `compteParCle` (`services/comptes.js`) cherche le texte exact, puis le texte nettoyé, pour la connexion, « Mot de passe oublié » et la commande du premier administrateur ; création, imports et changements enregistrent des clés nettoyées et contrôlées (`utils/cleConnexion.js`). La limite d'essais par compte suit le compte trouvé.
- **Recherche des comptes et des étudiants** (correctif du 24 décembre 2026, [plan](../../conception/administration/fix-recherche-comptes.md)) : `GET /api/users?q=&tri=&sens=` et `GET /api/etudiants?q=` cherchent sur toute la liste (`services/recherche/listes.js`, requête paramétrée, 100 caractères au plus), la portée des étudiants restant appliquée ; les pages Utilisateurs et Étudiants envoient la recherche 300 ms après la frappe, reviennent en page 1 et affichent le total trouvé ; le tri des comptes (nom, prénom, identifiant, e-mail) est fait par le serveur.
- **Test des routes déclarées (ADM-01, [plan](../../conception/administration/adm-01-routes-declarees.md))** : `backend/tests/habilitations/routes.declarees.test.js` parcourt toutes les routes montées sur l'app Express et échoue si l'une n'exige ni un droit nommé de `matrice.js`, ni une entrée justifiée de la liste blanche (`tests/habilitations/routesDeclarees/` : routes publiques, techniques, adaptateurs de l'ancien contrôle jusqu'au lot f, « soi » quand le contrôle est dans le contrôleur ou le service). Il échoue aussi sur un droit inconnu, un montage nouveau, ou une entrée obsolète ou déjà couverte : la liste ne fait que diminuer. Une route nouvelle se déclare donc dans la même PR.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| ADM-01 | Habilitations à portée : un droit vaut pour une filière, un niveau, un cycle ou toute l'école | ME-12 | 3 | M | VSC-01 | à faire |
| ADM-02 | Panneau de configuration de l'école : réglages du moteur montrés à l'école (le reste reste au profil), aperçu puis appliquer ; avec MOT-13c, l'écran « Règles de génération ». Trois étapes : 02a serveur, 02b page Réglages et Historique, 02c Règles de génération ([conception](../../conception/administration/adm-02-configuration.md)) | ME-2c | 3 | L + M | MOT-01, Q-04 (tranchée par le plan) | à faire |
| ADM-03 | Import : zone de préparation, contrôles, tout ou rien, classeur unique, clés naturelles ; le classeur porte la classe et le groupe de langue | ME-9 | 3 | L | VSC-01, VSC-07 | à faire |
| ADM-04 | Assistant de démarrage avec un modèle par type d'école (EP-1) ; le modèle collège crée les groupes de langue, prêts pour l'import | ME-10 | 3 et 5 | L | ADM-02, ADM-03, UIX-01 | à faire |
| ADM-05 | Rôle parent : compte facultatif, lien prouvé avec l'enfant, droits par enfant | — | 6 | M | VSC-02, PLA-11 | à faire |
| ADM-06 | Clôture d'une année (lecture seule) et préparation de la suivante : passage des élèves, groupes reconduits (EP-8) | ME-19, ME-20 | 7 | L + M | VSC-02 | à faire |
| ADM-07 | Enseignants partagés entre écoles : heures « occupé » fédérées | ME-13 | 7 | M | PLA-11 | à faire |
| ADM-08 | Annuaire de l'école | ME-8b | — | M | — | reporté |
| ADM-09 | Échanges OneRoster | ME-9b | — | M | ADM-03 | reporté |
| ADM-10 | Champs et listes propres à l'école, sans code : champs ajoutés aux fiches élève, enseignant et candidature, listes de valeurs ; repris par l'import, les exports et les modèles de documents | — | 5 | L | VSC-01, ADM-02 | à faire |
| ADM-11 | Fériés selon le pays : l'école choisit son pays, ou aucun, et le Calendrier propose les fériés de ce pays (EP-5, décision du chef du 21 nov.) | — | 3 | M | ADM-02 | code écrit, migration 0098, à relire |
| ADM-12 | Date de naissance d’un étudiant, pour répondre « majeur ou non » ([plan](../../conception/administration/adm-12-date-naissance.md)) | — | libre | M | — | plan validé le 29 déc., à faire (migration 0139) |

## Critères de « terminé »

- **ADM-02** (proposé par le plan, validé le 22 nov.) :
  - une personne de l'administration d'une école du supérieur règle seule, depuis le panneau, chaque réglage que le calcul ou les contrôles lisent et que l'école peut changer (cinq réglages, six règles souples du profil, ses contraintes déclarées), sans copie du catalogue dans le site ;
  - une seule source : la génération, la saisie manuelle et les examens lisent ces réglages dans MP-1 ; l'ancienne route d'écriture refuse ; le problème envoyé au solveur est identique avant et après la bascule ;
  - chaque refus sous son champ, traduit par son code ; l'aperçu dit ce qui change et quand cela vaut ; deux applications simultanées : la seconde reçoit 409 et recharge ;
  - l'historique se lit, une version s'annule, une version future s'annule avant sa date ; appliquer, abandonner et annuler vont au journal de sécurité, sans valeur ;
  - l'onglet « Règles de génération » crée une contrainte à partir des six modèles, montre sa phrase dans la langue de la personne, le contrôle de place et la liste « Déjà pris en compte » avec l'état de chaque règle ;
  - trois clics au plus, axe-core sans violation, parcours verts en français et en anglais, charte d'UIX-10b ; premier chargement mesuré dans les PR de 02b et 02c.
- **ADM-01** : un responsable de niveau ne voit ni ne modifie rien hors de son niveau. Un test par route touchée.
- **ADM-03** : un fichier de 300 élèves avec dix erreurs volontaires est refusé avec dix messages lisibles ; corrigé, il passe en entier ou pas du tout. Une langue en double pour le même élève est l'une de ces erreurs, et le message nomme l'élève.
- **ADM-04** : la mesure EP-1 est faite par une personne extérieure et notée. Le modèle collège lui propose des groupes de langue vides, et l'import ADM-03 les remplit.
- **ADM-05** : le lien parent-enfant ne se crée que par l'école ; deux parents séparés ont chacun leurs droits. Les règles sont validées avec le juriste (revue A-6).
- **ADM-06** : une école de démonstration passe d'une année à l'autre en moins d'une demi-journée, et l'année close reste lisible.
- **ADM-10** : un champ ajouté par une école n'existe pas pour une autre ; il passe dans l'import, l'export complet (PLA-12) et un modèle de document.
- **ADM-11** : une école sans pays choisi ne voit aucun bouton de fériés nommant un pays ; une école qui choisit un pays reçoit ses fériés, les fêtes à date mobile restant « à confirmer ». Aucun texte de l'interface ne nomme un pays par défaut.

## Exigences produit

EP-1, EP-2, EP-6, EP-8.

## Références

- Archives : [comptes et années](../../archives/plans/planner-multi-etablissements/11-comptes-et-annees.md), [configuration et import](../../archives/plans/planner-multi-etablissements/05-configuration-import.md)
