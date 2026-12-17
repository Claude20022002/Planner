# Session du 2026-12-12 · EDT-09 : l'écran du studio, inspiré (lot 2) · `etude/edt-09-studio-inspire`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | EDT-09, conception seule |
| Dossier de travail | `..\travaux-planner\edt-09-studio-inspire` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Lot 2 de la mission [iag-02-edt-09-planification-assistee](../plan/missions/iag-02-edt-09-planification-assistee.md) : redessiner l'écran du studio (la maquette de la vision a été écartée par le chef le 9 déc.), en s'inspirant de l'analyse de l'étude 20 (#447), et y reporter le réajustement d'IAG-02 (lot 1). Aucun code.

## Plan

[`edt-09-studio-planification.md`](../conception/emploi-du-temps/edt-09-studio-planification.md), § 4 « L'écran du studio » (nouveau), E7, carte de changement, fichiers, tests, étapes. La [vision](../conception/emploi-du-temps/studio-planification.md) renvoie au plan pour l'écran (§ 3.1 bis). Branche créée depuis `origin/main` (`4be59141`).

## Fait

1. **Écran** : leçons de l'analyse (dites avec nos mots, **rien de copié**), quatre zones avec leurs repères (bandeau, « À placer », grille, volet à trois onglets Lot, Problèmes, Assistant), **le geste en neuf pas** (repos, saisie, survol, conflit, dépôt, relecture du groupe, annuler, appliquer, publier), **tableau « un geste, son équivalent clavier »** (13 gestes), règle WCAG 2.1.4, états vide, chargement et erreur **zone par zone**.
2. **Réajustement (lot 1 de cette mission)** : E7 insère un **groupe** dans le lot ; champs `groupe` et `revue` ajoutés à la carte ; liste de ce que le réarrangement ne touche jamais seul ; gestes Garder, Ajuster, Annuler ; un dépôt avec son groupe = un pas d'annulation.
3. **Inchangés** : décisions A et B du 7 déc., ordre 1, 2, 9, 3. Questions **31 à 36** ajoutées.
4. **Plus petit premier pas codable** (fin du § 9) : tests de caractérisation des trois conflits de `validerAffectation` + module pur `shared/planning/verdict/conflits.js` + test de parité ; aucun fichier existant modifié.
5. Ligne EDT-09 de `docs/plan/modules/EDT-emploi-du-temps.md` mise à jour.

## Vérifié

- Analyse #447 lue avec `git show origin/etude/analyse-ux-nos:docs/etude-marche/20-analyse-ux-nos.md` (la branche n'est pas sur `main`).
- Codes de violation cités relus dans `affectationRules.js` (`conflit_enseignant`, `conflit_groupe`, `conflit_salle`).
- Aucun test lancé : documentation seule.
- **Non fait** : les captures et les vidéos du chef et de Whissy ne sont **pas dans le dépôt** ; je ne les ai pas lues. **Le motif du refus de la maquette est inconnu** (question 31).

## Choix faits sans le chef

- Volet à droite, trois onglets ; réajustement automatique quand les seuls bloquants sont des conflits entre séances modifiables ; « Appliquer » permis avec des cartes non relues, en le disant ; un seul jeu de raccourcis avec IAG-02. Tous réversibles, tous en question (32, 33, 34, 36).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 31 | pourquoi la maquette est écartée ; quelles captures lire | proposition : le chef décrit en mots, hors dépôt | **au chef** |
| 32 | volet à droite ou en bas | à droite | coordinateur |
| 33 | réajustement automatique ou sur demande | automatique, annulable | **au chef** |
| 34 | « Appliquer » avec des cartes non relues | permis, en le disant | coordinateur |
| 35 | E7 avant E5 | garder l'ordre ; demander au chef | **au chef** |
| 36 | raccourcis communs avec IAG-02 | oui | coordinateur |

## État laissé

- EDT-09 : plan **à valider par le chef** (écran et E7 modifiés). Aucune activation de code.
- Ce plan et celui d'IAG-02 (lot 1) se répondent : E3, E5 et E7 conditionnent l'étape 5 d'IAG-02.

## Reste à faire, dans l'ordre

1. Le chef répond aux questions 31, 33, 35 (et 29 à 45 d'IAG-02).
2. Si le chef décrit le refus de la maquette, ajuster les zones (§ 4 « L'écran du studio ») sans toucher au reste.
3. Après le visa : premier pas codable (fin du § 9).

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/edt-09-studio-inspire
git push origin etude/edt-09-studio-inspire
gh pr create --base main --head etude/edt-09-studio-inspire --title "EDT-09 : l'écran du studio, inspiré, et le réajustement en groupe (lot 2)" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 (studio de planification) sur la branche etude/edt-09-studio-inspire,
dans le dossier ..\travaux-planner\edt-09-studio-inspire.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/emploi-du-temps/edt-09-studio-planification.md (§ 4, « L'écran du studio ») et cette fiche.
Fait : écran, geste pas à pas, clavier, états, E7 en groupe, premier pas codable.
Reste : les réponses du chef (31, 33, 35) ; adapter les zones si le chef décrit le refus de la maquette.
Règles : pas de code ; questions avant toute supposition ; rien copié d'un autre produit ;
aucune ligne de co-auteur ni « généré par » ; git add fichier par fichier ; jamais de push sur main ni de --force.
```

## Reprise du 17 décembre (relecture du coordinateur et réponses du chef du 12 déc.)

Cinq points repris : régions nommées au lieu de `main` et `banner` ; indicateur « modifiable » calculé par le serveur dans le jeu de données (question 19) ; refus par défaut quand aucune place n'est trouvée, « Poser quand même » geste à part (même règle qu'IAG-02) ; « Appliquer » au lieu de « Confirmer » ; onglets Lot, Problèmes, Assistant. Réponses du chef : question 31 (section « Ce que le chef veut voir », besoin par besoin, avec l'étape qui le porte), question 35 (oui : ordre 1, 2, 9, 3, 4, 7, 5, 6, 8), un report s'accompagne d'une autre disponibilité sans conflit (question 37). Questions 37 et 38 ajoutées au chef ; le glisser est décrit avec quatre tests de plus.
