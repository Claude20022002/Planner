# Mission · EDT-09 (reprise nOS) · le studio de planification, conçu d'après nOS, déployé seul pour les planificateurs

| | |
|---|---|
| État | ouverte, à remettre par le chef à son agent supplémentaire (session Claude : il faut lire des images et des vidéos) |
| Modèle recommandé | le plus capable (Claude Fable 5.2, sinon Opus 5.5) : conception large, captures à lire |
| Attribuée le | 2026-12-20, par le coordinateur ; demande du chef du 20 déc. (17 h 05) |
| Module | [EDT](../modules/EDT-emploi-du-temps.md) · EDT-09, avec IAG-02 (assistant) et MOT-13c (règles de génération) |
| Fonction | refaire la conception du studio **comme celui de nOS** (même organisation, mêmes parcours), **dans le style de Planner** ; puis préparer son **déploiement seul** pour un essai avec les membres de la planification de l'école · taille L |
| Branche | `etude/edt-09-studio-nos`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\edt-09-studio-nos` |
| Plan | à écrire (avenant au plan d'EDT-09) · **au visa du chef** (produit, déploiement) |

## Ce que le chef a dit

- 9 déc. : la maquette tirée de la vision est écartée ; le studio se refait sur le modèle de nOS. Sources sur le disque externe **`G:\usenos`** : `index.html` (analyse), `medias.html` (48 vidéos, 168 visuels), `pages.html` (75 pages), des captures du chef et des vidéos de Whissy.
- 20 déc. : « notre studio doit être comme celui de nOS […] pour en concevoir pareil mais avec notre style » ; « déployer uniquement le studio de planification pour le tester avec les membres de la planification » ; l'étude du modèle d'IA (QJE-07) est un préalable, l'assistant en dépend.
- Règle du dépôt public, toujours valable : **aucune capture, vidéo, phrase ou image de nOS dans le dépôt** ; on y décrit avec nos mots l'organisation, les parcours et les comportements, et nos maquettes sont dessinées avec la charte de Planner.

## Ce que la mission doit rendre

1. **Le relevé de nOS** (hors du dépôt, `travaux-planner\etudes-hors-depot\nos-studio\`) : écran par écran, ce qu'on y voit, ce qu'on peut y faire, l'enchaînement des écrans, avec le renvoi à la capture ou à la minute de la vidéo.
2. **L'avenant au plan d'EDT-09** (`docs/conception/emploi-du-temps/edt-09-avenant-nos.md`) : chaque écran du studio de Planner en face de l'écran de nOS qu'il suit (organisation, zones, gestes, raccourcis, états), avec nos mots ; ce qu'on ne reprend pas et pourquoi ; ce qui change dans le plan d'EDT-09, d'IAG-02 et de MOT-13c ; la question 46 d'IAG-02 (report avec dérangement) traitée.
3. **Des maquettes HTML statiques** dans la charte (`docs/maquettes/studio-planification/`), données fictives, pour la correction du chef.
4. **Le déploiement « studio seul »** (section du même avenant) : ce que voit un compte de planificateur (le studio et ce dont il dépend, rien d'autre), sur quelle adresse, avec quelles données (copie ou école d'essai), qui y a accès, comment on revient en arrière. C'est une décision de serveur : au chef.
5. **Les questions au chef**, numérotées, chacune avec sa proposition, avant d'écrire l'avenant.

## Périmètre d'écriture

`docs/conception/emploi-du-temps/edt-09-avenant-nos.md`, `docs/maquettes/studio-planification/`, sa fiche de session ; le relevé hors du dépôt. Aucun code du produit.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : EDT-09, reprise du studio de planification d'après nOS, et son déploiement seul pour les planificateurs. Conception seule, au visa du chef.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche docs/plan/missions/edt-09-studio-nos.md (branche doc/coordination-2026-12-14-soir tant qu'elle n'est pas sur main),
docs/conception/emploi-du-temps/studio-planification.md, docs/conception/emploi-du-temps/edt-09-studio-planification.md, docs/conception/ia/iag-02-assistant-planification.md (question 46 comprise) et la charte (shared/charte/).
Le disque G: (captures et vidéos de nOS) n'est pas disponible pour le moment (chef, 20 déc.). Pars de l'étude 20, docs/etude-marche/20-analyse-ux-nos.md (branche etude/analyse-ux-nos, PR #447), qui décrit nOS écran par écran, et des pages publiques du site de nOS si besoin. Marque « à confirmer sur les captures » tout ce que ces sources ne montrent pas ; le relevé complet sur G:\usenos se fera quand le chef rebranchera le disque.
Branche : etude/edt-09-studio-nos, depuis origin/main, dans le dossier ..\travaux-planner\edt-09-studio-nos.
Fais d'abord le relevé écran par écran à partir de ces sources (hors du dépôt, travaux-planner\etudes-hors-depot\nos-studio\), puis pose tes questions au chef (numérotées, chacune avec ta proposition), puis écris l'avenant et les maquettes HTML dans le style de Planner.
Dépôt public : aucune capture, vidéo, image ou phrase de nOS dans le dépôt ; aucune IP ; aucune donnée réelle d'école.
Règles : aucun code du produit ; questions avant toute supposition ; fiche de session en fin de session ; suivi.md non modifié ; tout est commité ; jamais de git push ; aucun co-auteur Claude dans les commits ; écrire au chef en français.
Quand tu as fini, dis-le : le coordinateur relit, puis le chef vise.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | fiche écrite par le coordinateur ; `G:` absent du poste à 17 h 10 | — |
| 2026-12-20 | disque indisponible pour le moment (chef) : départ sur l'étude 20 et les pages publiques, relevé des captures plus tard | — |
