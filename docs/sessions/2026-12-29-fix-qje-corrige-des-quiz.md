# Session du 2026-12-29 · QJE · `fix/qje-corrige-des-quiz`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | QUI, et JEU pour le suivi des jeux |
| Dossier de travail | `..\travaux-planner\qje-corrige-des-quiz` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Écrire le plan des règles d'un quiz fait seul : corrigé, fermeture, accès, copies. Aucun code.

## Plan

[qje-corrige-des-quiz.md](../conception/jeux/qje-corrige-des-quiz.md), **pas encore validé**.

## Fait

- `11d097aa1` : le plan seul ; une précision au § 5 dans le dernier commit.
- La fiche, dans son propre commit.

## Vérifié

- Plan écrit d'après le code de `feat/qje-14c-reponses` (`e8b777aa1`) et de `feat/qje-19-2-types-en-direct` (`9139eeed4`), lus sans les lancer.
- `verifier-neutre` et `verifier-sensible` : verts.
- Aucun test lancé : aucun code écrit.
- Le lien du plan vers `qje-19-2-types-en-direct.md` ne s'ouvre pas sur cette branche. Le fichier est dans `main` (#748) et arrivera avec lui.

## Skills appliqués

| Skill | Ce qu'il a changé |
|---|---|
| `securite-droits` | même réponse 404 dans quatre cas ; portée lue dans la session ; un test par refus |
| `protection-donnees` | aucune donnée nouvelle, T-11 inchangé ; la réponse du serveur se limite à la note avant l'ouverture du corrigé |
| `unslop` | phrases courtes, mots simples, textes d'écran compris |
| `impeccable` et grille du § 9 de `regles-interface.md` | « Rouvrir » garde un seul bouton ; sa fenêtre sert à choisir la date et porte l'avertissement |
| `modern-web-guidance` | recherche faite (fenêtre, champ de date) ; les guides `dialog` et `forms` sont à lire avant de coder l'étape 3 |
| `conception-mobile` | seuls des textes du prof changent sur le téléphone ; aucun écran nouveau |
| `fin-de-session` | cette fiche |

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 4 | § 3 du plan : rouvrir après la date, écran pour changer la date, quiz déjà ouverts, « Corrigé ouvert » | | au chef, par la coordination |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : plan écrit, au visa du chef.
- `node_modules` n'est pas installé dans ce dossier.

## Reste à faire, dans l'ordre

1. Plan relu par la coordination le 29 déc. : bon à présenter. Attendre la réponse du chef aux questions 1 à 4 et son « validé ».
2. Inscrire les réponses et le « validé » dans le plan.
3. Attendre dans `main` : #709, l'étape 1 de QJE-19 lot 2, `fix/lecture-des-notes` (`copies.js`), `fix/mob-audit-direct` et les autres branches mobiles de `enseignant/quiz`. Reprendre `main`.
4. Coder les étapes 1 à 5 du § 10.

## Commandes pour le chef de projet

Aucune. La coordination relit et pousse, à l'heure qu'elle fixe avec le chef.

## Prompt de reprise

```text
Tu reprends les règles d'un quiz fait seul (corrigé, fermeture, accès, copies), chantier QUI,
sur la branche fix/qje-corrige-des-quiz, dans le dossier ..\travaux-planner\qje-corrige-des-quiz.
Présente-toi à « Coordination Cursor pour Planner ».
Lis d'abord ..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md, AGENTS.md,
docs/plan/README.md, docs/plan/suivi.md, le plan docs/conception/jeux/qje-corrige-des-quiz.md
et cette fiche (docs/sessions/2026-12-29-fix-qje-corrige-des-quiz.md).
Fait : le plan (11d097aa1). Aucun code.
Reste : le « validé » du chef et ses réponses aux questions 1 à 4, à inscrire dans le plan ; puis reprendre main
(avec toutes les branches du point 3 de « Reste à faire ») et coder les étapes 1 à 5 du § 10.
Règles : pas de code avant le « validé » ; textes neutres ; un test par refus et un test de régression par
correction ; commits en local, sans co-auteur ; suivi.md et decisions.md non modifiés ; jamais de git push.
```
