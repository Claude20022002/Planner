# Session du 17 au 18 décembre 2026 (nuit) · Coordination

| | |
|---|---|
| Fait par | Coordinateur (Claude, Opus 5.5) |
| Branche | `doc/coordination-2026-12-14-soir` |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-14-soir` |
| Derniers commits | `c647a35d` (MOB-16, STA-05, B2), cette fiche |

## Fait

- **QJE-14a** : plan visé par le chef (17 déc., 23 h 08, les quatre propositions du § 3), fusionné (#551). Code confié à l'agent de Cursor : `feat/qje-14a-modele`, migration 0084, quatre commits (`1d1f045d` à `7abc1342`), conformes au § 5, sans PR.
- **Étude Odoo** : réponses du chef aux questions 1, 2, 4, 5 et 6 (`2a84f450`, fusionnée par #548). La suite va dans ADM-03b et dans une étape de MOT-14.
- **Fusions du chef** : #530, #547, #548, #550, #551, puis #544 (MOB-02, version prof) dans `feat/mob-ab-c` (`c56df10c`). La CI de `main` est verte sur `bf700917`.
- **DOC-03 lot C** (application) : Codex, commité à sa place (`7ca2ca98`, `feat/doc-03-avenant-1-application`, base `feat/mob-ab-c`), sans PR.
- **Jeton trouvé dans les fichiers de l'école** : un jeton de partage de portail Odoo pour une seule tâche, arrivé avec un export complet d'enregistrement ; il n'a pas été envoyé pour travailler avec. Traité comme un incident : jamais essayé, copie extraite supprimée.
- **Runbook de mise en ligne sur le Debian** : `docs/recette/mise-en-ligne-debian-demo.md`. Domaine `iplanner.fr` en racine, base vide et premier admin, pile Planner seule, `Africa/Casablanca`. Le chef dit que le DNS est en place ; le déploiement n'est pas encore fait.
- **Adresse de l'application** : `fix/mob-adresse-iplanner` (`6c563748`, `eas.json` preview et production = `https://iplanner.fr`), sans PR.
- **APK de l'essai MOB-01** : `C:\pb\planner-iplanner-1.0.0-arm64.apk` (45 Mo, `fr.iplanner.app`, arm64, signé avec la clé de débogage). Construit depuis `fix/mob-adresse-iplanner` ; aucun interrupteur allumé (choix du chef). Les trois défauts de Windows contournés hors du dépôt sont décrits dans `C:\pb\outils` : le glob d'Expo, les chemins de plus de 260 caractères, le ninja du SDK (remplacé par CMake 3.31.6, installé dans le SDK).
- **VSC-08 avenant 2, part mobile** (Cursor, `feat/vsc-08-avenant-2-mobile`, base `feat/mob-ab-c` + `main`) : quatre commits `65eb3737`, `7cfbda4d`, `8f952f66`, `9d95dd1d`. Le relu a trouvé un écart avec le § 7 ter B2 : la consigne du coordinateur était fausse. Correctif fait : aucun chiffre ne reste affiché hors réseau. **Accepté** : 1194 tests verts ; la morsure est prouvée.
- **DOC-03 lot B** (site, Codex, `feat/doc-03-avenant-1-site`) : **suspendu, aucun code**. Quatre écarts entre le plan et le code (voir « Ce qui attend »). Sa fiche a été commitée à sa place (`6ae74208`).
- **Décisions du chef du 18 déc.** (`aec9a2dc`) : APK tel quel ; **MOB-16**, le prof sur mobile, avec les fonctions d'un prof sur Classroom ou Moodle ; **STA-05**, « Mon stage » (déclaration, suivi avec l'encadrant, dépôt du rapport et du livrable pptx). Ce sont deux plans courts, au visa du chef. Leurs fiches de mission sont dans `docs/plan/missions/mob-16-plan.md` et `sta-05-plan.md`. Leurs dossiers `mob-16-plan` et `sta-05-plan` sont créés depuis `origin/main` ; **aucune des deux n'est encore remise**.

## Vérifié

- `#544` : la fusion simulée passe. Le seul échec, `alertes-ecran.test.js`, est déjà présent sur `feat/mob-ab-c` ; il ne s'est pas reproduit dans la suite de Cursor (1194/1194).
- APK : `aapt2 dump badging` donne `fr.iplanner.app` et le libellé « Planner ». Le bundle contient `https://iplanner.fr` et ne contient plus `planner.hestim.ma`. Dans `shared/fonctions.js`, les trois interrupteurs valent `false`.

## Ce qui attend

1. **DOC-03 lot B, quatre questions de Codex** (rapport `boites\codex\sortie\2026-12-18-0150-doc-03-lot-b-rapport.md`) :
   - (1) le routeur et un module de routes DOC, pour que la scolarité, avec le droit `documents.demandes.delivrer`, atteigne `/documents` (aujourd'hui `admin` et `etudiant` seulement) ;
   - (2) la route `/demandes/:id` et le retour après connexion ;
   - (3) la traduction arabe et le registre i18n (RI-28) ;
   - (4) la source des semestres publiés pour `BULLETIN_CONTEXTE_REQUIS`, avec le contrat de VSC-08.

   Le coordinateur peut trancher (3) et le périmètre de (1). Les droits de (1) et (2) et le contrat de (4) remontent au chef. Ensuite, relancer Codex.
2. **Remettre MOB-16 et STA-05** : MOB-16 à Codex quand le lot B le permet, ou à un autre agent ; STA-05 à l'agent de Cursor, qui est libre. Les envoyer par `envoyer.ps1` avec le texte des fiches de mission.
3. **Les PR à ouvrir par le chef**, une à une : `feat/qje-14a-modele` (main) ; `feat/doc-03-avenant-1-application` et `feat/vsc-08-avenant-2-mobile` (base `feat/mob-ab-c`, fusion par commit de fusion) ; `fix/mob-adresse-iplanner` (base `feat/mob-ab-c`, un commit). Aucune de ces branches n'est poussée.
4. **Le chef déploie sur le Debian** selon le runbook, puis fait l'essai MOB-01 avec l'APK.
5. **VSC-15b** : sa recette par le coordinateur (Playwright, MySQL, démo, RI § 9, profil lent, fichier de 20 Mio) et sa question 2, puis sa PR (migration 0118).
6. **Ménage par le chef** : `C:\cx` et `C:\cy` ne servent plus ; garder `C:\pb` et `C:\cz`.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination et relecture-branche). Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/decisions.md et la fiche docs/sessions/2026-12-18-doc-coordination-2026-12-14-soir.md, sur doc/coordination-2026-12-14-soir (dossier ..\travaux-planner\coordination-2026-12-14-soir). Fais d'abord le tour d'état (PR, branches, boîtes de Codex et de Cursor). Priorités : (1) les quatre questions de Codex sur DOC-03 lot B (rapport boites\codex\sortie\2026-12-18-0150-doc-03-lot-b-rapport.md) : trancher ce qui est de ton ressort (i18n arabe, périmètre du routeur), porter au chef par l'outil de questions les droits de /documents et /demandes/:id et le contrat des semestres avec VSC-08, puis relancer Codex ; (2) remettre les plans courts MOB-16 (prof sur mobile, façon Classroom et Moodle) et STA-05 (« Mon stage » : déclaration, suivi encadrant, rapport et livrable pptx), fiches docs/plan/missions/mob-16-plan.md et sta-05-plan.md, dossiers mob-16-plan et sta-05-plan prêts : STA-05 à l'agent de Cursor (libre), MOB-16 à Codex ou à Cursor après, par boites\envoyer.ps1 ; les plans reviennent au chef pour visa ; (3) donner au chef les commandes de PR, une à une, pour feat/qje-14a-modele (main), feat/vsc-08-avenant-2-mobile, feat/doc-03-avenant-1-application et fix/mob-adresse-iplanner (base feat/mob-ab-c) ; (4) suivre le déploiement du chef sur le Debian (docs/recette/mise-en-ligne-debian-demo.md) puis l'essai MOB-01 avec C:\pb\planner-iplanner-1.0.0-arm64.apk ; (5) recette de VSC-15b. Pour reconstruire un APK : mémoire apk-local-windows (C:\pb\outils). Les fichiers de l'école restent hors du dépôt. Ne jamais filmer la frappe d'un mot de passe ; aucun git push ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure.
