# Mission · MOB-23 lot 3 · Stages encadrés par l'enseignant (plan court, puis code)

| | |
|---|---|
| État | ouverte : plan court, puis code après le visa, dans la même session |
| Agent | une session Claude de Cursor (décision du chef, 25 déc. vers 14 h 55 ; retirée à l'agent de Cursor, qui ne l'avait pas commencée) |
| Modèle recommandé | Opus : un commentaire de remise touche une donnée d'étudiant |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; accord du chef : cap du 25 déc. 10 h 25 |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md), lot L3 |
| Fonction | MOB-23 lot 3 : l'enseignant référent voit ses conventions (étudiant, entreprise, dates, jalons, remises, présence) et commente une remise depuis le téléphone · taille M |
| Branche | `feat/mob-23-l3-stages-encadres`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\mob-23-l3-stages-encadres` |
| Plan de conception | à écrire : `docs/conception/application/mob-23-l3-stages-encadres.md` · validé par la coordination de Cursor, ou par le chef si une donnée personnelle nouvelle apparaît |

## Critère de « terminé »

Sur le compte enseignant de la démo, à l'émulateur : la tuile « Stages encadrés » liste les seules conventions dont il est le référent ; la fiche montre l'étudiant, l'entreprise, les dates, les jalons, les remises et la présence ; un commentaire de remise part avec le même effet que sur le site. Un enseignant qui n'est pas référent n'y voit rien. Textes en français et en anglais ; tests Jest.

## Périmètre d'écriture

L'agent peut modifier :

- `mobile/src/enseignant/stages/` (créé), `mobile/src/app/stages-encadres/` (créé)
- `mobile/src/i18n.js`, `mobile/src/navigation/rubriquesEnseignant.js`, `textes.js` et `logosModules.js` : ses seules lignes ; `mobile/__tests__/rubriques-enseignant.test.js` : sa ligne (les lots L1, L4 et L5 y ajoutent aussi la leur : garder toutes les lignes en résolvant)
- un fichier remis par l'étudiant se lit dans l'aperçu (`app/apercu.jsx`, source à part, sur le modèle de « devoir-copie-etudiant » et « projet-rendu »), jamais par `Linking.openURL` : à demander dans le plan, avec le nombre de lignes
- `mobile/__tests__/` : ses fichiers de test
- son plan, `docs/plan/modules/MOB-application.md` (sa ligne) et sa fiche de session

L'agent ne touche pas :

- `backend/` (routes de STA-05 : `conventionStageRoutes.js`, `remisesStageRoutes.js`, `suiviStageRoutes.js`) ; s'il manque une route, il s'arrête
- `mobile/src/stage/` (écrans de l'étudiant) en écriture
- `docs/plan/suivi.md`

## Ce qui est déjà décidé

- Le référent de l'école est montré à l'étudiant (MOB-21 B3, #606) : même source côté serveur.
- Rien ne s'écrit hors ligne.

## Questions en attente

À poser dans le plan, avec une proposition chacune.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-23 lot 3 (stages encadrés par l'enseignant), module MOB : un plan court, puis le code après le visa de la coordination de Cursor.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/mob-23-l3-stages-encadres.md (branche doc/coordination-cursor-2026-12-24)
et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Crée la branche feat/mob-23-l3-stages-encadres depuis origin/main, dans ..\travaux-planner\mob-23-l3-stages-encadres.
Lis les routes de STA-05 et les écrans du site de l'enseignant référent ; écris le plan court
(docs/conception/application/mob-23-l3-stages-encadres.md) avec tes questions, chacune avec sa proposition.
Commite-le seul et envoie son SHA à « Coordination Cursor pour Planner » (ListAgents, puis SendMessage). Aucun code avant son visa.
Après le visa : le code et les tests Jest en --runInBand, plus les sept suites de règles d'interface de la CI (couleurs-etat, appuiPlacement, quand, echelle, textes-unslop, textes-humains, proprietes-logiques).
La recette à l'émulateur passe par le verrou de tests (..\travaux-planner\verrou-tests.txt : ajouter sa ligne ; celui qui rend supprime sa ligne seule).
Règles : fiche de session ou rapport à jour, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte (plan seul) | — |
| 2026-12-25, 14 h 55 | confiée à une session Claude de Cursor (chef) : plan court puis code ; retirée de la boîte de l'agent de Cursor | — |
| 2026-12-26 | les sources d'aperçu « devoir-copie-etudiant » et « projet-rendu » ne sont pas encore sur `main` : elles arrivent avec la PR de L4 (`bc8cf917`, à lire dans `mob-16-5-devoirs-projets`). Le plan s'écrit tout de suite ; la partie du code qui touche `app/apercu.jsx`, `i18n.js` et les rubriques attend la fusion de L4 | — |
| 2026-12-26 | plan court `e7bb77a6` : questions 1 à 9 comme proposé, cinq conditions. « Commenter » écrit dans le fil de la convention, comme le site. La lecture du fil par l'étudiant sur le téléphone et sa notification : question au chef, hors de ce lot | visé par la coordination de Cursor |
| 2026-12-26 | écrans et tests relus (`923c1b4a`, local) : comparés au serveur, 29 tests relancés par la coordination, suite mobile complète verte sur la parole de la session. Écarts acceptés : `EcrireMessage.jsx` à part, champ réglé par `lecture_seule` | étape acceptée ; branchement, tests de l'aperçu et ligne du module après la fusion de #698 |
