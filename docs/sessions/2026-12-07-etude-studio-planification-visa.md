# Session du 2026-12-07 · studio de planification (visa de la vision) · `etude/edt-09-studio-planification`

| | |
|---|---|
| Fonctions | EDT-09, plan de la génération, MOT-13c, IAG-02 (conception seule) |
| Branches | `etude/edt-09-studio-planification` (#381), `etude/mot-13c-contraintes` (#436, brouillon), `etude/iag-02-assistant-planification` (#382) |
| Cadre | visa de la vision par le chef, **sous réserve** ; consigne « reporte les réponses, retouche EDT-09, MOT-13c, IAG-02, écris le plan de la génération » |
| Code | aucun |

## Fait

1. **Vision** : ligne d'état « visée sous réserve, 7 déc. » ; réponses du chef reportées (questions 1 à 23) ; 12 et 16 marquées **ouvertes**. Règle décidée : **mois publié** → l'enseignant voit le publié et l'appel le suit ; **mois jamais publié** → rien ne change (la proposition 19 est retirée).
2. **Correction 1 du chef** : création d'une séance sur un mois publié (`createAffectation` prévient aujourd'hui, S22) → proposition : ne plus prévenir, la publication prévient ; **question 22**.
3. **Correction 2** : publication **par filière et par mois**, sans case par classe (§ 3.3, question 21).
4. **Correction 3** : revue des lectures d'une séance par un enseignant (tableau du § 3.3) : « Mes classes », quiz (`lancement.js`, `sessions.js`, `parties.js`), appel hors ligne, rappel, lien visio ; **sept lectures changent**, les outils du planificateur gardent le travail ; **question 23** (la liste n'est pas exhaustive).
5. **EDT-09** : règle publié/travail (module `seancesDeLEnseignant.js`, étape 9), notification unique par enseignant, `À placer` (deux provenances, sans migration), droit `planning.ecrire` / `planning.generer`, évaluateur unique avec tests de caractérisation, carte à `objet`, lien mort vers EDT-03 remplacé par une mention « sur la branche, pas sur `main` ».
6. **MOT-13c** et **IAG-02** : alignés (carte à `objet`, droits, évaluateur unique, vue publiée) ; MOT-13c c3 attend la question 12, restée ouverte.
7. **Plan de la génération** écrit : `docs/conception/emploi-du-temps/generation-vue-utilisateur.md` (G1 à G3).
8. Fiches : « Commandes pour le chef de projet » ajoutées aux quatre fiches précédentes ; commits sans `Co-Authored-By`.

## Choix faits sans le chef

| Choix | Pourquoi | Réversible |
|---|---|---|
| Un mois est « publié » si une de ses classes a une version publiée | `EnvoiEdt` est par classe et par mois | oui, question 23 |
| La notification des enseignants se calcule par comparaison avant/après de la ligne publiée | pas de table | oui |
| Retirer de la grille = report « plus tard » existant (question 28 d'EDT-09) | évite une carte et une migration | oui |
| Nom de travail `EDT-GEN` pour le plan de la génération | numéro à demander au coordinateur | oui |

## Questions

Vision 22 (création en mois publié) et 23 (liste des lectures) ; EDT-09 28 (retirer de la grille) ; plan de la génération G1 à G5. Hypothèse non vérifiée : la ligne publiée ne porte pas l'enseignement (co-enseignement). Cas limite : séance commune à deux filières dont une seule est publiée.

## État laissé

Quatre branches commitées en local, **à pousser**. Migration du verrou : **numéro à demander au coordinateur, pas avant le code**. EDT-03 n'est pas sur `main` : dépendance du plan de la génération et d'EDT-09.

## Reste à faire

1. Visa du chef sur les plans (EDT-09, génération, MOT-13c, IAG-02) et réponses aux questions 12, 16, 22, 23.
2. Demander au coordinateur : numéro d'identifiant du plan de la génération ; numéro de migration du verrou (avant le code).
3. Fusions préalables au code : ADM-01 c2, #391, EDT-03.

## Commandes pour le chef de projet

```bash
git fetch origin
for b in etude/edt-09-studio-planification etude/mot-13c-contraintes etude/iag-02-assistant-planification; do git log --oneline -3 origin/$b; done
git push origin etude/edt-09-studio-planification              # PR #381
git push origin etude/mot-13c-contraintes                      # PR #436
git push origin etude/iag-02-assistant-planification           # PR #382
```

## Prompt de reprise

```text
Tu reprends la mission de RLufwa (conception du studio, aucune ligne de code).
Lis AGENTS.md, docs/conception/emploi-du-temps/studio-planification.md (visée sous réserve le 7 déc.) et les réponses
du chef aux questions 12, 16, 22 et 23. Retouche les plans selon ses réponses, sans Co-Authored-By,
commits en local, pas de push, pas de suivi.md.
```
