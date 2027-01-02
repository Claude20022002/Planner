# Session du 2026-12-25 · MOB-19 · `doc/mob-19-plan-google-play`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, bloc D « L'application mobile » |
| Dossier de travail | `..\travaux-planner\mob-19-plan-google-play` |
| Dernier commit de travail | `0cca6edd8`, suivi de cette fiche |

## Objectif de la session

Préparer le plan de publication d'une version Android sur le test interne de Google Play, sur données fictives, pour les rôles étudiant et enseignant.

## Plan

[Conception MOB-19](../conception/application/mob-19-google-play.md), en attente du visa du chef. La conception reprend MOB-13, question 13, et le bilan du 22 décembre §§ 6 et 9 (`origin/etude/mob-bilan`, `80e7640f1`). L'ordre retenu est MOB-01, MOB-03, puis MOB-19. MOB-18 est reporté.

## Fait

- `0cca6edd8` — plan de conception, état de la configuration Expo/EAS et du registre EP-13, 18 questions avec propositions et recette des deux rôles.
- Cette fiche consigne la remise de la conception. La branche part de la base demandée `32700bd0a`. La référence locale `origin/main` était deux commits plus loin, sur IAG-02. Leur différence retire ou complète des lignes IA dans le registre EP-13 et ne change pas les entrées mobiles relevées.

## Vérifié

- `git diff --cached --check` avant le commit du plan, aucun écart.
- `node scripts/verifier-sensible.mjs` sur le dépôt, aucun signalement sur 5 645 fichiers suivis et 8 exceptions déclarées. Le crochet a contrôlé le plan indexé, 1 fichier, aucun signalement.
- `node scripts/verifier-neutre.mjs` avant le dernier commit, aucun nom d'école détecté, 7 exceptions déclarées.
- Les configurations et le code ont été relevés en lecture seule. Aucun essai sur téléphone ni construction AAB pendant la mission. Restent à constater avec le chef dans les comptes autorisés la disponibilité du paquet, l'état du projet EAS et de son compteur, la signature d'envoi et les champs demandés par Play Console. Le manifeste effectif et les flux sont à vérifier sur le binaire du lot.

## Questions

Les 18 questions et leurs propositions figurent au [§ 3 du plan](../conception/application/mob-19-google-play.md#3-questions-et-réponses). Le départ sans push et l'ordre Android puis iOS sont déjà actés. La mise en œuvre de la désactivation et l'ouverture du lot iOS restent à viser au moment prévu.

## État laissé

- MOB-19 → plan commité localement, visa du chef en attente, exécution après MOB-01 et MOB-03.
- Bloc D → le coordinateur consolide les preuves de MOB-01, dont l'appel hors ligne MOB-08, et la mesure d'ouverture de MOB-03 avant l'exécution de MOB-19.

## Reste à faire, dans l'ordre

1. Le coordinateur relit le plan et transmet les questions qui relèvent du chef.
2. Le chef répond et vise le plan. Le coordinateur vérifie les preuves MOB-01 et MOB-03 et confirme la construction qui embarque MOB-08.
3. Le chef et l'agent désigné exécutent les étapes du plan avec le compte, la signature et les données de recette approuvés. Le chef vise les déclarations avant de déposer.

## Commandes pour le chef de projet

```powershell
Set-Location -LiteralPath 'C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-19-plan-google-play'
git push -u origin doc/mob-19-plan-google-play
gh pr create --base main --head doc/mob-19-plan-google-play --title "MOB-19 : plan du test interne Google Play" --body "Plan et fiche de session. Visa du chef attendu. Exécution après MOB-01 et MOB-03."
```

## Prompt de reprise

```text
Tu reprends MOB-19, publication Android sur le canal de test interne de Google Play,
dans le bloc D, branche doc/mob-19-plan-google-play, dossier
..\travaux-planner\mob-19-plan-google-play.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/application/mob-19-google-play.md et cette fiche de session.
Le plan est commité. Vérifie et consigne le visa du chef et ses réponses au § 3.
Vérifie que MOB-01 et MOB-03 ont leurs preuves, dont l'appel hors ligne MOB-08.
La version Android utilise des données fictives pour les deux rôles et part sans
notifications push. MOB-18 est reporté. Le chef relit la fiche « Sécurité des données »
et la politique avant l'envoi. Le chef garde les comptes, les clés et le dépôt Play.
Applique le plan dans le périmètre de mission après visa. Aucun secret dans le dépôt.
Commite localement et écris la fiche et le rapport. Laisse suivi.md au coordinateur.
```
