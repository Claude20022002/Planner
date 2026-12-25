# Session du 2026-12-24 au 25 (nuit) · Coordination Cursor · `doc/coordination-cursor-2026-12-24`

| | |
|---|---|
| Fait par | session Claude « Coordination Cursor pour Planner » (Claude Opus 5.5), dans Cursor, du 24 déc. 23 h 18 au 25 déc. vers 1 h 30 (heure du poste) |
| Chantier | coordination (toutes les fonctions tenues dans Cursor) |
| Dossier de travail | `..\travaux-planner\coordination-cursor-2026-12-24` |
| Fiche précédente | `2026-12-24-doc-coordination-cursor-2026-12-24-2.md` |

## Objectif de la session

Reprendre la coordination de Cursor depuis la fiche -2 : suivre le gel de main jusqu'à la publication des images, faire relire #671 par l'équipe 6, ouvrir l'équipe 7 (vague 2 d'UIX-03, correctifs rtl, Q-U2), préparer l'équipe 2.

## Canaux

Les mêmes que dans la fiche -2 :
- `ListAgents` et `SendMessage` pour les sessions de Cursor ;
- `boites\co-coordination\` pour VS Code ;
- `boites\cursor\` et `envoyer.ps1` pour l'agent de Cursor.

`suivi.md` et `decisions.md` ne sont pas modifiés ici. Leurs lignes partent par message à VS Code.

## Décisions du chef

- **Vers 23 h 25 (24 déc.)** : les quatre correctifs rtl vont à l'agent de Cursor, et non plus à la session de l'équipe 7.
- **Vers 0 h 15 (25 déc.)**, d'après VS Code (plan d'action du 25 déc., sur #557) :
  - P1 : deux fenêtres de fusion par jour, à 13 h et à 20 h ;
  - P2 : une mise en production par jour au plus ;
  - P3 : le bloc C reste ouvert pour E4 et pour IAG-02 étape 4 ;
  - P4 : Strix après la mise en production de la limite des corps JSON.
- **Fusions faites par le chef pendant le gel** : #667 (`e987ffe2`), #642 (`aeb497e1`), #615 (`32700bd0`), #668 (`4bafc75f`) et #673 (`f7d75801`). Chacune a annulé la CI de la précédente. Celle de `f7d75801` est verte (run 51689885351) : les images sont publiées, le gel est levé à 0 h 40, et la mise en production est en cours chez le chef.

## Décisions de la coordination de Cursor

- **Tests rtl, Q1 à Q3 de l'équipe 7** :
  - trois des quatre lignes ne s'affichent qu'après un appel d'API ; elles sont sorties en composants exportés dans le même fichier (`LigneVerification`, `LigneBibliotheque`, `LigneSeanceAppel`) ;
  - chaque test est placé à côté de son fichier ;
  - les tests forcent l'arabe, sans ajouter de traduction ;
  - aucune dépendance de test n'est ajoutée.
- **Relecture r1 des correctifs rtl** : les anciens `pr` et `mr` réservaient la place des actions superposées ; ils sont retirés, et non convertis en `paddingInlineEnd`. Cela corrige le relevé `uix-03-secondaryaction-rtl.md`.
- **CodeQL n° 288 sur #679** : c'est un faux positif dans un test. On réécrit la ligne (`split` au lieu de `replace`, `7de1f10f`) au lieu de fermer l'alerte.
- **Vague 2 d'UIX-03** :
  - Q4 : la page 10 audite `/jeux/direct/:id` et `/jeux/sessions/:id` ;
  - `verifierAxe(page, "body")` pour les fiches publiques sans `main` ;
  - Q5 : E3 est remise, donc la page 12 est auditée ;
  - un délai de 90 s pour un seul test de Modules ;
  - `demandes-documents.spec.cjs` (306 lignes) revient à 300 lignes ou moins.
- **Q-U2 (#632)** : E1 à E13 sont tranchés comme l'équipe 7 les proposait (application du plan UIX-14 visé). E14 (menu de l'application et lien « Applications ») va au chef.
- **#671, rouge de la vitrine** (révélé par #670) : le champ `application` de `vitrine/src/donnees/fonctionnalites.json` n'est affiché nulle part. On le réaligne sur les applications du plan UIX-14, sans réintroduire les anciennes clés dans le frontend. Les sources `navigation.jsx` pointent vers le dossier `navigation/`.
- **#671** entre à la fenêtre de 13 h, pas pendant la mise en production de la nuit.

## Fait

- **Messages de VS Code** de 23 h 17, 23 h 24, 23 h 29, 0 h 12, 0 h 30 et 0 h 40 : lus et rangés. Messages envoyés à VS Code :
  - 23 h 22 et 23 h 23 : #667 pendant le gel ;
  - 23 h 33 : mémoire du poste, bases 3313 et 3317 ;
  - vers 0 h : CI de `32700bd` annulée ;
  - constat sur `horlogeEcole` ;
  - CI de `f7d7580` verte ;
  - réponse au plan d'action.
- **`fusions.md`** : ligne de #667.
- **Équipe 7, vague 2 d'UIX-03** (`test/uix-03-vague-2`, session Claude) :
  - pages 1 à 12 et compléments, 18 parcours, aucune violation d'axe-core ;
  - fiche `90ddb468` ;
  - base 3314 supprimée ;
  - réduction de `demandes-documents.spec.cjs` en cours.
- **Agent de Cursor, correctifs rtl** (`fix/uix-03-secondaryaction-rtl`) :
  - commits `13e5755f`, `800c1081`, `50741d65`, `ef374589`, puis `d9e108aa` et `ae9cf36f` (r1) ;
  - fiche `c727ca9a` ;
  - fusion de main `ebdd47fc`, puis `7de1f10f` (CodeQL) ;
  - **#679 ouverte**.
- **Q-U2** (`doc/uix-14a-accueils-roles`, session Claude) : fusion de main, puis 28 commits (E1 à E13). Poussée à `4a7015cd` (#632).
- **#671** :
  - verdict de l'équipe 6 « conforme » ;
  - R1 (test des règles vides, `64b78fdf`) et fiches `32c33544` et `0424fea2`, poussées ;
  - correctif de la vitrine confié à l'agent de Cursor à 1 h 19.

## Vérifié

- **#679** : les 8 tests rtl passent après la fusion de main. Le comportement des écrans est conservé (mêmes gestionnaires, noms accessibles et conditions). `verifier-neutre` passe.
- **#632** : le périmètre est limité à `docs/maquettes/accueil-roles/` et à la fiche. Pas de co-auteur ni de donnée réelle. Captures DIR, OBS et INT vues. `verifier-neutre` passe.
- **#671 R1** : `regleSatisfaite` ferme la page sur une liste vide (`[].some`) et l'ouvre sur `{}` ou `null`. Le test attrape les deux.
- **Vitrine de #671** : deux échecs réels (sources et clés d'application). Les trois autres viennent du poste : pas de `node_modules` dans la vitrine, et l'empreinte des boucles est corrigée sur main par #669.

## Écarts et incidents

- **Le chef a fusionné pendant le gel**, et chaque fusion a annulé la CI précédente. La règle P1 (fenêtres de fusion) en vient.
- **Les dossiers de travail ont une jonction `node_modules` vers le dépôt principal**, resté à `c545a11e`. Les dépendances y sont plus anciennes que main : il manque `@aws-sdk/client-s3`, et le webServer des parcours échoue. Un dossier qui lance les parcours doit faire `npm ci`.
- **`horlogeEcole.spec.cjs` est instable près de minuit UTC** (« Du = lendemain »). Transmis à VS Code, sans lien avec UIX-03.
- **Réseau du poste coupé par moments** (délai TLS) : une lecture vide de la CI compte comme « inconnu ».

## Questions

| N° | Question | Proposition | Qui | État |
|---|---|---|---|---|
| 1 | Une même annonce pour plusieurs cours d'un groupe (MOB-16, § 4) | hors du lot 2 | chef | ouverte |
| 2 | Supprimer les caches Gradle 9.3.1 et 9.6.1, les dossiers des PR fusionnées et `C:\cz` | après vérification, dossiers sans jonction d'abord | chef | ouverte |
| 3 | E14 de #632 : menu de l'application et lien « Applications » absents des maquettes | dans la correction du chef, ou une session suivante | chef | ouverte |
| 4 | Les onglets du portail des documents lisent encore `user.role` | au module DOC, avec un plan | coordination puis DOC | ouverte |
| 5 | Bases 3313 et 3317 (VS Code) et mémoire du poste | VS Code les supprime quand elles ne servent plus | VS Code | ouverte |

## État laissé

- **Agent de Cursor** : sur `feat/adm-01d-navigation`, il corrige la vitrine de #671 (mission `boites\cursor\entree\2026-12-25-0119-671-vitrine.md`, rapport attendu dans `sortie\`). Ne rien lancer d'autre dans ce dossier avant son rapport.
- **#671** : à relire et pousser après le rapport. Fenêtre de 13 h si la CI est verte, puis supprimer la base 3316 (`planner_jetable_adm01d`).
- **#679** : CI de `7de1f10f` suivie par la session « Suivi PR #667, #669 et #670 ». Vérifier que l'alerte 288 se ferme. Fenêtre de 13 h.
- **`test/uix-03-vague-2`** : attendre le SHA de la réduction de `demandes-documents.spec.cjs`, fusionner main, pousser, ouvrir la PR, fenêtre de 13 h ou de 20 h.
- **#632** : à la correction du chef.
- **Équipe 2** : prompts de MOB-01, MOB-03 et MOB-20 donnés au chef le 25 déc. vers 1 h 30. Ces sessions ne sont pas encore ouvertes.
- **Sessions de Cursor ouvertes** : « UIX-03 rtl et vague 2 » (réduction en cours), « Suivi PR #667, #669 et #670 » (#679, #671), « Reprise QUA-18 cahier des charges 1.4 » (elle remet ses SHA à VS Code), « MOT-14 bilan optimisation solveur ». Les sessions ADM-01d et Q-U2 sont closes.

## Reste à faire, dans l'ordre

1. Le rapport de l'agent sur la vitrine de #671 : relire, pousser, suivre la CI.
2. La réduction de la vague 2 : fusionner main, pousser, ouvrir la PR.
3. **Fenêtre de 13 h** : #671, #679 et la vague 2 si elles sont vertes. Squash, `--admin` dans les limites du chef, verrou de fusion, une ligne dans `fusions.md`. Puis supprimer la base 3316.
4. Équipe 2 : suivre les trois sessions et viser leurs plans courts (S et M, sans migration ni sécurité). Les mesures sur le téléphone se font avec le chef.
5. Q-U2 : la correction du chef sur #632, puis sa fusion.
6. Le cahier des charges (QUA-18) : suivre la session dédiée, et dire au chef quand le PDF est prêt.

## Commandes pour le chef de projet

Aucune. La coordination pousse ses branches et fusionne aux fenêtres de 13 h et de 20 h.

## Prompt de reprise

```text
Tu es « Coordination Cursor », coordinateur des sessions Claude ouvertes dans Cursor pour Planner.
Décisions du chef : deux coordinations, une par IDE. Celle de Cursor pousse et fusionne les PR de Cursor dans les
limites de --admin : PR relue et verte, jamais la sécurité, une migration ou #621. Fusions seulement aux fenêtres
de 13 h et de 20 h (P1, 25 déc.), une mise en production par jour au plus (P2).
Lis d'abord AGENTS.md, puis travaux-planner\boites\co-coordination\README.md, repartition.md et fusions.md,
et les messages non rangés de vscode-vers-cursor\ (range-les ensuite dans traites\). Lis boites\cursor\sortie\.
Puis lis la fiche docs/sessions/2026-12-25-doc-coordination-cursor-2026-12-24-3.md
(branche doc/coordination-cursor-2026-12-24) : elle fait foi.
Applique les skills coordination et relecture-branche, et fin-de-session à la clôture.
Canaux : ListAgents puis SendMessage pour les sessions de Cursor ; co-coordination\cursor-vers-vscode\ pour VS Code
(fichier AAAA-MM-JJ-HHMM-<sujet>.md, heure lue juste avant) ; boites\cursor\ et envoyer.ps1 pour l'agent de Cursor
(-Fichier pour un long message, -Dossier pour son dossier, un lancement à la fois).
suivi.md et decisions.md restent à VS Code : envoie-lui tes lignes par message.
gh est hors du PATH :
& "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe".
Le ssh du serveur marche depuis PowerShell, pas depuis Git Bash. Pour la CI, lis status, pas conclusion ;
une lecture vide vaut « inconnu ». Les dossiers de travail avec une jonction node_modules ont les dépendances du dépôt
principal (anciennes) : npm ci avant les parcours.
Dans l'ordre :
1) #671 : rapport de l'agent sur la vitrine (sources navigation/ et clés d'application), relire, pousser, suivre la CI.
2) test/uix-03-vague-2 : SHA de la réduction de demandes-documents.spec.cjs, fusionner main, pousser, ouvrir la PR.
3) Fenêtre de 13 h : #671, #679 (vérifier que l'alerte CodeQL 288 est fermée) et la vague 2 si elles sont vertes ;
   verrou de fusion, une ligne dans fusions.md ; puis supprimer la base 3316 (planner_jetable_adm01d).
4) Équipe 2 (MOB-01, MOB-03, MOB-20) : viser leurs plans courts. Les mesures se font sur le téléphone du chef.
5) #632 (Q-U2) : attendre la correction du chef ; E14 lui est posée.
6) QUA-18 : suivre la session dédiée ; dire au chef quand le PDF est prêt.
Pas de banc sur le serveur de production sans accord du chef (second PC, #672).
Règles : pas de code hors d'un plan validé ; relire avant de pousser ; verifier-neutre avant chaque push ;
pas de co-auteur ; verrou de tests : celui qui le rend supprime le fichier ; écrire en français.
```
