# Session du 2026-12-24 · Coordination Cursor · `doc/coordination-cursor-2026-12-24`

| | |
|---|---|
| Fait par | session Claude « Coordination Cursor, équipes 2, 3, 7 » (Claude Opus 5.5), dans Cursor |
| Chantier | coordination (toutes les fonctions tenues dans Cursor) |
| Dossier de travail | `..\travaux-planner\coordination-cursor-2026-12-24` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Le chef a désigné ce matin un second coordinateur pour les sessions Claude ouvertes dans Cursor. La session a fait le tour d'état de ces sessions, leur a remis leurs tâches, a relu leurs branches et a porté leurs questions au chef. Vers 10 h 15, le chef a créé deux coordinations, une par IDE. Depuis 13 h 15, celle de Cursor pousse et fusionne aussi les PR de Cursor, dans les limites de `--admin`.

## Canaux

- Sessions de Cursor : `ListAgents` puis `SendMessage`. Toutes y étaient visibles, et il n'a pas fallu créer de boîte `coordination-cursor`.
- Coordinateur de VS Code : `boites\co-coordination\` (lire `README.md` et `repartition.md`). Les messages partent dans `cursor-vers-vscode\` et arrivent dans `vscode-vers-cursor\`. Le journal `fusions.md` et le verrou `verrou-fusion.txt` sont dans cette même boîte.
- `suivi.md` et `decisions.md` ont un seul tenant, le coordinateur de VS Code, sur `doc/coordination-2026-12-14-soir` (#557). Les lignes de Cursor lui sont envoyées par message. **Cette branche ne modifie donc pas `suivi.md`.**

## Les sessions de Cursor : leur nom ne dit pas leur équipe

| Session | Ce qu'elle tient |
|---|---|
| « MOT-14 P3 LNS fenêtres mesure » | équipe 3, le solveur (MOT-14) |
| « MOT-14 LNS par fenêtres (P3) » | aucune équipe propre ; elle a tenu le lot Dependabot |
| « MOB-21 B3 encadrant, PR #606 » | équipe 1, le mobile et les PR |
| « Correctif recherche comptes, CI PR #645 » | équipe 5, ADM-01 lot d |
| « Équipe 7 UI/UX, nuit du 24 décembre » | équipe 7, l'interface |

L'équipe 2 (MOB-21) n'a plus de session dans Cursor : tous les lots de MOB-21 sont fusionnés.

## Décisions du chef prises dans cette session (outil de questions)

1. **10 h 05, Dependabot** : trois lots, le lot 3 forcé dans la vitrine, relecture par l'équipe 6. **Remplacée à 13 h 15** : on garde le plan déjà visé à 9 h 58, `chore/exp-alertes-dependabot` (`b340db5a`), sans forcer glob ni minimatch dans le mobile. Le plan `chore/dependances-alertes-indirectes` (`459c6eaa`, local) est abandonné et ne sera pas poussé. Une alerte écartée sur GitHub l'est par le chef ou le coordinateur de VS Code, jamais par un agent.
2. **10 h 14, MOB-16 lot 2** : plan visé (questions 1 à 3 comme proposé). **13 h 15** : le lot reste à l'équipe 1 de Cursor, et Alexis reçoit une autre mission.
3. **10 h 20** : #622 (MOT-14 P3) reste en brouillon, non retenue. P2 puis M0 sont lancés le jour même. Le plan d'ADM-01d est visé, Q1 à Q12 comme proposé. Q-U1 : une rubrique « Corrections d'appel » dans Vie scolaire. Q-U2 : les maquettes de #632 sont reprises après la fusion de #652.
4. **13 h 15** : le coordinateur de Cursor pousse et fusionne les PR de Cursor. Le profil préparé est copié sur le serveur dans un dossier fermé, puis supprimé à la fin des mesures.
5. **Vers 13 h 20** : le coordinateur de Cursor peut lancer lui-même les commandes du banc sur le serveur.
6. **14 h 35** (dans la session de l'équipe 3) : P2 non retenue, la branche est gardée pour plus tard, et #609 reste en brouillon.

## Décisions de la coordination de Cursor (relecture, ordre, périmètre)

- CX-35 : relu par l'équipe 3, conforme. R1 : le pic de mémoire se lit sur le conteneur entier, et c'est écrit tel quel. R2 : la recette courte de l'épreuve de charge est acceptée. R3 : P1 attend M0.
- UIX-03 : `verifierAxe` est accepté (§ 11), et le relevé de la vague 2 est visé (§ 13).
- ADM-01d : C1, le lot passe avant #269 ; C2, `routes/arrivee.js` n'est pas touché ; C3, `components/comptes/` n'est pas touché.
- Le port 3316 de base jetable est à l'équipe 5, et le port 3314 à l'équipe 7. Aucune des deux bases n'est créée, faute de place sur le disque.

## Fait

- **Poussées, après relecture** :
  - `etude/mot-14-p1-mesure` (`825552b4`) ;
  - `etude/mot-14-p3-mesure` (`2d222954`) ;
  - `etude/mot-14-p2-mesure` (`3673c8f2`) ;
  - `feat/mob-16-2-annonces` (`5e40007a`) ;
  - `test/uix-03-vague-1-fin` (`06b49104`).
- **Fiches de clôture des sessions, poussées** : équipe 3, `etude/mot-14-p2-mesure` (`4d4e5c61`) ; équipe 7, `test/uix-03-vague-1-fin` (`e5cc30aa`, sur #662) ; équipe 5, `feat/adm-01d-navigation` (`ce6cddd8`, sans PR tant que d3 n'est pas fait). L'équipe 1 a fini sur main avec #659 (`5e40007a`). La session Dependabot garde sa fiche `3a1493f7` en local jusqu'à la relecture de l'équipe 6.
- **PR ouvertes** : #659 (MOB-16 lot 2) et #662 (UIX-03, Mes notifications en rtl, § 11 et § 13).
- **Fusionnée** : #659 par squash avec `--admin`, à 14 h 46 (`7d42098f`), toute la CI verte, verrou posé puis retiré, ligne écrite dans `fusions.md`.
- **Serveur** :
  - profil préparé copié, empreintes SHA-256 identiques (`39804d84…`), dossier en 700, fichier en 600 ;
  - débit de P2 lancé de 13 h 21 à 13 h 29 UTC ;
  - M0 lancé à 13 h 31 UTC (`f71cc176`, image `planner-solver:m0` `91d187fd…`), fin prévue vers 17 h 20 UTC ;
  - les sorties de P2 sont copiées hors du dépôt, dans `travaux-planner\resultats-bench\p2\`.
- **Disque** : `C:\pb\mobile\android\app\build\intermediates` supprimé à la demande du chef (0,87 Go). La protection du poste refuse de supprimer `C:\cz` : c'est au chef de le faire.

## Vérifié

- **P2** : mesure code 0, rapport code 1. **Critère non tenu** :

  | Scénario | Médiane appariée des coups/s | IC95 |
  |---|---|---|
  | private-800-medium (cible) | 0,9416 | [0,898 ; 1,012] |
  | private-300-tight | 1,0556 | — |
  | private-2000-tight | 1,1728 | — |

  Le seuil était de 1,03, avec un plancher de 0,98. 90 blocs, révision `c1b0b8c9`, arbre propre, aucune faute d'empreinte. Le compte rendu de l'équipe 3 (`ec6d3d4d`) explique le résultat par le bruit du serveur, 1,5 fois plus lent que le 3 déc., et par l'ordre des bras.
- **#659** : 15 fichiers. Les 6 suites ciblées passent, 57 tests sur 57. La CI est verte, parcours de démonstration compris.
- **Contrôle de neutralité** : il passe sur chaque branche poussée. L'alerte de `verifier-sensible` sur `etude/mot-14-p2-mesure` porte sur une fiche du 3 déc. déjà en ligne : c'est une version de Java, pas une adresse.
- **Mesure du disque** (14 h 40, sans rien supprimer) :
  - cache Gradle de l'utilisateur, 11,55 Go. Le mobile utilise Gradle 9.4.1 (3,82 Go). Les caches 9.3.1 (2,53 Go) et 9.6.1 (1,85 Go) ne servent pas au mobile, mais un autre projet pourrait les utiliser ;
  - 71 dossiers de `travaux-planner` dont la PR est fusionnée, 20,67 Go. Ils ont tous un arbre propre, sauf `mob-ab-c` (2,69 Go, modifications non commitées, à ne pas toucher). Beaucoup ont des jonctions `node_modules` à retirer d'abord ;
  - les deux processus Java ouverts sont SQL Developer (extension de VS Code), pas des démons Gradle.
- **Non lancé** : aucun parcours Playwright, ni dans cette session ni dans les sessions de Cursor, faute de place sur le disque.

## Questions

| N° | Question | Proposition | Qui | État |
|---|---|---|---|---|
| 1 | Fermer comme « risque toléré » 12 alertes du mobile (18, 20, 21 glob/minimatch ; 22 à 24 css-what ; 27 à 32 domutils), chacune avec sa raison | oui, par le chef ou le coordinateur de VS Code | chef | ouverte |
| 2 | Retirer l'exception de plist (GHSA-rwwr-mcmf-whxp) de `deploy/audit-exceptions.json`, car elle ne correspond plus à aucune faille | oui, par l'équipe 6 | chef | ouverte |
| 3 | Reprendre P2c (SVG du mobile) en retouchant la configuration de Jest | pas maintenant : attendre un react-native-svg qui accepte css-select 7 | chef | ouverte |
| 4 | Un greffon rtl d'Emotion pour les `secondaryAction` de MUI (4 lignes relevées) | à étudier dans un plan court, car c'est une dépendance | chef | ouverte |
| 5 | Une même annonce pour plusieurs cours d'un même groupe (MOB-16, § 4) | hors du lot 2, à décider | chef | ouverte |
| 6 | Supprimer les caches Gradle 9.3.1 et 9.6.1, et les dossiers de travail des PR fusionnées | après vérification qu'aucun autre projet n'utilise ces versions de Gradle ; dossiers d'abord sans jonction | chef | ouverte |

## État laissé

- MOT-14 :
  - P3 mesurée, non retenue (#622 en brouillon) ;
  - P2 mesurée, non retenue (#609 en brouillon, branche gardée) ;
  - CX-35 relu ;
  - **M0 en cours sur le serveur** ;
  - P1 attend M0, puis `prediction.json`, puis la mesure avec l'accord du chef.
- MOB-16 lot 2 : fusionné (#659, `7d42098f`). Restent la mesure en Slow 3G et l'essai sur un téléphone (chef).
- ADM-01 lot d : d1 et d2 commités en local sur `feat/adm-01d-navigation`, relus, conformes. d3 attend 8 Go libres et le verrou de tests.
- UIX-03 : #662 ouverte, CI en cours. Ensuite, la vague 2 sur une branche neuve.
- Dependabot : `chore/exp-alertes-dependabot` (`3a1493f7`, local). P1, P2a et P2b sont faits ; P2c est retiré à cause d'un échec de Jest (modules ES de domutils 4). La branche attend la relecture de l'équipe 6 avant le push.

## Reste à faire, dans l'ordre

1. **Fin de M0** (vers 17 h 20 UTC) : lire `~/planner-bench/etat/m0.log` (tous les codes à 0, `rapport.md`). Copier les sorties dans `travaux-planner\resultats-bench\m0\`, puis **supprimer `~/planner-bench/prive/private_higher_ed.json`** du serveur. Prévenir l'équipe 3, qui écrit `prediction.json`.
2. **#662** : la fusionner quand toute la CI est verte, avec le verrou, puis une ligne dans `fusions.md`.
3. **Dependabot** : obtenir la relecture de l'équipe 6 (VS Code), puis pousser `chore/exp-alertes-dependabot` et ouvrir la PR. Porter les questions 1 à 3 au chef.
4. **ADM-01d d3**, dès 8 Go libres et le verrou libre : base 3316, parcours, vite build avant et après.
5. **Vague 2 d'UIX-03**, après la fusion de #662 : branche neuve, base 3314. Puis Q-U2 (#632) après la fusion de #652.
6. **Équipe 1 et session libre** : leur trouver une tâche du bloc D (MOB-20, MOB-23 7b, suite de MOB-22), d'accord avec VS Code.

## Commandes pour le chef de projet

Rien à lancer pour cette branche : la fiche est poussée par la coordination. Pour le disque, `C:\cz` (1,16 Go, compilations natives d'Expo) se supprime à la main :

```powershell
Remove-Item -LiteralPath 'C:\cz' -Recurse -Force
```

## Prompt de reprise

```text
Tu es « Coordination Cursor », coordinateur des sessions Claude ouvertes dans Cursor pour Planner
(décisions du chef du 24 déc. : deux coordinations, une par IDE ; celle de Cursor pousse et fusionne
les PR de Cursor, dans les limites de --admin : PR relue et verte, jamais la sécurité, une migration ou #621 ;
elle peut lancer les commandes du banc sur le serveur).
Lis d'abord AGENTS.md, puis travaux-planner\boites\co-coordination\README.md, repartition.md, fusions.md
et les messages non rangés de vscode-vers-cursor\ (les ranger ensuite dans traites\), puis cette fiche
(docs/sessions/2026-12-24-doc-coordination-cursor-2026-12-24.md, branche doc/coordination-cursor-2026-12-24).
Applique les skills coordination et relecture-branche, et fin-de-session à la clôture.
Canaux : ListAgents puis SendMessage avec les sessions de Cursor ; co-coordination\cursor-vers-vscode\ vers
le coordinateur de VS Code, un fichier AAAA-MM-JJ-HHMM-<sujet>.md, heure lue juste avant. suivi.md et decisions.md
restent au coordinateur de VS Code : envoie-lui tes lignes par message.
gh est hors du PATH, utilise :
& "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe".
Le ssh du serveur marche depuis PowerShell, pas depuis Git Bash.
Urgent : M0 tourne sur le serveur depuis 13 h 31 UTC le 24 déc. (fin vers 17 h 20). À la fin : lire
~/planner-bench/etat/m0.log, copier les sorties dans travaux-planner\resultats-bench\m0\, supprimer
~/planner-bench/prive/private_higher_ed.json, prévenir l'équipe 3 (prediction.json pour P1).
Ensuite, dans l'ordre : fusionner #662 quand sa CI est verte (verrou, puis fusions.md) ; Dependabot
(chore/exp-alertes-dependabot, 3a1493f7) : relecture de l'équipe 6 de VS Code, puis push et PR, et les questions 1 à 3 au chef ;
ADM-01d d3 dès 8 Go libres et le verrou de tests libre (base 3316) ; vague 2 d'UIX-03 après #662 (base 3314).
Questions au chef : voir le tableau de la fiche (alertes à fermer, exception plist, P2c, greffon rtl,
annonce commune, ménage du disque).
Règles : pas de code hors d'un plan validé ; relire avant de pousser ; verifier-neutre avant chaque push ;
pas de co-auteur dans les squashs ; disque sous 3 Go : rien de lourd ; écrire en français.
```
