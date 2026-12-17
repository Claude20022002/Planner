# Session du 17 décembre 2026 (soir) · Coordination

| | |
|---|---|
| Fait par | Coordinateur (Claude) |
| Branche | `doc/coordination-2026-12-14-soir` |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Derniers commits | `bacb3e5b` (0123 réservée), `fb5c4e33` (journal du soir) |

## Fait

- **Fichiers d'une école sous Odoo** (reçus du chef) : lus en entier hors du dépôt, puis le zip rangé dans `C:\Users\clusa\Documents\HESTIM-donnees-2026-12-17\` (empreinte vérifiée) ; copies de travail effacées. `OneDrive\Documents` refusé par la protection des dossiers de Windows. **Étude anonymisée** sur `etude/edt-donnees-terrain-odoo` (`4ba13118`) : la séance est une tâche de projet d'un module sur mesure (cas C de l'étude du 7 déc.) ; heures en UTC ; blocs en deux moitiés (69 %) ; séances communes à deux classes (21 %) ; faux conflits de groupes et d'examen multi-salles ; 67 lignes à fin absente ou avant le début ; Odoo garde la date et la fin initiales d'un report ; contrat canonique et profils de source pour toutes les écoles ; six questions au chef.
- **Retour sur une séance** : migration **0123** réservée (`decisions.md`, `suivi.md`) ; avenant confié à Codex et lancé par `envoyer.ps1` ; livré à 19 h 14, commité à sa place (`3bb691c6`, fiche `f4750103`, `index.lock` refusé dans son bac à sable) ; relu (trois remarques, ci-dessous).
- **MOB-02, questions d'Alexis** : (1) fichiers hors liste relus, gardés ; (2) et (3) corrigés sur `fix/mob-02-role-accueil` (`ad78d574`) ; (4) `main` fusionnée dans `feat/mob-ab-c` sur `chore/mob-ab-c-avec-main` (`b7c2af3b`). Message déposé dans `boites\alexis\entree\`.
- **Garde-fou du dépôt public** sur `chore/qua-verifier-sensible` (`1e3ad340`, `416d22ee`) : `scripts/verifier-sensible.mjs`, étape de CI, crochet `pre-commit` (installé dans le dossier des crochets du dépôt), `.gitignore`, AGENTS.md point 8.
- **Captures de nOS, leur zip et l'article PDF** (non suivis) : rangés dans `C:\Users\clusa\Documents\Planner-references-2026-12-17\` à la demande du chef (empreintes vérifiées), retirés de `docs/`.
- **Ménage** : 91 dossiers de travail et 18 fichiers isolés copiés vers `G:\archives-planner\travaux-2026-12-17\` (bilan dans `INDEX.txt`, paquets git des têtes non poussées dans `bundles\`) puis supprimés du PC ; 45 dossiers de travail restent inscrits. Dans 14 dossiers anciens (`cx-02-proprietes`, `cx-30-recette`, douze `mot-14-*`), seuls subsistent des caches de pytest créés par le bac à sable de Codex, illisibles par le compte du chef : retirés par le chef en administrateur, vérifié à 20 h 48.

## Vérifié

- Garde-fou : 8 tests verts ; `main` sans constat (4 688 fichiers) ; essai hors du dépôt avec les vrais fichiers de l'école : 10 constats, sortie 1 ; crochet essayé avec un numéro fabriqué : commit refusé.
- `fix/mob-02-role-accueil` : application, 152 suites et 1 180 tests verts ; sans la correction, 8 tests échouent ; ESLint sans erreur ; `verifier-neutre` et `verifier-ton` sans remarque.
- `chore/mob-ab-c-avec-main` : serveur, 104 suites et 1 324 tests unitaires verts ; `mobile/` identique à `feat/mob-ab-c` (écart nul). Les 95 conflits venaient de #528, squash sur `main` d'une photo ancienne de l'application, dont les trois commits propres ne touchent que la documentation.
- Archivage : essai sur un dossier (30 fichiers, même taille), puis contrôle robocopy pour chaque dossier ; une tête non poussée part en paquet git avant toute suppression.

## Avenant 1 du retour sur une séance : relecture

Complet par rapport à la mission (repère par `id_affectation`, verrou, séances anciennes fermées, fenêtre, 0123 additive, tests, risques, questions A1 à A4). Trois remarques pour le visa du chef :

1. **L'envoi d'un retour par l'étudiant ne devrait pas prendre le verrou de planification.** Le repère ne change plus une fois posé : une lecture sous transaction suffit, et l'étudiant n'attend pas la fin d'une génération qui tient le verrou.
2. **Le périmètre dépasse le besoin.** Sortir l'écriture de l'emploi du temps des notifications dans une dizaine de fichiers est une refonte de la publication. Une capture par `INSERT IGNORE` dans la transaction qui écrit `EnvoiEdt` et dans `publierSeance` suffit au repère, sous le verrou des écritures de publication voulu par le chef.
3. **A1 ferme la collecte de toutes les séances déjà créées**, donc, dans une école qui planifie son semestre d'avance, jusqu'au semestre suivant.

## Reste à faire

1. **#530 corrigée** (`22b8c8e4`) : `emettreDocument` avait perdu `async`, le refus partait en exception synchrone et le test `documentsDeuxEcoles` échouait ; à pousser, puis fusion à CI verte. **QJE-14f visé** (22 h 15) ; **QJE-14a confié à l'agent de Cursor** (plan court, `doc/qje-14a-plan-court`, dossier `qje-14a-plan`, 22 h 33).
1. **Retour sur une séance remplacé** (chef, 21 h 10) par des questionnaires d'évaluation (matière ou module, enseignant ou école), créés par la scolarité ou l'enseignant : avenant **QJE-14f** confié à Codex à 21 h 12 (plan seul, `doc/qje-14-evaluation-enseignements`, dossier `qje-14-evaluation`) ; 0123 réaffectée. Le lot serveur du retour par séance s'est arrêté sans code. **Le chef** : répondre aux six questions de l'étude Odoo ; pousser et ouvrir les PR ci-dessous ; transmettre le message d'Alexis.
2. Ordre des fusions : #540, puis #539, puis `chore/mob-ab-c-avec-main` (commit de fusion), puis `fix/mob-02-role-accueil` dans `feat/mob-02-ecrans`, puis #544.
3. Essai MOB-01 sur l'Android du chef (APK de MOB-03, trois ouvertures à froid) ; après #541 les notes par unité ; après #530 le lot C de DOC-03.
4. Captures de nOS non suivies dans `docs/studio schedule example\` et `docs/studio schedule example.zip` (produit d'un tiers) et article PDF dans `docs/Planning/` : à ranger hors du dépôt si le chef le veut ; ils ne doivent jamais être commités.

## Pour le chef de projet

Vérifié à 22 h 49 : toutes les branches poussées sont à jour ; #539, #540, #541, #542, #543, #545 et #546 sont fusionnées (#546 par commit de fusion : deux parents, la route `enseignant/moi` est dans `feat/mob-ab-c`). PR ouvertes : #547, #548, #550 (CI en cours), #549 (sur #504), #544 (attend l'essai d'Alexis sur son téléphone), #457 (bloquée tant que #544 n'est pas fusionnée).

#530 était en conflit avec `main` après #541 (VSC-08, `relevesAcademiques.js`). Le conflit est résolu sur la branche (7c30de65) : la projection des unités de VSC-08 et l'option `transaction` du lot A sont gardées toutes les deux. La suite unitaire du serveur passe (105 suites, 1333 tests). À pousser :

```powershell
git -C '..\travaux-planner\doc-03-avenant-1-code' push origin feat/doc-03-avenant-1
git -C '..\travaux-planner\coordination-2026-12-14-soir' push origin doc/coordination-2026-12-14-soir
```

Puis fusionner #530 quand sa CI est verte (squash, `--admin`). Ensuite : DOC-03 lot C et les notes par unité dans l'application (VSC-08), confiés à Cursor l'un après l'autre, après son plan court de QJE-14a.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination et relecture-branche).
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/decisions.md
et cette fiche (docs/sessions/2026-12-17-doc-coordination-2026-12-14-soir-2.md),
sur doc/coordination-2026-12-14-soir. Priorités : (1) relire le plan court de QJE-14a
rendu par Cursor (boîte cursor\sortie, dossier qje-14a-plan) et le soumettre au chef
(numéro de la migration 0084) ; (2) #530 (conflit résolu, à fusionner), puis #547,
#548, #550, #549 ; #544 après l'essai d'Alexis ; (3) l'essai MOB-01 sur l'Android du chef ;
(4) les réponses du chef aux six questions de l'étude Odoo
(etude/edt-donnees-terrain-odoo). Les fichiers de l'école restent hors du dépôt.
Ne jamais filmer la frappe d'un mot de passe ; aucun git push ; pas de co-auteur.
```
