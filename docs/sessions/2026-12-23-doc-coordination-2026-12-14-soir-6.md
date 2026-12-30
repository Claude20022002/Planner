# Fiche de session : coordination du 23 décembre (soir, 6e fiche)

| | |
|---|---|
| Date | 2026-12-23, de 21 h 13 à 23 h 50 |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Fiche précédente | [2026-12-23-doc-coordination-2026-12-14-soir-5.md](2026-12-23-doc-coordination-2026-12-14-soir-5.md) |

## Fait

- **#635 fusionnée** par le chef à 21 h 14 (`ff131300`), après son essai Android. **Avis privé des failles n° 1 et 2** : texte mis à jour avec le correctif, puis **publié** à 21 h 35 sur l'accord du chef.
- **PR remises à jour sur `ff131300`**, sans conflit, CI relancée : #634, #602, #605, #606, #601, #624 (dans leurs dossiers de travail, puis poussées), #636, #641, #611, #608, #599 (de même), #637, #630, #621 (bouton « mettre à jour » de GitHub).
- **QUA-19, lots du serveur** (1a, 1b, 2 et 4) : `main` fusionnée dans la branche (conflit du module QUA résolu) ; deux paragraphes du plan, qui décrivaient des constats encore ouverts, ramenés à une ligne neutre dans tout l'historique local (jamais poussé, donc sans `--force`), décision du chef ; texte visé gardé dans la boîte du coordinateur ; sauvegarde locale `sauvegarde/qua-19-serveur-avant-neutralisation` (à ne jamais pousser). **PR #642**.
- **Seuils visés par le chef** : lot 3, 10 000 requêtes par minute et par adresse (réglable par installation) ; lot 5, 8 Mo à l'envoi, 8 Mo provisoires pour la réponse.
- **Lot D** : relevé de la CI et de GitHub (aucune faille critique ni haute). Liste des commandes du serveur validée par le chef (21 h 56) et lancée en lecture seule (21 h 57) : trois constats hauts (n° S-1 à S-3, détail privé). **Plan court de correction du serveur** écrit à la demande du chef (22 h 07), hors du dépôt, à valider. Tout est dans `boites\coordinateur\releves\`.
- **Lot A** : première passe (relevé partiel au même endroit : cookies, CSRF, jetons, connexion, renouvellement, réinitialisation, double authentification ; deux constats bas, trois pour information).
- **Lot 5** : réponses du solveur mesurées sur le plus grand problème fictif (1 371 204 octets) : 130 171 octets (Timefold), 218 840 octets (noyau). Le chef fixe le plafond de réponse à **2 Mo** (envoi : 8 Mo).
- **#624** : Test Backend rouge, le test de la matrice des droits étant antérieur au plan validé de MOB-23 7a ; accordé au plan (`8a861ba8`), 70 tests des habilitations verts.
- **#608** : parcours de désactivation rouge, les données du studio portant la liste des comptes au-delà de 50 ; le parcours avance de page en page (`f303b838`).
- `decisions.md` : l'heure du lancement du calibrage de P3 est corrigée (20 h 38, par la session de P3) ; mes heures de 21 h 45 à 21 h 55, écrites sans lire l'horloge, sont corrigées (21 h 33 et 21 h 39).

- **Après 23 h 08** : #602 (23 h 13) et #605 (vers 23 h 35) fusionnées par le chef. La session « Studio de planification, app mobile » prend **Codex (E3a, depuis 23 h 32)** et **l'agent de Cursor (E3b, décision du chef à 23 h 34)** : ne rien leur envoyer avant qu'elle les dise libres ; les lots 3 et 5 de QUA-19 attendent derrière E3a. Elle écrit aussi dans `decisions.md` sur cette branche : `pull` avant chaque commit.
- **Serveur, plan court validé à 23 h 14** ; le chef me fait lancer les étapes 0 à 4 (23 h 36 à 23 h 39) : constats hauts n° S-1 à S-3 corrigés, ainsi que S-4 et S-6 (détail et preuves dans `boites\coordinateur\releves\2026-12-23-qua-19-lot-d-serveur-releve.md`). SSH : retour arrière automatique de 5 min posé, nouvelle connexion par clé vérifiée, puis retour annulé. Planner répond 200 pendant et après. Puis, sur « exécute directement les commandes » (23 h 42), étapes 5 et 6 : n8n sauvegardé et mis à jour (version fixée), LLMNR coupé, redémarrage à 23 h 46 ; après : 9 conteneurs repartis, Planner et n8n 200, seuls 22, 80 et 443 ouverts. n8n n'a aucun workflow ni identifiant : pas de clé à reporter.
- **Calibrage de P3** fini à 23 h 39 : réglage **16 / 5 000** (`3ad84f5a`, de la session de P3, poussé) ; la retouche de `Lns.Reglage.DEFAUT` revient à cette session.

## Vérifié

- Recettes MySQL de #642 (base jetable 3313, un fichier à la fois) : `habilitations/imports.test.js` 2 sur 2, `generation.test.js` 10 sur 10 ; unitaires du backend 1 640 sur 1 640. Après la réécriture : seul le plan diffère de la version recettée ; aucun commit réécrit ne contient plus les deux paragraphes (les 34 commits d'origine les contenaient).
- Calibrage de P3 sur le serveur (lecture seule, 21 h 21) : une seule campagne, lancée à 20 h 38, deux parties sur les cœurs 2 et 3 ; `calibrage.json` pas encore écrit.
- Ordre des fusions simulé sur `ff131300` : conflits seulement dans `IdentiteEcole.jsx` (#605 après #602) et `MOB-application.md` (#601, #637, #611) ; migrations 0125, 0126, 0128, 0129 sans doublon.
- **CI à 23 h 07, toute verte** : `main` (`ff131300`, CI et CodeQL), et les 15 PR #634, #602, #605, #606, #601, #624, #636, #637, #641, #611, #608, #599, #630, #621, #642.
- Correctifs de cette session prouvés par la CI : #624 (2 tests de la matrice rouges avant, verts après), #608 (parcours de désactivation rouge avant, vert après).

## Questions en attente (chef)

- Traefik (sert Planner, environ 7 mois) : plan à part ; passage de n8n à la 3.x, plus tard.

- Valider le plan court de correction du serveur (`boites\coordinateur\releves\2026-12-23-qua-19-serveur-plan-court.md`) et répondre à ses quatre questions.
- Lot D, réglages : D-1 (cinq comptes en écriture, branches sans règle), D-3 (motifs génériques du scan de secrets), D-4 (épinglage obligatoire), D-5 (« Secrets (gitleaks) » et « CodeQL » requis).
- `TRUST_PROXY_HOPS` réel de l'installation, avant la mise en service du lot 3.
- Lancement de M0 (CX-34, #607).

## Reste à faire, dans l'ordre

1. **Ordre de fusion proposé au chef** (toutes vertes à 23 h 07, sur `ff131300`) :
   - **fait** : #602 et #605 fusionnées.
   - a. sans conflit entre elles : #634, #641, #636, #608, #599, #630, #621, #642 ;
   - b. #602 (0125), puis #605 (0126) : je remets #605 à jour après #602 (conflit dans `IdentiteEcole.jsx`) et sa CI repasse ;
   - c. #606, puis #624 (0129) ; ensuite #625 mise sur `main` ;
   - d. #601, #637, #611 : chacune remise à jour avant sa fusion (conflit de document dans `MOB-application.md`).
   Après chaque groupe, la CI de `main` doit rester verte (deux conflits de sens trouvés ce soir : #624, #608).
2. Lire le calibrage de P3 après 23 h 45 (`~/planner-bench/etat/p3-calibrage/calibrage.json`, lecture seule), le commiter à la racine de `etude/mot-14-p3-mesure` ; si le réglage retenu n'est pas 16 / 20 000, retoucher `Lns.Reglage.DEFAUT`.
3. QUA-19 : faire valider le plan court du serveur, puis vérifier après les commandes du chef (relancer la liste validée) ; envoyer à Codex la consigne des lots 3 et 5 avec les seuils visés (10 000 par minute et par adresse ; 8 Mo à l'envoi, 2 Mo en réponse) ; lot A (suite : OIDC, habilitations, journal de sécurité, canaux I-1 à I-16) ; `TRUST_PROXY_HOPS` et `X-Forwarded-Host` réels (constat A-1).
4. Conflits avec `main`, à renvoyer à leurs auteurs : #619, #615, #600 ; après la fusion de #624, #625 sur `main` ; de même pour #616 après #615.
5. Ménage : jonction `qua-19-durcissement-serveur\backend\node_modules` (vers `mob-presentation`) à retirer avec `cmd /c rmdir` avant le dossier ; image Docker `qua19-solveur-build` ; conteneurs jetables `planner_jetable_mob22c` (3307) et `planner_jetable_edt09e2` (3382) à vérifier puis retirer.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture).
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (dernier « État au 23 décembre »),
la fin de docs/plan/decisions.md (23 déc.) et la fiche
docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir-6.md, puis relève les boîtes
(travaux-planner\boites\codex, cursor et claude-2 : sortie\ et entree\ ; tes relevés privés
sont dans boites\coordinateur\releves\).
Écris au chef en français. Lis l'heure (date +%H:%M) avant de l'écrire.
Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan.
Codex n'a ni git, ni réseau, ni MySQL : tu commites pour lui, fichier par fichier, et tu fais ses mesures.
Tests d'intégration : un fichier à la fois, --testTimeout=400000, base jetable (DB_PORT=3313,
conteneur planner_jetable_7a), jamais en même temps qu'une autre suite lourde, ni pendant qu'un agent
lance Jest.
Avant de retirer un dossier de travail, retire ses jonctions node_modules (cmd /c rmdir).
Tu peux pousser tes branches et les branches relues des agents ; jamais de push sur main, jamais
de --force, aucune fusion (elles restent au chef) ; pas de co-auteur ni de ligne d'attribution.
Ne pousse jamais la branche locale sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte dans un commit, un titre de PR, une issue, decisions.md
ou une fiche (« faille n° k, gravité haute, avis privé » suffit) ; relevés seulement dans les boîtes.
Aucun code avant un plan validé.
D'abord : toute la CI est verte à 23 h 07 sur main ff131300 (15 PR) ; suis l'ordre de fusion de la
fiche, remets à jour #605 après #602 et #601, #637, #611 avant leur fusion. QUA-19 : serveur corrigé (plan court, étapes 0 à 6) ;
reste Traefik (plan à part). P3 : calibrage lu (16 / 5 000, 3ad84f5a), retouche des constantes par la
session de P3. Codex (E3a) et l'agent de Cursor (E3b) sont
à la session du studio : rien à leur envoyer avant qu'elle les dise libres ; ensuite consigne des lots 3
et 5 à Codex (10 000 par minute et par adresse ; 8 Mo à l'envoi, 2 Mo en réponse). Lot A, suite.
#602 et #605 sont fusionnées : reprends l'ordre de fusion à #606.
```
