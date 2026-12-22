# Session du 22 décembre 2026, coordination, 8ᵉ fiche

- **Branche** : `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir`
- **Rôle** : coordinateur (skills `coordination`, `relecture-branche`, `equipe`)
- **Fiche précédente** : [2026-12-22-doc-coordination-2026-12-14-soir-2.md](2026-12-22-doc-coordination-2026-12-14-soir-2.md)
- **Fin** : 22 déc., 22 h 19. La conversation a été résumée une fois, d'où cette fiche (AGENTS.md, point 13).

## Objectif de la session

Le chef a demandé de lancer l'application mobile pour son iPhone (Expo Go) et de dire ce qui manque pour la présenter cette semaine. Il a ensuite fait remonter ses retours d'essai.

## Fait

- **Démo locale.**
  - Base `planner_mobabc`, serveur et relais MinIO lancés par le coordinateur sur le poste.
  - Identité HESTIM, logo réparé, compte enseignant fictif, calendrier de janvier **inventé**.
  - Les noms réels sont retirés des adresses et des versions publiées.
  - Mots de passe et sauvegardes : `travaux-planner\prive\demo-mobile\`, hors du dépôt.
- **MOB-21, retours de la démo** (plan `docs/conception/application/mob-21-retours-demo-hestim.md`, `etude/mob-presentation`). Tranche A visée par le coordinateur, tranche B et migrations 0125 à 0127 par le chef.
  - **A2 et A3** (Cursor, `feat/mob-21-a2-a3-postuler-documents`) : acceptés et poussés.
  - **A5** (Cursor, `feat/mob-21-a5-suivi-demandes`, code `ca1156a0`) : accepté, à pousser.
  - **B1** (Codex, `feat/mob-21-b1-coefficients`, `6d67e6a3` et `1b7b2f67`, commités pour Codex) : accepté après les tests MySQL dans un conteneur jetable, à pousser.
- **Alexis** : mission MOB-16, lots 1a et 1b, dans sa boîte et sur l'issue #508.
- **Deux plans visés par le chef à 22 h 17** (`etude/mob-presentation`, `19317962`) :
  - `fix-mob-mot-de-passe-deconnexion.md` : écran du mot de passe pour un compte connecté, déconnexion sans attente ;
  - `mob-22-fiche-enseignant-et-cours.md` : fiche de l'enseignant pour ses étudiants, migration 0128, tous les cours de l'emploi du temps, en-tête, onglet « À propos », annonces dans le Flux.
- **Coordination** :
  - `5334c837` et `1145412e`, puis `2e86654f` : 0128 réservée et décision du chef inscrite ;
  - **précision du coordinateur pour B2** : aucun compte n'est relié à un service dans le schéma, donc l'auteur choisit parmi toutes les signatures actives de l'école. Inscrite dans `decisions.md` ; le chef peut la revoir.
- **Missions lancées à 22 h 19** :
  - Cursor : correctif du mot de passe (`fix/mob-mot-de-passe-deconnexion`, dossier `fix-mob-mdp`) ;
  - Codex : B2 (`feat/mob-21-b2-signatures`, dossier `mob-21-b2`).
  - Les noms des deux fichiers de mission portent 2224 et 2227, des heures écrites sans relire l'horloge ; l'en-tête des messages est corrigé.

## Vérifié

- A5 : 21 tests ciblés verts, et 2 tests échouent quand on casse `etapesDemande`.
- B1 : evaluationsPublication, evaluationsUnitesPublication, evaluationsDeuxEcoles et identiteEcole (12 sur 12, `--testTimeout=180000`) passent ; tests unitaires du site 398 sur 398 ; lint et `verifier-neutre` propres.
- `verifier-sensible` est propre sur tous les commits de la session.

## Questions

Aucune en attente du chef. La précision de B2 lui est signalée.

## État laissé

- **Processus du coordinateur** : serveur de démo (`node server.js` dans `mob-presentation\backend`) et relais MinIO. Ils s'arrêtent avec la session ; le chef garde son propre Expo.
- **Non poussé** :
  - `etude/mob-presentation` (`19317962`) ;
  - `feat/mob-21-a5-suivi-demandes` ;
  - `feat/mob-21-b1-coefficients` ;
  - la branche de coordination (`2e86654f` et cette fiche).

## Mise à jour de 23 h 15

- **Prêts, à pousser par le chef** :
  - `fix/mob-mot-de-passe-deconnexion` (`68d75a87`) ;
  - `feat/mob-21-b2-signatures` (`783b0be7`) ;
  - `feat/mob-21-a1-livrables` (`e25b27a4`).
- **En cours** : A4 chez l'agent de Cursor (`feat/mob-21-a4-apercu-wifi`, dossier `mob-21-a4`, lancé à 23 h 15).
- **Question au chef** : B3 sans migration. L'encadrant de l'école existe déjà (`referent_id_user`) ; il reste à l'exposer à l'étudiant et à l'afficher dans « Mon stage ». Codex attend la réponse.
- **Ensuite** :
  - relire A4 ;
  - lancer B3 selon la réponse du chef, puis le serveur de MOB-22 chez Codex ;
  - les écrans du téléphone de B1 et B2 chez l'agent de Cursor.

## Reste à faire, dans l'ordre

1. Relire le rapport de Cursor (correctif du mot de passe), puis lui envoyer A1 et A4 de MOB-21.
2. Relire et commiter B2 pour Codex. Rejouer 0126 dans un conteneur jetable. Puis B3 (0127), puis le serveur de MOB-22 (0128).
3. Écrans du téléphone de B1, puis B2 et B3, chez Cursor. Puis les écrans de MOB-22.
4. Rapport d'Alexis sur MOB-16, lots 1a et 1b, et l'état de #372, #446 et #269.
5. Tâches de la fiche précédente encore ouvertes :
   - E9 d'EDT-09 à relire et commiter pour Codex ;
   - fusions de #557 puis de #598 ;
   - essai Android avec #579 ;
   - `MOB-application.md` ;
   - PR de l'image de lancement ;
   - plan de MOB-19 ;
   - D1 du studio.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-presentation" push origin etude/mob-presentation
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-21-a5" push -u origin feat/mob-21-a5-suivi-demandes
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-21-b1" push -u origin feat/mob-21-b1-coefficients
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/sessions/2026-12-22-doc-coordination-2026-12-14-soir-3.md (cette fiche : « Reste à faire »), la fin de docs/plan/decisions.md, et sur etude/mob-presentation les plans docs/conception/application/mob-21-retours-demo-hestim.md, fix-mob-mot-de-passe-deconnexion.md et mob-22-fiche-enseignant-et-cours.md.

Tâches, dans l'ordre :
1. Tour d'état (PR, boîtes, envoyer.ps1 -Etat).
2. Rapport de Cursor sur le correctif du mot de passe (fiche de session dans travaux-planner\fix-mob-mdp) : relecture-branche contre le plan, tests qui mordent, Jest du mobile. Puis mission A1 et A4 de MOB-21.
3. Rapport de Codex sur B2 (boites\codex\sortie\, dossier travaux-planner\mob-21-b2) : relecture, migration 0126 et tests MySQL dans un conteneur jetable, commit pour Codex. Puis mission B3 (0127), puis le serveur de MOB-22 (0128, protection-donnees : registre T-24, anonymisation).
4. Rapport d'Alexis (MOB-16 lots 1a et 1b ; #372, #446, #269).
5. Tâches restantes de la 7ᵉ fiche : E9 d'EDT-09, fusions de #557 et #598, essai Android avec #579, MOB-application.md, image de lancement, plan de MOB-19, D1 du studio.

Démo locale : base planner_mobabc (port 3341), MinIO (9000), relais travaux-planner\prive\demo-mobile\relais-minio.mjs ; serveur à relancer dans mob-presentation\backend si le chef refait un essai. Mots de passe dans prive\demo-mobile\compte-demo.md, jamais dans la conversation.

Règles : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit avec le SHA complet de 40 caractères). Aucune décision de produit, de migration, de serveur ou de sécurité sans le chef. Aucun code hors d'un plan validé. Pas de co-auteur. Lire l'heure (date +%H:%M) avant d'en écrire une. Aucune adresse IP dans le dépôt. Codex et Cursor passent par leurs boîtes (envoyer.ps1 ; -Etat avant chaque envoi ; un envoi par appel, en arrière-plan ; -Dossier relatif à travaux-planner), jamais de sous-agent Claude à leur place ; Codex n'a ni réseau ni git : le coordinateur commite pour lui ; Cursor écrit son rapport dans sa fiche de session et le coordinateur range ses messages. gh est hors du PATH (C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe). Jest du mobile : node --require ./jest.esm-fix.js node_modules/jest/bin/jest.js --ci --maxWorkers=4 --forceExit. Tests d'intégration sur ce poste : --testTimeout=180000. Écrire au chef en français.
```
