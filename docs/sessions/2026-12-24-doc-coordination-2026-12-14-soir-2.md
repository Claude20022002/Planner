# Fiche de session : coordination de nuit du 24 décembre (équipes 1 à 10)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude (Opus 5.5), coordinateur de nuit |
| Début et fin | 24 déc., environ 0 h 55 ; 24 déc., 7 h |

## Fait

- **Bilan** : [bilan-nuit-2026-12-24.md](../plan/bilan-nuit-2026-12-24.md). Il contient ce qui est prêt, l'ordre de fusion et 12 questions au chef.
- **Décisions** du coordinateur dans `decisions.md` : lignes de 1 h 23, de 1 h 45 et de 5 h 27.
- **État** dans `suivi.md` : « État au 24 décembre 2026, 6 h 58 ».
- **Relu et poussé** :
  - E3a (`6e8827b6`) et E3b (`318c9797`) ;
  - #637 (`35769d65`) ;
  - #633 (`5a23e2a8`) ;
  - `fix/qua-19-lots-3-5` (`a7417542`) ;
  - `etude/mot-14-p3-mesure` (`7299801b`) ;
  - `feat/mot-14-portefeuille` (`e21e46ba`) ;
  - `etude/mot-14-p1-mesure` (`a9e79ea0`), avec la fiche de CX-35 écrite par le coordinateur ;
  - le plan d'E3 (`d380b87e`) ;
  - #615, #625, #636 et le fil de MOB-16 ;
  - les branches de documents.
- **Relu sans changement** : #634 et #645, prêtes.
- **Commité pour Codex** : E3a (corrections), QUA-19 lots 3 et 5 (15 commits, puis 3 retouches) et CX-35 (3 commits).
- **Confié à l'agent de Cursor** : UIX-03, vague 1 (pages 4 à 10) et corrections de la CI de #633.

## Vérifié

- **Intégration** sur la base jetable 3313 :
  - E3a, `studioLots.test.js` : 9 sur 9 ;
  - QUA-19, `generation.test.js` : 10 sur 10, et `generationContraintes.test.js` : 9 sur 9.
- **Parcours locaux**, avec `PARCOURS_PORT_SOLVEUR=18090` :
  - désactivation : la version de main échoue 2 fois sur 6, la branche passe 6 sur 6 ;
  - UIX-03 (appel, entre les rôles, personnes) : 11 sur 11.
- **Tests relancés par le coordinateur** :
  - `test_p1.py` : 28 sur 28 ;
  - `contratSolveur` et `contratGeneration` : 17 sur 17.
- **Ce que je crois sur parole** :
  - la suite complète du serveur, lancée par Codex : 1 659 tests ;
  - les unitaires du site, lancés par l'équipe 4 : 511 ;
  - la suite mobile, lancée par l'équipe 1 : 1 322 tests, plus 27 tests après `me-1`.
- **CI à 6 h 56** :
  - vertes : #600, #601, #606, #611, #618, #624, #630, #633, #634, #636, #637, #644 et #645 ;
  - #615 : verte sauf CodeQL, dont les alertes sont des faux positifs ;
  - #616 et #625 : un seul contrôle, car elles sont empilées ;
  - main `9a646b43` : verte.

## Questions en attente (chef)

Les 12 questions du § 5 du bilan.

## Reste à faire, dans l'ordre

1. Le chef fusionne dans l'ordre du § 4 du bilan, et ouvre les PR des branches sans PR (§ 2).
2. Après chaque squash d'une pile, la PR du dessus suit la marche « `merge -s ours <squash>` puis `merge origin/main` ». Pour #616, c'est la marche du § 4.
3. L'équipe du solveur relit CX-35. Puis vient la mesure : P2, puis M0, puis P1.
4. QUA-19 : intégrer les lots 3 et 5 dans #642, puis lire les relais sur le serveur, sur l'accord du chef.
5. Supprimer le dossier restant `travaux-planner\fix-uix-champs-44`.
6. Trier les PR anciennes rouges : #631, #632, #609, #603, #448, #447 et #53.

## Leçons de la nuit

- Lire `boites\securite\` à chaque relevé. Le verdict des lots 3 et 5 y attendait depuis 1 h 51 sans avoir été annoncé.
- Lire l'heure avant chaque message : trois heures ont encore été écrites sans lecture de l'horloge, puis corrigées.
- Un conteneur `hestim-solveur-parcours` resté orphelin fait échouer le démarrage suivant des parcours. Le retirer d'abord.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/bilan-nuit-2026-12-24.md (ordre de fusion et 12 questions au chef),
docs/plan/suivi.md (« État au 24 décembre 2026, 6 h 58 »), la fin de docs/plan/decisions.md
et docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir-2.md.
Écris au chef en français, et lis l'heure (date +%H:%M) avant chaque heure écrite, messages compris.
Relève les boîtes à chaque tour : codex et cursor (sortie\, entree\), coordinateur\entree\,
claude-2\sortie\ ET securite\ (les relevés de l'équipe 6 y arrivent sans annonce).
Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan, -Dossier relatif.
Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier.
Tests lourds : verrou travaux-planner\verrou-tests.txt ; intégration un fichier à la fois, --testTimeout=400000,
DB_PORT=3313 ; parcours avec PARCOURS_PORT_SOLVEUR=18090, et retire d'abord un conteneur hestim-solveur-parcours orphelin.
Jamais de push sur main, jamais de --force, aucune fusion (le chef, avec --admin une fois la CI verte) ; pas de co-auteur.
Ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors des boîtes. Serveur : seulement ce que le chef autorise.
D'abord : suivre les fusions du chef dans l'ordre du § 4 du bilan, et mettre à jour chaque PR empilée après chaque squash.
Puis reporter dans decisions.md les réponses du chef aux 12 questions.
```
