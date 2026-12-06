# Session du 2026-12-06 · ADM-01 · `feat/adm-01-habilitations`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session ouverte par le chef |
| Chantier | ADM |
| Dossier de travail | `..\travaux-planner\adm-01-habilitations` |
| Dernier commit | `9bcb7727` (le plan), puis cette fiche |

## Objectif de la session

Écrire la conception d'ADM-01 élargie le 6 déc. : les huit rôles métier, cumulables, une application par rôle, l'administrateur système technique seul, et la portée du responsable pédagogique. Aucun code.

## Plan

[docs/conception/administration/adm-01-roles-habilitations.md](../conception/administration/adm-01-roles-habilitations.md), avec son annexe [adm-01-routes.md](../conception/administration/adm-01-routes.md) (399 routes, un cas de test par route). **Non validé** : le chef a choisi la relecture du coordinateur d'abord, puis son visa (sécurité, migration, schéma partagé).

## Fait

- Relevé : 430 déclarations de routes extraites des 54 routeurs (399 montées et soumises à un contrôle), les contrôles de rôle faits dans une soixantaine de contrôleurs et de services, les 55 pages gardées du site, le mobile, ClassQuiz, StudyLib, le seed, `premier-admin`, les parcours.
- Seize questions au chef, plus quatre de précision après son tableau des acteurs : toutes les réponses sont dans le § 3 du plan.
- `9bcb7727` : le plan et son annexe, commités seuls.

## Vérifié

- `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.
- Aucun test lancé : rien n'est codé.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 16, 6a à 6d | voir le § 3 du plan | réponses du chef du 6 déc. | répondues |
| V1 à V8 | points proposés sans question à part (double authentification des anciens responsables, revendication `role` des jetons, lecture du référentiel, écarts à la matrice, bibliothèque, surveillants, avis aux administrateurs, `premier-admin`) | validés par le chef le 6 déc., tels que proposés | répondues |
| — | numéro de migration du lot a | demandé au coordinateur le 6 déc., après le visa | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : ADM-01 → **plan validé par le chef le 6 déc.** (V1 à V8 compris) ; numéro de migration à réserver ; taille L, découpée en lots a à f.
- Chantier ADM : ADM-01 en conception ; ADM-11 code écrit, à relire.

## Demandes du chef pendant la session, pour le coordinateur

Le chef a dit pendant la session : « on a beaucoup de retard, distribue les tâches ». Il a choisi (outil de questions) que **le coordinateur répartisse, sur la proposition de cette session**. Trois demandes en plus d'ADM-01 :

1. **Site vitrine** : il n'a pas été amélioré selon les recommandations du chef. Le coordinateur les retrouve (decisions.md, fiches VIT, étude 16), et les compare au site en ligne et à **usenos.org**. Une copie de usenos.org est sur le disque externe `G:\usenos` (5 déc.) : `index.html` (analyse), `medias.html` (48 vidéos, 168 visuels), `pages.html` (75 pages), `inventaire.json`, et des captures dans `G:\usenos\archives-planner\captures-nos-2026-12-05\` (`ordinateur\`, `telephone\`, `videos\`). Ensuite, il soumet au chef la liste de ce qui manque, avant de confier le travail. Le chef rappelle qu'il avait demandé des captures d'écran : celles de nOS existent ; celles de notre site, à comparer, restent à faire.
2. **Studio de planification (EDT-09)** : le chef demande où il en est. La conception de RLufwa est commitée le 5 déc. (`6b132cfc` sur `origin/etude/edt-09-studio-planification`, 253 lignes, « à valider »), sans code. Elle attend la relecture du coordinateur et le visa du chef. Elle doit tenir compte d'ADM-01 : le studio appartient au rôle 4 (responsable pédagogique, avec sa portée), et la direction valide avant publication (réponse 6b).
3. **Écrans de chaque rôle** : fonction **UIX à part, après le visa d'ADM-01** (choix du chef). Elle conçoit l'accueil, la grille et les rubriques de chaque rôle, à partir du § 4.5 du plan. Elle respecte les règles d'interface (RI-01 à RI-59) et la charte, avec des maquettes dans le dépôt. Numéro à donner par le coordinateur.

## Proposition de répartition (pour le coordinateur, après le visa)

Un seul propriétaire par fichier. `services/habilitations/matrice.js` est écrit **en entier par le lot a**, d'après le § 4.2 et l'annexe ; les lots c ne font que s'en servir.

| Lot | Contenu | Agent proposé | Dépend de | Fichiers à lui |
|---|---|---|---|---|
| a | socle serveur, migration, double authentification, compatibilité | Claude (cette fonction, modèle le plus capable : sécurité et migration) | visa, numéro de migration | `models/RoleCompte.js`, `models/PorteeRole.js`, la migration, `services/habilitations/*`, `middleware/habilitationMiddleware.js`, `authMiddleware.js`, `mfa.js`, `authController.js`, `jetons.js`, `oidc/provider.js` |
| b | comptes et rôles : API, panneau « Rôles », journal | Claude (même session, après a) | a | `userRoutes.js`, `userController.js`, `filiereController.js` (responsables), `pages/gestion/utilisateurs/RolesCompte.jsx`, `i18n/ressources/roles.*` |
| c1 | comptes, identité, configuration, statistiques | Codex | a | routeurs `users` (hors rôles), `etablissement`, `moteur*`, `parametres-planning`, `statistiques`, `journal-securite` et leurs tests |
| c2 | référentiel, préparation, enseignants, étudiants, planification, portée en 404 | Claude | a | routeurs `filieres`, `groupes`, `cours`, `composantes`, `enseignements`, `preparation`, `enseignants`, `etudiants`, `appartenances`, `calendrier`, `evenements`, `creneaux`, `affectations`, `conflits`, `generation-automatique`, `emplois-du-temps`, `examens`, `suivi`, et `services/planning/*` |
| c3 | changements, salles, présences, annonces, espace de cours, avis, surveillants | Codex ou agent de Cursor | a | routeurs `demandes-report`, `imprevus`, `disponibilites`, `salles`, `campus`, `reservations`, `presences`, `annonces`, `notifications`, `espace de cours`, `sondages`, `devoirs`, et `services/{presences,annonces,cours}/*`, `notificationHelper.js` |
| d | site : navigation par application, catalogue par rôle, garde par droit | agent de Cursor | b | `components/layouts/navigation/`, `catalogue.js`, `PrivateRoute.jsx`, `utils/droits.js` |
| e | revendication `roles`, seed, démo, `premier-admin`, parcours | Codex | c3 | `seed.js`, `demo/`, `premierAdmin.js`, `frontend/tests/parcours/` (aide de connexion) |
| EDT-10 | valider puis publier (réponse 6b) | à décider | c2 | à son plan |
| UIX-14 | écrans de chaque rôle | à décider | visa (conception), d (code) | à son plan |
| f | contraction | plus tard | une mise en production stable | migration à part |

Lots c1, c2 et c3 en parallèle après a ; d après b ; rendez-vous d'intégration à la fin de c3 (le test `routes.declarees` devient bloquant). **c2 attend la fusion de #391 (EDT-02) et de #392 (COU-04), et s'ordonne avec le code d'EDT-03 ; c3 attend #380, #390, #392 et #394** (tableau du § 9 du plan).

## Relecture du coordinateur (6 déc., #395)

Verdict « au chef ». Corrections reportées dans le plan (commit suivant) : V1 précisé (sort de l'ancien responsable sans double authentification, notifications créées par la migration, avis du chef à l'école pilote) ; V2 remplacé par la proposition du coordinateur (`admin` seulement pour `admin_systeme` ou les six rôles repris, sinon `enseignant` ou `personnel` ; descente refusée après une attribution hors migration) ; V8 ajouté (`premier-admin`) ; dépendances des lots c2 et c3 avec #380, #390, #391, #392, #394 et EDT-03 ; numéros EDT-10 et UIX-14. Lien avec `decisions.md` écrit au § 3 : le coordinateur écrit la ligne qui remplace « un seul rôle par compte » et « admin → administrateur système seul ».

## Reste à faire, dans l'ordre

1. Le coordinateur écrit la ligne de `decisions.md` qui remplace la première ligne « Rôles de Planner ».
2. ~~Visa du chef~~ : **validé le 6 déc.** (« je valide notre plan actuel et modifications »), V1 à V8 compris.
3. Numéro de migration demandé au coordinateur ; il écrit les fiches de mission des lots.
4. Lot a, sur cette branche.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\adm-01-habilitations" push -u origin feat/adm-01-habilitations
gh pr create --base main --head feat/adm-01-habilitations --title "ADM-01 : conception des rôles et des habilitations (plan à viser)" --fill
```

## Prompt de reprise

```text
Tu reprends ADM-01 (rôles métier et habilitations à portée) du chantier ADM, sur la branche
feat/adm-01-habilitations, dans le dossier ..\travaux-planner\adm-01-habilitations.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/regles-interface.md
(sur origin/doc/etude-planificateurs s'il n'est pas sur main), la conception
docs/conception/administration/adm-01-roles-habilitations.md, son annexe adm-01-routes.md
et cette fiche (docs/sessions/2026-12-06-feat-adm-01-habilitations.md).
Fait : plan et annexe commités (9bcb7727), seize questions et quatre précisions répondues par le chef.
Reste : plan validé le 6 déc. ; numéro de migration et fiche de mission du coordinateur, puis le lot a
(socle serveur, migration étendre puis contracter, aucun changement de comportement).
Questions en attente : aucune (numéro de migration chez le coordinateur).
Règles : pas de code hors du plan validé ; 403 hors rôle, 404 hors portée ; le serveur ne croit pas
le client ; fichiers sous 300 lignes (200 pour un contrôleur) ; fiche de session à jour ;
suivi.md jamais ; jamais de git push ; aucune ligne de co-auteur dans les commits.
```
