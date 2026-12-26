# Fiche de session : coordination du soir du 24 décembre (VS Code, avec Codex)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude (Opus 5.5), coordinateur de VS Code |
| Début et fin | 24 déc., 18 h 49 ; 22 h 45 |
| Session précédente | [2026-12-24-doc-coordination-2026-12-14-soir-4.md](2026-12-24-doc-coordination-2026-12-14-soir-4.md) |

## Fait

**Fusions du chef** (avec `--admin`, notées dans `fusions.md` et `decisions.md`) :
- #658, nettoyage des textes (`c9ea684d`, 22 h 21) ;
- #657, exclusion CodeQL (`b0a14cdb`, 22 h 21) ;
- #666, IAG-02 étape 2 (`f5e94ef6`, 22 h 22).

Cursor a fusionné de son côté #662, #652 et #669 ; #669 refait les boucles de la vitrine pour l'attente d'EDT-11, conformément au choix du chef de vers 19 h 15.

**Branches relues et poussées**
- #642 :
  - correctif du lot 5 de l'équipe 6 (`fdca14b2`, `02399bb0`) : une leçon pas encore placée peut omettre son créneau et sa salle. Son test échoue sans le correctif (1 sur 17), et le parcours de génération est vert en CI ;
  - deux merges de main (`c8271d0a` par l'équipe 6, puis `f6fb78ad` par moi) ;
  - le diff reste de 41 fichiers.
- #666 : merge de main (`4075d21d`), code identique à la tête relue. Ce merge est arrivé après la fusion, il est sans effet.
- `chore/exp-second-pc-avenant` : documents seuls, sans adresse ni accès, poussée et ouverte en **#672**.
- #668 (plan de l'étape 3 d'IAG-02) : déjà poussée par une autre session ; questions de structure visées.

**Coordination**
- Visés par le coordinateur :
  - IAG-02 étape 3, q. 3, 5, 7, 9, 10 et 11 ;
  - l'écart de structure de (b) : deux fichiers de plus pour tenir sous 300 lignes.
- Inscrits dans `decisions.md` :
  - visa du plan de l'étape 3 par le chef (21 h 29), puis q. 6 (12 entrées par école, 22 h 39) ;
  - avenant 1 du second PC (18 h 47), accord de Whissy (19 h 55) ;
  - décisions du chef à l'équipe 6 (22 h 33) : Strix plafonné à 10 $, limite des corps JSON confiée à l'équipe 6, question de configuration du serveur au plan de durcissement ;
  - relève de la coordination de Cursor, les quatre `secondaryAction` sous rtl confiés à son équipe 7 ;
  - l'incident de production (ci-dessous).
- #664 : un délai dépassé dans un `beforeEach`, job relancé (18 h 53), PR verte.
- #557 : main fusionnée, sans conflit restant (AGENTS.md et module EDT : les deux côtés gardés).
- `questions-chef.md` : questions 11 à 13.

**Commits de la session** sur cette branche : `5059c573`, `a3a946d1`, `b3699592`, `8ed2183f`, `f72b2df7`, `43221eb9`, `55b87fa7`, puis le commit de cette fiche.

## Incident de production (22 h 37 à 22 h 42)

- **Ma liste supposait la mauvaise version en ligne.** J'ai donné au chef une liste de mise en production de #658 qui supposait `ed20c127` en ligne, alors que la production était à `61fde397`. La liste contenait aussi le retour arrière.
- **Les commandes ont été lancées à la suite.** La mise en ligne de `f5e94ef` a été refusée sans aucun changement, car les images n'étaient pas encore publiées. Puis `--retour` a ramené la production à `ed20c127`, ce qui retirait cinq commits, dont #591, le correctif d'audit des dépendances. Aucune migration n'a été défaite.
- **La production a été remise à 22 h 41** : `deployer.sh 61fde39`, avec l'essai d'abord, puis les contrôles 404, 400 et 200.
- **La leçon** :
  - lire la version en ligne avant de préparer une liste ;
  - ne jamais mettre `--retour` dans un bloc qui peut s'enchaîner ;
  - donner l'essai et la mise en ligne comme deux étapes séparées, avec une attente entre les deux.

## Vérifié

- Avant chaque poussée :
  - `verifier-neutre` ;
  - recherche d'adresses IP à la main : seulement 127.0.0.1, 192.0.2.x et le résolveur de Docker ;
  - aucun co-auteur.
- Le test du lot 5 mord : 17 sur 17 avec le correctif, 1 échec sur 17 sans (lancé seul, avec un cache Jest à moi).
- La CI de main sur `f5e94ef6` n'était pas finie à 22 h 37 : tests du serveur et parcours en cours. Son résultat n'est pas relevé.
- Je n'ai lancé aucune commande sur le serveur : c'est le chef qui les a lancées.

## Écarts

- **Heures mal lues** :
  - « 19 h 06 » écrit dans un message à l'équipe 6, alors qu'il était 19 h 01 ;
  - « 22 h 25 » écrit dans `decisions.md` et `suivi.md`, corrigé en 22 h 22 (`f72b2df7`).
- **La fiche de l'équipe 6 sur #642** (`897d37ef`) a été poussée sans ma correction : quelqu'un l'a poussée ailleurs que dans cette session. Le mode automatique a refusé deux fois ma correction, la seconde fois malgré l'accord du chef. Sa question 3 reste à rendre neutre avant la fusion de #642 ; les instructions ont été données au chef.
- **J'ai poussé une fois avant d'avoir lu** les deux adresses trouvées par la recherche (`5059c573`). Je les ai lues aussitôt après : elles étaient sans risque.

## Questions en attente (chef)

- Questions 5 à 13 de `boites\co-coordination\questions-chef.md`.
- Mise en production de #658, une fois la CI verte.
- Rejet de l'alerte CodeQL 286 de #665.
- Fiche de l'équipe 6 sur #642.
- Second PC : Docker, cœurs donnés aux bancs, passage des mesures de MOT-14 de la production à ce PC.
- Fermeture du chantier C.

## Reste à faire, dans l'ordre

1. **#658 en production.** Quand la CI de `f5e94ef6` est verte avec `publier-images`, lire d'abord la version en ligne (`/health` et `versions.log`), puis donner au chef deux étapes séparées :
   - `deployer.sh --essai f5e94ef` ;
   - après sa sortie, `deployer.sh f5e94ef`.

   Les migrations 0125, 0126 et 0129 y passent, et l'assistant reste éteint. Inscrire ensuite l'heure ; le chef publie l'avis.
2. **Fiche de l'équipe 6 sur #642** : question 3 à rendre neutre (par le chef, ou par une règle qui l'autorise).
3. **Équipe 6** :
   - pousser `doc/exp-08-plan-intrusion` (`a9e28c75`) après relecture ;
   - plan court de `fix/qua-19-limite-corps-json` ;
   - relire l'isolation de `feat/iag-02-i3-cache` ;
   - avenant `0f51545b` de #665, non poussé.
4. **IAG-02 étape 3** : (c) en cours ; relecture du coordinateur, puis de l'équipe 6, puis la PR.
5. **Fusions du chef** : #615 puis #616, #642, #663, #664, #665, #667, #672, #621.
6. **E4** (pas 0) et **QUA-18** (captures de la 1.3.1) : comme dans la fiche précédente.
7. Retirer les dossiers de travail des PR fusionnées (jonctions d'abord) : `iag-02-etape-2`, `iag-02-i2-propositions-lot`, `iag-modeles-ouverts`, `edt-09-e3b-suite`, et ceux de #658 et #657.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Deux coordinateurs : toi (VS Code, avec Codex) et celui de Cursor ; échanges par
C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\co-coordination\ (README, repartition.md, fusions.md,
verrou-fusion.txt, questions-chef.md ; tu écris dans vscode-vers-cursor\, tu lis cursor-vers-vscode\).
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md.
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, la fin de docs/plan/decisions.md (depuis « coordination de Cursor, 24 déc. soir »), l'état « 22 h 45 »
de docs/plan/suivi.md et docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir-5.md (§ « Incident » et « Reste à faire »).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, au format « 15 h 54 ».
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.
État au 24 déc., 22 h 45 : main à f5e94ef6 (#658, #657, #666) ; production à 61fde397 (remise après un retour
arrière par erreur) ; #658 PAS encore en production. Premier travail : quand la CI de f5e94ef6 est verte avec
publier-images, lire la version en ligne, puis donner au chef l'essai, puis seulement après sa sortie la mise en
ligne de f5e94ef ; jamais --retour dans la même liste. Sessions ouvertes : équipe 6 « QUA-19 et EXP-08, sécurité
Planner » (limite des corps JSON, plan court d'abord ; Strix à 10 $) ; « IAG-02 étape 3 cache » (sous-étape c).
Au chef : #615 puis #616, #642, #663, #664, #665, #667, #672, #621. Codex n'a aucune mission.
--admin délégué, borné : PR relue et verte, une à la fois, verrou-fusion.txt, ligne dans fusions.md et decisions.md ;
jamais pour la sécurité, une migration, IAG-02 ni #621.
Tests lourds sous travaux-planner\verrou-tests.txt ; intégration un fichier à la fois, DB_PORT=3313 ; cache Jest à soi.
Jamais de push sur main ni de --force ; pas de co-auteur ; node scripts/verifier-neutre.mjs et une recherche d'IP
à la main AVANT chaque push ; ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans demande du chef.
Pas de code hors d'un plan validé.
```
