# Mission · MOB-02 et MOB-08 · le rôle enseignant dans l'application

| | |
|---|---|
| État | **ouverte** le 2026-12-12 |
| Dernière relecture | 20 déc., 22 h 02 : #579 (étape 4) pas prête à fusionner, voir `decisions.md` |
| Agent | **Alexis** et son agent |
| Modèle recommandé | le plus capable, effort élevé : accès par rôle, données d'étudiants, stockage sur le téléphone |
| Attribuée le | 2026-12-12, par le chef : Alexis **arrête la version B** ; son agent avance sur les fonctions de l'application |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D |
| Plans | `docs/conception/application/mob-02-enseignant.md` (#450) : **validé par le chef le 12 déc.**, propositions 2, 5, 7, 8 et 13 acceptées telles quelles · avenant de MOB-08 (`doc/mob-08-avenant-sqlite`) : `expo-sqlite` avec SQLCipher **accepté sous preuve** |
| Existant | `feat/mob-02-code`, `feat/mob-02-appel`, `feat/mob-08-socle`, `feat/mob-08-ecrans` : le code est gardé, il n'est pas refait |

L'application livrée est la **version C** (`feat/mob-ab-c`, #457). Il n'y a plus de version B à dessiner : les écrans de l'enseignant prennent le style de C.

## Dans l'ordre, une PR à la fois

1. **#437** (droits et rôles), un point : les imports d'enseignants et d'étudiants (`enseignantController.js:308`, `etudiantController.js:367`) ne changent plus le rôle d'un compte géré. Un test par import. Sans elle, toute la pile ADM-01 attend.
2. **MOB-02, serveur** · branche `feat/mob-02-serveur`, depuis `origin/main`, PR vers `main`. De `feat/mob-02-code`, **le dossier `backend/` seulement** : route `GET /emplois-du-temps/enseignant/moi`, `edtEnseignant.js`, ses tests. `/moi` reste réservée aux étudiants.
3. **MOB-02, application** · branche `feat/mob-02-ecrans`, depuis `feat/mob-ab-c`, PR vers `feat/mob-ab-c`. L'accès du rôle, l'accueil et la semaine de l'enseignant, puis l'appel.
4. **MOB-08 sans réseau** · branche `feat/mob-08-telephone`, depuis la précédente. Avant toute fusion, dans la PR : la sortie de `PRAGMA cipher_version` sur un vrai téléphone, et le poids de l'application avant et après.
5. Ensuite : la pile ADM-01 (#438 à #441, #444, #445), chaque PR remise sur la tête de la précédente.

Le découpage serveur puis application remplace les PR A et B du plan (coordinateur) : `main` n'a pas encore les écrans de C, les y poser ferait le travail deux fois.

## Périmètre d'écriture

- Étape 2 : `backend/services/planning/edtEnseignant.js`, `monEmploiDuTemps.js`, `backend/services/presences/appel.js` (export seulement), `backend/routes/emploiDuTempsRoutes.js`, leurs tests.
- Étapes 3 et 4 : `mobile/src/enseignant/**`, `mobile/src/appel/**`, `mobile/src/app/appel/**`, `mobile/src/auth/regles.js`, leurs tests ; textes dans un fichier à part, `mobile/src/enseignant/textes.js`.
- **Partagés avec la session de la version C** : `mobile/src/app/(onglets)/_layout.jsx`, `index.jsx`, `semaine.jsx`, `mobile/src/api/donnees.js`, `mobile/src/i18n.js`. Les toucher le moins possible (un branchement par rôle), dans un commit à part, **après** la fin du lot 9 de cette session : le coordinateur donnera le signal sur la PR.
- `mobile/package.json` et `app.json` : à l'étape 4 seulement, pour `expo-sqlite`.
- Jamais : migration, `suivi.md`, `decisions.md`, le reste.

## Critère de « terminé »

1. Un enseignant permanent et un vacataire fictifs se connectent, lisent leur journée et leur semaine, ouvrent, marquent et ferment un appel ; le site montre le même appel.
2. Un étudiant ne voit rien de l'enseignant, un enseignant n'ouvre pas l'appel d'un autre (404 ou 403 du serveur, testés).
3. Un appel préparé part au retour du réseau, une seule fois.
4. Grille des [règles d'interface](../regles-interface.md), [code moderne](../code-moderne.md), captures à 320 px et en droite à gauche.

## Questions en attente

Aucune. Une question nouvelle s'écrit dans la PR, numérotée, avec sa proposition.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner avec Alexis. Réponds et écris en français.
La version B de l'application s'arrête. Ta mission : le rôle enseignant dans l'application (MOB-02, puis MOB-08 sans réseau).

git fetch, puis lis : AGENTS.md, docs/plan/suivi.md (l'état en tête), docs/plan/missions/mob-02-mob-08-enseignant.md (ta mission, elle fait foi), docs/plan/code-moderne.md, et le plan de #450.
Si ces fiches ne sont pas encore sur main : git show origin/doc/coordination-2026-12-12-equipe-mobile:<chemin>.

Suis les cinq étapes dans l'ordre, une PR à la fois. Commence par le point qui reste dans #437.
Reprends ton code existant, ne le réécris pas. N'écris que dans le périmètre.
Avant chaque PR : tests verts sur ton poste, relecture par un sous-agent qui n'a pas écrit le code (skills relecture-branche et securite-droits), fiche de session.
Tu pousses tes branches et ouvres tes PR. Tu ne fusionnes aucune PR, tu ne pousses jamais sur main, jamais de --force. Aucune ligne de co-auteur ni « généré par ».
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | plan de #450 validé et `expo-sqlite` accepté sous preuve (chef) ; fiche écrite | ouverte |
| 2026-12-15, 23 h 29 | étape 2 (#523, `a1406948`) : périmètre tenu, `/moi` inchangée, `peut_appeler` par la règle du serveur, 8 cas d'intégration, CI verte (coordinateur) | prête, fusion au chef |
