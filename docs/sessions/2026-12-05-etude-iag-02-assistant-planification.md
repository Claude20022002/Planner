# Session du 2026-12-05 · IAG-02 · `etude/iag-02-assistant-planification`

| | |
|---|---|
| Fait par | Claude Code, session de RLufwa |
| Chantier | IAG, conception seule, hors chantier (mission de RLufwa, 5 déc.) |
| Dossier de travail | dépôt principal |
| Dernier commit | le dernier de la branche (voir la PR) |

## Objectif de la session

Écrire le plan de conception d'IAG-02, l'assistant de planification en langage naturel (cartes à confirmer, « et si » sur une copie, pièces jointes). **Aucun code.**

## Plan

[iag-02-assistant-planification.md](../conception/ia/iag-02-assistant-planification.md), au modèle : 20 questions numérotées avec proposition, six étapes de taille M au plus, § 7 bis et 7 ter. Il reprend le format de carte du plan d'EDT-09 (branche `etude/edt-09-studio-planification`, PR #381 en brouillon).

## Fait

- Relevé du code de `main` : client d'IA mono-tour sans outils, quota et usage (`UsageIaQuiz`, `nature` en chaîne : pas de migration), droits, journal de sécurité (liste fermée), absence de copie « et si », absence de trace des disponibilités et des effectifs, dépôt de fichiers, bibliothèques serveur et navigateur.
- Vérifié par moi : `genererJson` mono-tour (`client.js:124`), `quiz_ia_genere` dans la liste fermée du journal, `nature` en `STRING(20)` (`studio.js:134-150`), effectif sans revalidation (`groupeController.js`), `relogerSeances` à blanc (`imprevus.js:122`), `docs/envois-sortants.md`, absence de conception d'IAG-01. Le reste vient d'un relevé par sous-agent, relu.
- `IAG-ia.md` : ligne IAG-02 « à concevoir ».

## Vérifié

Aucun test (aucun code). Limites : l'étude 16, P-93 et la fiche de mission ne sont pas sur `main` (lus sur `origin/doc/etude-planificateurs`) ; l'état de ME-24 (enveloppe par école) n'est pas vérifié ; **aucun coût réel mesuré** (le coût par message est une mesure de l'étape 2) ; le comportement de `disponibiliteEnseignant` pour les vacataires n'est pas relu.

## Questions

Les 20 questions du plan (§ 3). Celles qui engagent le plus : 3 (frontière des données : jetons pour les enseignants, aucun nom d'étudiant, détecteur qui bloque l'envoi), 4 (mineurs : avis juridique avant activation), 7 (bac à sable : transaction annulée), 8 (journal sans migration), 12 (pièces jointes : `.eml` demande une dépendance).

## Choix faits sans le chef

| Question | Option retenue | Autre option | Fichier |
|---|---|---|---|
| Où ranger le plan | `docs/conception/ia/` (dossier nouveau) | `docs/conception/jeux/` | le plan |
| Appel au modèle | mono-tour structuré, sans outils | client à outils | le plan, question 5 |
| Copie « et si » | transaction annulée | valeurs simulées dans `validerAffectation` | question 7 |
| Journal | trois événements du journal de sécurité, sans migration | table dédiée | question 8 |
| Numéro | IAG-02 ; ligne ajoutée au fichier du module | ne pas toucher au module | `IAG-ia.md` |

## État laissé

- IAG-02 → conception écrite, à valider par le chef (sécurité et données). Aucun code, aucune migration. Activation conditionnée à QJE-07 et QJE-16.

## Reste à faire, dans l'ordre

1. Le chef valide (ou répond aux questions). 2. Étape 1 du plan (contrat des données), après QJE-07 si l'on veut tester contre un vrai fournisseur ; sinon sur client simulé.

## Prompt de reprise

```text
Tu reprends IAG-02 (assistant de planification en langage naturel), branche etude/iag-02-assistant-planification. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/plan/modules/IAG-ia.md, le plan docs/conception/ia/iag-02-assistant-planification.md, celui d'EDT-09 et cette fiche.
Fait : le plan, en attente du « validé » du chef. Reste : aucune ligne de code avant ce « validé » ; ensuite l'étape 1 (contrat des données).
Règles : aucun nom d'étudiant ne part vers le fournisseur ; questions avant toute supposition ; fiche de session en fin ; suivi.md non modifié ; ne pousser que ta branche.
```
