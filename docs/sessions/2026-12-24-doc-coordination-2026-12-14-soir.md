# Fiche de session : coordination de la nuit du 24 décembre (passation à l'équipe de nuit)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude, coordinateur (« Studio de planification, app mobile ») |
| Début et fin | 23 déc., 23 h 10 ; 24 déc., 0 h 53 |

## Fait

- **EDT-09 E3** :
  - plan de travail visé par le chef (23 h 30) ; contrat du § 4 bis et ses précisions (23 h 59, 0 h 13) ; indicateur en heures (0 h 06) ;
  - **E3a commitée pour Codex** (`94922c3e` code et tests, `5650a807` fiche), relue contre le § 4 bis ;
  - **E3b relue** (R-E3b-2), deux points à corriger. Les deux consignes sont parties par les boîtes : Codex à 0 h 48, Cursor à 0 h 49.
- **PR** :
  - **#643 ouverte**, puis fusionnée par le chef (`9a646b43`) ;
  - #605, #611, #601 et #600 remises à jour de main et poussées ;
  - **#615, #616 et #637** remises à jour de main par la session des PR mobiles, relues (elles contiennent `13c1da36` et se fusionnent sans conflit avec `origin/main`), puis poussées à 0 h 45.
- **#619** : constat de la session des PR mobiles. Visa de `feat/mob-16-1a-fil` et de l'avenant à MOB-16 (0 h 47) ; fermeture recommandée au chef.
- **Bilan des modules** (`bilan-modules-2026-12.md`) : les cinq propositions sont acceptées par le chef (0 h 18), et le bloc A est recompté (0 h 21).
- **Calibrage de P3** lu, et retouche `6acf7575` visée.
- **Équipe de nuit** : fiche `docs/plan/missions/equipe-nuit-2026-12-24.md` et prompts `equipe-nuit-2026-12-24-prompts.md`, demandés par le chef à 0 h 40 et 0 h 44. La délégation du serveur y est lue au plus étroit (§ 4, point 8).

## Vérifié

- **Intégration d'E3a** sur la base jetable 3313, lancée deux fois (0 h 39 et 0 h 44) : **8 tests rouges sur 9**. La cause est dans le test : `client.post` n'existe pas, puisque `loginAs` renvoie `send(method, url, body)`. S'y ajoutent la garde CSRF, qui répond 403 avant le 401, et la création d'une année d'essai, qui échoue. Sortie complète : `C:\Users\clusa\AppData\Local\Temp\claude\s\965178603084\scratchpad\e3a-integration.txt`.
- **Banc** : `/indicateurs` vérifié, 5 requêtes pour un budget de 5, en 113 ms. Le banc `lots` plante sur son jeu de données, où le campus manque.
- **E3b** : relu dans le diff. Le corps du lot et `maj` sont compatibles avec le serveur de Codex, les erreurs se lisent dans `erreur.response.data`, `verifier-neutre` passe. Les 80 tests unitaires et ESLint, je les crois sur parole d'après la fiche de Cursor.
- **CI à 0 h 52** :
  - #600 : 12 passés, 1 en cours ;
  - #606 : 11 passés, 1 en cours ;
  - #637 : 10 passés, 2 en cours ;
  - #615 : **CodeQL rouge** (à trier par l'équipe 6 : alertes nouvelles ou déjà sur main ; aucun détail ici), le reste vert ou en cours ;
  - main `9a646b43` : CodeQL vert, CI en cours.

## Questions en attente (chef)

1. **Fermer #619**, couverte par MOB-23 lot 1. Proposition : oui.
2. **Délégation du serveur** : la lire au plus étroit, sans mise en production, migration réelle, suppression, SSH, pare-feu ni n8n. Proposition : garder ces limites jusqu'à ce que tu les élargisses.
3. **Fusions du matin**, l'ordre restant :
   - #600, puis #606 ;
   - #624, mis à jour de main, puis #625 rebasée ;
   - #615, puis #616 ;
   - #637.
   La CI de chacune doit être verte.

## Reste à faire, dans l'ordre

1. Ouvrir la coordination de nuit avec le prompt ci-dessous. Le chef colle ensuite les prompts des équipes 1 à 8.
2. Remise de Codex (E3a), puis relancer l'intégration (un fichier, port 3313), mesurer le banc `lots`, fixer le budget (mesure plus 20 %), commiter, pousser.
3. Remise de Cursor (E3b), puis relire, commiter dans `edt-09-e3b` les précisions de 0 h 13 et le passage à `heures_prevues` dans la copie du plan (il manque `ac99dbd3`, `f2f61c30` et `532adc57` de `doc/edt-09-e3-plan-travail`), et pousser. R-E3 passe ensuite à l'équipe 4.
4. Après E3a : QUA-19 lots 3 et 5 à Codex (10 000 requêtes par minute et par adresse ; 8 Mo à l'envoi, 2 Mo en réponse).
5. Visa des plans courts de l'équipe 1 (deux correctifs, puis `feat/mob-16-1a-fil`).
6. Bilan du matin, à 7 h 30 : `docs/plan/bilan-nuit-2026-12-24.md`.

## Remises reçues après la fiche

- **Équipe 1** (session des PR mobiles, fin de session) : fiche principale `0f55063c` (`docs/sessions/2026-12-24-chore-mob-conflits-main.md` sur `feat/mob-16-1b-actions-seance`, poussée par le coordinateur), prompt de reprise de l'équipe 1 dedans. Fiches courtes sur les branches de plan, non poussées : `e527cc05` (`fix/adm-comptes-recherche`), `0286cfb3` (`fix/parcours-desactivation-nettoyage`), `6d271d13` (`feat/mob-16-1a-fil`). Aucun des trois correctifs n'est codé : la session neuve les code.
- **Codex** : rapport de 0 h 52 dans `boites\codex\sortie\` (test d'intégration d'E3a), à relire.
- **Cursor** : rapport (nommé « 0118 » par Cursor, heure fausse : remis avant 0 h 56 à l'horloge du poste) dans `boites\cursor\sortie\`, branche E3b jusqu'à `bfbb52e1`, à relire.

## Prompt de reprise

```text
Tu es le coordinateur de Planner pour la nuit du 24 décembre (skills coordination, relecture-branche, equipe ;
fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/suivi.md (« État au 24 décembre 2026, 0 h 51 »), la fin de docs/plan/decisions.md,
cette fiche (docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir.md), puis
docs/plan/missions/equipe-nuit-2026-12-24.md : tu conduis les équipes 1 à 10. Relève les boîtes
(travaux-planner\boites\codex et cursor : sortie\ et entree\ ; relevés privés dans boites\coordinateur\releves\,
ceux de la sécurité dans boites\securite\).
Écris au chef en français. Lis l'heure (date +%H:%M) avant de l'écrire.
Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan,
-Dossier relatif à travaux-planner (par exemple -Dossier edt-09-e3a).
Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier, et tu fais ses mesures.
Tests lourds : verrou travaux-planner\verrou-tests.txt (§ 4 de la fiche d'équipe) ; tests d'intégration un
fichier à la fois, --testTimeout=400000, base jetable DB_PORT=3313 (planner_jetable_7a).
Avant de retirer un dossier de travail, retire ses jonctions node_modules (cmd /c rmdir).
Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais
de --force, aucune fusion (elles restent au chef, avec --admin une fois la CI verte) ; pas de co-auteur.
Ne pousse jamais la branche locale sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte dans un commit, un titre de PR, une issue, decisions.md
ou une fiche (« faille n° k, gravité haute, avis privé » suffit) ; relevés seulement dans les boîtes.
Serveur : délégation du chef du 24 déc., 0 h 40, lue au plus étroit (§ 4, point 8 de la fiche d'équipe).
Aucun code avant un plan validé.
D'abord : Codex corrige le test d'intégration d'E3a (consigne de 0 h 48) et Cursor les deux points d'E3b
(0 h 49) ; relis leurs remises, relance l'intégration, commite, pousse, puis passe R-E3 à l'équipe 4.
Suis la CI de #600, #606, #615 (CodeQL rouge, à trier par l'équipe 6), #616, #637 et de main 9a646b43.
À 7 h 30 : docs/plan/bilan-nuit-2026-12-24.md.
```
