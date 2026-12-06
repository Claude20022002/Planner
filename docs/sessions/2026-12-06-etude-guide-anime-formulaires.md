# Session du 2026-12-06 · Étude « guide animé » · `etude/guide-anime-formulaires`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), avec Whissy |
| Chantier | aucun : étude sans code, demandée par Whissy, qui attend la décision du chef |
| Dossier de travail | `..\travaux-planner\guide-anime-formulaires` |
| Dernier commit | cette fiche |

## Objectif de la session

Whissy veut, dans les formulaires, un personnage animé « comme Visme Forms », fait avec nos avatars. Il faut aussi chercher des alternatives qui ne récupèrent aucune donnée, et en faire une note de comparaison pour le chef.

## Plan

Il n'y a pas de plan de conception : c'est une étude, sans code dans le dépôt. Le code viendra seulement si le chef ouvre une fonction (question 3 de la note).

## Fait

- La note [16-guide-anime-formulaires.md](../etude-marche/16-guide-anime-formulaires.md) compare Visme Forms, les moteurs de formulaires libres hébergés chez soi et les technologies d'animation, puis présente le prototype. Elle pose neuf questions au chef, chacune avec une proposition.
- Quatre captures du prototype sont dans `docs/etude-marche/captures-guide/` (environ 48 Ko en tout, données fictives).
- Une ligne est ajoutée à l'index de `docs/etude-marche/README.md`.
- Le prototype est **hors du dépôt** : `C:\Users\Z_THINKBOOK\prototypes\guide-formulaire`. Il contient une page HTML, trois planches WebP et les scripts `animer.py` et `construire_planches.py`. Ces scripts appellent `vitrine/outils/personnages` sans le modifier.

## Vérifié

- Rendu Blender 5.3 : 117 images, environ 1,2 s chacune.
- Parcours Playwright dans Chrome, sur ordinateur et sur mobile (390 px) : aucune erreur dans la console. Les deux bugs trouvés pendant le parcours sont corrigés dans le prototype : Entrée après le choix du guide, et minuteur de saisie après l'envoi.
- Ni test ni construction du dépôt n'a été lancé : la branche ne touche que de la documentation.

## Questions

Les neuf questions du § 7 de la note, toutes adressées au chef. Aucune n'a de réponse.

## État laissé

- Étude prête pour la relecture du chef. Aucune fonction n'est ouverte et `suivi.md` n'est pas modifié.

## Reste à faire, dans l'ordre

1. Le chef répond aux questions du § 7.
2. Si la question 8 reçoit un oui : ajouter le prototype à `docs/maquettes/guide-formulaire/`.
3. Si la question 3 reçoit un oui : écrire un plan de conception de la fonction « guide animé », sous l'identifiant que donne le chef.

## Commandes pour le chef de projet

Whissy pousse ses propres branches. Sinon :

```powershell
git -C "..\travaux-planner\guide-anime-formulaires" push -u origin etude/guide-anime-formulaires
gh pr create --base main --head etude/guide-anime-formulaires --title "Étude : guide animé dans les formulaires (Visme Forms et alternatives)" --fill
```

## Prompt de reprise

```text
Tu reprends l'étude « guide animé dans les formulaires », sur la branche
etude/guide-anime-formulaires, dans le dossier ..\travaux-planner\guide-anime-formulaires.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/etude-marche/16-guide-anime-formulaires.md et cette fiche
(docs/sessions/2026-12-06-etude-guide-anime-formulaires.md).
Fait : la note de comparaison, les captures et un prototype hors du dépôt
(C:\Users\Z_THINKBOOK\prototypes\guide-formulaire).
Reste : appliquer les réponses du chef aux neuf questions du § 7 de la note.
Questions en attente : les neuf du § 7.
Règles : pas de code hors d'un plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
