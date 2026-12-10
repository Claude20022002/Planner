# Session du 2026-12-07 · MOT-13c (livrable C) · `etude/mot-13c-contraintes`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | MOT-13c, bloc C du pilote ; conception seule |
| Dossier de travail | `..\travaux-planner\mot-13c` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Livrable C de la mission du 7 déc. : le plan des quatre manques de l'onglet « Règles de génération » dits par le chef (modifier, voir les contraintes à venir, voir les effets, autres modèles).

## Plan

[`docs/conception/moteur-planification/mot-13c-contraintes-ecran.md`](../conception/moteur-planification/mot-13c-contraintes-ecran.md), au modèle `conception.md`.

## Fait

- Lecture du code (brouillon, assistant, liste, versions, bilan, gabarits, catalogue) : le plan cite fichier et ligne.
- **Modifier** : sans changement serveur ni migration ; fonction inverse `depuisLeServeur`, `modifierEnVigueur`, ligne « avant → après » à l'écran.
- **À venir** : une lecture serveur `GET /contraintes/a-venir` (fonction pure à côté de `contraintesEnVigueur`) et une section d'écran.
- **Effets** : `effetSurLePlanning` (à la demande) et section « Vos contraintes » du rapport ; l'hypothèse « les séances datées se rangent sur la grille » se vérifie en premier en c2.
- **Modèles** : huit candidats confrontés au catalogue ; le chef en choisit trois au plus (question 5).
- Ligne MOT-13 de `MOT-moteur.md` mise à jour.

## Vérifié

Relecture seule des références de code. **Non fait** : rien n'a été exécuté ni mesuré ; l'application n'a pas été lancée ; le bilan sur séances datées est une hypothèse, pas un résultat.

## Choix faits sans le chef

| Choix | Pourquoi | Où |
|---|---|---|
| Modifier = retrait + ajout liés à l'écran seulement | évite une migration | question 1 |
| Pas de date de fin propre | le chef n'a demandé que les contraintes à venir | question 3 |
| « Voir l'effet » à la demande, pas à l'affichage | coût du calcul inconnu | question 6 |
| Textes ajoutés en trois langues | RI-28 est bloquante | question 8 |

## Questions

10 questions au § 3 du plan. Celles qui décident : 5 (quels modèles), 1 (historique « modifiée » ou non), 7 (bilan dans le rapport).

## État laissé

- MOT-13c : plan écrit, **à valider** ; c1 peut commencer au visa, sans migration.

## Reste à faire, dans l'ordre

1. Visa du chef ; réponse à la question 5 pour c3.
2. D : IAG-02 complété sur `etude/iag-02-assistant-planification`.

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/mot-13c-contraintes
git log --oneline -3
git push origin etude/mot-13c-contraintes   # met à jour la PR #436 (brouillon)
```

`gh pr ready 436` quand le chef veut la sortir du brouillon. La question 12 de la vision (modèles de contraintes) reste ouverte : c3 attend sa réponse.

## Prompt de reprise

```text
Tu reprends la mission de RLufwa. Lis AGENTS.md, docs/plan/missions/rlufwa.md, la vision
docs/conception/emploi-du-temps/studio-planification.md et docs/conception/moteur-planification/mot-13c-contraintes-ecran.md,
puis les réponses du chef. Écris D (IAG-02 complété, même carte que le studio), commits en local, pas de push, pas de suivi.md.
```
