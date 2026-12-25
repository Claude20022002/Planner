# Annexes

Les annexes donnent les sources du cahier (A), les variables d'environnement qui structurent une installation (B), la façon de relire le cahier (C), les décisions du chef du 9 au 24 décembre (D) et les routes de l'API (E).

## Annexe A. Sources du cahier

| Sujet | Fichier |
|---|---|
| Plan, étapes, exigences produit | `docs/plan/README.md` |
| État des fonctions | `docs/plan/suivi.md` |
| Décisions et questions ouvertes | `docs/plan/decisions.md` |
| Modules | `docs/plan/modules/*.md` |
| Produit rôle par rôle | `docs/plan/prd-par-role.md`, `docs/plan/app-flow.md`, `docs/plan/design-brief.md` |
| Feuille de route du pilote | `docs/plan/feuille-de-route.md` |
| Conformité | `docs/plan/conformite.md`, `docs/conformite/` |
| Envois sortants | `docs/envois-sortants.md` |
| Architecture | `docs/architecture/vue-d-ensemble/`, `docker-compose.yml`, `deploy/vps/` |
| Déploiement | `DEPLOIEMENT.md` |
| Serveur de référence | `docs/recette/serveur-2026-11.md` |
| Mesures du solveur | `docs/conception/moteur-planification/mesures.md` |
| Mesure E6 du solveur (protocole gelé) | `bench/tasks/E6-PROTOCOLE.md`, révision `e2a37cba` (branche d'étude `etude/mot-14-e6`, pas encore sur `main`) ; verdict d'E6b dans `docs/plan/decisions.md` (20 déc.) |
| Routes de l'API | `backend/routes/`, montées dans `backend/app.js` |
| Sauvegardes et supervision | `docs/recette/essais-restauration.md`, `docs/recette/essais-supervision.md` |
| Études de marché | `docs/etude-marche/` |

Table: Les sources du cahier, par sujet.

## Annexe B. Variables d'environnement structurantes (sans valeurs)

| Variable | Rôle |
|---|---|
| `APP_TIMEZONE` | fuseau de l'école ; obligatoire, sans valeur par défaut |
| `SOLVER_URL` | adresse interne du solveur |
| `SOLVER_MOTEUR` | moteur du solveur : Timefold (sans réglage) ou noyau (en production depuis le 21 déc.) |
| `IA_URL`, `IA_MODELE`, `IA_CLE` | fournisseur d'IA ; vides, rien ne part |
| `SMTP_*`, `EMAIL_*` | courriel ; vides, rien ne part |
| `PUSH_DISABLED`, `PUSH_CONTENU` | notifications : éteindre, ou texte complet |
| `MOTS_DE_PASSE_FUITES` | contrôle des mots de passe divulgués |
| `SUPERVISION_TOKEN`, `SUPERVISION_SEUIL_ERREURS` | accès aux mesures, seuil d'alerte |
| `SUPPORTS_COURS_STOCKAGE` | où se rangent les supports de cours |

Table: Les variables d'environnement structurantes.

## Annexe C. Comment relire ce cahier

1. Chaque partie cite ses sources ; vérifier la date de la source.
2. Un chiffre sans mention de provenance est un défaut : le signaler.
3. Une mesure « à mesurer » n'est pas une valeur par défaut : ne pas la remplacer par une estimation.

## Annexe D. Décisions du chef de projet, du 9 au 24 décembre 2026

Le fichier `docs/plan/decisions.md` de la branche de coordination (`doc/coordination-2026-12-14-soir`, état du 24 déc., 22 h 55, le dernier avant le point d'arrêt de 23 h 35) porte les décisions du chef sur cette période ; les réponses du chef de la fin de soirée sont dans le plan de QUA-18 (`docs/conception/qualite/qua-18-maj-24-dec.md`). Le tableau les regroupe par thème, sans les recopier. On retrouve chaque décision dans ce fichier par sa date et son heure. Les décisions du coordinateur ne sont pas reprises ici : réversibles et limitées à un module, elles restent dans le fichier. Les décisions qui touchent la sécurité n'y figurent que pour ce qui est corrigé et publié.

| Date | Thème | Ce que le chef a décidé | Parties touchées |
|---------|--------------|----------------------------------------------------------------|-------------|
| 9 déc. | Ordre du travail | Bloc D ouvert : « on finit l'app et ses écrans ». Le mobile passe d'abord, l'interface se conçoit par rôle, l'IA par rôle. | 4, 11 |
| 10 déc. | Coordination | Le coordinateur reprend tout le projet. Ordre : D (mobile), puis B (rôles et droits). C (studio) en pause. | 11 |
| 11 déc. | Conformité | QUA-17 : référentiel loi 09-08, RGPD, OWASP ASVS 5.0.0 niveau 2. Deux skills juridiques à écrire. | 7 |
| 11 déc. | Bibliothèque | BIB-07 coupée en deux. BIB-07a : le chemin natif des supports, sans StudyLib. Au plus 2 dépôts en cours par serveur. | 6 |
| 11 déc. | Charte | Audit de design du mobile (MOB-15) et charte du téléphone (MOB-15b). L'arabe reste hors du sélecteur du site tant qu'il n'est pas relu. | 6, 7 |
| 12 déc. | Cap | La version C est l'application mobile. La version B est en pause. Ensuite, la planification avec l'IA. | 4, 11 |
| 12 déc. | Studio | « Le même studio que nOS, dans le style de Planner » : simple, en quelques clics, un glisser fluide. | 4, 6, 8 |
| 12 déc. | Interface et code | Focus bien visible, aucun doublon, le strict nécessaire par portail. Guides du web moderne et OWASP pour tous les agents. | 7 |
| 12 déc. | Dépôt | Le dépôt redevient public. Le 13 déc. : protection de `main` (PR obligatoire, contrôles requis, revue du propriétaire). | 10 |
| 12 déc. | Dépôts de fichiers | Coupure après 120 s sans progrès, 10 min au plus, réponse 408. Le 13 déc. : plan du relais des dépôts visé. | 7, 9 |
| 13 déc. | Mobile | Avenant 5 de la version C : barre Aujourd'hui · Planning · Scanner · Applications · Compte. Pièces jointes, liens, signatures. | 6 |
| 13 déc. | Événements et projets | Supports des événements (migration 0116). Projets de filière VSC-15 (0117), puis VSC-15b visé le 14 déc. | 6 |
| 14 déc. | Notes | VSC-08 ouverte et visée : évaluations, crédits, jurys et relevé de notes du supérieur (0119). Avenant 2 le 16 déc. (0122). | 6 |
| 15 déc. | Mesure d'audience | EXP-10 : statistiques agrégées, sans profil individuel, mineurs exclus par un réglage d'école. | 7 |
| 16 déc. | Documents | DOC-03, avenant 1 : délivrance par la scolarité, documents soumis au règlement des frais (0121). | 6 |
| 16 déc. | Code tiers | Aucun code d'Odoo ni de Moodle n'est copié : on reprend les idées et les formats, pas le code. | 8 |
| 16 déc. | Mobile, enseignant | Un membre de l'équipe garde la version enseignant. bcrypt natif remplace bcryptjs, avec un coût inchangé. | 6, 8 |
| 17 déc. | Retour sur une séance | Plan visé, puis son avenant (0123) : séparer la trace de participation de la réponse. | 6, 7 |
| 17 déc. | Assistant IA | IAG-02 : pas de RAG pour planifier. Le serveur fait des lectures exactes. | 8 |
| 17 déc. | Données de l'école | Ne demander que l'essentiel (salles, effectifs, groupes), rien de ce qu'on peut fabriquer. | 4 |
| 17 déc. | Dépôt public | Toujours de quoi vérifier qu'aucun secret ni document sensible ne part : contrôle au commit et en CI. | 7, 10 |
| 18 déc. | Mise en ligne | Planner en production sur le serveur Debian, à côté d'un service voisin, par images et `deployer.sh`. Fuseau du pilote fixé. | 9, 10 |
| 18 déc. | Mobile, enseignant | MOB-16 (le professeur sur mobile) : réponses aux dix questions du plan. MOB-17 (accueil illustré) visé. | 6 |
| 18 déc. | Solveur | Le cas réel d'abord, en local, puis E6b sur le serveur de référence. Budget d'E6 : 60 s, 3 répétitions. | 9 |
| 19 déc. | Méthode | Concevoir par rôle : se mettre dans le rôle, lister ses tâches, puis les outils. Ce cahier des charges est demandé. | 5, 6 |
| 21 déc. | Solveur | E6c réussie : le noyau passe en production (bascule faite le 21 déc. à 16 h 27). | 9 |
| 21 déc. | Droits | Avenant d'ADM-01 des 175 routes absentes visé, Q1 à Q17. | 7 |
| 21 déc. | Textes | Règle RI-60, bloquante : les textes montrés à l'utilisateur suivent les règles du skill `unslop`. | 7 |
| 21 déc. | Studio | « Construisons le studio avec tout ce qu'il faut. » Visas de la vision du studio et d'EDT-09. Assistant : détecteur de noms d'étudiants. | 6, 8 |
| 21 déc. | Sauvegardes et stockage | Sauvegardes quotidiennes visées. Étude du stockage des fichiers, après l'archivage de MinIO communautaire. | 10 |
| 22 déc. | Serveur | Passage à l'image `pgsty/silo` et plan du second PC de calcul visés. | 9, 10 |
| 22 déc. | Mobile | Bilan de l'application : la première version publiable part sans notifications. Tranche B de MOB-21 validée. | 6, 11 |
| 23 déc. | Mobile, enseignant | MOB-23 : applications de l'enseignant sur le téléphone ; plans des lots 1 et 7a visés. | 6 |
| 23 déc. | Sécurité | QUA-19, audit complet : dépôt, CI, réglages de GitHub et serveur. Délais de correction de 72 h, 7 jours et 30 jours selon la gravité (CVSS 4.0). | 7, 12 |
| 23 déc. | Studio | Plan de travail d'E3 visé : E3a pour le serveur, puis E3b pour les écrans. | 6, 11 |
| 24 déc. | Studio | « Séances placées » se compte en heures (« 408 h placées sur 420 h prévues »). | 6 |
| 24 déc. | Blocs | Le bloc C est rouvert jusqu'à la fin d'E3. Création du bloc F. Recompte du bloc A : EXP-02 et EXP-03 sont faits. | 11 |
| 24 déc. | Organisation | Une équipe de nuit, puis deux coordinateurs, un par IDE, avec une boîte de co-coordination. `--admin` délégué dans des limites. | 11 |
| 24 déc. | Ce cahier | Version 1.3, captures dans le dépôt, mesures existantes reprises, décisions en annexe. | toutes |
| 24 déc. | Dépendances | Alertes Dependabot indirectes : trois lots dans trois branches, chacun relu avant d'être poussé. | 7, 12 |
| 24 déc. | Solveur | P3 non retenue (médiane 0,977, pour un seuil de 0,95). P2, puis M0, lancés par le chef. | 9 |
| 24 déc. | Mobile, enseignant | MOB-16 lot 2 visé (10 h 14) : annonces du groupe, depuis la classe et depuis la séance. | 6 |
| 24 déc. | Studio | E4, réponses aux questions 1 et 2 (14 h 18) : le classement des commandes de la vision, le test de cinq planificateurs pendant l'essai ; le clic sur une case occupée dépose la séance choisie, pour un compte qui écrit. | 6 |
| 24 déc. | Assistant IA | Étude des modèles ouverts, dix réponses (14 h 27 à 14 h 32) : le fournisseur visé ne change pas, un modèle ouvert de réserve se choisit au banc, licence Apache 2.0 ou MIT en production. Avenant de l'étape 2 d'IAG-02 visé (vers 15 h 07) ; plan de l'étape 3 visé (vers 21 h 29, 12 entrées de cache par école). | 8 |
| 24 déc. | Solveur | P2 non retenue (vers 14 h 35), sa branche est gardée. P1 non retenue (vers 21 h 25) : `SOLVER_RECHERCHES` reste à 1. | 9, 13 |
| 24 déc. | Vitrine | Le rouge de la vitrine se corrige en refaisant la capture de l'attente et les boucles (vers 19 h 15). | 6 |
| 24 déc. | Sécurité | Plans courts de QUA-19 et d'EXP-08 visés (14 h 30 à 14 h 36), détail hors du dépôt. Deux correctifs fusionnés (22 h 39, 22 h 40). | 7 |
| 24 déc. | Ce cahier | Version 1.4 (vers 23 h 10) : tous les travaux du jour, puis une passe de style et de forme, puis le PDF. | toutes |

Table: Les décisions du chef de projet, du 9 au 24 décembre 2026, par thème.

## Annexe E. Routes de l'API, par fichier

Le tableau suivant est produit par `routes-api.mjs` à partir de `backend/routes/`, à la date de la version du document. Il ne recopie pas le code : il compte. Une ligne par fichier de routes, avec :

- le préfixe, lu dans le commentaire de tête du fichier, ou dans la constante de montage qu'il exporte, sinon dans l'appel `app.use()` de `backend/app.js` qui le monte ; un sous-routeur prend le préfixe du routeur qui le charge ;
- le nombre de routes par verbe HTTP (`GET` lit, `POST` crée ou agit, `PUT` et `PATCH` modifient, `DELETE` retire) ;
- le rôle, recopié du commentaire de tête du fichier, suivi du nom du fichier.

Un fichier qu'aucun autre ne charge est marqué « non monté » : ses routes ne sont pas servies et ne comptent pas dans le total. Le détail d'une route (droits, paramètres) se lit dans son fichier. Les gardes communes (session, protection CSRF, limite de débit, choix de l'établissement) sont posées dans `backend/app.js`, avant les routeurs.
