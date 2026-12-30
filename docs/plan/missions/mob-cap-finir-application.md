# Feuille de route · Finir l'application mobile (cap du 25 déc. 2026)

| | |
|---|---|
| Écrite par | la coordination de Cursor, le 25 déc. 2026 vers 10 h 50 |
| Cap | chef, 25 déc. 10 h 25 : l'équipe de Cursor finit de coder toute l'application mobile ; puis le chef la teste sur son iPhone ; puis l'essai se fait sur un vrai Android |
| Décisions du chef | 25 déc., vers 10 h 40 (outil de questions), ci-dessous |
| Module | [MOB](../modules/MOB-application.md) · bilan du 22 déc. : `docs/conception/mobile/bilan-mob-2026-12.md` (#598) |

## 1. Décisions du chef (25 déc., vers 10 h 40)

1. **Périmètre** : l'étudiant et l'enseignant, complets. Hors périmètre : MOB-05 (parents) et MOB-10 (scolarité, direction), qui dépendent de COM-01 (pas commencé) ; MOB-18 (notifications, décision du 22 déc. maintenue) ; l'arabe (après la première version).
2. **iPhone** : construction de développement par EAS (profil `development`, iOS), installée sur l'iPhone du chef. Il faut un compte Apple Developer payant et l'enregistrement de l'appareil. Le profil est à ajouter à MOB-19 (Codex, `eas.json`), à confirmer avec VS Code.
3. **Fichiers** : l'équipe de Cursor code tous les lots restants de l'enseignant, `mobile/src/enseignant/` et `mobile/src/semaine/` compris (frontière de `repartition.md` à modifier avec VS Code). #579 reste à Alexis.
4. **#579** (appel sans réseau, SQLCipher) : la preuve `PRAGMA cipher_version` se fait sur l'émulateur ; #579 est ensuite remise à jour de main et fusionnée. L'essai d'une nuit se fait sur le vrai Android, avec le reste.

## 2. Ce qui est sur `main` (`9af441bb`, 25 déc.)

- **Étudiant** : complet au sens du bilan (version C, MOB-06, MOB-09, MOB-11, MOB-17, MOB-21 A1 à A5 et B1 à B3, justificatifs éteints).
- **Enseignant** : journée, semaine et appel en ligne (MOB-02) ; Mes classes, supports déposés, annonces, élèves et direct (MOB-23 lot 1, #610) ; ses demandes de documents (MOB-23 lot 7a, #625) ; le Fil de la classe (MOB-16 1a, #650) ; les actions de la séance : absence, report, retard (MOB-16 1b, #637) ; les annonces du groupe (MOB-16 lot 2, #659).

## 3. Ce qui reste à coder

| Lot | Contenu | Source | Serveur | Vague | Mission |
|---|---|---|---|---|---|
| **L1 · Mon service** | services proposés (accepter, refuser), disponibilités et vœux ; le report est déjà fait (MOB-16 1b) | MOB-23 lot 2 | routes existantes (`serviceRoutes`, `disponibiliteRoutes`) | 1 | [mob-23-l2-mon-service.md](mob-23-l2-mon-service.md) |
| **L2 · Supports et questions** | ce que MOB-16 lots 3 et 4 ajoutent au dépôt et au Fil déjà sur main (MOB-23 lot 1, MOB-16 1a) : avenant court d'abord | MOB-16 lots 3 et 4 | `questionsClasseRoutes`, routes des supports | 1 | [mob-16-l3-l4-supports-questions.md](mob-16-l3-l4-supports-questions.md) |
| **L3 · Stages encadrés** | les conventions dont l'enseignant est le référent ; commenter une remise | MOB-23 lot 3 | routes de STA-05 (`conventionStageRoutes`, `remisesStageRoutes`, `suiviStageRoutes`) | 1 (plan), 2 (code) | [mob-23-l3-stages-encadres.md](mob-23-l3-stages-encadres.md) |
| **L4 · Devoirs et projets** | donner un devoir fichier, rendus, note et retour ; créer un projet de filière | MOB-16 lots 5a et 5b, MOB-23 lot 4 (réunis) | `devoirRoutes`, `devoirFichierRoutes`, projets | 2 | à écrire |
| **L5 · Quiz** | lancer une passation préparée et lire ses résultats ; créer un QCM, générer par l'IA depuis un support, formulaires à un groupe | MOB-16 lot 6, MOB-23 lot 5 (réunis) | `studioQuizRoutes`, `quizIaRoutes` | 2 | à écrire |
| **L6 · Carrière** | fiche de l'enseignant, cours et CV | MOB-23 lot 6 = MOB-22 écrans, **#616** | #615 fusionnée (0128) | 1 | relecture et fusion par la coordination |
| **L7 · Clé d'IA personnelle** | — | MOB-23 lot 8 (Q14, plan à part) | — | après | **hors périmètre** (chef, 25 déc. vers 10 h 50 : vient après l'application finie) |

Hors code, mais nécessaire à « l'application finie » :

- **#579** (MOB-08 natif) : preuve sur l'émulateur, mise à jour, fusion (avec VS Code).
- **MOB-03 B** (image de lancement) : relue et poussée par la coordination.
- **MOB-19** : profil `development` iOS en plus (Codex).
- **Test instable** `formulaires-erreurs.test.js` (bilan, § 8) : correctif court.
- **MOB-application.md** : remis à jour à la fin, en un seul commit (le tableau des fonctions est en retard sur main).

## 4. Ordre et règles de l'équipe

**Échéance** (chef, 25 déc. vers 10 h 50) : l'application se finit **aujourd'hui**. Les sessions du mobile enchaînent les lots sans attendre : la session MOB-03 prend L1 après sa branche B ; L2 et L5 ont chacune une session neuve ; l'agent de Cursor fait le plan de L3 ; MOB-20 relève la preuve de #579 pendant sa recette.


- **Vague 1** : L1 et L2 en code, chacune par une session Claude de Cursor ; L3 en plan seul ; L6 en relecture. **Vague 2** : L4, L5, L3 en code, dès que L1 et L2 sont fusionnées.
- **Mémoire du poste** : deux sessions de code en même temps au plus. Jest du mobile en `--runInBand` ou à deux workers, jamais pendant Gradle ni l'émulateur.
- **Fichiers partagés** : `mobile/src/navigation/rubriquesEnseignant.js` (une tuile par lot), `mobile/src/i18n.js` et `docs/plan/modules/MOB-application.md`. Chaque lot n'y ajoute que ses lignes. La coordination fusionne les lots l'un après l'autre et règle les conflits. Le second lot fusionne main avant sa fusion.
- **Plans** : un plan court par lot dans `docs/conception/application/`, visé par la coordination de Cursor (S ou M, sans migration ni enjeu de sécurité). S'il faut toucher au serveur, à une migration ou à une donnée personnelle nouvelle, le plan remonte au chef.
- **Recette** : chaque lot sur l'émulateur, sous le verrou de tests, avec captures sans donnée réelle.
- **Textes** : français et anglais, comme le reste de l'application.
