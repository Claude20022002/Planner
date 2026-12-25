# Session du 2026-12-11 (10 h 30 à 18 h 30) · coordination · `doc/coordination-2026-12-11-matin`

| | |
|---|---|
| Fait par | session de coordination désignée par le chef (Opus 5.5), suite de la fiche [2026-12-11-doc-coordination-2026-12-11-matin.md](2026-12-11-doc-coordination-2026-12-11-matin.md) |
| Chantier | tous : bloc D (mobile) puis bloc B (ADM-01), mandat élargi du chef du 10 déc. |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-11-matin` |
| Dernier commit | voir `git log -1` (cette fiche) |

## Fait

- **Fusions**, chacune en un seul commit au message propre, `--match-head-commit`, CI verte lue objet par objet :
  - **#480** (S3, liens HTTPS de chaque école, 0114, Codex) : `6011a864` ;
  - **#482** (QUA-16, PRD par rôle, app flow, design brief, feuille de route) : `8aafa2da` ;
  - **#485** (QUA-17, plan de conformité et annexes) : `5331dd22` ;
  - **#488** (VSC-03a lot 2, socle du téléphone, ami du chef) : `767158f8` ;
  - **#487** (VSC-03a lot 3, site : file, guichet, Mes absences) : `d1a199f4` ;
  - **#486** (QUA-17d, skills `protection-donnees` et `juridique`) : `1bd460dc`.
- **Décisions du chef** inscrites dans `decisions.md` (11 déc.) : BIB-07 coupée en 07a et 07b ; logos de Fahd à la place de ceux de VIT-09d (20 de sa planche 1, plus `ia`, `ressources`, `suivi`, `jeux` ; `-petit` dessinés par Fahd ; Fahd fait VIT-09e puis VIT-32, avatars sur la vitrine) ; arabe hors du sélecteur de langue du site ; pas de sélecteur de période au guichet avant le pilote ; MOB-15 (audit de design de la version C par une session Claude, application par Cursor ; références du chef hors du dépôt dans `..\travaux-planner\references-design\`).
- **Fiches de mission** : `missions/vit-09e-32-logos-avatars-fahd.md`, `missions/mob-15-audit-ecrans.md` ; lignes VIT-09e et VIT-32 dans le module VIT.
- **Décisions du coordinateur** : doublon du lot 2 réglé (la décision du chef de 10 h 31 l'emporte sur le visa de M5 de 10 h 02 : socle sur `main`, Cursor habille) ; correctif 400 de S6 confié à Codex ; plan court du correctif de l'arabe visé ; conflit de #487 avec S3 tranché (`routeAutorisee`, règle la plus stricte : rôle et droit exigés quand les deux sont donnés) ; plan court de MOB-15 visé avec quatre ajouts.
- **Relectures** : #487 (serveur du guichet, droits, navigation, fusion de `main`), #488 (fichier, copie effacée), #482 (contenu, données neutres), QUA-17d, correctif S6 de Codex (#490).
- **Boîtes** : Cursor (liens de l'école ; captures et rapprochement avec #488 ; réponse à sa question 2) ; Codex (S6 400 ; BIB-07a au chef). Message au chef pour Fahd, prompts pour l'ami du chef et pour MOB-15.
- Commits de cette branche depuis la première fiche : `b672dd3a`, `d25103c6`, `897f0ce9`, `1f3b2058`, `0e712e74`, `065d5474`, `6bde4e7f`, `401072ef`, `6df5f5d9`, `86dccf4b`, `49fd624b`, `b85b7d52`, `3bfc249e`, puis l'état de `suivi.md` et cette fiche.

## Vérifié

- Chaque fusion : tête de la PR égale à la tête relue, sept contrôles verts (la publication des images est ignorée en PR).
- #487 sur `main` après #488 : `git merge-tree` sans conflit (`shared/fonctions.js` identique des deux côtés).
- Les 41 SVG de Fahd tiennent sous 3 Ko et ne contiennent ni script, ni image, ni texte, ni lien externe (règles de `shared/icones/icones.test.js`).
- `node scripts/verifier-neutre.mjs` passe sur la branche.

## Écarts et incidents

- **Heures fausses** notées entre 11 h 28 et 11 h 50 (écrites « 12 h 05 » à « 13 h ») puis 18 h 15 (écrite « 13 h 25 ») : corrigées dans `decisions.md` (`3bfc249e`) ; les commits font foi. Les noms des messages de boîte déposés vers 11 h 30 portent « 1205 ».
- **Doublon du lot 2** : Cursor a codé M5 sur le visa du coordinateur de 10 h 02, alors que le chef a visé à 10 h 31 un socle sur `main` par la session de l'ami. Une partie du travail de Cursor sera reprise sur le socle de `main`.
- **Test `ecransArabe` rouge sur `main`** depuis COU-04 (6 déc.) sans que la CI le voie : les tests unitaires du site ne sont pas lancés en CI. Correctif en cours chez l'ami du chef.

## Questions au chef

1. **BIB-07a**, propositions de Codex : (1) garder les deux routes d'envoi multipart et leurs réponses ; (5) activation du chemin natif par installation, ancien chemin par défaut là où des supports StudyLib existent ; (6) 409 pour supprimer un fichier encore épinglé ; (7) tester la reprise d'un envoi interrompu sur MinIO.
2. **#489** (MOB-08, avenant `expo-sqlite` avec SQLCipher) : dépendance, au chef.
3. **NativeWind** dans la version C contre la note du skill `expo-design-system` : la session MOB-15 portera la question avec sa proposition.
4. Encore ouvertes : Modern Web Guidance sur le site ; règle de permission pour que le coordinateur pousse les branches des agents sans réseau ; D-03 (`identite()` non rangé par école), plus tard.

## État laissé

| PR ou branche | Agent | État | Suite |
|---|---|---|---|
| #490 S6, type refusé = 400 | Codex | poussée, relue : prête | fusion à CI verte |
| #491 QUA-17d, clôture | session QUA | ouverte | relire (2 fichiers), fusion à CI verte |
| #489 MOB-08 avenant SQLCipher | ? | ouverte | au chef (dépendance) |
| #483 plans des lots 2 et 3 | ami du chef | dépassée par #487 et #488 | fusionner (plans) ou fermer, après vérification de ce qu'elle apporte encore |
| #484 cette coordination | coordinateur | à fusionner | fusion à CI verte |
| #457 version C | Cursor | rapprochement avec #488 en cours | relire le rapprochement ; l'envoi d'un justificatif doit atteindre le serveur ; puis liens de l'école ; puis lots de MOB-15 |
| `fix/uix-arabe-hors-selecteur` | ami du chef | plan visé, code en cours | relire, le chef pousse, fusion |
| `etude/mob-15-audit-ecrans` | session Claude | plan visé, audit en cours | relire l'audit, questions au chef, consignes des lots à Cursor |
| `feat/bib-07-cours-interne` | Codex | plan de 07a | visa du chef (question 1) |
| VIT-09e, VIT-32 | Fahd | à faire | relire son plan court puis sa PR |
| #437 et pile ADM-01 | Alexis | bloquante | **12 déc. à midi** ; sinon Codex reprend ses branches sans réécriture |

## Reste à faire, dans l'ordre

1. Fusionner #490, #491 et #484 à CI verte ; régler #483.
2. Relire le rapprochement de Cursor (garder `main` dans `mobile/src/justificatifs/**`) et le résultat de l'envoi réel d'un justificatif.
3. Relire le correctif de l'arabe ; le faire pousser et le fusionner.
4. Porter au chef les questions 1 et 2 ; puis viser BIB-07a selon sa réponse.
5. **12 déc. à midi** : si Alexis n'a rien poussé, déposer chez Codex la reprise de ses branches (correctifs de #437, puis MOB-02 lot 2 et MOB-08 natif), sans réécriture.
6. Relire l'audit de MOB-15, puis écrire les consignes des lots pour Cursor.
7. Fahd : relire son plan court de VIT-09e.
8. Whissy : essai de MOB-09 sur un vrai téléphone ; rien sur #471 depuis le 10 déc.

## Commandes pour le chef de projet

Aucune : la branche de coordination est poussée par le coordinateur.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. : tout le projet ; ordre D mobile, puis B ADM-01 ; C en pause ;
A plus tard ; tu fusionnes une PR relue « prête » à CI verte, en un seul commit au message propre ; migration, droits, dépendance
ou produit sans visa : au chef). Skills : coordination, relecture-branche, securite-droits, protection-donnees, fin-de-session.
Lis AGENTS.md, puis docs/plan/suivi.md (« État au 11 décembre 2026, 18 h 30 ») et la fin de docs/plan/decisions.md (11 déc.),
sur la branche doc/coordination-2026-12-11-matin si #484 n'est pas encore fusionnée, et la fiche
docs/sessions/2026-12-11-doc-coordination-2026-12-11-matin-2.md (« État laissé », « Questions au chef », « Reste à faire »).
Relève les boîtes (..\travaux-planner\boites\codex et \cursor : sortie, et entree non rangée) et gh pr list
(gh : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe).
Où on en est : fusionnées le 11 déc. : #480 (S3), #482 (QUA-16), #485 (QUA-17), #488 et #487 (VSC-03a lots 2 et 3, fonction éteinte),
#486 (QUA-17d). Ouvertes : #490 (S6, 400, prête), #491 (clôture QUA-17d), #489 (avenant SQLCipher, au chef), #483 (plans, dépassée),
#484 (coordination). Cursor (#457) rapproche M5 du socle de #488 (garder main dans mobile/src/justificatifs/**), puis refait l'envoi
réel d'un justificatif (il n'atteignait pas le serveur), puis les liens de l'école. Codex : BIB-07a, questions 1, 5, 6, 7 au chef.
Ami du chef : fix/uix-arabe-hors-selecteur (plan visé). Session MOB-15 : audit de design de la version C (plan visé avec quatre ajouts).
Fahd : VIT-09e (ses logos) puis VIT-32 (avatars sur la vitrine). Alexis : date limite le 12 déc. à midi, puis Codex reprend ses branches
sans réécriture. Whissy : rien depuis le 10 déc.
Note l'heure réelle du poste (date +%H:%M) dans chaque ligne de decisions.md et chaque nom de message de boîte : des heures fausses
ont dû être corrigées le 11 déc.
Surveiller la CI : un seul appel « gh pr checks <n> --json name,bucket --jq '.[] | .bucket+"|"+.name' » par PR, rien conclure si l'appel
échoue ; un moniteur dure 30 min au plus.
Règles : pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ;
vérifier les jonctions node_modules avant de retirer un dossier ; si une poussée t'est refusée, donne la commande au chef.
```
