# Session du 2026-12-06 · Étude « guide animé » · `etude/guide-anime-formulaires`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), avec Whissy |
| Chantier | aucun : étude sans code de produit, demandée par Whissy. La fonction qui en sort, `UIX-13`, est inscrite mais pas ouverte |
| Dossier de travail | `..\travaux-planner\guide-anime-formulaires` |
| Dernier commit | cette fiche |

## Objectif de la session

Whissy veut, dans les formulaires, un personnage animé « comme Visme Forms », fait avec nos avatars. Il faut aussi chercher des alternatives qui ne récupèrent aucune donnée, et en faire une note de comparaison pour le chef.

Deuxième passage (6 déc., d'après #396 et la PR #389) : appliquer les réponses du chef et du coordinateur.

## Plan

Il n'y a pas de plan de conception : c'est une étude. Le code viendra seulement quand le chef ouvrira `UIX-13`.

## Fait

- La note [19-guide-anime-formulaires.md](../etude-marche/19-guide-anime-formulaires.md) compare Visme Forms, les moteurs de formulaires libres hébergés chez soi et les technologies d'animation, puis présente le prototype. Ses neuf questions sont tranchées.
- Quatre captures du prototype sont dans `docs/etude-marche/captures-guide/` (environ 48 Ko en tout, données fictives).
- Une ligne est ajoutée à l'index de `docs/etude-marche/README.md`.
- Corrections demandées sur la PR #389 :
  - La note est renumérotée de 16 à 19, car 16, 17 et 18 sont pris par #345 et #376. La ligne du README suit. Le dossier `captures-guide/` garde son nom.
  - Le chemin du poste est retiré du § 4 et de cette fiche.
  - Le § 7 donne, pour chaque question, la proposition et la réponse : le chef pour les questions 1 à 5, le coordinateur pour les questions 6 à 9.
- Le prototype est versé dans [`docs/maquettes/guide-formulaire/`](../maquettes/guide-formulaire/) (question 8), soit environ 1 Mo :
  - la page et le questionnaire, en données fictives ;
  - les planches des trois guides, nommés par leur rôle (« L'accueil », « Un enseignant », « Un élève ») et non plus Sarah, Karim et Léo (question 5) ;
  - les scripts Blender et Pillow, avec des chemins relatifs au dépôt ;
  - un parcours Playwright et un README.
- Les démos Rive, Lottie et TalkingHead, et les trois autres figurines, restent hors du dépôt. La question 9 garde les planches, et les licences de plusieurs de leurs éléments ne sont pas vérifiées.

## Vérifié

- Premier passage : rendu Blender 5.3, 117 images à environ 1,2 s chacune. Parcours Playwright dans Chrome, sur ordinateur et sur mobile, sans erreur.
- Deuxième passage, sur la version versée au dépôt :
  - `node outils/parcours.cjs`, sur ordinateur (1 280 px) et sur mobile (390 px) : **aucune erreur dans la console, aucune requête hors du serveur local**. Les captures d'accueil montrent les trois rôles, sans prénom.
  - `node scripts/verifier-neutre.mjs` : passe. Ce script ne lit pas `docs/`. Le prototype ne contient pas non plus le nom de l'école pilote.
  - Aucun chemin du poste dans les fichiers ajoutés ou modifiés.
- Ni test ni construction du dépôt n'a été lancé : la branche ne touche que `docs/`.

## Questions

Aucune en attente. Les neuf questions du § 7 sont tranchées.

## État laissé

- Les corrections de la PR #389 sont faites et l'étude est prête à fusionner. Au moment de la fusion, le README d'`etude-marche` aura un conflit avec #345 et #376 : il faudra garder toutes les lignes.
- `UIX-13` n'est pas ouverte. `suivi.md` n'est pas modifié.

## Reste à faire, dans l'ordre

1. Le chef fusionne #389, en gardant toutes les lignes du README d'`etude-marche`.
2. Quand le chef ouvrira `UIX-13` : écrire son plan de conception, en commençant par les candidatures (INS-01). Il reprendra les réponses 6 et 7 (moins de 150 Ko par planche, bouton « Masquer le guide »).

## Commandes pour le chef de projet

Whissy pousse ses propres branches :

```powershell
git -C "..\travaux-planner\guide-anime-formulaires" push origin etude/guide-anime-formulaires
```

## Prompt de reprise

```text
Tu reprends l'étude « guide animé dans les formulaires », sur la branche
etude/guide-anime-formulaires, dans le dossier ..\travaux-planner\guide-anime-formulaires.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/etude-marche/19-guide-anime-formulaires.md et cette fiche
(docs/sessions/2026-12-06-etude-guide-anime-formulaires.md).
Fait : la note, ses captures, les réponses aux neuf questions du § 7, et le prototype
dans docs/maquettes/guide-formulaire/ (guides nommés par leur rôle).
Reste : rien sur cette branche, sinon les remarques de relecture de la PR #389.
La fonction UIX-13 n'est pas ouverte : aucun code de produit.
Règles : pas de code hors d'un plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié.
```
