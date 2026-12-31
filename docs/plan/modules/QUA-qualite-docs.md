# QUA · Qualité du code, tests et documentation

**Objet** : ce qui garde le projet sain, quel que soit le module :
- règles de code ;
- tests et CI ;
- choix de la pile ;
- documentation d'entrée ;
- branches mortes ;
- données à ne pas versionner.

## Ce qui existe

- **Contrôle des dépôts (S6, version C)**. Neuf routes utilisent un lecteur borné et le contrôle du type réel avec leurs listes de formats. Le contrôle distingue les familles Office et les pistes des conteneurs média. Les deux dépôts des cours reliés à StudyLib relèvent de BIB-07. [Conception](../../conception/qualite/dep-controle-depots.md)
- **Règles de code** : dans [README du plan, § 5](../README.md). La règle `max-lines` de `backend/eslint.config.js` signale les fichiers trop longs, en avertissement. La règle R-2 (#137) limite l'accès à la base à `models/`.
- **Tests** :
  - unitaires du serveur, plus de 270 ;
  - intégration du serveur sur MySQL 8.4, plus de 500 ;
  - site ;
  - application mobile ;
  - solveur ;
  - parcours de démonstration (Playwright) dans la CI ;
  - le modèle des tests locaux est dans `DEPLOIEMENT.md`.
- **CI** : `.github/workflows/ci-cd.yml`. **`main` n'est pas protégée** : on a déjà fusionné une PR rouge (#127).
- **Signalement des failles** : `SECURITY.md` à la racine (QUA-08) : signalement privé de GitHub, 7 jours et 90 jours au plus. Le formulaire du site viendra avec VIT-02.
- **Documentation d'entrée périmée** :
  - `README.md` : nombres de tests anciens ; « retrait du multi-tenant », contraire au plan ; devoirs pour les étudiants ;
  - `PRODUCT.md` : « jury PACTE » ; « pas d'application mobile » ; deux bâtiments d'HESTIM.
- **Pile** : confirmée le 13 novembre, sous condition que D-01 tienne ([pile.md](../../conception/qualite/pile.md)) ; montées de version listées, non décidées.
- **Heure de l'école** (M-10, correctif de l'étude EP-18, 22 nov., [plan](../../conception/qualite/qua-decalage-ecole.md)) : le serveur lit le fuseau dans `APP_TIMEZONE`, en un seul endroit (`backend/config/fuseau.js`) et sans défaut de pays. En production, il refuse de démarrer sans lui. Il rend la table des décalages de l'école, changements d'heure compris, dans `GET /api/etablissement`. Le site et l'application la lisent (`shared/dates.js` : `configurerHorloge`, `maintenantEcole`). Une garde (`backend/tests/utils/fuseauEnDur.test.js`) refuse tout fuseau écrit en dur, et le parcours `horlogeEcole.spec.cjs` essaie une école à UTC+1.
- **Contrôleurs trop longs** : `authController` (759 lignes), `statistiques` et `emploiDuTemps` (512 chacun), `etudiant` (443).
- **Données personnelles** : `docs/users.xlsx` (noms, adresses, mots de passe) a été retiré de l'arbre le 7 novembre, mais **il reste dans l'historique d'un dépôt public**.
- **Envois sortants** (code lu le 15 nov.) : IA (`backend/services/ia/client.js`), notifications par Expo (`backend/services/push.js`), courriel (`backend/utils/sendEmail.js`), sauvegardes vers B2 (`deploy/vps/sauvegarder.sh`). Aucune télémétrie ; Sentry n'est qu'un commentaire. Liste publique : [docs/envois-sortants.md](../../envois-sortants.md) (QUA-09, 16 nov.), mise à jour par QUA-10 avec le push générique par défaut, les destinations explicites de l’IA et du courriel et le résumé au démarrage.
- **Signalement des failles** : pas de `SECURITY.md`.
- **Poids du premier chargement** (M-9, correctif hors chantier, 26 nov., [plan](../../conception/qualite/fix-qua-poids-application.md)) : gzip reste, avec `gzip_vary`. Pas de brotli. La bibliothèque d'animation ne part qu'avec le lanceur. L'état vide apparaît en CSS.
- **Exemple de configuration** (Q-37, correctif hors chantier, 26 nov., [plan](../../conception/qualite/fix-neutralite-env-example.md)) : `backend/.env.example` ne nomme plus l'école pilote. `verifier-neutre` lit ce fichier, commentaires compris. Les identifiants techniques en minuscules restent.
- **Guides d'installation** (correctif hors chantier, 26 nov., [plan](../../conception/qualite/fix-neutralite-docs.md)) : `DEPLOIEMENT.md` ne nomme plus l'école pilote dans les exemples. `verifier-neutre` lit ce fichier en entier. `README.md` et les noms techniques restent.

- **Mes affectations** (correctif hors chantier, 26 nov., [plan](../../conception/qualite/fix-mes-affectations-useeffect.md)) : la page charge les séances par identifiant enseignant, conserve la pagination et ignore les réponses des chargements annulés. Le nombre de requêtes est couvert par le test unitaire.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| QUA-01 | `README.md` et `PRODUCT.md` à jour : produit pour toute école, modules, tests, installation | R-4, I-1 de la revue | libre | M | — | à faire |
| QUA-02 | Découper les contrôleurs trop longs, sans changer leur comportement, chacun couvert par ses tests | A-6 | libre | M par contrôleur | — | en cours : `salleController.js` découpé le 6 déc. (233 → 125 lignes brutes, règles dans `services/planning/salles.js`, exemption ESLint retirée ; [fiche de session](../../sessions/2026-12-06-refactor-qua-02-salle-controller.md), PR #369) ; huit contrôleurs restants, une branche chacun |
| QUA-03 | Clore l'étude de la pile : une page de critères, la décision du 4 novembre (rien ne change) confirmée ou rouverte | A-4 de la revue | 1 | S | — | en cours : étude faite le 13 nov. ([pile.md](../../conception/qualite/pile.md)), à fusionner |
| QUA-04 | Reste des dates : plus aucun `toISOString().slice(0,10)` (dans `exportEmploiDuTemps.js`) | B-2 | libre | S | — | en cours : code fait |
| QUA-05 | Supprimer les branches et les dossiers de travail morts, après vérification de leur contenu ; fermer #40 | C-1, P-57 | libre | S | — | à faire |
| QUA-06 | `docs/users.xlsx` : si les personnes sont réelles, prévenir l'école, changer les mots de passe des comptes concernés s'ils existent encore, puis décider de la réécriture de l'historique (Q-14) | 0-1, A-1 | 0 | S | — | fait : personnes fictives, décision du 8 nov. |
| QUA-07 | Protéger `main` : CI verte exigée avant de fusionner (Q-15) | — | 0 | S | — | fait : 6 contrôles exigés, constaté le 8 nov. |
| QUA-08 | `SECURITY.md` (comment signaler une faille, délai de réponse) et signalement privé de GitHub ouvert sur le dépôt (décisions du 15 et du 16 nov.) | — | libre | S | — | en cours ([plan](../../conception/qualite/qua-08-security.md)) |
| QUA-09 | Liste publique des envois sortants de Planner : destinataire, données envoyées, raison (EP-13, décision du 15 nov.) | — | libre | S | — | en cours ([plan](../../conception/qualite/qua-09-envois-sortants.md), validé le 16 nov.) : liste écrite, à fusionner |
| QUA-10 | Aucun envoi implicite chez un tiers : (a) plus de destination par défaut vers DeepSeek (texte de l'IA), OpenAI (médias) ni `smtp.gmail.com` (courriel) une fois la clé ou le compte réglé ; (b) texte générique chez Expo par défaut, contenu détaillé sur choix de l’école. Le lecteur pdf.js relève de MOB-09 (EP-13, décision du 16 nov.) | — | libre | S | QUA-09 | **fait** (#241, fusionnée le 21 nov.) : destinations explicites, push générique par défaut, résumé des envois au démarrage ; avant le déploiement, le `.env` du serveur nomme ses destinations |
| QUA-11 | Aucune adresse réelle dans `deploy/` : les adresses de l'installation écrites en dur dans `deploy/vps/appliquer-maj.sh` et `appliquer-quiz.sh` sont lues dans le `.env` du serveur ; `scripts/verifier-neutre.mjs` lit aussi `deploy/` (décision du 16 nov.) | — | libre | S | — | à faire |
| QUA-12 | Aucun secret dans les journaux : sans compte de courriel réglé, `sendEmail` écrit aujourd'hui tout le courriel dans le journal du serveur (`backend/utils/sendEmail.js:84-88`), liens d'invitation et de réinitialisation compris ; en production, seuls le destinataire et le sujet sont écrits (décision du 16 nov.) | — | libre | S | — | à faire |
| QUA-13 | Six profils de recette sur base neuve, du premier administrateur à l’usage de chaque rôle, avec rapport et captures | — | libre | L | PLA-03a, EXP-06 et construction des manques de l’étude par rôle | plan validé ([conception](../../conception/qualite/qua-13-recette-automatique.md)) ; **lot a** (administration, base neuve → premier mois publié) codé sur `test/qua-13-recette-automatique` : `npm run test:recette` (`frontend/tests/recette/`), 27 étapes réussies et 4 attendues (ADM-A11, fériés du pays, jouée depuis la fusion d'ADM-11), verdict vert ; flux de CI au visa du chef |
| QUA-14 | Les parcours de l'appel ne cassent plus quand minuit passe entre la préparation des données et le test | — | libre | S | — | code fait ; preuve faite par Claude n° 1 (rouge sur `main`, vert avec le correctif, après minuit : fiche 17 de `etude/mot-14-banc-solveur`) ; PR ouverte |
| QUA-15 | Dates et mémoire des tests d’intégration | — | libre | M | — | en cours. Le jeu commun calcule sa séance et son année scolaire. Les vérifications ciblées au 5 janvier passent. La preuve complète à cette date et le commit mémoire restent ouverts. [Plan](../../conception/qualite/qua-15-tests-dates-memoire.md) · [fiche](../../sessions/2026-12-10-fix-qua-15-tests-dates-memoire.md) |
| QUA-16 | Le produit décrit rôle par rôle : (a) PRD par rôle ; (b) app flow ; (c) design brief court et feuille de route remise à jour (décision du chef du 11 déc.) | — | libre | L | ADM-01 (plan) | **fait** (#482, fusionnée le 11 déc.) : [plan](../../conception/qualite/qua-16-prd-app-flow.md) ; [PRD](../prd-par-role.md), [app flow](../app-flow.md), [design brief](../design-brief.md), [feuille de route](../feuille-de-route.md) |
| QUA-17 | Plan de conformité : loi 09-08 (CNDP), RGPD, OWASP ASVS niveau 2 ; registre des traitements, sous-traitants, droits des personnes, violation de données, AIPD (décision du chef du 11 déc.) | — | libre | L | QUA-09 | **fait** (#485, fusionnée le 11 déc.) : [plan](../../conception/qualite/qua-17-conformite.md) ; [conformité](../conformite.md), [registre des traitements](../../conformite/registre-traitements.md), [grille ASVS](../../conformite/asvs-5.0-niveau-2.md), [fiche d'installation](../../conformite/fiche-installation-modele.md) |
| QUA-17d | Deux skills pour les agents : `protection-donnees` (loi 09-08, RGPD : registre, base légale, minimisation, durée et purge, mineurs et santé, envois sortants, droits des personnes, journaux, AIPD) et `juridique` (pages légales, CGU et CGV, contrat de sous-traitance, licences des dépendances et des médias, prospection, propriété intellectuelle) ; ils renvoient à `conformite.md` et à `docs/conformite/` (décision du chef du 11 déc.) | — | libre | S | QUA-17 | **fait** (#486, fusionnée le 11 déc.) : [conception](../../conception/qualite/qua-17d-skills-juridiques.md) ; skills `.claude/skills/protection-donnees/` et `.claude/skills/juridique/` |
| QUA-18 | Cahier des charges d'ingénieur de Planner, tenu à jour : contexte, problématique, besoins, architecture, **besoins matériels et infrastructure mesurés**, exploitation, risques, recette ; source Markdown, PDF par pandoc et XeTeX (demande du chef du 19 déc.) | — | libre | L | — | **V1.2 écrite** (20 déc. : résultats d'E6b, annexe des routes de l'API, machine de mesure du solveur) sur `doc/qua-18-cahier-des-charges`, relecture du coordinateur à faire : [plan](../../conception/qualite/qua-18-cahier-des-charges.md) ; [source](../../cahier-des-charges/README.md). L'essai de charge et la contre-mesure d'E6 entreront à une révision suivante |
| QUA-19 | Audit de sécurité complet (dépôt, CI et GitHub, serveur Debian) et durcissements : Dependabot, CodeQL requis, audit du mobile dès « haute », secrets de l'historique ; failles en avis privés jusqu'au correctif (demande du chef du 23 déc.) | — | libre | L | QUA-17 (grille ASVS) | En cours. Lot 0 fait (#620) ; correctif du mobile fait (#635, fusionnée le 23 déc.). Lots serveur 1a, 1b, 2 et 4 préparés pour relecture. Lots 3 et 5 prêts en local pour relecture et recette. [Plan d'audit](../../conception/qualite/qua-19-audit-securite.md), [plan serveur](../../conception/qualite/qua-19-durcissement-serveur.md), [fiche des lots 3 et 5](../../sessions/2026-12-24-fix-qua-19-lots-3-5.md). |
| QUA-20 | Accélérer la remise à zéro de la base d’intégration en conservant le schéma et les données après migrations | — | libre | S | — | PR ouverte (`test/qua-20-reset-base`) : la base est migrée une fois par lancement de Jest, puis remise à zéro depuis une photo. La médiane d'une remise à zéro passe de 40,5 s à 11,3 s, au-dessus du repère de 3 s, ce qui est relevé dans la fiche. Garde à 6 sur 6, preuve rouge, 22 suites d'intégration vertes. [Plan](../../conception/qualite/qua-20-reset-base.md) · [Fiche](../../sessions/2026-12-23-test-qua-20-reset-base-2.md) |
| QUA-21 | Contrôle commun et strict des entrées du serveur, en douze étapes ([plan](../../conception/qualite/qua-21-controle-entrees.md)) | — | libre | L | QUA-19 | plan validé le 28 déc., étape 1 à commencer |

## Critères de « terminé »

- **QUA-01** : une personne nouvelle installe le projet en local avec le seul `README.md`.
- **QUA-03** : chaque partie de la pile a son verdict, appuyé sur des faits datés et sourcés ; la décision du 4 novembre est confirmée ou rouverte dans [decisions.md](../decisions.md), avec ses conditions de réouverture ; PLA-01 ne dépend plus de QUA-03.
- **QUA-02** : aucun contrôleur ne dépasse 200 lignes ; la suite complète passe sans changer un seul test.
- **QUA-05** : `git branch -a --no-merged main` ne liste que des branches en cours, chacune avec sa ligne dans [suivi.md](../suivi.md).
- **QUA-07** : une PR rouge ne peut plus être fusionnée.
- **QUA-08** : `SECURITY.md` est sur `main` et promet un accusé de réception sous 7 jours, un correctif ou un avis publié sous 90 jours au plus (décision du 15 nov.) ; le chef a ouvert le signalement privé dans les réglages du dépôt.
- **QUA-09** : chaque envoi sortant trouvé dans le code (clients HTTP, SMTP, SDK de services) figure dans la liste ; le modèle de PR demande si la PR en ajoute un.
- **QUA-10** : une clé ou un compte sans adresse n'envoie rien, et le journal le dit ; aucun nom de personne ni motif ne part chez Expo sans que l'école l'ait choisi ; un test fige chaque point ; la liste des envois sortants est à jour.
- **QUA-11** : aucun nom de domaine réel dans `deploy/` ; `verifier-neutre` lit `deploy/` et échoue si une adresse réelle y revient ; `appliquer-maj.sh` et `appliquer-quiz.sh` vérifient toujours les mêmes adresses, lues dans le `.env`.
- **QUA-12** : en production, aucun lien secret ni corps de courriel dans le journal du serveur ; un test le fige.
- **QUA-14** : un passage de minuit pendant la suite ne fait échouer aucun parcours ; la preuve hors CI est rouge sur les tests d'avant le correctif et verte après.
- **QUA-18** : les 14 parties écrites, chacune avec ses sources ; au moins 6 diagrammes légendés et renvoyés dans le texte ; `generer.ps1` produit le PDF sur le poste du chef sans autre installation ; tableau des révisions, version et date dans le PDF ; chaque chiffre de la partie 9 porte sa provenance (mesuré, réel agrégé, configuré, calculé, décidé, à mesurer), aucun n'est inventé ; `verifier-neutre` passe, et `docs/cahier-des-charges/` ne contient aucune adresse IP, aucun nom de personne ni d'école réelle, aucune donnée de `donnees-terrain` ; liens relatifs valides. Révisions comprises : 1.1 (E6b, annexe D des routes de l'API) et 1.2 (machine de mesure du solveur, glossaire E6c et CX-33).
- **QUA-15**. La suite d’intégration passe en un seul lancement au jour courant et au 5 janvier 2027 simulé. La mémoire entre les suites est mesurée, expliquée et corrigée ou bornée.

## Références

- Archives : [assainissement](../../archives/plans/assainissement.md), [revue d'architecte](../../archives/plans/plan-produit/06-revue-architecte.md), [état des lieux des branches](../../archives/plans/plan-produit/01-etat-des-lieux.md)
