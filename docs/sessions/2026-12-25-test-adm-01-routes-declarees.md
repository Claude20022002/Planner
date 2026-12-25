# Session du 2026-12-25 · ADM-01 · `test/adm-01-routes-declarees`

| | |
|---|---|
| Fait par | équipe 6, sécurité (Claude Code, Opus 5.5, VS Code) |
| Chantier | ADM (bloc B) |
| Dossier de travail | `..\travaux-planner\adm-01-routes-declarees` |
| Base du travail | `origin/main` à `32700bd0` (aucune route, ni `app.js`, ni intergiciel changé sur `main` depuis, vérifié à 9 h 31) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Écrire puis coder le test `routes.declarees` d'ADM-01, parade au risque « une route oubliée garde l'ancien contrôle » (conception, § 10), sur la consigne du coordinateur du 24 déc. à 23 h 48.

## Plan

[adm-01-routes-declarees.md](../conception/administration/adm-01-routes-declarees.md) : visé par le chef le 25 déc. (les huit propositions du § 3) ; avenant du § 12 confirmé par le chef le 25 déc.

## Fait

- `51ac8872` : le plan. `d8d0b92a` : visa inscrit.
- `ee4035fa` : **E1**. Aide `backend/tests/habilitations/aides/parcoursRoutes.js` (parcours de la pile d'Express 4, chemins complets, gardes cumulées, montages) et test `backend/tests/habilitations/routes.declarees.test.js` : marquage des gardes par `jest.unstable_mockModule` sans modifier le serveur, contrôle du § 4.2, cas d'essai du § 8.
- `f620f305` : avenant du plan (§ 12). `aa9c8174` : avenant confirmé.
- `6bff661e` : **E2**. Liste blanche en cinq fichiers sous `backend/tests/habilitations/routesDeclarees/` : 23 publiques, 27 techniques, 120 adaptateurs (16 fichiers, avec `FICHIERS_ADAPTATEURS`), 225 « soi » (`soi-1.js` 100, `soi-2.js` 125). Une entrée par route, avec en commentaire sa ligne d'annexe (R…) ou d'avenant (A…). Test réel vert.
- Fichier du module ADM : une ligne « Test des routes déclarées » dans « Ce qui existe ».
- Fiches : `962d0528`, `b29fc882`, `b46ba84b`, `82be9c51`, puis ce commit.

## Vérifié

- **Test** : 9 sur 9 ; dossier `tests/habilitations` : 80 sur 80 ; linter propre sur les sept fichiers.
- **Suite unitaire complète du serveur** (sous le verrou, cache de Jest à moi) : 2 050 sur 2 051, 151 fichiers sur 152. La seule faute : `tests/utils/iaExtraction.test.js`, « bombe zip dont la taille déclarée ment », **dépassement du délai de 60 s** pendant la suite (archive de 210 Mo, fichiers en parallèle). Relancé seul : 14 sur 14, en 40 s. Sans lien avec ce travail : ni ce fichier ni son code ne sont touchés.
- **Mutations**, chacune temporaire et restaurée, chacune fait échouer un test :
  - E1, sur le test : marquage des droits retiré ; garde de préfixe appliquée partout ; droit inconnu ignoré ; entrée obsolète ignorée.
  - E2, sur l'app réelle : route nue ajoutée à `affectationRoutes.js` → « `GET /api/affectations/essai-mutation` (affectationRoutes.js) : ni droit nommé… » ; `exigerDroit("etudiants.lire")` retiré de `GET /api/appartenances` → la route est nommée ; entrée `GET /api/presences/miennes` retirée de `soi-2.js` → la route est nommée. Restaurées : 9 sur 9.
- L'aide relit l'app comme la mesure de départ : 640 déclarations, 269 avec un droit nommé.
- `verifier-sensible --indexe`, `verifier-neutre`, `git diff --check` à chaque commit ; recherche d'adresses IP dans les fichiers créés : aucune.
- **Revérifié à 9 h 46 contre `origin/main` à `9af441bb`** (5 commits après la base : #668, #673, #674, #679, #655) : aucun fichier de routes, ni `app.js`, ni intergiciel ; seul ajout côté serveur hors services, l'export `contexteDeLaRequete` de `contexte/etablissement.js`. Fusion d'essai sans commit, puis annulée : sans conflit, `tests/habilitations` 80 sur 80. Aucune route nouvelle à déclarer.
- Non lancé : la suite d'intégration (aucune base nécessaire : `app.js` se charge sans connexion).

## Écarts avec le plan

- **Ancien contrôle** : 16 fichiers et 120 routes, pas 15 et 117 : `services/planning/droits.js` est aussi un adaptateur du lot a. Avenant du § 12, confirmé.
- **Montages** : une fonction montée sans chemin dans un sous-routeur compte comme montage technique ; doublons numérotés. Avenant du § 12, confirmé.
- **Gardes de droit enveloppées** (journal des refus de la bibliothèque, lecture du studio, devoir à fichier) : invisibles au marquage, en catégorie « soi » avec le droit exigé écrit dans la raison (§ 12).
- **Taille** : l'aide a reçu `fichiersDesRouteurs` (119 lignes, moins de 150 visées) ; le test fait 198 lignes (moins de 200 visées).

## Questions

Aucune en attente. Observations hors du dépôt, pour le coordinateur : `boites\securite\2026-12-25-0131-routes-declarees-observations-e2.md` (écarts déjà écrits dans l'annexe, aucun bloquant).

## État laissé

- ADM-01 · test `routes.declarees` : **terminé et relu**. PR **#682** ouverte par le chef sur `9adf3c3e`. Verdict du coordinateur à 10 h 08 : prête pour la fusion une fois « Test Backend » vert (`boites\securite\2026-12-25-1008-verdict-682-routes-declarees.md`).
- CI de #682 sur `9adf3c3e`, lue à 10 h 26 : **« Test Backend » vert** (26 min 12 s), ainsi que tous les autres contrôles terminés ; « Parcours de démonstration » encore en attente.
- Fusion par le chef seul, à la fenêtre de 13 h (sécurité : pas de `--admin` délégué).
- Ce commit (fiche seule) n'est pas poussé.
- `git status -s` vide. Verrou des tests rendu à 9 h 31.
- Jonction `backend\node_modules` du dossier vers `mob-presentation\backend\node_modules` : à retirer, le lien seul, avant de supprimer le dossier.

## Reste à faire, dans l'ordre

1. Chef : pousser ce commit de fiche (la CI repart, environ 26 min), puis fusionner #682 à CI verte.
2. Au moment de la fusion : prévenir les équipes dont une PR ajoute des routes, qui doivent les déclarer (droit nommé ou entrée justifiée). Chaque PR des lots c et f retire ses entrées de la liste.
3. Points du verdict, non bloquants, au chef plus tard et hors de #682 : courriel des responsables lisible par tout compte connecté (`GET /api/filieres/:id/responsables`, choix de produit) ; gardes enveloppées à exposer pour sortir de la liste blanche ; liste « adaptateur » qui doit diminuer à chaque PR des lots c et f.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\adm-01-routes-declarees" push
gh pr checks 682 --repo Claude20022002/Planner --watch
gh pr merge 682 --repo Claude20022002/Planner --squash
```

## Prompt de reprise

> Tu es l'équipe 6, sécurité de Planner. Le test `routes.declarees` d'ADM-01 est terminé sur la branche `test/adm-01-routes-declarees` (dossier `travaux-planner\adm-01-routes-declarees`) : plan visé et son avenant du § 12 confirmé, étapes E1 à E3 commitées, relu par le coordinateur (10 h 08), PR #682, « Test Backend » vert. Lis AGENTS.md, le plan `docs/conception/administration/adm-01-routes-declarees.md` et cette fiche. Il ne reste que la fusion par le chef ; si « Test Backend » passe au rouge, lire l'échec et le dire au coordinateur. Si la relecture demande des corrections, elles restent dans le périmètre : le test, son aide et ses données sous `backend/tests/habilitations/`, le plan, la fiche ; aucune route modifiée, rien dans frontend/, pas de suivi.md ; pas de code hors du plan validé. Si `main` a reçu des routes nouvelles avant la fusion, déclare-les (droit nommé ou entrée justifiée, relue dans le code). Une route qu'on ne sait pas justifier : arrêt, détail dans `travaux-planner\boites\securite\` seulement. Tests lourds sous verrou-tests.txt, cache de Jest à toi. Jamais de git push ni de fusion ; aucun co-auteur dans les commits.
