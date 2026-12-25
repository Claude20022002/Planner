# Session du 2026-12-07 · IAG-02 accordé au studio (livrable D) · `etude/iag-02-assistant-planification`

| | |
|---|---|
| Fait par | la session Claude Code de RLufwa (Claude Sonnet 5.5) |
| Chantier | IAG-02, conception seule ; enjeu de sécurité et de données : le chef seul valide |
| Dossier de travail | `..\travaux-planner\iag-02` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Livrable D de la mission du 7 déc. : compléter IAG-02 et l'accorder au reste (grille d'interface, appel au modèle hors de la transaction d'essai, même carte que le studio).

## Plan

[`docs/conception/ia/iag-02-assistant-planification.md`](../conception/ia/iag-02-assistant-planification.md), mis à jour. Branche mise à jour avec `origin/main`.

## Fait

- **Même carte que le studio** : le format d'EDT-09 sans variante (`origine: "assistant"`, plus `signature` et `expire`). Les cartes de séance **entrent dans le lot du studio** et ne s'appliquent que par « Appliquer » ; « Publier » notifie une fois par personne.
- **Appel hors transaction** : règle de conception (question 21) et test avec un fournisseur simulé lent ; ordre : pseudonymiser, appeler, valider, résoudre, calculer, signer. Une transaction ne s'ouvre qu'à « Confirmer ».
- **« Et si » en mémoire** avec le module de verdict partagé d'EDT-09 : aucune écriture, donc aucune trace ; la transaction annulée du premier jet reste un repli, écarté dès que le module existe.
- **Interface** : panneau du studio, esquisse et grille de relecture d'écran, quatre états plus « éteint » et « quota atteint », mots de l'école (« proposition », jamais « carte » ni « jeton »).
- **Droits d'ADM-01** : rôle 9, `planning.ecrire`, portée de chaque séance ; effectif d'un groupe = rôle 4.
- **Textes en trois langues** (RI-28) ; raisons d'EDT-03 ; séances verrouillées jamais proposées ; étapes réordonnées avec leurs dépendances d'EDT-09.
- Ligne IAG-02 du module mise à jour.

## Vérifié

Relecture seule : `node scripts/verifier-neutre.mjs` passe. **Non fait** : rien n'a été exécuté ni mesuré ; aucune mesure de coût ou de latence du fournisseur ; l'activation reste bloquée par QJE-07 et QJE-16 (non faits).

## Choix faits sans le chef

| Choix | Pourquoi | Où |
|---|---|---|
| « Et si » en mémoire plutôt qu'en transaction annulée | un seul chemin de vérité (test de parité d'EDT-09), aucune trace possible | question 7 |
| Les cartes de séance vont toujours au lot | appliquer n'est pas publier ; une seule voie d'écriture | question 23 |
| « proposition » à l'écran | RI-24, mots de l'école | question 24 |
| Carte d'effectif non proposée au rôle 9 sans le rôle 4 | l'assistant n'a aucun droit propre | question 9 |

## Questions

Questions 1 à 28 du plan ; 21 à 28 sont nouvelles. Celles qui décident : 3 et 4 (données et mineurs), 7, 21, 23.

## État laissé

- IAG-02 : plan accordé au studio, **à valider par le chef seul**. Aucune étape ne démarre sans son visa, ni sans QJE-07 et QJE-16 pour l'activation.

## Reste à faire, dans l'ordre

1. Le chef répond aux questions de la vision (§ 6.3) et à celles d'IAG-02.
2. Si le format de carte d'EDT-09 change, répercuter ici (une seule définition).

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/iag-02-assistant-planification
git log --oneline -3
git push origin etude/iag-02-assistant-planification   # met à jour la PR #382
```

Enjeu de sécurité et de données personnelles : le chef seul valide ; aucune activation sans QJE-07 et QJE-16.

## Prompt de reprise

```text
Tu reprends la mission de RLufwa. Les quatre livrables (vision, EDT-09, MOT-13c, IAG-02) sont écrits.
Lis AGENTS.md, docs/plan/missions/rlufwa.md et les réponses du chef (commentaires des PR). Applique-les
dans les quatre documents en gardant la carte de changement identique entre EDT-09 et IAG-02.
Commits en local, pas de push, pas de suivi.md.
```
