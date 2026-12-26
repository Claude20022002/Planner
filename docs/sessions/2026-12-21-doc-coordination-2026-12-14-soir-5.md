# Session du 21 décembre 2026 (soir), coordination, 5ᵉ fiche

- **Branche** : `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir`
- **Rôle** : coordinateur (skills `coordination`, `relecture-branche`, `equipe`)
- **Fiche précédente** : [2026-12-21-doc-coordination-2026-12-14-soir-4.md](2026-12-21-doc-coordination-2026-12-14-soir-4.md)
- **Fin** : 21 déc., vers 23 h 30. Close à la demande du chef.

## Fait

- **Studio de planification lancé en équipe** ([fiche d'équipe](../plan/missions/studio-planification-equipe.md)). Visas du chef inscrits (#588, `14a1aa45`). Lot A = EDT-03 (Codex), lot B = EDT-09 E1 et lot C = IAG-02 I1 (session Claude « studio »), relecture croisée par Cursor. Règle des guides du web moderne ajoutée (§ 8), avec une copie des guides dans `travaux-planner\references-design\modern-web-guidance\`.
- **#589 EDT-09 E1 fusionnée** (`f406781f`). Trois points de Cursor sont en commentaire de la PR, à reprendre avant E2.
- **#590 IAG-02 I1** : R-C2, puis relecture de Cursor « à corriger » (cinq contournements du détecteur de noms). Ensuite R-C3 (`540a203c`) relu **« prête »** : 81/81, lint propre, verifier-sensible propre. Seuil de 4 caractères pour un identifiant ou un numéro (coordinateur).
- **EDT-03, commits faits pour Codex** :
  - `dac945d5`, `7ef58fb0` (plan corrigé d'après R-A1) et `c61f10cd` (R-A2a) ;
  - `e1312af1` (R-A2b, 26 fichiers du lot A ; 1 062 tests unitaires chargés verts) ;
  - `0bd8fedc` (fusion de main) ;
  - `d42c8b53` (R-A3, bancs à 960 et 12 000 étudiants, mesure depuis Node).
  - La branche n'est **pas poussée**.
- **Correctif d'audit #591** (`fix/audit-mysql2-papaparse`, `85a770d1`). mysql2 est ramené à 3.25.0 avec la plage `~3.25.0`, papaparse passe à 5.7.2. Un premier essai en 3.27.0 a cassé la connexion MySQL en CI : depuis la 3.26, mysql2 refuse de récupérer la clé RSA sans TLS. Chez moi, sur le correctif : backend 1 418/1 418, frontend construit, audits propres.
- **Décisions** inscrites dans `decisions.md` :
  - chef : visas, DeepSeek sur données fictives seules, droits R188/R189, détecteur de noms, phrase du contrat, correctif d'audit, budget moyen d'EDT-03, correctif séparé du noyau, études du stockage et des dépendances ;
  - coordinateur : découpage, réponses R-A1 à R-A3 et R-B1, R-C1 à R-C3.
- Commits de coordination : de `be2ff3b9` à `ba19ec89` (ceux d'avant `b26be61a` sont poussés).

## Vérifié

- Serveur à 19 h 21 : tous les conteneurs sains, `SOLVER_MOTEUR=noyau`. Aucune génération d'essai n'était arrivée à 19 h 42 ; je n'ai pas revérifié depuis.
- Les tests de chaque lot ont été relancés (chiffres ci-dessus). Les tests d'intégration MySQL d'EDT-03 **n'ont tourné nulle part** : ils se joueront en CI sur la PR brouillon.
- **CI de #591** : à 23 h 26, cinq tâches vertes, Test Backend et Parcours de démonstration encore en cours. **Non fusionnée.**

## Écarts

- La fiche d'équipe s'écartait du plan d'IAG-02 (dossier, fichier des envois) : c'est le plan qui fait foi.
- J'ai écrit trois heures fausses : 20 h 10, 20 h 25 et 22 h 40, au lieu de 20 h 06, 20 h 23 et 22 h 27. Toutes sont corrigées.
- La branche #590 a été poussée avant ma relecture. Règle redite au chef : il attend le verdict avant de pousser.
- `affectationRules.js` passe de 366 à 380 lignes (limite de 300). La refonte d'EDT-09 E2 le découpe.

## Questions en attente

- **Chef** :
  - visa de MOT-13c et sa question 12 ;
  - phrase de sauvegarde, puis #587 : clé GPG publique, B2 et rclone ;
  - essai du téléphone pour MOB-08 (#579) ;
  - génération d'essai sur le noyau, à revérifier dans les journaux quand il le dit ;
  - questions ouvertes de la fiche -4 : CX-33 `rapport-ecole.md`, effectif de la classe « 14 », fournisseur et plafond de QJE-07 ;
  - fermer l'autre session « Coordination Planner, PR #557 », qui a répondu à la session studio qu'elle n'était plus coordinatrice ;
  - plus tard, mysql2 3.26 ou plus : connexion chiffrée vers MySQL, ou `allowPublicKeyRetrieval`.
- **Coordinateur (suivant)** : suivre le relais du noyau sur le cas mixte (question 2 de R-A3). C'est le correctif séparé.

## Reste à faire, dans l'ordre

1. **#591** : CI verte sur `85a770d1`, puis `gh pr merge 591 --squash --admin --match-head-commit 85a770d18c0e57525b61ab22ea79b653ba930ad6`.
2. **#590** : relancer sa CI (fusion de main ou nouvelle exécution), vérifier que la tête est toujours `540a203c`, puis la fusionner à CI verte.
3. **EDT-03** : le chef pousse `feat/edt-03-explication-conflits` (`d42c8b53`) et ouvre une PR **en brouillon** pour la recette MySQL en CI. Ensuite : relecture complète des étapes 1 et 2, raccordement au budget moyen (Codex), puis fusion.
4. **Vague 2 du studio** (mettre la fiche d'équipe à jour d'abord) :
   - E2 (écrans) par la session studio après EDT-03, avec les points de #589 sur `semaine.js` ;
   - E9 par Codex ;
   - I2 par la session studio.
5. **`fix/mot-noyau-td-distance`** pour Codex après EDT-03 : plan court, test de régression avec `problemeDiagnostic(100, 15, true)`.
6. Les deux études (stockage, dépendances) se font dans une session à part ; je relis leurs rapports.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (état de 23 h 30 le 21 déc.), docs/sessions/2026-12-21-doc-coordination-2026-12-14-soir-5.md (cette fiche), docs/plan/missions/studio-planification-equipe.md, et la fin de docs/plan/decisions.md.
État : studio de planification en équipe. EDT-03 chez Codex (branche locale feat/edt-03-explication-conflits, d42c8b53, R-A3 fait, budget moyen fixé : 200 essais, 1,5 s, 384 Kio, recette à 960 étudiants). EDT-09 E1 fusionnée (#589). IAG-02 I1 #590 relue « prête » (540a203c). Correctif d'audit #591 (85a770d1, mysql2 ~3.25.0, papaparse 5.7.2) en CI ; la CI de main est rouge tant qu'il n'est pas fusionné.
D'abord : #591 à CI verte (fusion --squash --admin --match-head-commit), puis #590 (CI relancée, même règle). Ensuite, PR brouillon d'EDT-03 pour la recette MySQL, relecture des étapes 1 et 2, vague 2 du studio (fiche d'équipe mise à jour avant), puis fix/mot-noyau-td-distance pour Codex.
Questions au chef (outil de questions) : visa de MOT-13c et question 12 ; #587 (clé GPG, B2, rclone) ; MOB-08 (#579) ; questions de la fiche -4.
Règles : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit ; vérifier l'état de la PR avant de relancer une fusion coupée). Aucune décision de produit, de migration, de serveur ou de sécurité sans le chef. Pas de co-auteur. Lire l'heure avant d'en écrire une. Aucune adresse IP dans le dépôt. Aucun code hors d'un plan validé. Codex et Cursor passent par leurs boîtes (travaux-planner\boites\envoyer.ps1 ; -Etat avant chaque envoi ; un envoi par appel, en arrière-plan), jamais de sous-agent Claude à leur place ; Codex n'a ni réseau ni git : le coordinateur commite pour lui. La session « studio » reçoit tes messages par le chef, qui les colle. Serveur : l'accès ssh habituel du chef (BatchMode), depuis PowerShell entre guillemets simples ; jamais l'environnement d'un conteneur, ni un .env, ni la phrase de sauvegarde. DeepSeek sur données fictives seules. Écrire au chef en français.
```
