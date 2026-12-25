# Mission · MOB-23 lot 3 · Stages encadrés par l'enseignant (plan d'abord)

| | |
|---|---|
| État | ouverte (plan seul en vague 1, code en vague 2) |
| Agent | agent de Cursor, une fois sa mission en cours rendue ; sinon une session Claude de Cursor |
| Modèle recommandé | modèle moyen pour le plan (lecture des routes et des écrans du site) ; Opus pour le code si un commentaire de remise touche une donnée d'étudiant |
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
- `mobile/src/i18n.js` et `mobile/src/navigation/rubriquesEnseignant.js` : ses seules lignes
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
Tu travailles sur Planner. Ta mission : MOB-23 lot 3 (stages encadrés par l'enseignant), module MOB : LE PLAN SEUL pour l'instant.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/mob-23-l3-stages-encadres.md (branche doc/coordination-cursor-2026-12-24)
et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Crée la branche feat/mob-23-l3-stages-encadres depuis origin/main, dans ..\travaux-planner\mob-23-l3-stages-encadres.
Lis les routes de STA-05 et les écrans du site de l'enseignant référent ; écris le plan court
(docs/conception/application/mob-23-l3-stages-encadres.md) avec tes questions, chacune avec sa proposition.
Commite-le seul et rends son SHA à la coordination. Aucun code, aucun test lourd dans cette session.
Règles : fiche de session ou rapport à jour, suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte (plan seul) | — |
